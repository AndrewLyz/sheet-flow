import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_GOOGLE_CLIENT_ID,
  DEFAULT_SPREADSHEET_TITLE,
  DEFAULT_LEDGERS,
  DEFAULT_PAYMENT_METHODS,
  SHEET_SCHEMA,
  columnIndexToA1,
  buildHeaderIndexMap,
  computeMissingSchemaColumns,
  sanitizeCellValue,
  normalizeSheetDateValue,
  parseRowByHeader,
  serializeRecordByHeader,
  extractSpreadsheetId,
  isValidGoogleClientId,
  buildSpreadsheetUrl,
} from '../src/config/sheetSchema.js';
import { createGoogleAuth, GOOGLE_TOKEN_STORAGE_KEY } from '../src/google-auth.js';
import { createSheetsClient } from '../src/sheets-client.js';
import { createLedgerStore } from '../src/store.js';
import { createSyncEngine } from '../src/sync.js';
import { createSyncCoordinator } from '../src/sync-coordinator.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
    clear() {
      map.clear();
    },
  };
}

function makeJsonResponse(status, body) {
  const text = body === undefined || body === null ? '' : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    async text() {
      return text;
    },
    async json() {
      return body;
    },
  };
}

test('sheetSchema: A1 conversion, header index mapping, and missing column diff preserve user columns', () => {
  assert.equal(columnIndexToA1(0), 'A');
  assert.equal(columnIndexToA1(25), 'Z');
  assert.equal(columnIndexToA1(26), 'AA');
  assert.equal(columnIndexToA1(27), 'AB');

  assert.deepEqual(DEFAULT_LEDGERS, ['總帳本']);
  assert.ok(DEFAULT_PAYMENT_METHODS.includes('轉帳'));

  const existing = ['金額', '自訂欄位X', 'ID', '日期'];
  const map = buildHeaderIndexMap(existing);
  assert.equal(map.get('金額'), 0);
  assert.equal(map.get('自訂欄位X'), 1);
  assert.equal(map.get('ID'), 2);
  assert.equal(map.get('日期'), 3);

  const diff = computeMissingSchemaColumns(existing, SHEET_SCHEMA.transactions.columns);
  assert.equal(diff.needsWrite, true);
  assert.equal(diff.startColIndex, 4);
  assert.deepEqual(diff.nextHeaderRow.slice(0, 4), ['金額', '自訂欄位X', 'ID', '日期']);
  assert.ok(diff.missingColumns.some((c) => c.header === '帳本'));
  assert.ok(diff.missingColumns.some((c) => c.header === '店家／對象'));

  const complete = computeMissingSchemaColumns(
    SHEET_SCHEMA.transactions.columns.map((c) => c.header),
    SHEET_SCHEMA.transactions.columns,
  );
  assert.equal(complete.needsWrite, false);
  assert.equal(complete.missingColumns.length, 0);
});

test('sheetSchema: header-name parse/serialize supports reordered columns, preserves user columns, sanitizes formulas, and normalizes dates', () => {
  const customHeaders = ['金額', '自訂備註', '日期', 'ID', '類型', '分類', '付款方式', '備註', '同步時間', '店家／對象', '帳本'];
  const headerMap = buildHeaderIndexMap(customHeaders);

  const rawRow = ['NT$ 1,250', 'keep-me', 46385, 'tx-1', '支出', '飲食', '轉帳', "'=SUM(A1)", '2026-12-29T10:00:00Z', '全聯', '總帳本'];
  const parsed = parseRowByHeader(rawRow, headerMap, SHEET_SCHEMA.transactions.columns);
  assert.equal(parsed.id, 'tx-1');
  assert.equal(parsed.amount, 1250);
  assert.equal(parsed.note, '=SUM(A1)');
  assert.equal(parsed.date, '2026-12-29');
  assert.equal(parsed.merchant, '全聯');
  assert.equal(parsed.ledger, '總帳本');

  assert.equal(normalizeSheetDateValue('2026/1/5'), '2026-01-05');
  assert.equal(normalizeSheetDateValue('2026-12-29T08:30:00.000Z'), '2026-12-29');
  assert.equal(sanitizeCellValue('=1+1'), "'=1+1");
  assert.equal(sanitizeCellValue('+100'), "'+100");
  assert.equal(sanitizeCellValue(420), 420);

  const serialized = serializeRecordByHeader(
    { ...parsed, amount: 1500, note: '=NEW' },
    customHeaders,
    SHEET_SCHEMA.transactions.columns,
    rawRow,
  );
  assert.equal(serialized[0], 1500);
  assert.equal(serialized[1], 'keep-me'); // untouched user column
  assert.equal(serialized[7], "'=NEW");
});

test('sheetSchema: extractSpreadsheetId, isValidGoogleClientId, and buildSpreadsheetUrl', () => {
  const id = '1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789';
  assert.equal(extractSpreadsheetId(id), id);
  assert.equal(
    extractSpreadsheetId(`https://docs.google.com/spreadsheets/d/${id}/edit#gid=0`),
    id,
  );
  assert.equal(extractSpreadsheetId('short'), null);
  assert.equal(isValidGoogleClientId(DEFAULT_GOOGLE_CLIENT_ID), true);
  assert.equal(isValidGoogleClientId('not-a-client-id'), false);
  assert.equal(
    buildSpreadsheetUrl(id),
    `https://docs.google.com/spreadsheets/d/${id}/edit`,
  );
});

test('google-auth: sessionStorage token cache, expiry buffer, scope check, markTokenExpired, and signOut', async () => {
  const localStorage = createMemoryStorage();
  const sessionStorage = createMemoryStorage();
  let now = 1_000_000;
  let revokedToken = '';
  let nextResp = null;

  const store = createLedgerStore({ storage: localStorage });
  const auth = createGoogleAuth({
    store,
    sessionStorageImpl: sessionStorage,
    clock: () => now,
    fetchImpl: async () => makeJsonResponse(200, { email: 'user@example.com' }),
    getGisOAuth2: () => ({
      initTokenClient: ({ callback }) => ({
        requestAccessToken: () => callback(nextResp),
      }),
      revoke: (tok) => {
        revokedToken = tok;
      },
    }),
  });

  assert.equal(auth.getAuthState(), 'signed_out');
  assert.equal(auth.hasValidToken(), false);

  // Missing required scope (drive.file) rejected
  nextResp = {
    access_token: 'tok-partial',
    expires_in: 3600,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
  };
  const missingScopeRes = await auth.requestAccessToken();
  assert.equal(missingScopeRes.ok, false);
  assert.equal(missingScopeRes.error, 'INSUFFICIENT_SCOPE');

  // Full grant succeeds and stores token ONLY in sessionStorage
  nextResp = {
    access_token: 'tok-full',
    expires_in: 3600,
    scope:
      'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email',
  };
  const okRes = await auth.requestAccessToken();
  assert.equal(okRes.ok, true);
  assert.equal(okRes.email, 'user@example.com');
  assert.equal(auth.getAuthState(), 'ready');
  assert.ok(sessionStorage.getItem(GOOGLE_TOKEN_STORAGE_KEY));
  assert.equal(localStorage.getItem(GOOGLE_TOKEN_STORAGE_KEY), null);

  // Within 30s expiry buffer token counts as expired
  now += 3571 * 1000;
  assert.equal(auth.hasValidToken(), false);
  assert.equal(auth.getAccessToken(), '');

  // markTokenExpired preserves spreadsheetId and switches authState to expired
  now = 1_000_000;
  store.saveConfig({ spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789' });
  auth.markTokenExpired();
  assert.equal(auth.getAuthState(), 'expired');
  assert.equal(store.getConfig().spreadsheetId, '1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789');

  // Re-grant then signOut revokes token
  await auth.requestAccessToken();
  auth.signOut();
  assert.equal(revokedToken, 'tok-full');
  assert.equal(auth.hasValidToken(), false);
});

test('sheets-client: Drive search, auto-create, ensureSchema missing sheet/columns, and HTTP error mapping', async () => {
  const calls = [];
  let onUnauthorizedCount = 0;
  let routeHandler = () => makeJsonResponse(200, {});

  const client = createSheetsClient({
    getAccessToken: () => 'tok-test',
    onUnauthorized: () => {
      onUnauthorizedCount += 1;
    },
    fetchImpl: async (url, options = {}) => {
      calls.push({ url: String(url), method: options.method || 'GET', headers: options.headers || {}, body: options.body ? JSON.parse(options.body) : null });
      return routeHandler(String(url), options);
    },
  });

  // 1. Auto-create when Drive search returns empty
  routeHandler = (url, options) => {
    if (url.includes('/drive/v3/files?')) {
      return makeJsonResponse(200, { files: [] });
    }
    if (url === 'https://sheets.googleapis.com/v4/spreadsheets' && options.method === 'POST') {
      return makeJsonResponse(200, {
        spreadsheetId: 'created-sheet-1234567890',
        properties: { title: DEFAULT_SPREADSHEET_TITLE },
        sheets: [
          { properties: { title: 'Transactions', sheetId: 1 } },
          { properties: { title: 'Settings', sheetId: 2 } },
        ],
      });
    }
    if (url.includes('/values:batchUpdate')) {
      return makeJsonResponse(200, { totalUpdatedCells: 13 });
    }
    return makeJsonResponse(200, {});
  };
  const created = await client.findOrCreateSpreadsheet('');
  assert.equal(created.ok, true);
  assert.equal(created.created, true);
  assert.equal(created.spreadsheetId, 'created-sheet-1234567890');
  assert.equal(calls[0].headers.Authorization, 'Bearer tok-test');

  // 2. ensureSchema creates missing Settings sheet and expands/appends missing columns on right
  calls.length = 0;
  routeHandler = (url, options) => {
    if (url.includes('?fields=properties.title')) {
      return makeJsonResponse(200, {
        properties: { title: '舊帳本' },
        sheets: [{ properties: { sheetId: 10, title: 'Transactions', gridProperties: { columnCount: 4, rowCount: 100 } } }],
      });
    }
    if (url.includes(':batchUpdate') && options.method === 'POST') {
      const body = JSON.parse(options.body);
      if (body.requests?.[0]?.addSheet) {
        return makeJsonResponse(200, {
          replies: [{ addSheet: { properties: { sheetId: 20, title: 'Settings', gridProperties: { columnCount: 6, rowCount: 100 } } } }],
        });
      }
      return makeJsonResponse(200, {});
    }
    if (url.includes('/values:batchGet')) {
      return makeJsonResponse(200, {
        valueRanges: [
          { values: [['ID', '日期', '自訂欄']] },
          { values: [['Key']] },
        ],
      });
    }
    if (url.includes('/values:batchUpdate')) {
      return makeJsonResponse(200, {});
    }
    return makeJsonResponse(200, {});
  };
  const ensured = await client.ensureSchema('legacy-sheet-1234567890');
  assert.equal(ensured.ok, true);
  assert.deepEqual(ensured.addedSheets, ['Settings']);
  assert.ok(ensured.addedColumns.Transactions.includes('帳本'));
  assert.ok(ensured.headers.Transactions.includes('自訂欄'));
  assert.ok(calls.some((c) => c.body?.requests?.[0]?.appendDimension));

  // 3. Explicit spreadsheetId returning 404 returns sheetMissing: true
  routeHandler = () => makeJsonResponse(404, { error: { message: 'Requested entity was not found.' } });
  const missing = await client.findOrCreateSpreadsheet('deleted-sheet-1234567890');
  assert.equal(missing.ok, false);
  assert.equal(missing.sheetMissing, true);

  // 4. 401 invokes onUnauthorized and returns needsReauth
  routeHandler = () => makeJsonResponse(401, { error: { message: 'Invalid Credentials' } });
  const unauth = await client.ensureSchema('any-sheet-1234567890');
  assert.equal(unauth.ok, false);
  assert.equal(unauth.needsReauth, true);
  assert.equal(onUnauthorizedCount, 1);

  // 5. 403 rateLimitExceeded is retryable; other 403 is FORBIDDEN/needsReauth
  routeHandler = () =>
    makeJsonResponse(403, { error: { message: 'Quota exceeded', errors: [{ reason: 'rateLimitExceeded' }] } });
  const rateLimited = await client.ensureSchema('any-sheet-1234567890');
  assert.equal(rateLimited.retryable, true);

  routeHandler = () =>
    makeJsonResponse(403, { error: { message: 'Insufficient scope', errors: [{ reason: 'insufficientPermissions' }] } });
  const forbidden = await client.ensureSchema('any-sheet-1234567890');
  assert.equal(forbidden.needsReauth, true);
  assert.equal(forbidden.error, 'FORBIDDEN');
});

test('sync & coordinator: >20 deletes sort descending before chunking, Drive 404 falls back, and status pill reflects needsReauth / sheetMissing', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: 'sheet-sync-1234567890', spreadsheetTitle: 'SheetFlow 記帳本' });

  const deleteBatches = [];
  const remoteRows = [];
  for (let i = 0; i < 25; i += 1) {
    remoteRows.push({
      id: `d-${i}`,
      date: '2026-12-20',
      type: '支出',
      category: '飲食',
      amount: 100 + i,
      paymentMethod: '現金',
      note: '',
      syncedAt: '',
      merchant: '',
      ledger: '總帳本',
    });
  }
  store.applyRemoteAllTransactions(remoteRows);
  for (let i = 0; i < 25; i += 1) {
    store.queueDeleteTransaction(`d-${i}`);
  }

  let tokenValid = true;
  const auth = {
    getAccessToken: () => (tokenValid ? 'tok-ok' : ''),
    hasValidToken: () => tokenValid,
    markTokenExpired: () => {
      tokenValid = false;
    },
  };
  const mockClient = {
    getSpreadsheetDriveMeta: async () => ({ ok: false, status: 404, sheetMissing: true }),
    readAllSheets: async () => ({
      ok: true,
      spreadsheetId: 'sheet-sync-1234567890',
      title: 'SheetFlow 記帳本',
      sheetIds: { Transactions: 1, Settings: 2 },
      headers: {
        Transactions: SHEET_SCHEMA.transactions.columns.map((c) => c.header),
        Settings: SHEET_SCHEMA.settings.columns.map((c) => c.header),
      },
      transactions: remoteRows,
      txRowMetaById: new Map(remoteRows.map((r, idx) => [r.id, { rowNumber: idx + 2, rawRow: [] }])),
      settingsMap: {},
    }),
    deleteTransactionRows: async (_id, _sheetId, rowNumbers) => {
      deleteBatches.push(rowNumbers);
      return { ok: true, deleted: rowNumbers.length };
    },
    appendTransactions: async () => ({ ok: true, appended: 0 }),
    updateTransactionRows: async () => ({ ok: true, updated: 0 }),
    upsertSettingsRows: async () => ({ ok: true, updated: 0, appended: 0 }),
  };

  const engine = createSyncEngine({ store, auth, sheetsClient: mockClient });
  // Drive 404 falls back to fallbackPull so Sheets API remains authoritative for 404
  const verRes = await engine.fetchRemoteVersion();
  assert.equal(verRes.ok, true);
  assert.equal(verRes.fallbackPull, true);

  const syncRes = await engine.syncPending();
  assert.equal(syncRes.ok, true);
  assert.equal(syncRes.syncedCount, 25);
  assert.equal(deleteBatches.length, 2);
  assert.equal(deleteBatches[0].length, 20);
  assert.equal(deleteBatches[1].length, 5);
  assert.ok(Math.min(...deleteBatches[0]) > Math.max(...deleteBatches[1]), 'First delete batch must contain higher row numbers');

  // Coordinator pill reflects needsReauth and sheetMissing
  const pillClasses = new Set();
  const els = {
    syncNowBtn: {
      classList: {
        add: (...c) => c.forEach((x) => pillClasses.add(x)),
        remove: (...c) => c.forEach((x) => pillClasses.delete(x)),
      },
      setAttribute: () => {},
    },
    syncPillText: { textContent: '' },
  };
  const state = {
    selectedMonth: '2026-12',
    activeTab: 'ledger',
    analyticsScope: 'month',
    syncedMonths: new Set(),
    syncedYears: new Set(),
    inflightYears: new Set(),
    syncInFlightCount: 0,
    isSyncing: false,
    fullSyncInFlight: false,
    needsReauth: false,
    sheetMissing: false,
  };
  const coord = createSyncCoordinator({
    store,
    syncEngine: engine,
    auth,
    state,
    els,
    helpers: { computeBackoffDelayMs: () => null },
    actions: {
      showToast: () => {},
      renderAll: () => {},
      flushPendingDeleteNow: () => {},
      flushPendingTemplateNow: () => {},
      runRecurringCheck: () => [],
      renderRecurringManager: () => {},
    },
  });

  tokenValid = false;
  coord.updateStatusIndicators();
  assert.equal(els.syncPillText.textContent, '需重新授權');
  assert.ok(pillClasses.has('is-reauth'));

  state.sheetMissing = true;
  coord.updateStatusIndicators();
  assert.equal(els.syncPillText.textContent, '試算表遺失');
  assert.ok(pillClasses.has('is-failed'));
});

test('worker auth proxy: AES-256-GCM round-trip, CORS allowlist, /auth/exchange, /auth/refresh, INVALID_GRANT, and /auth/revoke', async () => {
  const {
    encryptRefreshToken,
    decryptRefreshToken,
    handleAuthProxyRequest,
  } = await import('../worker/src/index.js');

  const encKey = 'super-strong-test-encryption-key-32bytes';
  const blob = await encryptRefreshToken('1//refresh-secret-abc', encKey);
  assert.ok(blob.startsWith('sf1.'));
  assert.equal(await decryptRefreshToken(blob, encKey), '1//refresh-secret-abc');
  await assert.rejects(() => decryptRefreshToken(`${blob}tampered`, encKey));

  const env = {
    GOOGLE_CLIENT_ID: 'test-client.apps.googleusercontent.com',
    GOOGLE_CLIENT_SECRET: 'test-secret',
    TOKEN_ENCRYPTION_KEY: encKey,
    ALLOWED_ORIGINS: 'https://andrewlyz.github.io',
  };

  // Disallowed origin gets 403; missing Origin on /auth/* gets 403; GET /health without Origin gets 200
  const blockedRes = await handleAuthProxyRequest(
    new Request('https://proxy.example/health', {
      method: 'GET',
      headers: { Origin: 'https://evil.example' },
    }),
    env,
  );
  assert.equal(blockedRes.status, 403);

  const missingOriginAuthRes = await handleAuthProxyRequest(
    new Request('https://proxy.example/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshBlob: blob }),
    }),
    env,
  );
  assert.equal(missingOriginAuthRes.status, 403);

  const healthNoOriginRes = await handleAuthProxyRequest(
    new Request('https://proxy.example/health', { method: 'GET' }),
    env,
  );
  assert.equal(healthNoOriginRes.status, 200);

  // /auth/exchange returns accessToken + encrypted refreshBlob
  const exRes = await handleAuthProxyRequest(
    new Request('https://proxy.example/auth/exchange', {
      method: 'POST',
      headers: {
        Origin: 'https://andrewlyz.github.io',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code: 'auth-code-123' }),
    }),
    env,
    async () =>
      makeJsonResponse(200, {
        access_token: 'ya29.fresh-1',
        expires_in: 3600,
        refresh_token: '1//real-refresh-token',
        scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file',
      }),
  );
  assert.equal(exRes.status, 200);
  const exBody = await exRes.json();
  assert.equal(exBody.ok, true);
  assert.equal(exBody.accessToken, 'ya29.fresh-1');
  assert.ok(exBody.refreshBlob.startsWith('sf1.'));

  // /auth/refresh decrypts blob and returns new accessToken
  const refRes = await handleAuthProxyRequest(
    new Request('https://proxy.example/auth/refresh', {
      method: 'POST',
      headers: {
        Origin: 'https://andrewlyz.github.io',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshBlob: exBody.refreshBlob }),
    }),
    env,
    async (_url, opts) => {
      assert.ok(String(opts.body).includes('grant_type=refresh_token'));
      assert.ok(String(opts.body).includes('1%2F%2Freal-refresh-token'));
      return makeJsonResponse(200, { access_token: 'ya29.fresh-2', expires_in: 3600 });
    },
  );
  assert.equal(refRes.status, 200);
  const refBody = await refRes.json();
  assert.equal(refBody.accessToken, 'ya29.fresh-2');

  // /auth/refresh maps Google invalid_grant to 401 INVALID_GRANT, but non-invalid_grant 400 stays 502 (does NOT wipe refreshBlob)
  const invalidRes = await handleAuthProxyRequest(
    new Request('https://proxy.example/auth/refresh', {
      method: 'POST',
      headers: {
        Origin: 'https://andrewlyz.github.io',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshBlob: exBody.refreshBlob }),
    }),
    env,
    async () => makeJsonResponse(400, { error: 'invalid_grant' }),
  );
  assert.equal(invalidRes.status, 401);
  assert.equal((await invalidRes.json()).error, 'INVALID_GRANT');

  const nonInvalidGrant400 = await handleAuthProxyRequest(
    new Request('https://proxy.example/auth/refresh', {
      method: 'POST',
      headers: {
        Origin: 'https://andrewlyz.github.io',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshBlob: exBody.refreshBlob }),
    }),
    env,
    async () => makeJsonResponse(400, { error: 'invalid_request' }),
  );
  assert.equal(nonInvalidGrant400.status, 502);
  assert.equal((await nonInvalidGrant400.json()).error, 'invalid_request');
});

test('google-auth & sheets-client: initCodeClient stores refreshBlob in localStorage and transparently refreshes on 401', async () => {
  const localStorage = createMemoryStorage();
  let now = 1_000_000;
  let refreshMode = 'ok';
  const store = createLedgerStore({ storage: localStorage });
  store.saveConfig({
    authProxyUrlOverride: 'https://proxy.example',
    spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789',
  });

  const auth = createGoogleAuth({
    store,
    storageImpl: localStorage,
    clock: () => now,
    fetchImpl: async (url) => {
      if (String(url).endsWith('/auth/exchange')) {
        return makeJsonResponse(200, {
          ok: true,
          accessToken: 'tok-initial',
          expiresIn: 3600,
          scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file',
          refreshBlob: 'sf1.iv.cipher',
        });
      }
      if (String(url).endsWith('/auth/refresh')) {
        if (refreshMode === 'invalid_grant') {
          return makeJsonResponse(401, { ok: false, error: 'INVALID_GRANT' });
        }
        return makeJsonResponse(200, { ok: true, accessToken: 'tok-refreshed', expiresIn: 3600 });
      }
      return makeJsonResponse(200, { email: 'test@example.com' });
    },
    getGisOAuth2: () => ({
      initCodeClient: ({ callback }) => ({
        requestCode: () =>
          callback({
            code: 'code-xyz',
            scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file',
          }),
      }),
    }),
  });

  const loginRes = await auth.requestAccessToken();
  assert.equal(loginRes.ok, true);
  assert.equal(loginRes.persistent, true);
  assert.equal(auth.hasUsableSession(), true);

  // Even after 2 hours (access_token expired), hasUsableSession() stays true via refreshBlob
  now += 2 * 3600 * 1000;
  assert.equal(auth.hasValidToken(), false);
  assert.equal(auth.hasUsableSession(), true);
  assert.equal(auth.getAuthState(), 'ready');

  // sheets-client transparently refreshes before sending request
  let seenAuthHeader = '';
  const client = createSheetsClient({
    getAccessToken: () => auth.getAccessToken(),
    refreshAccessToken: () => auth.ensureFreshAccessToken(),
    onUnauthorized: () => auth.markTokenExpired(),
    fetchImpl: async (_url, opts) => {
      seenAuthHeader = opts.headers.Authorization;
      return makeJsonResponse(200, { files: [] });
    },
  });
  const searchRes = await client.findSpreadsheetByName();
  assert.equal(searchRes.ok, true);
  assert.equal(seenAuthHeader, 'Bearer tok-refreshed');

  // INVALID_GRANT clears refreshBlob and flips authState to expired
  auth.markTokenExpired();
  refreshMode = 'invalid_grant';
  const expiredRes = await auth.ensureFreshAccessToken();
  assert.equal(expiredRes.needsReauth, true);
  assert.equal(auth.hasUsableSession(), false);
  assert.equal(auth.getAuthState(), 'expired');

  // Re-auth / switch-account passes select_account: true to initCodeClient and omits hint
  let capturedCodeClientConfig = null;
  const switchAuth = createGoogleAuth({
    store,
    storageImpl: localStorage,
    clock: () => now,
    fetchImpl: async (url) => {
      if (String(url).endsWith('/auth/exchange')) {
        return makeJsonResponse(200, {
          ok: true,
          accessToken: 'tok-switched',
          expiresIn: 3600,
          scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file',
          refreshBlob: 'sf1.iv2.cipher2',
        });
      }
      return makeJsonResponse(200, { email: 'other@example.com' });
    },
    getGisOAuth2: () => ({
      initCodeClient: (cfg) => {
        capturedCodeClientConfig = cfg;
        return {
          requestCode: () =>
            cfg.callback({
              code: 'code-switch',
              scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.file',
            }),
        };
      },
    }),
  });
  const switchRes = await switchAuth.requestAccessToken({
    prompt: 'select_account',
    loginHint: 'old@example.com',
  });
  assert.equal(switchRes.ok, true);
  assert.equal(capturedCodeClientConfig.select_account, true);
  assert.equal('hint' in capturedCodeClientConfig, false);
});
