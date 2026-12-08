/**
 * SheetFlow Google Apps Script 後端程式
 * 請將本檔案內容完整複製貼上至 Google Sheets「擴充功能 -> Apps Script」中。
 *
 * 安全性設定提醒（二擇一）：
 * 1. （建議）於 Apps Script「專案設定 -> 指令碼屬性」新增 API_TOKEN。
 * 2. 或直接修改下方常數 API_TOKEN 為你的高強度自訂密鑰。
 */

const SHEET_NAME = 'Transactions';
const HEADERS = ['ID', '日期', '類型', '分類', '金額', '付款方式', '備註', '同步時間'];
const DEFAULT_TOKEN_PLACEHOLDER = 'REPLACE_WITH_YOUR_SECRET_TOKEN';
const API_TOKEN = 'REPLACE_WITH_YOUR_SECRET_TOKEN';

/**
 * 可直接於指令碼編輯器手動執行此函式，初始化 Transactions 工作表與標題列。
 */
function setupSheet() {
  const sheet = ensureTransactionsSheet_();
  return {
    ok: true,
    sheetName: sheet.getName(),
  };
}

/**
 * 處理 GET 請求：
 * - ?action=ping&token=...               測試連線與密鑰驗證
 * - ?action=list&month=YYYY-MM&token=... 拉取指定月份明細
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const authError = verifyToken_(params.token);
    if (authError) {
      return jsonResponse_(authError);
    }

    const action = String(params.action || '').trim();
    const sheet = ensureTransactionsSheet_();

    if (action === 'ping') {
      return jsonResponse_({
        ok: true,
        action: 'ping',
        sheetName: sheet.getName(),
        serverTime: new Date().toISOString(),
      });
    }

    if (action === 'list') {
      const month = String(params.month || '').trim();
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return jsonResponse_({
          ok: false,
          error: 'INVALID_MONTH',
          message: 'month 參數格式須為 YYYY-MM',
        });
      }
      const transactions = readMonthTransactions_(sheet, month);
      return jsonResponse_({
        ok: true,
        action: 'list',
        month: month,
        transactions: transactions,
      });
    }

    return jsonResponse_({
      ok: false,
      error: 'UNKNOWN_ACTION',
      message: '不支援的 action 參數',
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: 'SERVER_ERROR',
      message: err && err.message ? err.message : '伺服器內部錯誤',
    });
  }
}

/**
 * 處理 POST 請求：
 * 前端以 Content-Type: text/plain;charset=utf-8 送入 JSON 字串，避免觸發 GAS CORS Preflight。
 * 支援：
 * - 預設新增：單筆 { token, transaction } 或批次 { token, transactions: [...] }（Lock + ID 去重）
 * - action: 'update' -> { action: 'update', token, transaction }（依 ID 更新第 2~8 欄）
 * - action: 'delete' -> { action: 'delete', token, id }（依 ID 刪除整列）
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return jsonResponse_({
      ok: false,
      error: 'LOCK_TIMEOUT',
      message: '試算表忙碌中，請稍後重試',
    });
  }

  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '';
    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch (_) {
      return jsonResponse_({
        ok: false,
        error: 'INVALID_JSON',
        message: '請求內容不是有效的 JSON 格式',
      });
    }

    const authError = verifyToken_(payload && payload.token);
    if (authError) {
      return jsonResponse_(authError);
    }

    const sheet = ensureTransactionsSheet_();
    const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || 'Asia/Taipei';
    const syncTime = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');
    const action = String((payload && payload.action) || '').trim();

    if (action === 'update') {
      return jsonResponse_(handleUpdate_(sheet, payload, syncTime));
    }

    if (action === 'delete') {
      return jsonResponse_(handleDelete_(sheet, payload));
    }

    const items = Array.isArray(payload.transactions)
      ? payload.transactions
      : payload.transaction
      ? [payload.transaction]
      : [];

    if (items.length === 0) {
      return jsonResponse_({
        ok: true,
        insertedIds: [],
        duplicateIds: [],
      });
    }

    const existingIds = getExistingIds_(sheet);
    const rowsToAppend = [];
    const insertedIds = [];
    const duplicateIds = [];

    for (var i = 0; i < items.length; i++) {
      const tx = items[i] || {};
      const id = String(tx.id || '').trim();
      if (!id) continue;

      if (existingIds[id]) {
        duplicateIds.push(id);
        continue;
      }

      const amount = Math.round(Number(tx.amount) || 0);
      if (amount <= 0) continue;

      existingIds[id] = true;
      insertedIds.push(id);
      rowsToAppend.push([
        sanitizeCell_(id),
        sanitizeCell_(String(tx.date || '')),
        sanitizeCell_(tx.type === '收入' ? '收入' : '支出'),
        sanitizeCell_(String(tx.category || '其他')),
        amount,
        sanitizeCell_(String(tx.paymentMethod || '現金')),
        sanitizeCell_(String(tx.note || '')),
        syncTime,
      ]);
    }

    if (rowsToAppend.length > 0) {
      const startRow = sheet.getLastRow() + 1;
      sheet.getRange(startRow, 1, rowsToAppend.length, HEADERS.length).setValues(rowsToAppend);
    }

    return jsonResponse_({
      ok: true,
      insertedIds: insertedIds,
      duplicateIds: duplicateIds,
      syncTime: syncTime,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: 'SERVER_ERROR',
      message: err && err.message ? err.message : '寫入失敗',
    });
  } finally {
    lock.releaseLock();
  }
}

function handleUpdate_(sheet, payload, syncTime) {
  const tx = (payload && payload.transaction) || {};
  const id = String(tx.id || '').trim();
  const amount = Math.round(Number(tx.amount) || 0);
  if (!id || amount <= 0) {
    return {
      ok: false,
      error: 'INVALID_TRANSACTION',
      message: '更新資料缺少有效 ID 或正整數金額',
    };
  }

  const rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex === -1) {
    return {
      ok: false,
      error: 'NOT_FOUND',
      message: '試算表中找不到該筆紀錄',
    };
  }

  sheet.getRange(rowIndex, 2, 1, HEADERS.length - 1).setValues([
    [
      sanitizeCell_(String(tx.date || '')),
      sanitizeCell_(tx.type === '收入' ? '收入' : '支出'),
      sanitizeCell_(String(tx.category || '其他')),
      amount,
      sanitizeCell_(String(tx.paymentMethod || '現金')),
      sanitizeCell_(String(tx.note || '')),
      syncTime,
    ],
  ]);

  return {
    ok: true,
    action: 'update',
    id: id,
    syncTime: syncTime,
  };
}

function handleDelete_(sheet, payload) {
  const id = String((payload && payload.id) || '').trim();
  if (!id) {
    return {
      ok: false,
      error: 'INVALID_ID',
      message: '缺少要刪除的紀錄 ID',
    };
  }

  const rowIndex = findRowIndexById_(sheet, id);
  if (rowIndex === -1) {
    return {
      ok: false,
      error: 'NOT_FOUND',
      message: '試算表中找不到該筆紀錄',
    };
  }

  sheet.deleteRow(rowIndex);
  return {
    ok: true,
    action: 'delete',
    id: id,
  };
}

function findRowIndexById_(sheet, targetId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return -1;

  const cleanTarget = String(targetId || '').trim();
  const sanitizedTarget = sanitizeCell_(cleanTarget);
  const idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < idValues.length; i++) {
    const cellVal = String(idValues[i][0] || '').trim();
    if (cellVal === cleanTarget || cellVal === sanitizedTarget) {
      return i + 2;
    }
  }
  return -1;
}

/**
 * 確保 Transactions 工作表與標題列存在。
 */
function ensureTransactionsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * 驗證 Token（優先讀取 ScriptProperties 中的 API_TOKEN，未設定時退回頂部常數）。
 */
function verifyToken_(incomingToken) {
  const propToken = PropertiesService.getScriptProperties().getProperty('API_TOKEN');
  const expected = (propToken && propToken.trim()) || String(API_TOKEN || '').trim();

  if (!expected || expected === DEFAULT_TOKEN_PLACEHOLDER) {
    return {
      ok: false,
      error: 'SERVER_TOKEN_UNCONFIGURED',
      message: 'GAS 後端尚未設定 API_TOKEN，請先於 ScriptProperties 或 Code.gs 設定密鑰',
    };
  }

  if (String(incomingToken || '').trim() !== expected) {
    return {
      ok: false,
      error: 'UNAUTHORIZED',
      message: 'Token 驗證失敗',
    };
  }

  return null;
}

/**
 * 讀取目前工作表所有已存在 ID，供寫入去重比對。
 */
function getExistingIds_(sheet) {
  const lastRow = sheet.getLastRow();
  const map = {};
  if (lastRow <= 1) return map;

  const idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < idValues.length; i++) {
    const id = String(idValues[i][0] || '').trim();
    if (id) map[id] = true;
  }
  return map;
}

/**
 * 依指定月份（YYYY-MM）讀取試算表明細。
 */
function readMonthTransactions_(sheet, month) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];

  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || 'Asia/Taipei';
  const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const result = [];

  for (var i = 0; i < rows.length; i++) {
    const row = rows[i];
    const id = String(row[0] || '').trim();
    if (!id) continue;

    const dateStr = normalizeDateCell_(row[1], tz);
    if (dateStr.slice(0, 7) !== month) continue;

    result.push({
      id: id,
      date: dateStr,
      type: String(row[2] || '支出').trim() === '收入' ? '收入' : '支出',
      category: String(row[3] || '其他').trim(),
      amount: Math.round(Number(row[4]) || 0),
      paymentMethod: String(row[5] || '現金').trim(),
      note: String(row[6] || ''),
      syncedAt: normalizeTimestampCell_(row[7], tz),
    });
  }

  return result;
}

function normalizeDateCell_(value, tz) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, tz, 'yyyy-MM-dd');
  }
  return String(value || '').trim().slice(0, 10);
}

function normalizeTimestampCell_(value, tz) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, tz, 'yyyy-MM-dd HH:mm:ss');
  }
  return String(value || '').trim();
}

/**
 * 防護 Google Sheets 公式注入（以 =, +, -, @ 開頭的文字加上前導單引號）。
 */
function sanitizeCell_(value) {
  const str = String(value || '');
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
