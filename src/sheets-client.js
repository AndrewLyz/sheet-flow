/**
 * SheetFlow — Google Drive API v3 + Google Sheets API v4 直接呼叫模組
 *
 * 負責：
 * 1. Drive API 搜尋/偵測「SheetFlow 記帳本」（drive.file）與 modifiedTime SWR 檢查
 * 2. Sheets API 自動建表、ensureSchema() 自動建立缺少分頁與右側補齊缺少標題列
 * 3. 嚴格以第 1 列標題名稱對應讀寫 Transactions 與 Settings，絕不寫死欄索引
 */

import {
  DEFAULT_SPREADSHEET_TITLE,
  SHEET_SCHEMA,
  buildHeaderIndexMap,
  buildSpreadsheetUrl,
  columnIndexToA1,
  computeMissingSchemaColumns,
  parseRowByHeader,
  serializeRecordByHeader,
} from './config/sheetSchema.js';

export const MAX_SETTINGS_CELL_CHARS = 49500;
const DRIVE_FILES_API = 'https://www.googleapis.com/drive/v3/files';
const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

function quoteSheetTitle(title) {
  return `'${String(title || '').replace(/'/g, "''")}'`;
}

function escapeDriveQueryLiteral(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'");
}

function buildContiguousRangesDesc(rowNumbers = []) {
  const uniqueDesc = Array.from(
    new Set(
      rowNumbers
        .map((n) => Math.floor(Number(n)))
        .filter((n) => Number.isFinite(n) && n >= 2),
    ),
  ).sort((a, b) => b - a);

  const runs = [];
  for (const row of uniqueDesc) {
    const last = runs[runs.length - 1];
    if (last && row === last.startRow - 1) {
      last.startRow = row;
    } else {
      runs.push({ startRow: row, endRow: row });
    }
  }
  return runs;
}

export function createSheetsClient({
  getAccessToken = () => '',
  refreshAccessToken = null,
  onUnauthorized = () => {},
  fetchImpl = (...args) => globalThis.fetch(...args),
  timeoutMs = 15000,
  writeTimeoutMs = 25000,
} = {}) {
  async function googleFetchJson(
    url,
    options = {},
    { isWrite = false, signal = null, _retried = false } = {},
  ) {
    let token = getAccessToken();
    if (!token && typeof refreshAccessToken === 'function') {
      const refRes = await refreshAccessToken();
      if (refRes && refRes.ok && refRes.accessToken) {
        token = refRes.accessToken;
      } else if (refRes && (refRes.offline || refRes.retryable)) {
        return refRes;
      }
    }
    if (!token) {
      return {
        ok: false,
        status: 401,
        error: 'UNAUTHORIZED',
        needsReauth: true,
        message: '尚未授權或授權已過期，請重新連結 Google 帳號',
      };
    }

    if (signal?.aborted) {
      return { ok: false, aborted: true };
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timedOut = false;
    let abortedByCaller = false;
    let timer = null;

    const onExternalAbort = () => {
      abortedByCaller = true;
      if (controller) controller.abort();
    };
    if (signal && controller) {
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }
    const effectiveTimeout = isWrite ? writeTimeoutMs : timeoutMs;
    if (controller && effectiveTimeout > 0) {
      timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, effectiveTimeout);
    }

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      };
      const res = await fetchImpl(url, {
        ...options,
        headers,
        signal: controller ? controller.signal : undefined,
      });
      const text = await res.text();
      let payload = null;
      if (text) {
        try {
          payload = JSON.parse(text);
        } catch {
          payload = null;
        }
      }

      if (res.ok) {
        return { ok: true, status: res.status, data: payload || {} };
      }

      const apiErr = payload?.error || {};
      const errReason = apiErr?.errors?.[0]?.reason || '';
      const errMsg = apiErr?.message || `HTTP ${res.status}`;

      if (res.status === 401) {
        onUnauthorized();
        if (!_retried && typeof refreshAccessToken === 'function') {
          const refRes = await refreshAccessToken();
          if (refRes && refRes.ok && refRes.accessToken) {
            return googleFetchJson(url, options, { isWrite, signal, _retried: true });
          }
          if (refRes && (refRes.offline || refRes.retryable)) {
            return refRes;
          }
        }
        return {
          ok: false,
          status: 401,
          error: 'UNAUTHORIZED',
          needsReauth: true,
          message: 'Google 授權已過期，請點選重新連結 Google 帳號',
        };
      }
      if (res.status === 403) {
        if (errReason === 'rateLimitExceeded' || errReason === 'userRateLimitExceeded') {
          return {
            ok: false,
            status: 403,
            error: 'RATE_LIMIT',
            retryable: true,
            message: 'Google Sheets API 請求過於頻繁，稍後將自動重試',
          };
        }
        return {
          ok: false,
          status: 403,
          error: 'FORBIDDEN',
          needsReauth: true,
          message: '權限不足，請重新連結 Google 帳號並勾選所有必要權限',
        };
      }
      if (res.status === 404) {
        return {
          ok: false,
          status: 404,
          error: 'SPREADSHEET_NOT_FOUND',
          sheetMissing: true,
          message: '找不到原本的 Google 試算表（可能已被刪除），可於設定頁重新建立一份新試算表',
        };
      }
      if (res.status === 429 || (res.status >= 500 && res.status < 600)) {
        return {
          ok: false,
          status: res.status,
          error: res.status === 429 ? 'RATE_LIMIT' : 'SERVER_ERROR',
          retryable: true,
          message: res.status === 429 ? 'Google API 暫時繁忙，稍後將自動重試' : `Google 服務暫時異常（${res.status}）`,
        };
      }
      return {
        ok: false,
        status: res.status,
        error: 'HTTP_ERROR',
        message: errMsg,
      };
    } catch (err) {
      if (abortedByCaller) {
        return { ok: false, aborted: true };
      }
      return {
        ok: false,
        offline: !timedOut,
        timeout: timedOut,
        retryable: true,
        error: timedOut ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: timedOut ? '連線逾時，稍後將自動重試' : '網路連線失敗，已暫存於本機快取',
      };
    } finally {
      if (timer) clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', onExternalAbort);
    }
  }

  async function findSpreadsheetByName(title = DEFAULT_SPREADSHEET_TITLE) {
    const escaped = escapeDriveQueryLiteral(title);
    const q = `name='${escaped}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`;
    const params = new URLSearchParams({
      q,
      fields: 'files(id,name,modifiedTime)',
      orderBy: 'modifiedTime desc',
      pageSize: '5',
    });
    const res = await googleFetchJson(`${DRIVE_FILES_API}?${params.toString()}`, { method: 'GET' });
    if (!res.ok) return res;
    const files = Array.isArray(res.data?.files) ? res.data.files : [];
    return { ok: true, file: files[0] || null, files };
  }

  async function getSpreadsheetDriveMeta(spreadsheetId) {
    const id = String(spreadsheetId || '').trim();
    if (!id) {
      return { ok: false, status: 400, error: 'MISSING_SPREADSHEET_ID', message: '缺少試算表 ID' };
    }
    const params = new URLSearchParams({ fields: 'id,name,modifiedTime,trashed' });
    const res = await googleFetchJson(
      `${DRIVE_FILES_API}/${encodeURIComponent(id)}?${params.toString()}`,
      { method: 'GET' },
    );
    if (!res.ok) return res;
    if (res.data?.trashed === true) {
      return {
        ok: false,
        status: 404,
        error: 'SPREADSHEET_NOT_FOUND',
        sheetMissing: true,
        message: '此 Google 試算表已被移至垃圾桶，可於設定頁重新建立新試算表',
      };
    }
    return {
      ok: true,
      id: res.data?.id || id,
      name: res.data?.name || DEFAULT_SPREADSHEET_TITLE,
      modifiedTime: res.data?.modifiedTime || '',
    };
  }

  async function createSpreadsheet(title = DEFAULT_SPREADSHEET_TITLE) {
    const txSchema = SHEET_SCHEMA.transactions;
    const settingsSchema = SHEET_SCHEMA.settings;
    const body = {
      properties: { title },
      sheets: [
        {
          properties: {
            title: txSchema.title,
            gridProperties: {
              frozenRowCount: 1,
              columnCount: Math.max(txSchema.columns.length + 2, 12),
            },
          },
        },
        {
          properties: {
            title: settingsSchema.title,
            gridProperties: {
              frozenRowCount: 1,
              columnCount: Math.max(settingsSchema.columns.length + 2, 6),
            },
          },
        },
      ],
    };

    const createRes = await googleFetchJson(
      SHEETS_API_BASE,
      { method: 'POST', body: JSON.stringify(body) },
      { isWrite: true },
    );
    if (!createRes.ok) return createRes;

    const spreadsheetId = createRes.data?.spreadsheetId;
    if (!spreadsheetId) {
      return { ok: false, error: 'CREATE_FAILED', message: '建立 Google 試算表失敗' };
    }

    const sheetIds = {};
    for (const s of createRes.data?.sheets || []) {
      if (s?.properties?.title) {
        sheetIds[s.properties.title] = s.properties.sheetId;
      }
    }

    const txHeaders = txSchema.columns.map((c) => c.header);
    const settingsHeaders = settingsSchema.columns.map((c) => c.header);
    const headerRes = await googleFetchJson(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
      {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'RAW',
          data: [
            { range: `${quoteSheetTitle(txSchema.title)}!A1`, values: [txHeaders] },
            { range: `${quoteSheetTitle(settingsSchema.title)}!A1`, values: [settingsHeaders] },
          ],
        }),
      },
      { isWrite: true },
    );
    if (!headerRes.ok) return headerRes;

    return {
      ok: true,
      spreadsheetId,
      title: createRes.data?.properties?.title || title,
      url: buildSpreadsheetUrl(spreadsheetId),
      sheetIds,
      headers: {
        [txSchema.title]: txHeaders,
        [settingsSchema.title]: settingsHeaders,
      },
      addedSheets: [txSchema.title, settingsSchema.title],
      addedColumns: {
        [txSchema.title]: txHeaders,
        [settingsSchema.title]: settingsHeaders,
      },
    };
  }

  async function ensureSchema(spreadsheetId) {
    const id = String(spreadsheetId || '').trim();
    if (!id) {
      return { ok: false, error: 'MISSING_SPREADSHEET_ID', message: '尚未設定試算表 ID' };
    }
    const metaRes = await googleFetchJson(
      `${SHEETS_API_BASE}/${encodeURIComponent(id)}?fields=properties.title,sheets(properties(sheetId,title,gridProperties(columnCount,rowCount)))`,
      { method: 'GET' },
    );
    if (!metaRes.ok) return metaRes;

    const sheetTitle = metaRes.data?.properties?.title || DEFAULT_SPREADSHEET_TITLE;
    const sheetMetaByTitle = new Map();
    for (const s of metaRes.data?.sheets || []) {
      const p = s?.properties;
      if (p?.title) {
        sheetMetaByTitle.set(p.title, {
          sheetId: p.sheetId,
          columnCount: Number(p.gridProperties?.columnCount) || 0,
          rowCount: Number(p.gridProperties?.rowCount) || 0,
        });
      }
    }

    const schemaEntries = [SHEET_SCHEMA.transactions, SHEET_SCHEMA.settings];
    const addSheetRequests = [];
    const addedSheets = [];

    for (const schema of schemaEntries) {
      if (!sheetMetaByTitle.has(schema.title)) {
        addSheetRequests.push({
          addSheet: {
            properties: {
              title: schema.title,
              gridProperties: {
                frozenRowCount: 1,
                columnCount: Math.max(schema.columns.length + 2, 10),
              },
            },
          },
        });
        addedSheets.push(schema.title);
      }
    }

    if (addSheetRequests.length > 0) {
      const addRes = await googleFetchJson(
        `${SHEETS_API_BASE}/${encodeURIComponent(id)}:batchUpdate`,
        { method: 'POST', body: JSON.stringify({ requests: addSheetRequests }) },
        { isWrite: true },
      );
      if (!addRes.ok) return addRes;
      for (const reply of addRes.data?.replies || []) {
        const p = reply?.addSheet?.properties;
        if (p?.title) {
          sheetMetaByTitle.set(p.title, {
            sheetId: p.sheetId,
            columnCount: Number(p.gridProperties?.columnCount) || 0,
            rowCount: Number(p.gridProperties?.rowCount) || 0,
          });
        }
      }
    }

    const batchParams = new URLSearchParams();
    for (const schema of schemaEntries) {
      batchParams.append('ranges', `${quoteSheetTitle(schema.title)}!1:1`);
    }
    const headerGetRes = await googleFetchJson(
      `${SHEETS_API_BASE}/${encodeURIComponent(id)}/values:batchGet?${batchParams.toString()}`,
      { method: 'GET' },
    );
    if (!headerGetRes.ok) return headerGetRes;

    const valueRanges = Array.isArray(headerGetRes.data?.valueRanges)
      ? headerGetRes.data.valueRanges
      : [];

    const expandRequests = [];
    const headerUpdates = [];
    const headers = {};
    const addedColumns = {};
    const sheetIds = {};

    schemaEntries.forEach((schema, idx) => {
      const meta = sheetMetaByTitle.get(schema.title);
      if (meta) sheetIds[schema.title] = meta.sheetId;
      const row1 = Array.isArray(valueRanges[idx]?.values?.[0])
        ? valueRanges[idx].values[0]
        : [];
      const diff = computeMissingSchemaColumns(row1, schema.columns);
      headers[schema.title] = diff.nextHeaderRow;
      addedColumns[schema.title] = diff.missingColumns.map((c) => c.header);

      if (diff.needsWrite) {
        const neededCols = diff.nextHeaderRow.length;
        if (meta && meta.columnCount < neededCols) {
          expandRequests.push({
            appendDimension: {
              sheetId: meta.sheetId,
              dimension: 'COLUMNS',
              length: neededCols - meta.columnCount,
            },
          });
        }
        const startA1 = columnIndexToA1(diff.startColIndex);
        const endA1 = columnIndexToA1(diff.nextHeaderRow.length - 1);
        headerUpdates.push({
          range: `${quoteSheetTitle(schema.title)}!${startA1}1:${endA1}1`,
          values: [diff.missingColumns.map((c) => c.header)],
        });
      }
    });

    if (expandRequests.length > 0) {
      const expandRes = await googleFetchJson(
        `${SHEETS_API_BASE}/${encodeURIComponent(id)}:batchUpdate`,
        { method: 'POST', body: JSON.stringify({ requests: expandRequests }) },
        { isWrite: true },
      );
      if (!expandRes.ok) return expandRes;
    }

    if (headerUpdates.length > 0) {
      const writeRes = await googleFetchJson(
        `${SHEETS_API_BASE}/${encodeURIComponent(id)}/values:batchUpdate`,
        {
          method: 'POST',
          body: JSON.stringify({
            valueInputOption: 'RAW',
            data: headerUpdates,
          }),
        },
        { isWrite: true },
      );
      if (!writeRes.ok) return writeRes;
    }

    return {
      ok: true,
      spreadsheetId: id,
      title: sheetTitle,
      url: buildSpreadsheetUrl(id),
      sheetIds,
      headers,
      addedSheets,
      addedColumns,
    };
  }

  async function findOrCreateSpreadsheet(existingSpreadsheetId = '') {
    const cleanExisting = String(existingSpreadsheetId || '').trim();
    if (cleanExisting) {
      const ensured = await ensureSchema(cleanExisting);
      if (!ensured.ok) return ensured;
      return { ...ensured, created: false };
    }

    const searchRes = await findSpreadsheetByName(DEFAULT_SPREADSHEET_TITLE);
    if (!searchRes.ok) return searchRes;

    if (searchRes.file?.id) {
      const ensured = await ensureSchema(searchRes.file.id);
      if (!ensured.ok) return ensured;
      return {
        ...ensured,
        title: searchRes.file.name || ensured.title,
        modifiedTime: searchRes.file.modifiedTime || '',
        created: false,
      };
    }

    const created = await createSpreadsheet(DEFAULT_SPREADSHEET_TITLE);
    if (!created.ok) return created;
    return { ...created, created: true };
  }

  async function readAllSheets(spreadsheetId) {
    const schemaRes = await ensureSchema(spreadsheetId);
    if (!schemaRes.ok) return schemaRes;

    const txTitle = SHEET_SCHEMA.transactions.title;
    const settingsTitle = SHEET_SCHEMA.settings.title;
    const params = new URLSearchParams();
    params.append('ranges', `${quoteSheetTitle(txTitle)}!A:ZZ`);
    params.append('ranges', `${quoteSheetTitle(settingsTitle)}!A:ZZ`);
    params.set('valueRenderOption', 'UNFORMATTED_VALUE');
    params.set('dateTimeRenderOption', 'FORMATTED_STRING');

    const getRes = await googleFetchJson(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchGet?${params.toString()}`,
      { method: 'GET' },
    );
    if (!getRes.ok) return getRes;

    const valueRanges = Array.isArray(getRes.data?.valueRanges) ? getRes.data.valueRanges : [];
    const txValues = Array.isArray(valueRanges[0]?.values) ? valueRanges[0].values : [];
    const settingsValues = Array.isArray(valueRanges[1]?.values) ? valueRanges[1].values : [];

    const txHeaders = txValues[0] || schemaRes.headers[txTitle];
    const txHeaderMap = buildHeaderIndexMap(txHeaders);
    const transactions = [];
    const txRowMetaById = new Map();

    for (let i = 1; i < txValues.length; i += 1) {
      const rawRow = Array.isArray(txValues[i]) ? txValues[i] : [];
      const parsed = parseRowByHeader(rawRow, txHeaderMap, SHEET_SCHEMA.transactions.columns);
      const id = String(parsed.id || '').trim();
      if (!id) continue;
      parsed.id = id;
      transactions.push(parsed);
      txRowMetaById.set(id, { rowNumber: i + 1, rawRow });
    }

    const settingsHeaders = settingsValues[0] || schemaRes.headers[settingsTitle];
    const settingsHeaderMap = buildHeaderIndexMap(settingsHeaders);
    const settingsMap = {};
    for (let i = 1; i < settingsValues.length; i += 1) {
      const rawRow = Array.isArray(settingsValues[i]) ? settingsValues[i] : [];
      const parsed = parseRowByHeader(rawRow, settingsHeaderMap, SHEET_SCHEMA.settings.columns);
      const key = String(parsed.key || '').trim();
      if (!key) continue;
      settingsMap[key] = {
        value: parsed.value,
        updatedAt: parsed.updatedAt,
        rowNumber: i + 1,
        rawRow,
      };
    }

    return {
      ok: true,
      spreadsheetId,
      title: schemaRes.title,
      sheetIds: schemaRes.sheetIds,
      headers: {
        [txTitle]: txHeaders,
        [settingsTitle]: settingsHeaders,
      },
      transactions,
      txRowMetaById,
      settingsMap,
    };
  }

  async function appendTransactions(spreadsheetId, records = [], txHeaders = []) {
    if (!Array.isArray(records) || records.length === 0) {
      return { ok: true, appended: 0 };
    }
    const txTitle = SHEET_SCHEMA.transactions.title;
    const rows = records.map((rec) =>
      serializeRecordByHeader(rec, txHeaders, SHEET_SCHEMA.transactions.columns),
    );
    const range = encodeURIComponent(`${quoteSheetTitle(txTitle)}!A1`);
    const res = await googleFetchJson(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      {
        method: 'POST',
        body: JSON.stringify({ values: rows }),
      },
      { isWrite: true },
    );
    if (!res.ok) return res;
    return { ok: true, appended: rows.length };
  }

  async function updateTransactionRows(spreadsheetId, updates = [], txHeaders = []) {
    if (!Array.isArray(updates) || updates.length === 0) {
      return { ok: true, updated: 0 };
    }
    const txTitle = SHEET_SCHEMA.transactions.title;
    const data = updates.map(({ rowNumber, record, existingRowValues }) => {
      const serialized = serializeRecordByHeader(
        record,
        txHeaders,
        SHEET_SCHEMA.transactions.columns,
        existingRowValues,
      );
      const endCol = columnIndexToA1(Math.max(0, serialized.length - 1));
      return {
        range: `${quoteSheetTitle(txTitle)}!A${rowNumber}:${endCol}${rowNumber}`,
        values: [serialized],
      };
    });
    const res = await googleFetchJson(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
      {
        method: 'POST',
        body: JSON.stringify({ valueInputOption: 'RAW', data }),
      },
      { isWrite: true },
    );
    if (!res.ok) return res;
    return { ok: true, updated: updates.length };
  }

  async function deleteTransactionRows(spreadsheetId, sheetId, rowNumbers = []) {
    const runs = buildContiguousRangesDesc(rowNumbers);
    if (runs.length === 0) return { ok: true, deleted: 0 };
    const requests = runs.map((run) => ({
      deleteDimension: {
        range: {
          sheetId,
          dimension: 'ROWS',
          startIndex: run.startRow - 1,
          endIndex: run.endRow,
        },
      },
    }));
    const res = await googleFetchJson(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
      {
        method: 'POST',
        body: JSON.stringify({ requests }),
      },
      { isWrite: true },
    );
    if (!res.ok) return res;
    return {
      ok: true,
      deleted: runs.reduce((sum, r) => sum + (r.endRow - r.startRow + 1), 0),
    };
  }

  async function upsertSettingsRows(
    spreadsheetId,
    entries = [],
    settingsHeaders = [],
    settingsMap = {},
  ) {
    if (!Array.isArray(entries) || entries.length === 0) {
      return { ok: true, updated: 0, appended: 0 };
    }
    for (const entry of entries) {
      const valueStr = String(entry.value ?? '');
      if (valueStr.length > MAX_SETTINGS_CELL_CHARS) {
        return {
          ok: false,
          error: 'SETTINGS_CELL_LIMIT',
          message: `設定欄位「${entry.key}」資料量超過 Google Sheets 單格上限（50,000 字元）`,
        };
      }
    }

    const settingsTitle = SHEET_SCHEMA.settings.title;
    const toUpdate = [];
    const toAppend = [];

    for (const entry of entries) {
      const existing = settingsMap[entry.key];
      const serialized = serializeRecordByHeader(
        entry,
        settingsHeaders,
        SHEET_SCHEMA.settings.columns,
        existing?.rawRow || [],
      );
      if (existing && existing.rowNumber >= 2) {
        const endCol = columnIndexToA1(Math.max(0, serialized.length - 1));
        toUpdate.push({
          range: `${quoteSheetTitle(settingsTitle)}!A${existing.rowNumber}:${endCol}${existing.rowNumber}`,
          values: [serialized],
        });
      } else {
        toAppend.push(serialized);
      }
    }

    if (toUpdate.length > 0) {
      const updRes = await googleFetchJson(
        `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
        {
          method: 'POST',
          body: JSON.stringify({ valueInputOption: 'RAW', data: toUpdate }),
        },
        { isWrite: true },
      );
      if (!updRes.ok) return updRes;
    }

    if (toAppend.length > 0) {
      const range = encodeURIComponent(`${quoteSheetTitle(settingsTitle)}!A1`);
      const appRes = await googleFetchJson(
        `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${range}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
        {
          method: 'POST',
          body: JSON.stringify({ values: toAppend }),
        },
        { isWrite: true },
      );
      if (!appRes.ok) return appRes;
    }

    return { ok: true, updated: toUpdate.length, appended: toAppend.length };
  }

  return {
    findSpreadsheetByName,
    getSpreadsheetDriveMeta,
    createSpreadsheet,
    ensureSchema,
    findOrCreateSpreadsheet,
    readAllSheets,
    appendTransactions,
    updateTransactionRows,
    deleteTransactionRows,
    upsertSettingsRows,
  };
}
