/**
 * SheetFlow Google Apps Script 後端程式
 * 請將本檔案內容完整複製貼上至 Google Sheets「擴充功能 -> Apps Script」中。
 *
 * 安全性設定提醒（二擇一）：
 * 1. （建議）於 Apps Script「專案設定 -> 指令碼屬性」新增 API_TOKEN。
 * 2. 或直接修改下方常數 API_TOKEN 為你的高強度自訂密鑰。
 */

const SHEET_NAME = 'Transactions';
const SETTINGS_SHEET_NAME = 'Settings';
const DEFAULT_LEDGER_NAME = '總帳本';
const LEGACY_DAILY_LEDGER_NAME = '日常帳本';
const HEADERS = ['ID', '日期', '類型', '分類', '金額', '付款方式', '備註', '同步時間', '店家／對象', '帳本'];
const SETTINGS_HEADERS = ['Key', 'Value', 'UpdatedAt'];
const DEFAULT_TOKEN_PLACEHOLDER = 'REPLACE_WITH_YOUR_SECRET_TOKEN';
const API_TOKEN = 'REPLACE_WITH_YOUR_SECRET_TOKEN';
const TX_CACHE_VER_KEY = 'sf_tx_ver';
const SETTINGS_CACHE_KEY = 'sf_settings_v1';
const SETTINGS_CACHE_VER_KEY = 'sf_settings_ver';
const SETTINGS_MAX_CELL_CHARS = 49500;
const MAX_CATALOG_MERCHANTS = 400;
const MAX_HIDDEN_MERCHANTS = 300;
const MAX_MERCHANT_NOTE_KEYS = 250;
const MAX_NOTES_PER_MERCHANT = 30;
const TX_CACHE_TTL_SECONDS = 300;
const TX_CACHE_CHUNK_BYTES = 85000;
const TX_CACHE_MAX_CHUNKS = 12;

function getUtf8ByteLength_(str) {
  return Utilities.newBlob(String(str || '')).getBytes().length;
}

function splitUtf8Chunks_(str, maxBytes) {
  const chunks = [];
  let idx = 0;
  const len = str.length;
  // 以保守字元步長切分並以實際 UTF-8 位元組長度微調，確保每片 <= maxBytes
  let approxChars = Math.max(1000, Math.floor(maxBytes / 3));
  while (idx < len) {
    let end = Math.min(len, idx + approxChars);
    if (end < len && end > idx + 1) {
      const hi = str.charCodeAt(end - 1);
      if (hi >= 0xD800 && hi <= 0xDBFF) end -= 1;
    }
    let part = str.slice(idx, end);
    let bytes = getUtf8ByteLength_(part);
    while (bytes > maxBytes && end > idx + 1) {
      const shrink = Math.max(1, Math.floor((end - idx) * (maxBytes / bytes) * 0.9));
      end = idx + shrink;
      if (end < len && end > idx + 1) {
        const hi = str.charCodeAt(end - 1);
        if (hi >= 0xD800 && hi <= 0xDBFF) end -= 1;
      }
      part = str.slice(idx, end);
      bytes = getUtf8ByteLength_(part);
    }
    if (bytes === 0 && end === idx) {
      end = idx + 1;
      if (end < len) {
        const hi = str.charCodeAt(end - 1);
        if (hi >= 0xD800 && hi <= 0xDBFF) end += 1;
      }
      part = str.slice(idx, end);
    }
    chunks.push(part);
    idx = end;
    if (chunks.length > TX_CACHE_MAX_CHUNKS) return null;
  }
  return chunks;
}

function putChunkedCache_(cache, key, json, ttlSeconds) {
  const totalBytes = getUtf8ByteLength_(json);
  if (totalBytes <= TX_CACHE_CHUNK_BYTES) {
    cache.put(key, json, ttlSeconds);
    return;
  }
  const chunks = splitUtf8Chunks_(json, TX_CACHE_CHUNK_BYTES);
  if (!chunks || chunks.length === 0 || chunks.length > TX_CACHE_MAX_CHUNKS) return;
  const payload = {};
  payload[key] = JSON.stringify({ __sfChunked: 1, n: chunks.length });
  for (let i = 0; i < chunks.length; i += 1) {
    payload[key + '_c' + i] = chunks[i];
  }
  cache.putAll(payload, ttlSeconds);
}

function getChunkedCache_(cache, key) {
  const raw = cache.get(key);
  if (!raw) return null;
  if (raw.indexOf('{"__sfChunked":1,') !== 0) return raw;
  const meta = JSON.parse(raw);
  const count = meta && Number(meta.n) > 0 ? Math.floor(Number(meta.n)) : 0;
  if (!count || count > TX_CACHE_MAX_CHUNKS) return null;
  const chunkKeys = [];
  for (let i = 0; i < count; i += 1) {
    chunkKeys.push(key + '_c' + i);
  }
  const map = cache.getAll(chunkKeys);
  if (!map) return null;
  const parts = [];
  for (let i = 0; i < count; i += 1) {
    const piece = map[chunkKeys[i]];
    if (typeof piece !== 'string') return null;
    parts.push(piece);
  }
  return parts.join('');
}

function removeChunkedCache_(cache, key) {
  const raw = cache.get(key);
  if (raw && raw.indexOf('{"__sfChunked":1,') === 0) {
    try {
      const meta = JSON.parse(raw);
      const count = meta && Number(meta.n) > 0 ? Math.floor(Number(meta.n)) : 0;
      const keys = [key];
      for (let i = 0; i < count && i < TX_CACHE_MAX_CHUNKS; i += 1) {
        keys.push(key + '_c' + i);
      }
      cache.removeAll(keys);
      return;
    } catch (_) {}
  }
  cache.remove(key);
}

function getSettingsCacheVersion_() {
  try {
    const cache = CacheService.getScriptCache();
    let ver = cache.get(SETTINGS_CACHE_VER_KEY);
    if (!ver) {
      ver = String(Date.now()) + '_' + Math.floor(Math.random() * 1000000);
      cache.put(SETTINGS_CACHE_VER_KEY, ver, 21600);
    }
    return ver;
  } catch (_) {
    return '';
  }
}

function bumpSettingsCacheVersion_() {
  try {
    const cache = CacheService.getScriptCache();
    cache.put(
      SETTINGS_CACHE_VER_KEY,
      String(Date.now()) + '_' + Math.floor(Math.random() * 1000000),
      21600,
    );
  } catch (_) {}
}

function readCachedSettingsCatalogs_() {
  try {
    const currentVer = getSettingsCacheVersion_();
    const raw = getChunkedCache_(CacheService.getScriptCache(), SETTINGS_CACHE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !('found' in parsed)) return undefined;
    if (currentVer && parsed.ver !== currentVer) return undefined;
    return parsed.found ? parsed.data : null;
  } catch (_) {
    return undefined;
  }
}

function writeCachedSettingsCatalogs_(catalogs, expectedVer) {
  try {
    const currentVer = getSettingsCacheVersion_();
    if (expectedVer && currentVer && currentVer !== expectedVer) return;
    const json = JSON.stringify({
      found: catalogs !== null,
      data: catalogs,
      ver: expectedVer || currentVer || '',
    });
    putChunkedCache_(CacheService.getScriptCache(), SETTINGS_CACHE_KEY, json, TX_CACHE_TTL_SECONDS);
  } catch (_) {}
}

function clearCachedSettingsCatalogs_() {
  try {
    removeChunkedCache_(CacheService.getScriptCache(), SETTINGS_CACHE_KEY);
  } catch (_) {}
}

const TX_GLOBAL_EPOCH_KEY = 'sf_tx_epoch';

function getTxCacheVersion_() {
  try {
    const cache = CacheService.getScriptCache();
    let ver = cache.get(TX_CACHE_VER_KEY);
    if (!ver) {
      ver = String(Date.now()) + '_' + Math.floor(Math.random() * 1000000);
      cache.put(TX_CACHE_VER_KEY, ver, 21600);
    }
    return ver;
  } catch (_) {
    return '';
  }
}

function getTxGlobalEpoch_() {
  try {
    const cache = CacheService.getScriptCache();
    let epoch = cache.get(TX_GLOBAL_EPOCH_KEY);
    if (!epoch) {
      epoch = 'e' + String(Date.now()) + '_' + Math.floor(Math.random() * 1000000);
      cache.put(TX_GLOBAL_EPOCH_KEY, epoch, 21600);
    }
    return epoch;
  } catch (_) {
    return '';
  }
}

function getPeriodCacheVersion_(datePrefix) {
  try {
    const prefix = String(datePrefix || '').trim();
    if (!prefix) return getTxCacheVersion_();
    const cache = CacheService.getScriptCache();
    const epoch = getTxGlobalEpoch_();
    const key = 'sf_tx_pver_' + prefix;
    let pver = cache.get(key);
    if (!pver) {
      pver = 'p' + String(Date.now()) + '_' + Math.floor(Math.random() * 1000000);
      cache.put(key, pver, 21600);
    }
    return (epoch ? epoch + '_' : '') + pver;
  } catch (_) {
    return '';
  }
}

function extractAffectedPeriods_(affectedDates) {
  const periods = {};
  if (!Array.isArray(affectedDates)) return [];
  for (var i = 0; i < affectedDates.length; i++) {
    const raw = String(affectedDates[i] || '').trim();
    if (/^\d{4}-\d{2}/.test(raw)) {
      periods[raw.slice(0, 7)] = true;
      periods[raw.slice(0, 4)] = true;
    } else if (/^\d{4}$/.test(raw)) {
      periods[raw] = true;
    }
  }
  return Object.keys(periods);
}

function bumpTxCacheVersion_(affectedDates) {
  try {
    const cache = CacheService.getScriptCache();
    const stamp = String(Date.now()) + '_' + Math.floor(Math.random() * 1000000);
    const updates = {};
    updates[TX_CACHE_VER_KEY] = stamp;

    const periods = extractAffectedPeriods_(affectedDates);
    if (periods.length > 0) {
      for (var i = 0; i < periods.length; i++) {
        updates['sf_tx_pver_' + periods[i]] = 'p' + stamp + '_' + i;
      }
    } else {
      updates[TX_GLOBAL_EPOCH_KEY] = 'e' + stamp;
    }

    if (typeof cache.putAll === 'function') {
      cache.putAll(updates, 21600);
    } else {
      const keys = Object.keys(updates);
      for (var k = 0; k < keys.length; k++) {
        cache.put(keys[k], updates[keys[k]], 21600);
      }
    }
  } catch (_) {}
}

function readCachedTransactionsByPrefix_(datePrefix) {
  try {
    const ver = getPeriodCacheVersion_(datePrefix);
    if (!ver) return null;
    const raw = getChunkedCache_(CacheService.getScriptCache(), 'sf_tx_' + ver + '_' + datePrefix);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch (_) {
    return null;
  }
}

function writeCachedTransactionsByPrefix_(datePrefix, list, expectedVer) {
  try {
    const ver = getPeriodCacheVersion_(datePrefix);
    if (!ver || !Array.isArray(list)) return;
    if (expectedVer && ver !== expectedVer) return;
    const json = JSON.stringify(list);
    putChunkedCache_(
      CacheService.getScriptCache(),
      'sf_tx_' + ver + '_' + datePrefix,
      json,
      TX_CACHE_TTL_SECONDS,
    );
  } catch (_) {}
}

/**
 * 可直接於指令碼編輯器手動執行此函式，初始化 Transactions 工作表與標題列。
 */
function setupSheet() {
  const sheet = ensureTransactionsSheet_();
  ensureSettingsSheet_();
  return {
    ok: true,
    sheetName: sheet.getName(),
  };
}

/**
 * 處理 GET 請求：
 * - ?action=ping&token=...               測試連線與密鑰驗證
 * - ?action=list&month=YYYY-MM&token=... 拉取指定月份明細
 * - ?action=listYear&year=YYYY&token=... 拉取指定年份全年明細
 * - ?action=search&q=KEYWORD&limit=200&token=... 全歷史關鍵字搜尋
 * - ?action=settings&token=...           拉取自訂帳本、分類、支付與店家設定
 * - ?action=ledgerUsage&ledger=...&token=... 查詢特定帳本之雲端明細筆數
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const authError = verifyToken_(params.token);
    if (authError) {
      return jsonResponse_(authError);
    }

    const action = String(params.action || '').trim();

    if (action === 'ping') {
      const sheet = ensureTransactionsSheet_();
      return jsonResponse_({
        ok: true,
        action: 'ping',
        sheetName: sheet.getName(),
        txVer: getTxCacheVersion_(),
        serverTime: new Date().toISOString(),
      });
    }

    if (action === 'version') {
      return jsonResponse_({
        ok: true,
        action: 'version',
        txVer: getTxCacheVersion_(),
        settingsVer: getSettingsCacheVersion_(),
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
      const catalogs = readSettingsCatalogs_();
      const cachedTx = readCachedTransactionsByPrefix_(month);
      const transactions =
        cachedTx !== null
          ? cachedTx
          : readMonthTransactions_(ensureTransactionsSheet_(), month, { skipCache: true });
      return jsonResponse_({
        ok: true,
        action: 'list',
        month: month,
        txVer: getTxCacheVersion_(),
        transactions: transactions,
        catalogs: catalogs,
      });
    }

    if (action === 'listYear') {
      const year = String(params.year || '').trim();
      if (!/^\d{4}$/.test(year)) {
        return jsonResponse_({
          ok: false,
          error: 'INVALID_YEAR',
          message: 'year 參數格式須為 YYYY',
        });
      }
      const catalogs = readSettingsCatalogs_();
      const cachedTx = readCachedTransactionsByPrefix_(year);
      const transactions =
        cachedTx !== null
          ? cachedTx
          : readYearTransactions_(ensureTransactionsSheet_(), year, { skipCache: true });
      return jsonResponse_({
        ok: true,
        action: 'listYear',
        year: year,
        txVer: getTxCacheVersion_(),
        transactions: transactions,
        catalogs: catalogs,
      });
    }

    if (action === 'ledgerUsage') {
      const targetLedger = String(params.ledger || '').trim();
      if (!targetLedger) {
        return jsonResponse_({
          ok: false,
          error: 'INVALID_LEDGER',
          message: '缺少帳本名稱參數',
        });
      }
      const count = countLedgerTransactions_(ensureTransactionsSheet_(), targetLedger);
      return jsonResponse_({
        ok: true,
        action: 'ledgerUsage',
        ledger: targetLedger,
        count: count,
      });
    }

    if (action === 'settings') {
      return jsonResponse_({
        ok: true,
        action: 'settings',
        catalogs: readSettingsCatalogs_(),
      });
    }

    if (action === 'search') {
      const rawQ = String(params.q || '').trim().slice(0, 100);
      const limit = Math.max(1, Math.min(300, parseInt(params.limit, 10) || 200));
      const found = searchTransactions_(ensureTransactionsSheet_(), rawQ, limit);
      return jsonResponse_({
        ok: true,
        action: 'search',
        query: rawQ,
        transactions: found.transactions,
        totalMatched: found.totalMatched,
        truncated: found.truncated,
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
 * - action: 'update' -> { action: 'update', token, transaction }（依 ID 更新第 2~9 欄）
 * - action: 'delete' -> { action: 'delete', token, id }（依 ID 刪除整列）
 * - action: 'saveSettings' -> { action: 'saveSettings', token, catalogs }（儲存自訂分類、支付與店家）
 * - action: 'bulkRename' -> { action: 'bulkRename', token, kind, oldName, newName }（批次更新歷史明細名稱）
 */
function doPost(e) {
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

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return jsonResponse_({
      ok: false,
      error: 'LOCK_TIMEOUT',
      message: '試算表忙碌中，請稍後重試',
    });
  }

  try {
    const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || 'Asia/Taipei';
    const syncTime = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');
    const action = String((payload && payload.action) || '').trim();

    if (action === 'saveSettings') {
      return jsonResponse_(handleSaveSettings_(payload, syncTime));
    }

    const sheet = ensureTransactionsSheet_();

    if (action === 'update') {
      return jsonResponse_(handleUpdate_(sheet, payload, syncTime));
    }

    if (action === 'delete') {
      return jsonResponse_(handleDelete_(sheet, payload));
    }

    if (action === 'batchMutations') {
      return jsonResponse_(handleBatchMutations_(sheet, payload, syncTime));
    }

    if (action === 'bulkRename') {
      return jsonResponse_(handleBulkRename_(sheet, payload, syncTime));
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

    var hasExplicitId = false;
    for (var j = 0; j < items.length; j++) {
      if (String((items[j] && items[j].id) || '').trim()) {
        hasExplicitId = true;
        break;
      }
    }
    const existingIds = hasExplicitId ? getExistingIds_(sheet) : {};
    const rowsToAppend = [];
    const insertedIds = [];
    const insertedDates = [];
    const duplicateIds = [];
    const resolvedCategories = {};
    const pendingAutoDedupeEntries = [];
    var invalidCount = 0;
    var merchantCategoryIndex = null;

    for (var i = 0; i < items.length; i++) {
      const tx = items[i] || {};
      const explicitId = String(tx.id || '').trim();
      const isAutoId = !explicitId;
      var id = explicitId;

      const amount = parseNonNegativeAmount_(tx.amount);
      if (amount < 0) {
        invalidCount += 1;
        continue;
      }

      const resolvedTx = {
        id: id,
        date: normalizeTransactionDate_(tx.date, tz),
        type: tx.type === '收入' ? '收入' : '支出',
        category: String(tx.category || '').trim(),
        paymentMethod: String(tx.paymentMethod || '').trim() || '現金',
        note: String(tx.note || '').trim(),
        merchant: String(tx.merchant || '').trim(),
        ledger: normalizeLedgerValue_(tx.ledger),
      };

      if (isAutoId) {
        const dedupeKey = buildAutoRecordDedupeKey_(resolvedTx, amount);
        const existingAutoId = readAutoRecordDedupeId_(dedupeKey);
        if (existingAutoId) {
          duplicateIds.push(existingAutoId);
          continue;
        }
        id = generateAutoTransactionId_(tz, i);
        resolvedTx.id = id;
        pendingAutoDedupeEntries.push({ key: dedupeKey, id: id });
      } else if (existingIds[id]) {
        duplicateIds.push(id);
        continue;
      }

      const wantAutoCat =
        !resolvedTx.category || resolvedTx.category.toLowerCase() === 'auto';
      if (wantAutoCat) {
        if (!merchantCategoryIndex) {
          merchantCategoryIndex = getCachedMerchantCategoryIndex_(sheet);
        }
        const autoRes = resolveAutoCategoryForMerchant_(
          merchantCategoryIndex,
          resolvedTx.merchant,
          resolvedTx.type,
        );
        resolvedTx.category = autoRes.category;
        resolvedCategories[id] = autoRes.category;
        if (!autoRes.matched) {
          resolvedTx.note = appendNoteTagIfMissing_(resolvedTx.note, '#待分類');
        }
      }

      existingIds[id] = true;
      insertedIds.push(id);
      insertedDates.push(resolvedTx.date);
      rowsToAppend.push(
        [sanitizeCell_(id)].concat(buildTransactionRowCells_(resolvedTx, amount, syncTime)),
      );
    }

    if (insertedIds.length === 0 && duplicateIds.length === 0 && invalidCount > 0) {
      return jsonResponse_({
        ok: false,
        error: 'INVALID_AMOUNT',
        message: '缺少有效的非負金額，請確認捷徑已帶入「數量」變數',
        invalidCount: invalidCount,
      });
    }

    if (rowsToAppend.length > 0) {
      const startRow = sheet.getLastRow() + 1;
      sheet.getRange(startRow, 1, rowsToAppend.length, HEADERS.length).setValues(rowsToAppend);
      bumpTxCacheVersion_(insertedDates);
      for (var d = 0; d < pendingAutoDedupeEntries.length; d++) {
        writeAutoRecordDedupeId_(pendingAutoDedupeEntries[d].key, pendingAutoDedupeEntries[d].id);
      }
    }

    return jsonResponse_({
      ok: true,
      insertedIds: insertedIds,
      duplicateIds: duplicateIds,
      invalidCount: invalidCount,
      resolvedCategories: resolvedCategories,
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

const AUTO_RECORD_DEDUPE_TTL_SECONDS = 60;

function buildAutoRecordDedupeKey_(tx, amount) {
  const raw = [
    String(tx.date || ''),
    String(tx.type || ''),
    String(amount),
    String(tx.merchant || '').trim().toLowerCase(),
    String(tx.paymentMethod || '').trim().toLowerCase(),
    String(tx.ledger || '').trim().toLowerCase(),
  ].join('|');
  try {
    if (
      typeof Utilities !== 'undefined' &&
      Utilities.computeDigest &&
      Utilities.DigestAlgorithm &&
      Utilities.DigestAlgorithm.SHA_256
    ) {
      const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw);
      var hex = '';
      for (var i = 0; i < bytes.length; i++) {
        const b = (bytes[i] + 256) % 256;
        hex += (b < 16 ? '0' : '') + b.toString(16);
      }
      return 'sf_ap_dedup_' + hex.slice(0, 32);
    }
  } catch (_) {}
  return 'sf_ap_dedup_' + raw.slice(0, 120);
}

function readAutoRecordDedupeId_(key) {
  try {
    if (typeof CacheService === 'undefined' || !key) return '';
    return CacheService.getScriptCache().get(key) || '';
  } catch (_) {
    return '';
  }
}

function writeAutoRecordDedupeId_(key, id) {
  try {
    if (typeof CacheService === 'undefined' || !key || !id) return;
    CacheService.getScriptCache().put(key, String(id), AUTO_RECORD_DEDUPE_TTL_SECONDS);
  } catch (_) {}
}

function generateAutoTransactionId_(tz, index) {
  const stamp = Utilities.formatDate(new Date(), tz || 'Asia/Taipei', 'yyyyMMddHHmmss');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return 'ap_' + stamp + '_' + String(index || 0) + '_' + String(rand);
}

function normalizeTransactionDate_(rawDate, tz) {
  const clean = String(rawDate || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
  return Utilities.formatDate(new Date(), tz || 'Asia/Taipei', 'yyyy-MM-dd');
}

function appendNoteTagIfMissing_(note, tag) {
  const cleanNote = String(note || '').trim();
  const cleanTag = String(tag || '').trim();
  if (!cleanTag) return cleanNote.slice(0, 200);
  if (cleanNote.indexOf(cleanTag) !== -1) return cleanNote.slice(0, 200);
  if (!cleanNote) return cleanTag;
  const maxPrefix = Math.max(0, 200 - cleanTag.length - 1);
  return (cleanNote.slice(0, maxPrefix).trim() + ' ' + cleanTag).trim();
}

function getCachedMerchantCategoryIndex_(sheet) {
  var ver = '';
  try {
    if (typeof CacheService !== 'undefined') {
      ver = getTxCacheVersion_();
      if (ver) {
        const raw = getChunkedCache_(CacheService.getScriptCache(), 'sf_mcat_' + ver);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed['支出'] && parsed['收入']) return parsed;
        }
      }
    }
  } catch (_) {}
  const index = buildRecentMerchantCategoryIndex_(sheet);
  try {
    if (typeof CacheService !== 'undefined' && ver) {
      putChunkedCache_(
        CacheService.getScriptCache(),
        'sf_mcat_' + ver,
        JSON.stringify(index),
        TX_CACHE_TTL_SECONDS,
      );
    }
  } catch (_) {}
  return index;
}

function buildRecentMerchantCategoryIndex_(sheet) {
  const index = {
    支出: { exactMap: {}, entries: [] },
    收入: { exactMap: {}, entries: [] },
  };
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return index;
  const startRow = Math.max(2, lastRow - 1999);
  const numRows = lastRow - startRow + 1;
  // Columns C..I (3..9): 類型, 分類, 金額, 付款方式, 備註, 同步時間, 店家／對象
  const values = sheet.getRange(startRow, 3, numRows, 7).getValues();
  for (var i = values.length - 1; i >= 0; i--) {
    const row = values[i];
    const rowType = normalizeCellValue_(row[0]) === '收入' ? '收入' : '支出';
    const rowCat = normalizeCellValue_(row[1]);
    const rowNote = normalizeCellValue_(row[4]);
    const rowMerchant = normalizeCellValue_(row[6]);
    if (!rowMerchant || !rowCat) continue;
    if (rowNote.indexOf('#待分類') !== -1) continue;
    const key = rowMerchant.toLowerCase();
    const bucket = index[rowType];
    if (!bucket.exactMap[key]) {
      bucket.exactMap[key] = rowCat;
      bucket.entries.push({ key: key, category: rowCat });
    }
  }
  return index;
}

function resolveAutoCategoryForMerchant_(index, merchant, txType) {
  const safeType = txType === '收入' ? '收入' : '支出';
  const fallback = safeType === '收入' ? '其他' : '固定與其他';
  const norm = String(merchant || '').trim().toLowerCase();
  const bucket = index && index[safeType];
  if (!norm || !bucket) {
    return { category: fallback, matched: false };
  }
  if (bucket.exactMap[norm]) {
    return { category: bucket.exactMap[norm], matched: true };
  }
  if (norm.length >= 2) {
    for (var i = 0; i < bucket.entries.length; i++) {
      const entry = bucket.entries[i];
      if (entry.key.length < 2) continue;
      if (norm.indexOf(entry.key) !== -1 || entry.key.indexOf(norm) !== -1) {
        return { category: entry.category, matched: true };
      }
    }
  }
  return { category: fallback, matched: false };
}

function parseNonNegativeAmount_(value) {
  if (value === '' || value === null || value === undefined) return -1;
  var raw = value;
  if (typeof raw === 'string') {
    raw = raw
      .replace(/^\s*(?:NT\$|TWD|NTD|\$|¥|￥)\s*/i, '')
      .replace(/,/g, '')
      .trim();
    if (!raw) return -1;
  }
  const n = Number(raw);
  if (!Number.isFinite(n)) return -1;
  const rounded = Math.round(n);
  return rounded >= 0 ? rounded : -1;
}

function handleUpdate_(sheet, payload, syncTime) {
  const tx = (payload && payload.transaction) || {};
  const id = String(tx.id || '').trim();
  const amount = parseNonNegativeAmount_(tx.amount);
  if (!id || amount < 0) {
    return {
      ok: false,
      error: 'INVALID_TRANSACTION',
      message: '更新資料缺少有效 ID 或非負整數金額',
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

  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || 'Asia/Taipei';
  const oldDate = normalizeDateCell_(sheet.getRange(rowIndex, 2, 1, 1).getValue(), tz);
  const newDate = String(tx.date || '').trim();

  sheet.getRange(rowIndex, 2, 1, HEADERS.length - 1).setValues([
    buildTransactionRowCells_(tx, amount, syncTime),
  ]);
  bumpTxCacheVersion_([oldDate, newDate]);

  return {
    ok: true,
    action: 'update',
    id: id,
    syncTime: syncTime,
  };
}

function buildTransactionRowCells_(tx, amount, syncTime) {
  return [
    sanitizeCell_(String(tx.date || '')),
    sanitizeCell_(tx.type === '收入' ? '收入' : '支出'),
    sanitizeCell_(String(tx.category || '固定與其他')),
    amount,
    sanitizeCell_(String(tx.paymentMethod || '現金')),
    sanitizeCell_(String(tx.note || '')),
    syncTime,
    sanitizeCell_(String(tx.merchant || '').trim()),
    sanitizeCell_(normalizeLedgerValue_(tx.ledger)),
  ];
}

function normalizeCellValue_(cell) {
  return String(cell || '')
    .replace(/^'(?=[=+\-@])/, '')
    .trim();
}

function normalizeLedgerValue_(raw) {
  const clean = normalizeCellValue_(raw).slice(0, 30);
  if (!clean || clean === LEGACY_DAILY_LEDGER_NAME) return DEFAULT_LEDGER_NAME;
  return clean;
}

function sanitizeLedgersList_(list) {
  const result = [DEFAULT_LEDGER_NAME];
  const seen = {};
  seen[DEFAULT_LEDGER_NAME] = true;
  if (!Array.isArray(list)) return result;
  for (var i = 0; i < list.length; i++) {
    const clean = normalizeLedgerValue_(list[i]);
    if (!clean || seen[clean]) continue;
    seen[clean] = true;
    result.push(clean);
  }
  return result;
}

function handleBulkRename_(sheet, payload, syncTime) {
  const kind = String((payload && payload.kind) || '').trim();
  const oldName = String((payload && payload.oldName) || '').trim();
  const newName = String((payload && payload.newName) || '').trim();

  const targetColMap = {
    ledgers: 10,
    expenseCategories: 4,
    incomeCategories: 4,
    paymentMethods: 6,
    merchants: 9,
  };
  const targetCol = targetColMap[kind];
  if (!targetCol || !oldName || !newName) {
    return {
      ok: false,
      error: 'INVALID_RENAME',
      message: '缺少有效的更名項目類型或名稱',
    };
  }
  if (
    kind === 'ledgers' &&
    (oldName === DEFAULT_LEDGER_NAME ||
      oldName === LEGACY_DAILY_LEDGER_NAME ||
      newName === LEGACY_DAILY_LEDGER_NAME)
  ) {
    return {
      ok: false,
      error: 'INVALID_RENAME',
      message: '系統保留帳本名稱不可更名或衝突',
    };
  }
  if (oldName === newName) {
    return {
      ok: true,
      action: 'bulkRename',
      kind: kind,
      oldName: oldName,
      newName: newName,
      updatedCount: 0,
      syncTime: syncTime,
    };
  }

  const lastRow = sheet.getLastRow();
  let updatedCount = 0;
  if (lastRow > 1) {
    const numRows = lastRow - 1;
    const rows = sheet.getRange(2, 1, numRows, HEADERS.length).getValues();
    const colIdx = targetCol - 1;
    const colOut = [];
    const syncOut = [];
    const safeNewName = sanitizeCell_(newName);

    for (var i = 0; i < rows.length; i++) {
      const row = rows[i];
      const txType = normalizeCellValue_(row[2]);
      const currentVal =
        kind === 'ledgers'
          ? normalizeLedgerValue_(row[colIdx])
          : normalizeCellValue_(row[colIdx]);
      const typeMatches =
        kind === 'expenseCategories'
          ? txType !== '收入'
          : kind === 'incomeCategories'
          ? txType === '收入'
          : true;

      if (typeMatches && currentVal === oldName) {
        colOut.push([safeNewName]);
        syncOut.push([syncTime]);
        updatedCount++;
      } else {
        const preserved =
          typeof row[colIdx] === 'string' ? sanitizeCell_(row[colIdx]) : row[colIdx];
        colOut.push([preserved]);
        syncOut.push([row[7]]);
      }
    }

    if (updatedCount > 0) {
      let wroteAny = false;
      try {
        wroteAny = true;
        sheet.getRange(2, targetCol, numRows, 1).setValues(colOut);
        sheet.getRange(2, 8, numRows, 1).setValues(syncOut);
      } finally {
        if (wroteAny) bumpTxCacheVersion_();
      }
    }
  }

  return {
    ok: true,
    action: 'bulkRename',
    kind: kind,
    oldName: oldName,
    newName: newName,
    updatedCount: updatedCount,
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

  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || 'Asia/Taipei';
  const oldDate = normalizeDateCell_(sheet.getRange(rowIndex, 2, 1, 1).getValue(), tz);
  sheet.deleteRow(rowIndex);
  bumpTxCacheVersion_(oldDate ? [oldDate] : null);
  return {
    ok: true,
    action: 'delete',
    id: id,
  };
}

function applyContiguousRowUpdates_(sheet, pendingUpdates) {
  if (!Array.isArray(pendingUpdates) || pendingUpdates.length === 0) return 0;
  // 若同一列在同一批次重複更新，採最後一次寫入（Last-Write-Wins）
  const byRow = {};
  for (var i = 0; i < pendingUpdates.length; i++) {
    const entry = pendingUpdates[i];
    if (!entry || !(entry.row >= 2) || !Array.isArray(entry.cells)) continue;
    byRow[entry.row] = entry.cells;
  }
  const rows = Object.keys(byRow)
    .map(function (k) {
      return Number(k);
    })
    .sort(function (a, b) {
      return a - b;
    });
  if (rows.length === 0) return 0;

  var writeCalls = 0;
  var idx = 0;
  while (idx < rows.length) {
    var runStart = rows[idx];
    var runValues = [byRow[runStart]];
    while (idx + 1 < rows.length && rows[idx + 1] === runStart + runValues.length) {
      idx += 1;
      runValues.push(byRow[rows[idx]]);
    }
    sheet.getRange(runStart, 2, runValues.length, HEADERS.length - 1).setValues(runValues);
    writeCalls += 1;
    idx += 1;
  }
  return writeCalls;
}

function handleBatchMutations_(sheet, payload, syncTime) {
  const updates = Array.isArray(payload && payload.updates) ? payload.updates : [];
  const deleteIds = Array.isArray(payload && payload.deleteIds) ? payload.deleteIds : [];
  const updatedIds = [];
  const deletedIds = [];
  const notFoundUpdateIds = [];
  const notFoundDeleteIds = [];
  const invalidIds = [];

  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || 'Asia/Taipei';
  const lastRow = sheet.getLastRow();
  const rowById = {};
  const oldDateByRow = {};
  if (lastRow > 1) {
    const idDateValues = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
    for (var i = 0; i < idDateValues.length; i++) {
      const cellVal = String(idDateValues[i][0] || '').trim();
      if (!cellVal) continue;
      const rowNum = i + 2;
      const unescaped = cellVal.replace(/^'(?=[=+\-@])/, '');
      if (!(cellVal in rowById)) rowById[cellVal] = rowNum;
      if (!(unescaped in rowById)) rowById[unescaped] = rowNum;
      oldDateByRow[rowNum] = normalizeDateCell_(idDateValues[i][1], tz);
    }
  }

  let anyMutated = false;
  const affectedDates = [];
  try {
    const pendingRowUpdates = [];
    for (var u = 0; u < updates.length; u++) {
      const tx = updates[u] || {};
      const id = String(tx.id || '').trim();
      const amount = parseNonNegativeAmount_(tx.amount);
      if (!id || amount < 0) {
        if (id) invalidIds.push(id);
        continue;
      }
      const targetRow = rowById[id] || rowById[sanitizeCell_(id)] || -1;
      if (targetRow === -1) {
        notFoundUpdateIds.push(id);
        continue;
      }
      pendingRowUpdates.push({
        row: targetRow,
        cells: buildTransactionRowCells_(tx, amount, syncTime),
      });
      if (oldDateByRow[targetRow]) affectedDates.push(oldDateByRow[targetRow]);
      if (tx.date) affectedDates.push(String(tx.date).trim());
      updatedIds.push(id);
    }
    if (pendingRowUpdates.length > 0) {
      anyMutated = true;
      applyContiguousRowUpdates_(sheet, pendingRowUpdates);
    }

    const rowsToDelete = [];
    const seenDeleteRows = {};
    for (var d = 0; d < deleteIds.length; d++) {
      const delId = String(deleteIds[d] || '').trim();
      if (!delId) continue;
      const delRow = rowById[delId] || rowById[sanitizeCell_(delId)] || -1;
      if (delRow === -1) {
        notFoundDeleteIds.push(delId);
        continue;
      }
      deletedIds.push(delId);
      if (oldDateByRow[delRow]) affectedDates.push(oldDateByRow[delRow]);
      if (!seenDeleteRows[delRow]) {
        seenDeleteRows[delRow] = true;
        rowsToDelete.push(delRow);
      }
    }

    // 由大到小合併連續列呼叫 deleteRows，減少 RPC 並避免上方列號位移
    rowsToDelete.sort(function (a, b) {
      return b - a;
    });
    var r = 0;
    while (r < rowsToDelete.length) {
      var runEnd = rowsToDelete[r];
      var runStart = runEnd;
      while (r + 1 < rowsToDelete.length && rowsToDelete[r + 1] === runStart - 1) {
        r += 1;
        runStart = rowsToDelete[r];
      }
      anyMutated = true;
      sheet.deleteRows(runStart, runEnd - runStart + 1);
      r += 1;
    }
  } finally {
    if (anyMutated) {
      bumpTxCacheVersion_(affectedDates.length > 0 ? affectedDates : null);
    }
  }

  return {
    ok: true,
    action: 'batchMutations',
    updatedIds: updatedIds,
    deletedIds: deletedIds,
    notFoundUpdateIds: notFoundUpdateIds,
    notFoundDeleteIds: notFoundDeleteIds,
    invalidIds: invalidIds,
    syncTime: syncTime,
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
  } else {
    if (sheet.getMaxColumns() < HEADERS.length) {
      sheet.insertColumnsAfter(sheet.getMaxColumns(), HEADERS.length - sheet.getMaxColumns());
    }
    const headerRow = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
    if (!String(headerRow[8] || '').trim()) {
      sheet.getRange(1, 9).setValue(HEADERS[8]);
    }
    if (!String(headerRow[9] || '').trim()) {
      sheet.getRange(1, 10).setValue(HEADERS[9]);
    }
  }
  return sheet;
}

function ensureSettingsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SETTINGS_SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, SETTINGS_HEADERS.length).setValues([SETTINGS_HEADERS]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sanitizeCatalogList_(list) {
  if (!Array.isArray(list)) return null;
  const seen = {};
  const result = [];
  for (var i = 0; i < list.length; i++) {
    const item = String(list[i] || '').trim().slice(0, 30);
    if (!item || seen[item]) continue;
    seen[item] = true;
    result.push(item);
  }
  return result.length > 0 ? result : null;
}

function sanitizeMerchantList_(list, maxItems) {
  if (!Array.isArray(list)) return [];
  const limit = Number(maxItems) > 0 ? Math.floor(Number(maxItems)) : MAX_CATALOG_MERCHANTS;
  const seen = {};
  const result = [];
  for (var i = 0; i < list.length; i++) {
    const item = String(list[i] || '').trim().slice(0, 60);
    if (!item || seen[item]) continue;
    seen[item] = true;
    result.push(item);
    if (result.length >= limit) break;
  }
  return result;
}

function sanitizeMerchantNotesMap_(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result = {};
  const keys = Object.keys(raw);
  var keyCount = 0;
  for (var i = 0; i < keys.length; i++) {
    if (keyCount >= MAX_MERCHANT_NOTE_KEYS) break;
    const merchant = String(keys[i] || '').trim().slice(0, 60);
    if (!merchant) continue;
    const rawList = raw[keys[i]];
    if (!Array.isArray(rawList)) continue;
    const seen = Object.create(null);
    const cleaned = [];
    for (var j = 0; j < rawList.length; j++) {
      const note = String(rawList[j] || '').trim().slice(0, 200);
      if (!note || Object.prototype.hasOwnProperty.call(seen, note)) continue;
      seen[note] = true;
      cleaned.push(note);
      if (cleaned.length >= MAX_NOTES_PER_MERCHANT) break;
    }
    if (cleaned.length > 0) {
      result[merchant] = cleaned;
      keyCount += 1;
    }
  }
  return result;
}

function sanitizeRecurringRules_(list) {
  if (!Array.isArray(list)) return [];
  const seen = Object.create(null);
  const result = [];
  for (var i = 0; i < list.length; i++) {
    const raw = list[i];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const id = String(raw.id || '').trim().slice(0, 64);
    if (!id || Object.prototype.hasOwnProperty.call(seen, id)) continue;
    seen[id] = true;
    const type = String(raw.type || '') === '收入' ? '收入' : '支出';
    const frequency = String(raw.frequency || '') === 'yearly' ? 'yearly' : 'monthly';
    const monthOfYear = Math.max(1, Math.min(12, Math.trunc(Number(raw.monthOfYear) || 1)));
    const dayOfMonth = Math.max(1, Math.min(31, Math.trunc(Number(raw.dayOfMonth) || 1)));
    const amount = Math.max(1, Math.round(Number(raw.amount) || 0));
    const startDateRaw = String(raw.startDate || '').trim();
    const startDate = /^\d{4}-\d{2}-\d{2}$/.test(startDateRaw) ? startDateRaw : '';
    result.push({
      id: id,
      type: type,
      amount: amount,
      category: String(raw.category || (type === '收入' ? '薪資' : '固定與其他')).trim().slice(0, 30),
      paymentMethod: String(raw.paymentMethod || '現金').trim().slice(0, 30),
      ledger: normalizeLedgerValue_(raw.ledger),
      merchant: String(raw.merchant || '').trim().slice(0, 60),
      note: String(raw.note || '').trim().slice(0, 200),
      frequency: frequency,
      monthOfYear: monthOfYear,
      dayOfMonth: dayOfMonth,
      startDate: startDate,
      enabled: raw.enabled !== false,
      createdAt: String(raw.createdAt || ''),
    });
  }
  return result;
}

function sanitizeSkippedRecurringIds_(list) {
  if (!Array.isArray(list)) return [];
  const seen = Object.create(null);
  const result = [];
  for (var i = 0; i < list.length; i++) {
    const clean = String(list[i] || '').trim().slice(0, 120);
    if (!clean || clean.indexOf('rec_') !== 0 || Object.prototype.hasOwnProperty.call(seen, clean)) {
      continue;
    }
    seen[clean] = true;
    result.push(clean);
  }
  return result.length > 500 ? result.slice(result.length - 500) : result;
}

function sanitizeBudgetSnapshot_(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { monthlyTotal: 0, categories: {} };
  }
  const monthlyTotal = Math.max(0, Math.round(Number(raw.monthlyTotal) || 0));
  const categories = {};
  if (raw.categories && typeof raw.categories === 'object' && !Array.isArray(raw.categories)) {
    const catKeys = Object.keys(raw.categories);
    for (var j = 0; j < catKeys.length; j++) {
      const catName = String(catKeys[j] || '').trim().slice(0, 30);
      const amt = Math.max(0, Math.round(Number(raw.categories[catKeys[j]]) || 0));
      if (catName && amt > 0) categories[catName] = amt;
    }
  }
  return { monthlyTotal: monthlyTotal, categories: categories };
}

function sanitizeBudgetsMap_(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result = {};
  const ledgerKeys = Object.keys(raw);
  for (var i = 0; i < ledgerKeys.length; i++) {
    const ledgerName = String(ledgerKeys[i] || '').trim().slice(0, 30);
    if (!ledgerName) continue;
    const entry = raw[ledgerKeys[i]];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;

    // New per-month schema: { months: { 'YYYY-MM': snapshot }, futureDefault: { effectiveFrom, ... } | null }
    if ((entry.months && typeof entry.months === 'object') || 'futureDefault' in entry) {
      const months = {};
      if (entry.months && typeof entry.months === 'object' && !Array.isArray(entry.months)) {
        const mKeys = Object.keys(entry.months);
        for (var k = 0; k < mKeys.length; k++) {
          const mk = String(mKeys[k] || '').trim();
          if (!/^\d{4}-\d{2}$/.test(mk)) continue;
          months[mk] = sanitizeBudgetSnapshot_(entry.months[mKeys[k]]);
        }
      }
      var futureDefault = null;
      if (entry.futureDefault && typeof entry.futureDefault === 'object' && !Array.isArray(entry.futureDefault)) {
        const eff = String(entry.futureDefault.effectiveFrom || '').trim();
        if (/^\d{4}-\d{2}$/.test(eff)) {
          const snap = sanitizeBudgetSnapshot_(entry.futureDefault);
          if (snap.monthlyTotal > 0 || Object.keys(snap.categories).length > 0) {
            futureDefault = {
              effectiveFrom: eff,
              monthlyTotal: snap.monthlyTotal,
              categories: snap.categories,
            };
          }
        }
      }
      if (Object.keys(months).length > 0 || futureDefault) {
        result[ledgerName] = { months: months, futureDefault: futureDefault };
      }
      continue;
    }

    // Legacy flat schema preserved as-is for backward compatibility
    const snap = sanitizeBudgetSnapshot_(entry);
    if (snap.monthlyTotal > 0 || Object.keys(snap.categories).length > 0) {
      result[ledgerName] = snap;
    }
  }
  return result;
}

const MAX_QUICK_TEMPLATES = 12;

function sanitizeQuickTemplates_(list) {
  if (!Array.isArray(list)) return [];
  const seen = {};
  const result = [];
  for (var i = 0; i < list.length; i++) {
    const raw = list[i];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const category = String(raw.category || '').trim().slice(0, 40);
    const merchant = String(raw.merchant || '').trim().slice(0, 60);
    const note = String(raw.note || '').trim().slice(0, 200);
    const fallbackName = merchant || note.split('\n')[0] || category;
    const name = String(raw.name || '').trim() || fallbackName;
    if (!name || !category) continue;
    const id = String(raw.id || '').trim().slice(0, 80) || 'tpl_' + i + '_' + new Date().getTime();
    if (seen[id]) continue;
    seen[id] = true;
    const type = raw.type === '收入' ? '收入' : '支出';
    const ledger = normalizeLedgerValue_(raw.ledger);
    const paymentMethod = String(raw.paymentMethod || '').trim().slice(0, 40) || '現金';
    const amount = Math.max(0, Math.round(Number(raw.amount) || 0));
    result.push({
      id: id,
      name: name.slice(0, 40),
      type: type,
      ledger: ledger,
      category: category,
      paymentMethod: paymentMethod,
      merchant: merchant,
      note: note,
      amount: amount,
    });
    if (result.length >= MAX_QUICK_TEMPLATES) break;
  }
  return result;
}

const SETTINGS_KEYS = {
  catalogs: 'catalogs',
  merchantNotes: 'merchantNotes',
  recurring: 'recurring',
  budgets: 'budgets',
};

function sanitizeCategoryVisualsMap_(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result = {};
  const keys = Object.keys(raw);
  for (var i = 0; i < keys.length && Object.keys(result).length < 80; i++) {
    const key = String(keys[i] || '').trim().slice(0, 30);
    const entry = raw[keys[i]];
    if (!key || !entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const clean = {};
    const iconId = String(entry.icon || '').trim();
    if (/^[a-z0-9_-]{1,24}$/.test(iconId)) clean.icon = iconId;
    const rawColor = String(entry.color || '').trim();
    if (/^(?:[1-9]|1[0-2])$/.test(rawColor)) {
      clean.color = rawColor;
    } else if (/^#[0-9a-fA-F]{6}$/.test(rawColor)) {
      clean.color = rawColor.toUpperCase();
    }
    if (clean.icon || clean.color) {
      result[key] = clean;
    }
  }
  return result;
}

function readSettingsCatalogs_(options) {
  const bypassCache = Boolean(options && options.bypassCache);
  if (!bypassCache) {
    const cached = readCachedSettingsCatalogs_();
    if (cached !== undefined) return cached;
  }

  const verBefore = getSettingsCacheVersion_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
  if (!sheet || sheet.getLastRow() <= 1) {
    writeCachedSettingsCatalogs_(null, verBefore);
    return null;
  }

  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, SETTINGS_HEADERS.length).getValues();
  const byKey = {};
  for (var i = 0; i < rows.length; i++) {
    const key = String(rows[i][0] || '').trim();
    if (!key || (key in byKey)) continue;
    try {
      const parsed = JSON.parse(String(rows[i][1] || ''));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        byKey[key] = { parsed: parsed, updatedAt: String(rows[i][2] || '') };
      }
    } catch (_) {
      // 略過無法解析的列，避免單列損毀影響其他設定
    }
  }

  const catalogRow = byKey[SETTINGS_KEYS.catalogs];
  if (!catalogRow) {
    writeCachedSettingsCatalogs_(null, verBefore);
    return null;
  }
  const parsedCatalog = catalogRow.parsed;
  const notesSource = byKey[SETTINGS_KEYS.merchantNotes]
    ? byKey[SETTINGS_KEYS.merchantNotes].parsed
    : parsedCatalog;
  const recurringSource = byKey[SETTINGS_KEYS.recurring]
    ? byKey[SETTINGS_KEYS.recurring].parsed
    : parsedCatalog;
  const budgetsSource = byKey[SETTINGS_KEYS.budgets]
    ? byKey[SETTINGS_KEYS.budgets].parsed
    : parsedCatalog.budgets;

  const ledgers = sanitizeLedgersList_(parsedCatalog.ledgers);
  const result = {
    ledgers: ledgers,
    legacyLedger: DEFAULT_LEDGER_NAME,
    expenseCategories: sanitizeCatalogList_(parsedCatalog.expenseCategories),
    incomeCategories: sanitizeCatalogList_(parsedCatalog.incomeCategories),
    paymentMethods: sanitizeCatalogList_(parsedCatalog.paymentMethods),
    merchants: sanitizeMerchantList_(parsedCatalog.merchants, MAX_CATALOG_MERCHANTS),
    hiddenMerchants: sanitizeMerchantList_(parsedCatalog.hiddenMerchants, MAX_HIDDEN_MERCHANTS),
    merchantNotes: sanitizeMerchantNotesMap_(notesSource.merchantNotes),
    hiddenMerchantNotes: sanitizeMerchantNotesMap_(notesSource.hiddenMerchantNotes),
    recurringRules: sanitizeRecurringRules_(recurringSource.recurringRules),
    skippedRecurringIds: sanitizeSkippedRecurringIds_(recurringSource.skippedRecurringIds),
    budgets: sanitizeBudgetsMap_(budgetsSource),
    quickTemplates: sanitizeQuickTemplates_(parsedCatalog.quickTemplates),
    categoryVisuals: sanitizeCategoryVisualsMap_(parsedCatalog.categoryVisuals),
    updatedAt: String(parsedCatalog.updatedAt || catalogRow.updatedAt || ''),
  };
  writeCachedSettingsCatalogs_(result, verBefore);
  return result;
}

function upsertSettingsRows_(sheet, entries, syncTime) {
  const serialized = [];
  for (var s = 0; s < entries.length; s++) {
    const entry = entries[s];
    const json = JSON.stringify(entry.value);
    if (json.length > SETTINGS_MAX_CELL_CHARS) {
      return {
        ok: false,
        error: 'SETTINGS_CELL_LIMIT',
        key: entry.key,
        length: json.length,
        message: '設定欄位 ' + entry.key + ' 長度超過試算表單格上限（' + json.length + ' / ' + SETTINGS_MAX_CELL_CHARS + ' 字元）',
      };
    }
    serialized.push({ key: entry.key, rowValues: [entry.key, json, syncTime] });
  }

  const lastRow = sheet.getLastRow();
  const rowByKey = {};
  if (lastRow > 1) {
    const keys = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < keys.length; i++) {
      const k = String(keys[i][0] || '').trim();
      if (k && !(k in rowByKey)) {
        rowByKey[k] = i + 2;
      }
    }
  }

  const toAppend = [];
  let wroteAny = false;
  try {
    for (var j = 0; j < serialized.length; j++) {
      const item = serialized[j];
      const targetRow = rowByKey[item.key];
      if (targetRow) {
        wroteAny = true;
        sheet.getRange(targetRow, 1, 1, SETTINGS_HEADERS.length).setValues([item.rowValues]);
      } else {
        toAppend.push(item.rowValues);
      }
    }

    if (toAppend.length > 0) {
      wroteAny = true;
      const startRow = sheet.getLastRow() + 1;
      sheet.getRange(startRow, 1, toAppend.length, SETTINGS_HEADERS.length).setValues(toAppend);
    }
  } finally {
    if (wroteAny) {
      bumpSettingsCacheVersion_();
      clearCachedSettingsCatalogs_();
    }
  }
  return { ok: true };
}

function handleSaveSettings_(payload, syncTime) {
  const incoming = (payload && payload.catalogs) || {};
  const existing = readSettingsCatalogs_({ bypassCache: true }) || {};
  const baseUpdatedAt = String((payload && payload.baseUpdatedAt) || '').trim();
  const force = Boolean(payload && payload.force);
  const existingUpdatedAt = String(existing.updatedAt || '').trim();
  if (!force && baseUpdatedAt && existingUpdatedAt && existingUpdatedAt > baseUpdatedAt) {
    return {
      ok: false,
      error: 'SETTINGS_CONFLICT',
      message: '雲端設定已有較新版本',
      serverUpdatedAt: existingUpdatedAt,
      catalogs: existing,
    };
  }
  const ledgers = sanitizeLedgersList_(incoming.ledgers);
  const legacyLedger = DEFAULT_LEDGER_NAME;
  const expenseCategories = sanitizeCatalogList_(incoming.expenseCategories);
  const incomeCategories = sanitizeCatalogList_(incoming.incomeCategories);
  const paymentMethods = sanitizeCatalogList_(incoming.paymentMethods);
  const merchants = sanitizeMerchantList_(incoming.merchants, MAX_CATALOG_MERCHANTS);
  const hiddenMerchants = sanitizeMerchantList_(incoming.hiddenMerchants, MAX_HIDDEN_MERCHANTS);
  const merchantNotes =
    incoming.merchantNotes && typeof incoming.merchantNotes === 'object' && !Array.isArray(incoming.merchantNotes)
      ? sanitizeMerchantNotesMap_(incoming.merchantNotes)
      : sanitizeMerchantNotesMap_(existing.merchantNotes);
  const hiddenMerchantNotes =
    incoming.hiddenMerchantNotes &&
    typeof incoming.hiddenMerchantNotes === 'object' &&
    !Array.isArray(incoming.hiddenMerchantNotes)
      ? sanitizeMerchantNotesMap_(incoming.hiddenMerchantNotes)
      : sanitizeMerchantNotesMap_(existing.hiddenMerchantNotes);
  const recurringRules = Array.isArray(incoming.recurringRules)
    ? sanitizeRecurringRules_(incoming.recurringRules)
    : sanitizeRecurringRules_(existing.recurringRules);
  const existingSkipped = Array.isArray(existing.skippedRecurringIds)
    ? existing.skippedRecurringIds
    : [];
  const skippedRecurringIds = Array.isArray(incoming.skippedRecurringIds)
    ? sanitizeSkippedRecurringIds_(existingSkipped.concat(incoming.skippedRecurringIds))
    : sanitizeSkippedRecurringIds_(existingSkipped);
  const budgets =
    incoming.budgets && typeof incoming.budgets === 'object' && !Array.isArray(incoming.budgets)
      ? sanitizeBudgetsMap_(incoming.budgets)
      : sanitizeBudgetsMap_(existing.budgets);
  const quickTemplates = Array.isArray(incoming.quickTemplates)
    ? sanitizeQuickTemplates_(incoming.quickTemplates)
    : sanitizeQuickTemplates_(existing.quickTemplates);
  const categoryVisuals =
    incoming.categoryVisuals &&
    typeof incoming.categoryVisuals === 'object' &&
    !Array.isArray(incoming.categoryVisuals)
      ? sanitizeCategoryVisualsMap_(incoming.categoryVisuals)
      : sanitizeCategoryVisualsMap_(existing.categoryVisuals);
  if (!expenseCategories || !incomeCategories || !paymentMethods) {
    return {
      ok: false,
      error: 'INVALID_CATALOGS',
      message: '支出分類、收入分類與支付方式皆須至少保留 1 個有效項目',
    };
  }

  const sheet = ensureSettingsSheet_();
  const updatedAt = String(incoming.updatedAt || new Date().toISOString());

  // 拆分為 4 個獨立 Key，各自享有 Google Sheets 單格 50,000 字元上限，並先驗證字元數再寫入
  const upsertRes = upsertSettingsRows_(
    sheet,
    [
      {
        key: SETTINGS_KEYS.catalogs,
        value: {
          ledgers: ledgers,
          legacyLedger: legacyLedger,
          expenseCategories: expenseCategories,
          incomeCategories: incomeCategories,
          paymentMethods: paymentMethods,
          merchants: merchants,
          hiddenMerchants: hiddenMerchants,
          quickTemplates: quickTemplates,
          categoryVisuals: categoryVisuals,
          updatedAt: updatedAt,
        },
      },
      {
        key: SETTINGS_KEYS.merchantNotes,
        value: {
          merchantNotes: merchantNotes,
          hiddenMerchantNotes: hiddenMerchantNotes,
        },
      },
      {
        key: SETTINGS_KEYS.recurring,
        value: {
          recurringRules: recurringRules,
          skippedRecurringIds: skippedRecurringIds,
        },
      },
      {
        key: SETTINGS_KEYS.budgets,
        value: budgets,
      },
    ],
    syncTime,
  );
  if (!upsertRes.ok) {
    return upsertRes;
  }

  return {
    ok: true,
    action: 'saveSettings',
    updatedAt: updatedAt,
  };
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
 * 依日期前綴（YYYY-MM 或 YYYY）讀取試算表明細。
 */
function readTransactionsByDatePrefix_(sheet, datePrefix, options) {
  const skipCache = Boolean(options && options.skipCache);
  if (!skipCache) {
    const cached = readCachedTransactionsByPrefix_(datePrefix);
    if (cached !== null) return cached;
  }

  const verBefore = getPeriodCacheVersion_(datePrefix);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    writeCachedTransactionsByPrefix_(datePrefix, [], verBefore);
    return [];
  }

  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || 'Asia/Taipei';
  const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const result = [];
  const prefixLen = datePrefix.length;

  for (var i = 0; i < rows.length; i++) {
    const row = rows[i];
    const id = String(row[0] || '').trim();
    if (!id) continue;

    const dateStr = normalizeDateCell_(row[1], tz);
    if (dateStr.slice(0, prefixLen) !== datePrefix) continue;

    result.push({
      id: id,
      date: dateStr,
      type: String(row[2] || '支出').trim() === '收入' ? '收入' : '支出',
      category: normalizeCellValue_(row[3] || '固定與其他') || '固定與其他',
      amount: Math.round(Number(row[4]) || 0),
      paymentMethod: normalizeCellValue_(row[5] || '現金') || '現金',
      note: normalizeCellValue_(row[6] || ''),
      syncedAt: normalizeTimestampCell_(row[7], tz),
      merchant: normalizeCellValue_(row[8] || ''),
      ledger: normalizeLedgerValue_(row[9]),
    });
  }

  writeCachedTransactionsByPrefix_(datePrefix, result, verBefore);
  return result;
}

/**
 * 依指定月份（YYYY-MM）讀取試算表明細。
 */
function readMonthTransactions_(sheet, month, options) {
  return readTransactionsByDatePrefix_(sheet, month, options);
}

/**
 * 依指定年份（YYYY）讀取試算表全年明細。
 */
function readYearTransactions_(sheet, year, options) {
  return readTransactionsByDatePrefix_(sheet, year, options);
}

/**
 * 全工作表多關鍵字 AND 搜尋（比對店家、備註、分類、付款方式、帳本、日期與金額）。
 */
function searchTransactions_(sheet, rawQuery, limit) {
  const cleanQuery = String(rawQuery || '').trim().toLowerCase();
  if (!cleanQuery) {
    return { transactions: [], totalMatched: 0, truncated: false };
  }
  const tokens = cleanQuery.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return { transactions: [], totalMatched: 0, truncated: false };
  }

  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return { transactions: [], totalMatched: 0, truncated: false };
  }

  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || 'Asia/Taipei';
  const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const matches = [];

  for (var i = 0; i < rows.length; i++) {
    const row = rows[i];
    const id = String(row[0] || '').trim();
    if (!id) continue;

    const dateStr = normalizeDateCell_(row[1], tz);
    const type = String(row[2] || '支出').trim() === '收入' ? '收入' : '支出';
    const category = normalizeCellValue_(row[3] || '固定與其他') || '固定與其他';
    const amount = Math.round(Number(row[4]) || 0);
    const paymentMethod = normalizeCellValue_(row[5] || '現金') || '現金';
    const note = normalizeCellValue_(row[6] || '');
    const syncedAt = normalizeTimestampCell_(row[7], tz);
    const merchant = normalizeCellValue_(row[8] || '');
    const ledger = normalizeLedgerValue_(row[9]);

    const amountStr = String(amount);
    const haystack = [merchant, note, category, paymentMethod, ledger, dateStr, type, amountStr]
      .join(' ')
      .toLowerCase();

    let allMatch = true;
    for (var t = 0; t < tokens.length; t++) {
      const tok = tokens[t];
      if (haystack.indexOf(tok) !== -1) continue;
      const numericTok = tok.replace(/^(?:nt\$?|[$＄])/i, '').replace(/[,，\s]/g, '');
      if (/^\d+$/.test(numericTok) && amountStr.indexOf(numericTok) !== -1) continue;
      allMatch = false;
      break;
    }
    if (!allMatch) continue;

    matches.push({
      id: id,
      date: dateStr,
      type: type,
      category: category,
      amount: amount,
      paymentMethod: paymentMethod,
      note: note,
      syncedAt: syncedAt,
      merchant: merchant,
      ledger: ledger,
    });
  }

  matches.sort(function (a, b) {
    const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
    if (dateCmp !== 0) return dateCmp;
    return String(b.syncedAt || '').localeCompare(String(a.syncedAt || ''));
  });

  const maxItems = Math.max(1, Math.min(300, Number(limit) || 200));
  const totalMatched = matches.length;
  return {
    transactions: matches.slice(0, maxItems),
    totalMatched: totalMatched,
    truncated: totalMatched > maxItems,
  };
}

function countLedgerTransactions_(sheet, targetLedger) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return 0;

  const target = normalizeLedgerValue_(targetLedger);
  const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  let count = 0;

  for (var i = 0; i < rows.length; i++) {
    const id = String(rows[i][0] || '').trim();
    if (!id) continue;
    const rowLedger = normalizeLedgerValue_(rows[i][9]);
    if (rowLedger === target) count++;
  }

  return count;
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
