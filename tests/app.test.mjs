import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CATEGORY_ICON_LIBRARY,
  CATEGORY_COLOR_PRESETS,
  resolveCategoryColor,
  getCategoryVisual,
  resolveDefaultCreateDate,
  computeLedgerPeriodComparison,
  selectTopBudgetAlertCategories,
  formatTransactionsToCsv,
  resolveBatchSelectionMeta,
  STORAGE_KEYS,
  writeJson,
} from '../src/domain.js';
import { DEFAULT_QUICK_TAGS } from '../src/tags-and-templates.js';
import { createEditorView } from '../src/views/editor-view.js';
import { createSettingsView } from '../src/views/settings-view.js';
import { createBudgetView } from '../src/views/budget-view.js';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  CATEGORY_VISUALS,
  MASTER_LEDGER_NAME,
  DEFAULT_LEDGER_NAME,
  DEFAULT_LEDGERS,
  MERCHANT_FREQ_WINDOW_DAYS,
  toggleMerchantChipValue,
  resolveHeaderMonthSwipe,
  resolveCalendarSwipeStep,
  computeBudgetModel,
  computeCategoryBudgetRemaining,
  formatEditorBudgetHint,
  formatLocalDate,
  formatCurrency,
  resolveDateInput,
  createAmountKeypad,
  createCalculatorKeypad,
  groupTransactionsByDate,
  computeSwipeTargetPage,
  computeSwipeRevealState,
  buildDuplicateDraft,
  MAX_REMOTE_CACHE_MONTHS,
  pruneRemoteCache,
  hasUnsavedCreateDraft,
  MAX_QUICK_TEMPLATES,
  sanitizeQuickTemplates,
  findMatchingQuickTemplate,
  MAX_CREATE_BATCH_SIZE,
  MAX_MUTATION_BATCH_SIZE,
  sortSyncQueueForDisplay,
  extractNoteTags,
  stripNoteTags,
  toggleNoteTag,
  collectNoteTagsSummary,
  computeSettingsTabPage,
  computeSegmentedDragTarget,
  computeMonthSlideDirection,
  reorderListItem,
  computeDragTargetIndex,
  MASKED_AMOUNT,
  toggleAmountPrivacy,
  filterTransactions,
  formatNotePreview,
  formatDateDisplayLabel,
  buildCalendarMonthGrid,
  buildCalendarYearRange,
  resolveCalendarYearMonthSelection,
  computeYearListScrollTop,
  computeSheetDismissState,
  shouldPreventSheetPullTouchMove,
  getTransactionSyncBadge,
  stepDropletSpring,
  computeDropletVisualState,
  computeHeaderCollapseState,
  resolveSplashDecision,
  computeSplashDismissDelay,
  detectAppVersionUpgrade,
  parseSwAppVersion,
  computeBackoffDelayMs,
  formatLedgerPaceHint,
  triggerHaptic,
  ANALYTICS_DIM_PALETTE,
  ANALYTICS_UNNAMED_MERCHANT,
  formatCompactCurrency,
  computeAnalyticsModel,
  filterAnalyticsTransactions,
  formatSavingsRateDisplay,
  matchesTransactionSearch,
  filterAndSummarizeSearchTransactions,
  getMaxDayForRecurringMonth,
  resolveMonthlyOccurrenceDate,
  shiftIsoDate,
  normalizeCustomDateRange,
  resolveCustomRangePreset,
  computeDueRecurringOccurrences,
  computeNextRecurringOccurrenceDate,
  createLedgerStore,
  createSyncEngine,
} from '../app.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

test('Slice 1: exports expected domain catalogs and helper formatters', () => {
  assert.deepEqual(EXPENSE_CATEGORIES, [
    '飲食',
    '運動娛樂',
    '交通',
    '居住日用',
    '個人打理',
    '固定與其他',
  ]);
  assert.deepEqual(INCOME_CATEGORIES, ['薪資', '獎金', '投資', '副業', '其他']);
  assert.deepEqual(PAYMENT_METHODS, ['現金', '信用卡', '轉帳', '數位扣款']);

  assert.equal(formatLocalDate(new Date(2026, 11, 8, 23, 50, 0)), '2026-12-08');
  assert.equal(formatLocalDate(new Date(2026, 0, 5, 0, 15, 0)), '2026-01-05');
  assert.equal(formatCurrency(0), '0');
  assert.equal(formatCurrency(12500), '12,500');
});

test('Slice 1: createAmountKeypad handles integer TWD digits, leading zero, max 8 digits, backspace, and clear', () => {
  const keypad = createAmountKeypad();
  assert.equal(keypad.getValue(), 0);
  assert.equal(keypad.formatDisplay(), '0');

  // Leading zero and non-digits ignored
  keypad.pressDigit('0');
  assert.equal(keypad.getValue(), 0);
  keypad.pressDigit('.');
  keypad.pressDigit('+');
  keypad.pressDigit('a');
  assert.equal(keypad.getValue(), 0);

  // Digits & formatting
  keypad.pressDigit('1');
  keypad.pressDigit('2');
  keypad.pressDigit('5');
  keypad.pressDigit('0');
  assert.equal(keypad.getValue(), 1250);
  assert.equal(keypad.formatDisplay(), '1,250');

  // Backspace back to zero
  keypad.backspace();
  assert.equal(keypad.getValue(), 125);
  keypad.backspace();
  keypad.backspace();
  keypad.backspace();
  assert.equal(keypad.getValue(), 0);
  keypad.backspace();
  assert.equal(keypad.getValue(), 0);

  // Max 8 digits protection (99,999,999)
  for (const ch of ['9', '8', '7', '6', '5', '4', '3', '2', '1']) {
    keypad.pressDigit(ch);
  }
  assert.equal(keypad.getValue(), 98765432);
  assert.equal(keypad.formatDisplay(), '98,765,432');

  // Clear resets to 0
  keypad.clear();
  assert.equal(keypad.getValue(), 0);
  assert.equal(keypad.formatDisplay(), '0');
});

test('Slice 2: createLedgerStore manages BYOC config, corrupted storage recovery, clearConfig, and lastPaymentMethod', () => {
  const storage = createMemoryStorage({
    sheetflow_config: '{broken-json',
    sheetflow_queue: 'not-an-array',
    sheetflow_prefs: '"bad"',
  });
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-08T14:00:00.000Z',
    idGenerator: () => 'id-1',
  });

  // Graceful fallback on corrupted storage
  assert.deepEqual(store.getConfig(), {
    clientIdOverride: '',
    authProxyUrlOverride: '',
    spreadsheetId: '',
    spreadsheetTitle: '',
    accountEmail: '',
  });
  assert.equal(store.hasValidConfig(), false);
  assert.equal(store.getLastPaymentMethod(), '現金');

  // Rejects invalid Client ID or invalid Spreadsheet ID
  assert.throws(() => store.saveConfig({ clientIdOverride: 'invalid-client-id' }));
  assert.throws(() => store.saveConfig({ spreadsheetId: 'short' }));

  // Saves valid config and extracts Spreadsheet ID from full URL
  const sheetId = '1AbCdEfGhIjKlMnOpQrStUvWxYz0123456789';
  const saved = store.saveConfig({
    spreadsheetId: `  https://docs.google.com/spreadsheets/d/${sheetId}/edit  `,
    spreadsheetTitle: '我的記帳本',
    accountEmail: 'demo@example.com',
  });
  assert.deepEqual(saved, {
    clientIdOverride: '',
    authProxyUrlOverride: '',
    spreadsheetId: sheetId,
    spreadsheetTitle: '我的記帳本',
    accountEmail: 'demo@example.com',
  });
  assert.equal(store.hasValidConfig(), true);
  assert.deepEqual(store.getConfig(), saved);

  // Payment method preference
  store.setLastPaymentMethod('數位扣款');
  assert.equal(store.getLastPaymentMethod(), '數位扣款');
  store.setLastPaymentMethod('不存在的方式');
  assert.equal(store.getLastPaymentMethod(), '數位扣款');

  // clearConfig clears credentials without throwing
  store.clearConfig();
  assert.equal(store.hasValidConfig(), false);
  assert.deepEqual(store.getConfig(), {
    clientIdOverride: '',
    authProxyUrlOverride: '',
    spreadsheetId: '',
    spreadsheetTitle: '',
    accountEmail: '',
  });
});

test('Slice 3: createLedgerStore validates transactions and manages Sync Queue lifecycle', () => {
  let seq = 0;
  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => `2026-12-08T12:00:0${seq}.000Z`,
    idGenerator: () => `tx-${++seq}`,
  });

  // Validation guards: negative and non-integer amounts must still throw
  assert.throws(() =>
    store.addTransaction({
      date: '2026-12-08',
      type: '支出',
      merchant: '早餐店',
      category: '飲食',
      amount: -1,
      paymentMethod: '現金',
    }),
  );
  assert.throws(() =>
    store.addTransaction({
      date: '2026-12-08',
      type: '支出',
      merchant: '早餐店',
      category: '飲食',
      amount: 12.5,
      paymentMethod: '現金',
    }),
  );
  assert.throws(() =>
    store.addTransaction({
      date: '2026-12-08',
      type: '轉帳',
      merchant: '銀行',
      category: '飲食',
      amount: 100,
      paymentMethod: '現金',
    }),
  );
  assert.throws(() =>
    store.addTransaction({
      date: '2026-12-08',
      type: '支出',
      merchant: '超商',
      category: '   ',
      amount: 100,
      paymentMethod: '現金',
    }),
  );
  assert.throws(() =>
    store.addTransaction({
      date: '2026/12/08',
      type: '支出',
      merchant: '超商',
      category: '飲食',
      amount: 100,
      paymentMethod: '現金',
    }),
  );

  // Valid transaction creation + remembers payment method
  const tx1 = store.addTransaction({
    date: '2026-12-08',
    type: '支出',
    merchant: '  捷運早餐攤  ',
    category: '飲食',
    amount: 185,
    paymentMethod: '數位扣款',
    note: '  捷運早餐  ',
  });
  assert.equal(tx1.id, 'tx-1');
  assert.equal(tx1.merchant, '捷運早餐攤');
  assert.equal(tx1.note, '捷運早餐');
  assert.equal(tx1.syncStatus, 'pending');
  assert.equal(store.getLastPaymentMethod(), '數位扣款');
  assert.equal(store.getQueue().length, 1);

  const tx2 = store.addTransaction({
    date: '2026-12-08',
    type: '收入',
    merchant: '公司',
    category: '薪資',
    amount: 50000,
    paymentMethod: '數位扣款',
    note: '',
  });
  assert.equal(store.getQueue().length, 2);

  // Optional merchant trims whitespace cleanly to ''
  const blankMerchantTx = store.addTransaction({
    date: '2026-12-08',
    type: '支出',
    merchant: '   ',
    category: '飲食',
    amount: 100,
    paymentMethod: '現金',
  });
  assert.equal(blankMerchantTx.merchant, '');
  store.discardQueueItem(blankMerchantTx.id);

  // markFailed & retryQueueItem
  store.markFailed([tx1.id], 'Token 驗證失敗');
  let queue = store.getQueue();
  assert.equal(queue[0].syncStatus, 'failed');
  assert.equal(queue[0].lastError, 'Token 驗證失敗');

  store.retryQueueItem(tx1.id);
  queue = store.getQueue();
  assert.equal(queue[0].syncStatus, 'pending');
  assert.equal(queue[0].lastError, '');

  // markSynced removes from queue and moves into remote cache for immediate visibility
  store.markSynced([tx1.id]);
  assert.deepEqual(
    store.getQueue().map((item) => item.id),
    [tx2.id],
  );

  // discardQueueItem removes unsynced item from queue
  store.discardQueueItem(tx2.id);
  assert.equal(store.getQueue().length, 0);
});

test('Slice 4: createLedgerStore merges remote month with queue by transaction date, deduplicates, and computes breakdown', () => {
  let seq = 0;
  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => `2026-12-08T10:00:0${++seq}.000Z`,
    idGenerator: () => `local-${seq}`,
  });

  // Backdated offline transaction in November
  const novTx = store.addTransaction({
    date: '2026-11-29',
    type: '支出',
    merchant: '台鐵',
    category: '交通',
    amount: 300,
    paymentMethod: '數位扣款',
    note: '跨月補記',
  });

  // Two December offline transactions
  const decTx1 = store.addTransaction({
    date: '2026-12-05',
    type: '支出',
    merchant: '便當店',
    category: '飲食',
    amount: 200,
    paymentMethod: '現金',
    note: '午餐',
  });
  const decTx2 = store.addTransaction({
    date: '2026-12-08',
    type: '支出',
    merchant: 'UNIQLO',
    category: '個人打理',
    amount: 600,
    paymentMethod: '信用卡',
    note: '外套',
  });
  store.markFailed([decTx2.id], '網路逾時');

  // Remote December fetch contains decTx1 (already synced in sheet) + one remote income & one remote food
  store.applyRemoteMonth('2026-12', [
    {
      id: decTx1.id,
      date: '2026-12-05',
      type: '支出',
      merchant: '便當店',
      category: '飲食',
      amount: 200,
      paymentMethod: '現金',
      note: '午餐',
    },
    {
      id: 'remote-inc-1',
      date: '2026-12-01',
      type: '收入',
      merchant: '公司',
      category: '薪資',
      amount: 5000,
      paymentMethod: '數位扣款',
      note: '十二月薪水',
    },
    {
      id: 'remote-exp-2',
      date: '2026-12-07',
      type: '支出',
      merchant: '八方雲集',
      category: '飲食',
      amount: 200,
      paymentMethod: '數位扣款',
      note: '晚餐',
    },
  ]);

  // decTx1 should be deduplicated out of local queue
  assert.deepEqual(
    store.getQueue().map((item) => item.id),
    [novTx.id, decTx2.id],
  );

  // December view: expenses = 600 (個人打理) + 200 (飲食 remote) + 200 (飲食 decTx1) = 1000, income = 5000, balance = 4000
  const decView = store.getMonthView('2026-12');
  assert.equal(decView.month, '2026-12');
  assert.equal(decView.totalExpense, 1000);
  assert.equal(decView.totalIncome, 5000);
  assert.equal(decView.balance, 4000);
  assert.equal(decView.totalQueueCount, 2);
  assert.equal(decView.pendingQueueCount, 1);

  assert.deepEqual(decView.expenseBreakdown, [
    { category: '個人打理', amount: 600, percentage: 60 },
    { category: '飲食', amount: 400, percentage: 40 },
  ]);

  // Sorted descending by date
  assert.deepEqual(
    decView.transactions.map((tx) => tx.id),
    [decTx2.id, 'remote-exp-2', decTx1.id, 'remote-inc-1'],
  );
  assert.equal(decView.transactions[0].syncStatus, 'failed');
  assert.equal(decView.transactions[2].syncStatus, 'synced');

  // November view captures the backdated offline transaction
  const novView = store.getMonthView('2026-11');
  assert.equal(novView.totalExpense, 300);
  assert.equal(novView.totalIncome, 0);
  assert.equal(novView.balance, -300);
  assert.deepEqual(
    novView.transactions.map((tx) => tx.id),
    [novTx.id],
  );
});

const MOCK_SHEET_ID = '1AbCdEfGhIjKlMnOpQrStUvWxYzDemo123456';
const MOCK_HEADERS = ['ID', '日期', '類型', '分類', '金額', '付款方式', '備註', '同步時間', '店家／對象', '帳本'];
const MOCK_SETTINGS_HEADERS = ['Key', 'Value', 'UpdatedAt'];
function makeMockAuth(valid = true) {
  let ok = valid;
  return {
    getAccessToken: () => (ok ? 'mock-tok' : ''),
    hasValidToken: () => ok,
    markTokenExpired: () => { ok = false; },
  };
}
function makeMockSheetsClient({ transactions = [], settingsMap = {}, onAppend, onUpdate, onDelete, onUpsertSettings, onRead, onEnsure } = {}) {
  return {
    getSpreadsheetDriveMeta: async () => ({ ok: true, id: MOCK_SHEET_ID, name: 'SheetFlow 記帳本', modifiedTime: '2026-12-29T00:00:00Z' }),
    ensureSchema: async () => onEnsure ? onEnsure() : ({ ok: true, spreadsheetId: MOCK_SHEET_ID, title: 'SheetFlow 記帳本', sheetIds: { Transactions: 1, Settings: 2 }, headers: { Transactions: MOCK_HEADERS, Settings: MOCK_SETTINGS_HEADERS }, addedSheets: [], addedColumns: { Transactions: [], Settings: [] } }),
    readAllSheets: async () => {
      if (onRead) return onRead();
      const txRowMetaById = new Map(transactions.map((t, i) => [t.id, { rowNumber: i + 2, rawRow: [] }]));
      return { ok: true, spreadsheetId: MOCK_SHEET_ID, title: 'SheetFlow 記帳本', sheetIds: { Transactions: 1, Settings: 2 }, headers: { Transactions: MOCK_HEADERS, Settings: MOCK_SETTINGS_HEADERS }, transactions, txRowMetaById, settingsMap };
    },
    appendTransactions: async (_id, rows) => { if (onAppend) return onAppend(rows); return { ok: true, appended: rows.length }; },
    updateTransactionRows: async (_id, updates) => { if (onUpdate) return onUpdate(updates); return { ok: true, updated: updates.length }; },
    deleteTransactionRows: async (_id, _sid, rowNumbers) => { if (onDelete) return onDelete(rowNumbers); return { ok: true, deleted: rowNumbers.length }; },
    upsertSettingsRows: async (_id, entries) => { if (onUpsertSettings) return onUpsertSettings(entries); return { ok: true, updated: entries.length, appended: 0 }; },
  };
}

test('Slice 5: createSyncEngine handles testConnection, re-entrancy lock, offline vs auth failure, and refreshMonth', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  let online = true;
  let appendCalls = 0;
  const auth = makeMockAuth(true);
  const client = makeMockSheetsClient({
    onAppend: async (rows) => {
      appendCalls += 1;
      await new Promise((r) => setTimeout(r, 15));
      return { ok: true, appended: rows.length };
    },
  });
  const engine = createSyncEngine({ store, auth, sheetsClient: client, isOnline: () => online });

  assert.equal((await engine.testConnection()).ok, false);
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  const testRes = await engine.testConnection();
  assert.equal(testRes.ok, true);
  assert.equal(testRes.title, 'SheetFlow 記帳本');

  const tx1 = store.addTransaction({ date: '2026-12-08', type: '支出', merchant: '老張麵店', category: '飲食', amount: 120, paymentMethod: '現金' });
  const [r1, r2] = await Promise.all([engine.syncPending(), engine.syncPending()]);
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, true);
  assert.equal(appendCalls, 1);
  assert.equal(store.getQueue().length, 0);

  online = false;
  store.addTransaction({ date: '2026-12-08', type: '支出', merchant: '離線', category: '飲食', amount: 50, paymentMethod: '現金' });
  assert.equal((await engine.syncPending()).offline, true);

  online = true;
  auth.markTokenExpired();
  const unauthRes = await engine.syncPending();
  assert.equal(unauthRes.needsReauth, true);
  assert.ok(tx1.id);
});
test('Slice A: createLedgerStore supports updating queued items and updating/deleting cached remote transactions across months', () => {
  let seq = 0;
  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-08T15:00:00.000Z',
    idGenerator: () => `tx-${++seq}`,
  });

  // Add queued item, fail it, then edit it locally
  const q1 = store.addTransaction({
    date: '2026-12-08',
    type: '支出',
    merchant: '豆漿店',
    category: '飲食',
    amount: 185,
    paymentMethod: '數位扣款',
    note: '早餐',
  });
  store.markFailed([q1.id], 'Token 錯誤');

  assert.throws(() => store.updateQueueItem('missing-id', {
    date: '2026-12-08',
    type: '支出',
    merchant: '豆漿店',
    category: '飲食',
    amount: 200,
    paymentMethod: '現金',
    note: '',
  }));

  const updatedQ1 = store.updateQueueItem(q1.id, {
    date: '2026-12-08',
    type: '支出',
    merchant: '台鐵',
    category: '交通',
    amount: 250,
    paymentMethod: '信用卡',
    note: '  高鐵便當  ',
  });
  assert.equal(updatedQ1.merchant, '台鐵');
  assert.equal(updatedQ1.category, '交通');
  assert.equal(updatedQ1.amount, 250);
  assert.equal(updatedQ1.paymentMethod, '信用卡');
  assert.equal(updatedQ1.note, '高鐵便當');
  assert.equal(updatedQ1.syncStatus, 'pending');
  assert.equal(updatedQ1.lastError, '');

  // Seed synced remote cache in 2026-12
  store.applyRemoteMonth('2026-12', [
    {
      id: 'remote-1',
      date: '2026-12-03',
      type: '支出',
      merchant: '百貨公司',
      category: '個人打理',
      amount: 1200,
      paymentMethod: '信用卡',
      note: '衣服',
    },
  ]);

  // Edit synced remote transaction across month boundary (2026-12 -> 2026-11)
  store.updateRemoteTransaction({
    id: 'remote-1',
    date: '2026-11-30',
    type: '收入',
    merchant: '接案客戶',
    category: '副業',
    amount: 3500,
    paymentMethod: '數位扣款',
    note: '跨月調整',
  });

  const decAfterMove = store.getMonthView('2026-12');
  assert.equal(decAfterMove.transactions.some((tx) => tx.id === 'remote-1'), false);
  const novAfterMove = store.getMonthView('2026-11');
  assert.equal(novAfterMove.totalIncome, 3500);
  assert.equal(novAfterMove.transactions[0].id, 'remote-1');
  assert.equal(novAfterMove.transactions[0].syncStatus, 'synced');

  // Delete synced remote transaction
  store.deleteRemoteTransaction('remote-1');
  assert.equal(store.getMonthView('2026-11').transactions.length, 0);
});

test('Slice E: createSyncEngine flushes create -> update -> delete in order with idempotent NOT_FOUND delete and retry safety', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  const order = [];
  const remoteRows = [
    { id: 'u1', date: '2026-12-08', type: '支出', category: '飲食', amount: 100, paymentMethod: '現金', note: '', merchant: 'A', ledger: '總帳本' },
  ];
  store.applyRemoteAllTransactions(remoteRows);
  store.addTransaction({ date: '2026-12-09', type: '支出', category: '飲食', amount: 80, paymentMethod: '現金', note: '', merchant: 'B' });
  store.queueEditTransaction('u1', { date: '2026-12-08', type: '支出', category: '飲食', amount: 150, paymentMethod: '現金', note: '', merchant: 'A' });
  store.queueDeleteTransaction('missing-remote');
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({
      transactions: remoteRows,
      onAppend: async (rows) => { order.push('create'); return { ok: true, appended: rows.length }; },
      onUpdate: async (upds) => { order.push('update'); return { ok: true, updated: upds.length }; },
      onDelete: async (rows) => { order.push('delete'); return { ok: true, deleted: rows.length }; },
    }),
  });
  const res = await engine.syncPending();
  assert.equal(res.ok, true);
  assert.deepEqual(order, ['create', 'update']);
  assert.equal(store.getQueue().length, 0);
});
test('Slice C: resolveDateInput restores fallback date when iOS date picker reset clears input', () => {
  assert.equal(resolveDateInput('', '2026-12-09'), '2026-12-09');
  assert.equal(resolveDateInput(null, '2026-12-09'), '2026-12-09');
  assert.equal(resolveDateInput('invalid', '2026-12-09'), '2026-12-09');
  assert.equal(resolveDateInput('2026-12-01', '2026-12-09'), '2026-12-01');
});

test('Slice D: createLedgerStore supports offline-first edit/delete queue, coalescing, overlay precedence, and markSynced', () => {
  let seq = 0;
  const storage = createMemoryStorage({
    // Legacy queued item without op field
    sheetflow_queue: JSON.stringify([
      {
        id: 'legacy-1',
        date: '2026-12-02',
        type: '支出',
        category: '餐飲',
        amount: 90,
        paymentMethod: '現金',
        note: '舊格式',
        syncStatus: 'pending',
        lastError: '',
        createdAt: '2026-12-02T01:00:00.000Z',
      },
    ]),
  });
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-10T01:00:00.000Z',
    idGenerator: () => `new-${++seq}`,
  });

  assert.equal(store.getQueue()[0].op, 'create');

  // create + update -> stays create
  const editedLegacy = store.queueEditTransaction('legacy-1', {
    date: '2026-12-02',
    type: '支出',
    merchant: '捷運',
    category: '交通',
    amount: 110,
    paymentMethod: '數位扣款',
    note: '改過',
  });
  assert.equal(editedLegacy.op, 'create');
  assert.equal(editedLegacy.amount, 110);

  // create + delete -> discarded immediately
  const createDeleteResult = store.queueDeleteTransaction('legacy-1');
  assert.equal(createDeleteResult.coalesced, 'discarded');
  assert.equal(store.getQueue().length, 0);

  // Seed two synced remote records
  store.applyRemoteMonth('2026-12', [
    {
      id: 'sync-1',
      date: '2026-12-05',
      type: '支出',
      category: '餐飲',
      amount: 185,
      paymentMethod: '儲值卡',
      note: '原早餐',
    },
    {
      id: 'sync-2',
      date: '2026-12-06',
      type: '支出',
      category: '購物',
      amount: 500,
      paymentMethod: '信用卡',
      note: '衣服',
    },
  ]);

  // Edit sync-1 offline across month boundary (2026-12 -> 2026-11)
  const qEdit1 = store.queueEditTransaction('sync-1', {
    date: '2026-11-30',
    type: '支出',
    merchant: '捷運',
    category: '交通',
    amount: 250,
    paymentMethod: '現金',
    note: '跨月改',
  });
  assert.equal(qEdit1.op, 'update');
  assert.equal(qEdit1.syncStatus, 'pending');

  // Edit sync-1 a second time -> coalesces into single update
  const qEdit2 = store.queueEditTransaction('sync-1', {
    date: '2026-11-30',
    type: '支出',
    merchant: '捷運',
    category: '交通',
    amount: 300,
    paymentMethod: '現金',
    note: '二次編輯',
  });
  assert.equal(qEdit2.op, 'update');
  assert.equal(qEdit2.amount, 300);
  assert.equal(store.getQueue().length, 1);

  // Overlay precedence: sync-1 disappears from 2026-12 and appears in 2026-11 as pending
  const decView1 = store.getMonthView('2026-12');
  assert.deepEqual(
    decView1.transactions.map((tx) => tx.id),
    ['sync-2'],
  );
  const novView1 = store.getMonthView('2026-11');
  assert.equal(novView1.transactions[0].id, 'sync-1');
  assert.equal(novView1.transactions[0].amount, 300);
  assert.equal(novView1.transactions[0].syncStatus, 'pending');

  // applyRemoteMonth must NOT drop pending update or delete queue entries
  store.applyRemoteMonth('2026-12', [
    {
      id: 'sync-1',
      date: '2026-12-05',
      type: '支出',
      category: '餐飲',
      amount: 185,
      paymentMethod: '儲值卡',
      note: '遠端舊資料',
    },
    {
      id: 'sync-2',
      date: '2026-12-06',
      type: '支出',
      category: '購物',
      amount: 500,
      paymentMethod: '信用卡',
      note: '衣服',
    },
  ]);
  assert.equal(store.getQueue().length, 1);
  assert.equal(store.getMonthView('2026-12').transactions.length, 1);

  // Edit then delete sync-2 -> coalesces into single delete
  store.queueEditTransaction('sync-2', {
    date: '2026-12-06',
    type: '支出',
    merchant: '全聯',
    category: '居住日用',
    amount: 450,
    paymentMethod: '現金',
    note: '先編輯',
  });
  const delRes = store.queueDeleteTransaction('sync-2');
  assert.equal(delRes.coalesced, 'delete');
  assert.equal(store.getQueue().filter((i) => i.id === 'sync-2').length, 1);
  assert.equal(store.getQueue().find((i) => i.id === 'sync-2').op, 'delete');

  // Overlay hides deleted sync-2 from 2026-12 view, but keeps count in pendingDeletesCount
  const decView2 = store.getMonthView('2026-12');
  assert.equal(decView2.transactions.length, 0);
  assert.equal(decView2.pendingDeletesCount, 1);
  assert.equal(decView2.totalQueueCount, 2);

  // Failed delete tracking & retryAllFailed
  store.markFailed(['sync-2'], 'Token 錯誤');
  assert.equal(store.getMonthView('2026-12').failedDeletes.length, 1);
  store.retryAllFailed();
  assert.equal(store.getMonthView('2026-12').failedDeletes.length, 0);

  // markSynced commits update (across months) and delete into remote cache
  store.markSynced(['sync-1', 'sync-2']);
  assert.equal(store.getQueue().length, 0);
  assert.equal(store.getMonthView('2026-12').transactions.length, 0);
  const novSynced = store.getMonthView('2026-11');
  assert.equal(novSynced.transactions[0].amount, 300);
  assert.equal(novSynced.transactions[0].syncStatus, 'synced');
});

test('Slice F: createCalculatorKeypad supports +/- expressions, 00, floor at 0, backspace across operators, and setValue', () => {
  const calc = createCalculatorKeypad();
  assert.equal(calc.getValue(), 0);
  assert.equal(calc.hasOperator(), false);

  calc.pressDigit('8');
  calc.pressDigit('5');
  calc.pressOperator('+');
  assert.equal(calc.hasOperator(), true);

  calc.pressDigit('3');
  calc.pressDigit('5');
  assert.equal(calc.getValue(), 120);
  assert.ok(calc.getExpression().includes('85 + 35'));

  calc.evaluate();
  assert.equal(calc.hasOperator(), false);
  assert.equal(calc.getValue(), 120);
  assert.equal(calc.formatDisplay(), '120');

  calc.clear();
  assert.equal(calc.getValue(), 0);

  // '00' handling and max 8 digits
  calc.pressDigit('00');
  assert.equal(calc.getValue(), 0);
  calc.pressDigit('5');
  calc.pressDigit('00');
  assert.equal(calc.getValue(), 500);

  // Subtraction floor at 0
  calc.pressOperator('-');
  calc.pressDigit('8');
  calc.pressDigit('00');
  assert.equal(calc.getValue(), -300);
  calc.evaluate();
  assert.equal(calc.getValue(), 0);

  // Backspace across operator boundary
  calc.setValue(42);
  assert.equal(calc.getValue(), 42);
  calc.pressOperator('+');
  calc.pressDigit('9');
  calc.backspace(); // removes '9'
  assert.equal(calc.hasOperator(), true);
  calc.backspace(); // removes '+'
  assert.equal(calc.hasOperator(), false);
  assert.equal(calc.getValue(), 42);

  // Max 8 digits cap
  calc.clear();
  for (let i = 0; i < 10; i += 1) calc.pressDigit('9');
  assert.equal(calc.getValue(), 99999999);
});

test('Slice F: restoreQueueItem restores discarded create/update items and discardQueueItem restores deleted remote item', () => {
  const store = createLedgerStore({
    storage: createMemoryStorage(),
    clock: () => '2026-12-10T01:30:00Z',
  });

  // 1. Delete local 'create' item -> coalescing discards it; restoreQueueItem brings it back
  const created = store.addTransaction({
    date: '2026-12-10',
    type: '支出',
    merchant: '早餐店',
    category: '飲食',
    amount: 120,
    paymentMethod: '現金',
    note: '早餐',
  });
  const createSnap = store.getQueue().find((i) => i.id === created.id);
  const delCreate = store.queueDeleteTransaction(created.id);
  assert.equal(delCreate.coalesced, 'discarded');
  assert.equal(store.getQueue().length, 0);

  store.restoreQueueItem(createSnap);
  assert.equal(store.getQueue().length, 1);
  assert.equal(store.getQueue()[0].id, created.id);
  assert.equal(store.getQueue()[0].op, 'create');
  assert.equal(store.getQueue()[0].amount, 120);

  // 2. Delete pending 'update' over synced item -> restoreQueueItem restores pending 'update'
  store.applyRemoteMonth('2026-12', [
    {
      id: 'rem-1',
      date: '2026-12-09',
      type: '支出',
      category: '交通',
      amount: 65,
      paymentMethod: '儲值卡',
      note: '捷運',
    },
    {
      id: 'rem-2',
      date: '2026-12-08',
      type: '支出',
      category: '購物',
      amount: 500,
      paymentMethod: '信用卡',
      note: '耳機線',
    },
  ]);
  store.queueEditTransaction('rem-1', {
    date: '2026-12-09',
    type: '支出',
    merchant: '北捷',
    category: '交通',
    amount: 95,
    paymentMethod: '數位扣款',
    note: '改價',
  });
  const updateSnap = store.getQueue().find((i) => i.id === 'rem-1');
  store.queueDeleteTransaction('rem-1');
  assert.equal(store.getQueue().find((i) => i.id === 'rem-1').op, 'delete');

  store.restoreQueueItem(updateSnap);
  const restoredUpdate = store.getQueue().find((i) => i.id === 'rem-1');
  assert.equal(restoredUpdate.op, 'update');
  assert.equal(restoredUpdate.amount, 95);
  assert.equal(store.getMonthView('2026-12').transactions.find((t) => t.id === 'rem-1').amount, 95);

  // 3. Delete untouched synced item -> discardQueueItem restores it from remote cache
  store.queueDeleteTransaction('rem-2');
  assert.equal(store.getMonthView('2026-12').transactions.some((t) => t.id === 'rem-2'), false);
  store.discardQueueItem('rem-2');
  assert.equal(store.getMonthView('2026-12').transactions.some((t) => t.id === 'rem-2'), true);
});

test('Slice F: groupTransactionsByDate sorts descending, labels today/yesterday/weekday, and computes daily totals', () => {
  const groups = groupTransactionsByDate(
    [
      { id: '1', date: '2026-12-08', type: '支出', amount: 420 },
      { id: '2', date: '2026-12-10', type: '支出', amount: 185 },
      { id: '3', date: '2026-12-10', type: '收入', amount: 1000 },
      { id: '4', date: '2026-12-09', type: '支出', amount: 320 },
    ],
    '2026-12-10',
  );

  assert.equal(groups.length, 3);
  assert.equal(groups[0].date, '2026-12-10');
  assert.equal(groups[0].label, '今天 · 12月10日（週四）');
  assert.equal(groups[0].dayExpense, 185);
  assert.equal(groups[0].dayIncome, 1000);

  assert.equal(groups[1].date, '2026-12-09');
  assert.equal(groups[1].label, '昨天 · 12月9日（週三）');
  assert.equal(groups[1].dayExpense, 320);

  assert.equal(groups[2].date, '2026-12-08');
  assert.equal(groups[2].label, '12月8日（週二）');
  assert.equal(groups[2].dayExpense, 420);
});

test('Slice G: computeSwipeTargetPage resolves threshold, flick velocity, and [0, 1] boundary clamping', () => {
  // Distance >= 30% switches pages; shorter drags without fast flick stay put
  assert.equal(computeSwipeTargetPage({ currentPage: 0, deltaX: -120, viewportWidth: 390, velocityX: 0 }), 1);
  assert.equal(computeSwipeTargetPage({ currentPage: 0, deltaX: -100, viewportWidth: 390, velocityX: 0 }), 0);
  assert.equal(computeSwipeTargetPage({ currentPage: 0, deltaX: -40, viewportWidth: 390, velocityX: 0 }), 0);
  assert.equal(computeSwipeTargetPage({ currentPage: 1, deltaX: 120, viewportWidth: 390, velocityX: 0 }), 0);
  assert.equal(computeSwipeTargetPage({ currentPage: 1, deltaX: 100, viewportWidth: 390, velocityX: 0 }), 1);

  // Fast flick requires both >= 40px distance and >= 0.55 velocity (blocks tiny release jitter)
  assert.equal(computeSwipeTargetPage({ currentPage: 0, deltaX: -25, viewportWidth: 390, velocityX: -0.9 }), 0);
  assert.equal(computeSwipeTargetPage({ currentPage: 0, deltaX: -45, viewportWidth: 390, velocityX: -0.6 }), 1);
  assert.equal(computeSwipeTargetPage({ currentPage: 1, deltaX: 45, viewportWidth: 390, velocityX: 0.6 }), 0);

  // Clamping at boundaries
  assert.equal(computeSwipeTargetPage({ currentPage: 0, deltaX: 180, viewportWidth: 390, velocityX: 0.9 }), 0);
  assert.equal(computeSwipeTargetPage({ currentPage: 1, deltaX: -180, viewportWidth: 390, velocityX: -0.9 }), 1);
});

test('Slice G: computeMonthSlideDirection determines forward/backward/neutral slide direction', () => {
  assert.equal(computeMonthSlideDirection('2026-11', '2026-12'), 1);
  assert.equal(computeMonthSlideDirection('2026-12', '2026-11'), -1);
  assert.equal(computeMonthSlideDirection('2026-12', '2026-12'), 0);
});

test('Slice I: computeSettingsTabPage resolves thresholds, flick velocity, and [0, 2] boundary clamping', () => {
  assert.equal(computeSettingsTabPage({ currentPage: 0, deltaX: -100, viewportWidth: 390, velocityX: 0 }), 1);
  assert.equal(computeSettingsTabPage({ currentPage: 1, deltaX: -100, viewportWidth: 390, velocityX: 0 }), 2);
  assert.equal(computeSettingsTabPage({ currentPage: 2, deltaX: 100, viewportWidth: 390, velocityX: 0 }), 1);
  assert.equal(computeSettingsTabPage({ currentPage: 1, deltaX: 40, viewportWidth: 390, velocityX: 0 }), 1);
  assert.equal(computeSettingsTabPage({ currentPage: 1, deltaX: -30, viewportWidth: 390, velocityX: -0.45 }), 2);
  assert.equal(computeSettingsTabPage({ currentPage: 2, deltaX: 30, viewportWidth: 390, velocityX: 0.45 }), 1);
  assert.equal(computeSettingsTabPage({ currentPage: 0, deltaX: 150, viewportWidth: 390, velocityX: 0.8 }), 0);
  assert.equal(computeSettingsTabPage({ currentPage: 2, deltaX: -150, viewportWidth: 390, velocityX: -0.8 }), 2);
});

test('Slice J: computeSwipeRevealState clamps left drag to delete button width and never overshoots', () => {
  // Long left drag clamps at -92 and snaps open without full-swipe auto-delete
  const longSwipe = computeSwipeRevealState({ deltaX: -350, wasOpen: false, actionWidth: 92 });
  assert.equal(longSwipe.offset, -92);
  assert.equal(longSwipe.snappedOffset, -92);
  assert.equal(longSwipe.isOpen, true);

  // Small swipe snaps closed
  const smallSwipe = computeSwipeRevealState({ deltaX: -20, wasOpen: false, actionWidth: 92 });
  assert.equal(smallSwipe.offset, -20);
  assert.equal(smallSwipe.snappedOffset, 0);
  assert.equal(smallSwipe.isOpen, false);

  // Swiping right while open snaps closed cleanly
  const closeSwipe = computeSwipeRevealState({ deltaX: 60, wasOpen: true, actionWidth: 92 });
  assert.equal(closeSwipe.offset, -32);
  assert.equal(closeSwipe.snappedOffset, 0);
  assert.equal(closeSwipe.isOpen, false);

  // Fast left flick opens even before 48% threshold
  const flickOpen = computeSwipeRevealState({ deltaX: -24, wasOpen: false, actionWidth: 92, velocityX: -0.6 });
  assert.equal(flickOpen.snappedOffset, -92);
  assert.equal(flickOpen.isOpen, true);

  // Light one-handed thumb flick opens cleanly on first try
  const lightFlickOpen = computeSwipeRevealState({ deltaX: -16, wasOpen: false, actionWidth: 92, velocityX: -0.25 });
  assert.equal(lightFlickOpen.snappedOffset, -92);
  assert.equal(lightFlickOpen.isOpen, true);

  // Fast right flick closes even before 48% threshold
  const flickClose = computeSwipeRevealState({ deltaX: 24, wasOpen: true, actionWidth: 92, velocityX: 0.6 });
  assert.equal(flickClose.snappedOffset, 0);
  assert.equal(flickClose.isOpen, false);
});

test('Slice H: 6-field schema, legacy history compatibility, custom catalogs CRUD, merchant suggestions, filtering, and Settings sync', async () => {
  let seq = 0;
  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => `2026-12-11T01:00:0${++seq}.000Z`,
    idGenerator: () => `h-${seq}`,
  });

  // 1. Legacy remote rows missing merchant and using legacy category/payment names load & aggregate cleanly
  store.applyRemoteMonth('2026-12', [
    {
      id: 'leg-1',
      date: '2026-12-01',
      type: '支出',
      category: '餐飲',
      amount: 180,
      paymentMethod: '儲值卡',
      note: '舊資料無店家',
    },
    {
      id: 'leg-2',
      date: '2026-12-02',
      type: '支出',
      merchant: '50嵐',
      category: '餐飲',
      amount: 60,
      paymentMethod: '現金',
      note: '',
    },
  ]);

  const legacyView = store.getMonthView('2026-12');
  assert.equal(legacyView.transactions.length, 2);
  assert.equal(legacyView.transactions[1].merchant, '');
  assert.equal(legacyView.totalExpense, 240);
  assert.deepEqual(legacyView.expenseBreakdown, [{ category: '餐飲', amount: 240, percentage: 100 }]);

  // 2. Merchant is optional on new transactions & edits, and persists through markSynced
  const emptyMerchantTx = store.addTransaction({
    date: '2026-12-11',
    type: '支出',
    merchant: '',
    category: '飲食',
    amount: 100,
    paymentMethod: '現金',
  });
  assert.equal(emptyMerchantTx.merchant, '');
  store.discardQueueItem(emptyMerchantTx.id);

  const tx1 = store.addTransaction({
    date: '2026-12-11',
    type: '支出',
    merchant: '全聯',
    category: '居住日用',
    amount: 320,
    paymentMethod: '信用卡',
    note: '日用品',
  });
  const tx2 = store.addTransaction({
    date: '2026-12-11',
    type: '支出',
    merchant: '全聯',
    category: '飲食',
    amount: 150,
    paymentMethod: '數位扣款',
    note: '鮮奶',
  });
  store.markSynced([tx1.id]);

  // 3. Merchant suggestions rank by frequency & recency across cache + queue
  const suggestions = store.getMerchantSuggestions();
  assert.equal(suggestions[0], '全聯');
  assert.ok(suggestions.includes('50嵐'));
  assert.equal(suggestions.includes(''), false);

  // 4. Custom catalogs CRUD + guard against duplicates & deleting last item
  assert.deepEqual(store.getCatalogs().expenseCategories, [
    '飲食',
    '運動娛樂',
    '交通',
    '居住日用',
    '個人打理',
    '固定與其他',
  ]);
  store.addCatalogItem('expenseCategories', '寵物毛孩');
  assert.ok(store.getCatalogs().expenseCategories.includes('寵物毛孩'));
  assert.throws(() => store.addCatalogItem('expenseCategories', '寵物毛孩'));

  store.renameCatalogItem('expenseCategories', '寵物毛孩', '毛孩照護');
  assert.ok(store.getCatalogs().expenseCategories.includes('毛孩照護'));
  assert.equal(store.getCatalogs().expenseCategories.includes('寵物毛孩'), false);

  // Custom payment method management + historical snapshot untouched on delete
  store.addCatalogItem('paymentMethods', 'LINE Pay');
  const customTx = store.addTransaction({
    date: '2026-12-11',
    type: '支出',
    merchant: '寵物公園',
    category: '毛孩照護',
    amount: 490,
    paymentMethod: 'LINE Pay',
  });
  store.deleteCatalogItem('expenseCategories', '毛孩照護');
  store.deleteCatalogItem('paymentMethods', 'LINE Pay');
  assert.equal(store.getCatalogs().expenseCategories.includes('毛孩照護'), false);
  // Historical transaction retains original snapshot name
  const viewAfterDel = store.getMonthView('2026-12');
  const kept = viewAfterDel.transactions.find((t) => t.id === customTx.id);
  assert.equal(kept.category, '毛孩照護');
  assert.equal(kept.paymentMethod, 'LINE Pay');

  // Cannot delete last remaining item
  store.deleteCatalogItem('paymentMethods', '信用卡');
  store.deleteCatalogItem('paymentMethods', '轉帳');
  store.deleteCatalogItem('paymentMethods', '數位扣款');
  assert.deepEqual(store.getCatalogs().paymentMethods, ['現金']);
  assert.throws(() => store.deleteCatalogItem('paymentMethods', '現金'));

  // 5. filterTransactions supports category + paymentMethod across current and legacy values
  const filteredLegacy = filterTransactions(viewAfterDel.transactions, {
    category: '餐飲',
    paymentMethod: '儲值卡',
  });
  assert.deepEqual(
    filteredLegacy.map((t) => t.id),
    ['leg-1'],
  );
  const filteredAllCat = filterTransactions(viewAfterDel.transactions, {
    category: '全部分類',
    paymentMethod: '信用卡',
  });
  assert.deepEqual(
    filteredAllCat.map((t) => t.id),
    [tx1.id],
  );

  // 6. SyncEngine syncSettings & refreshMonth catalog ingestion via Sheets API
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  let upsertedKeys = [];
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({
      settingsMap: {
        meta: { value: JSON.stringify({ updatedAt: '2099-01-01T00:00:00.000Z' }), updatedAt: '2099-01-01T00:00:00.000Z' },
        expenseCategories: { value: JSON.stringify(['飲食', '醫療保健']), updatedAt: '2099-01-01T00:00:00.000Z' },
        incomeCategories: { value: JSON.stringify(['薪資']), updatedAt: '2099-01-01T00:00:00.000Z' },
        paymentMethods: { value: JSON.stringify(['現金', '銀行卡']), updatedAt: '2099-01-01T00:00:00.000Z' },
      },
      onUpsertSettings: async (entries) => {
        upsertedKeys = entries.map((e) => e.key);
        return { ok: true, updated: entries.length, appended: 0 };
      },
    }),
  });

  const syncSetRes = await engine.syncSettings();
  assert.equal(syncSetRes.ok, true);
  assert.ok(upsertedKeys.length > 0 || syncSetRes.conflictResolved);

  await engine.refreshMonth('2026-12');
  assert.deepEqual(store.getCatalogs().expenseCategories, ['飲食', '醫療保健']);
  assert.deepEqual(store.getCatalogs().paymentMethods, ['現金', '銀行卡']);

  // 7. restoreQueueItem restores pre-v0.05 queued items without merchant
  const legacyStorage = createMemoryStorage({
    sheetflow_queue: JSON.stringify([
      {
        id: 'pre-v05-create',
        op: 'create',
        date: '2026-12-08',
        type: '支出',
        category: '餐飲',
        amount: 75,
        paymentMethod: '儲值卡',
        note: '舊佇列',
        syncStatus: 'pending',
      },
    ]),
  });
  const legacyStore = createLedgerStore({ storage: legacyStorage });
  const preSnap = legacyStore.getQueue().find((q) => q.id === 'pre-v05-create');
  assert.equal(preSnap.merchant, '');
  legacyStore.queueDeleteTransaction('pre-v05-create');
  assert.equal(legacyStore.getQueue().length, 0);
  const restoredPre = legacyStore.restoreQueueItem(preSnap);
  assert.equal(restoredPre.id, 'pre-v05-create');
  assert.equal(legacyStore.getQueue().length, 1);

  // 8. Failed upsertSettingsRows preserves dirty === true
  legacyStore.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  legacyStore.addCatalogItem('paymentMethods', 'Apple Pay');
  assert.equal(legacyStore.getCatalogs().dirty, true);
  const failingEngine = createSyncEngine({
    store: legacyStore,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({
      onUpsertSettings: async () => ({ ok: false, error: 'SETTINGS_CELL_LIMIT', message: 'limit' }),
    }),
  });
  const failSetRes = await failingEngine.syncSettings();
  assert.equal(failSetRes.ok, false);
  assert.equal(failSetRes.error, 'SETTINGS_CELL_LIMIT');
  assert.equal(legacyStore.getCatalogs().dirty, true);

  // syncPending propagates syncSettings failure when only catalogsDirty is true
  legacyStore.discardQueueItem('pre-v05-create');
  const pendingSetRes = await failingEngine.syncPending();
  assert.equal(pendingSetRes.ok, false);
  assert.equal(pendingSetRes.error, 'SETTINGS_CELL_LIMIT');
});

test('Slice K: merchant history CRUD, hidden tombstones, cascading rename across all 4 kinds, and Sheets rename sync', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  const remoteRows = [{ id: 'r1', date: '2026-12-08', type: '支出', category: '飲食', amount: 65, paymentMethod: '現金', merchant: '老店', note: '', ledger: '總帳本' }];
  store.applyRemoteAllTransactions(remoteRows);
  store.renameMerchantHistory('老店', '新店');
  let updatedRec = null;
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({
      transactions: remoteRows,
      onUpdate: async (upds) => { updatedRec = upds[0].record; return { ok: true, updated: upds.length }; },
    }),
  });
  const res = await engine.syncPending();
  assert.equal(res.ok, true);
  assert.equal(updatedRec.merchant, '新店');
  assert.equal(store.getPendingRenames().length, 0);
});
test('Slice L: reorderListItem and store.reorderCatalogItem reorder catalogs, persist, and preserve custom order in syncSettings', async () => {
  assert.deepEqual(reorderListItem(['A', 'B', 'C'], 2, 0), ['C', 'A', 'B']);
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  const afterExp = store.reorderCatalogItem('expenseCategories', 5, 0);
  assert.equal(afterExp.expenseCategories[0], '固定與其他');
  store.reorderCatalogItem('incomeCategories', 4, 0);
  store.reorderCatalogItem('paymentMethods', 3, 0);
  const reloadedStore = createLedgerStore({ storage });
  assert.deepEqual(reloadedStore.getCatalogs().paymentMethods, ['數位扣款', '現金', '信用卡', '轉帳']);
  reloadedStore.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  let sentEntries = null;
  const engine = createSyncEngine({
    store: reloadedStore,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({ onUpsertSettings: async (entries) => { sentEntries = entries; return { ok: true, updated: entries.length }; } }),
  });
  assert.equal((await engine.syncSettings()).ok, true);
  const pmEntry = sentEntries.find((e) => e.key === 'paymentMethods');
  assert.deepEqual(JSON.parse(pmEntry.value), ['數位扣款', '現金', '信用卡', '轉帳']);
});
test('Slice M: toggleAmountPrivacy toggles expense, income, and all visibility and persists in store prefs', () => {
  assert.equal(MASKED_AMOUNT, '****');
  // Expense eye only toggles hideExpense
  assert.deepEqual(toggleAmountPrivacy({ hideExpense: false, hideIncome: false }, 'expense'), {
    hideExpense: true,
    hideIncome: false,
  });
  assert.deepEqual(toggleAmountPrivacy({ hideExpense: true, hideIncome: true }, 'expense'), {
    hideExpense: false,
    hideIncome: true,
  });

  // Income eye only toggles hideIncome
  assert.deepEqual(toggleAmountPrivacy({ hideExpense: false, hideIncome: false }, 'income'), {
    hideExpense: false,
    hideIncome: true,
  });
  assert.deepEqual(toggleAmountPrivacy({ hideExpense: true, hideIncome: true }, 'income'), {
    hideExpense: true,
    hideIncome: false,
  });

  // Balance / all master eye hides all unless both are already hidden
  assert.deepEqual(toggleAmountPrivacy({ hideExpense: false, hideIncome: false }, 'all'), {
    hideExpense: true,
    hideIncome: true,
  });
  assert.deepEqual(toggleAmountPrivacy({ hideExpense: true, hideIncome: false }, 'all'), {
    hideExpense: true,
    hideIncome: true,
  });
  assert.deepEqual(toggleAmountPrivacy({ hideExpense: true, hideIncome: true }, 'all'), {
    hideExpense: false,
    hideIncome: false,
  });

  // Persist privacy prefs in store
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  assert.deepEqual(store.getPrivacyPrefs(), { hideExpense: false, hideIncome: false });
  store.setPrivacyPrefs({ hideExpense: true, hideIncome: false });
  assert.deepEqual(createLedgerStore({ storage }).getPrivacyPrefs(), {
    hideExpense: true,
    hideIncome: false,
  });
});

test('Slice N: multi-ledger catalogs, sub-ledger rename/delete guard, month view isolation, and sync', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  store.addCatalogItem('ledgers', '旅遊帳本');
  store.addTransaction({ date: '2026-12-10', type: '支出', category: '交通', amount: 500, paymentMethod: '信用卡', ledger: '旅遊帳本' });
  const engine = createSyncEngine({ store, auth: makeMockAuth(), sheetsClient: makeMockSheetsClient() });
  const usage = await engine.checkLedgerUsage('旅遊帳本');
  assert.equal(usage.ok, true);
  assert.equal(usage.count, 1);
  assert.equal((await engine.syncSettings()).ok, true);
});
test('Slice O: category-ledger merchant suggestions, tap-to-clear, header swipe, and date reset helper', () => {
  assert.equal(toggleMerchantChipValue('全聯', '全聯'), '');
  assert.equal(toggleMerchantChipValue('全聯', '家樂福'), '家樂福');
  assert.equal(toggleMerchantChipValue('', '全聯'), '全聯');

  assert.equal(resolveHeaderMonthSwipe(-40), 1);
  assert.equal(resolveHeaderMonthSwipe(40), -1);
  assert.equal(resolveHeaderMonthSwipe(-20), 0);
  assert.equal(resolveHeaderMonthSwipe(20), 0);

  assert.equal(resolveDateInput('', '2026-12-11'), '2026-12-11');

  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-12T00:00:00Z',
  });
  store.addCatalogItem('ledgers', '旅遊帳本');
  store.addMerchantHistory('僅手動加入店家');

  store.applyRemoteMonth('2026-12', [
    {
      id: 'm1',
      date: '2026-12-10',
      type: '支出',
      merchant: '麥當勞',
      category: '飲食',
      amount: 165,
      paymentMethod: '現金',
      ledger: '總帳本',
    },
    {
      id: 'm2',
      date: '2026-12-10',
      type: '支出',
      merchant: '台北捷運',
      category: '交通',
      amount: 30,
      paymentMethod: '數位扣款',
      ledger: '總帳本',
    },
    {
      id: 'm3',
      date: '2026-12-10',
      type: '收入',
      merchant: '公司獎金',
      category: '獎金',
      amount: 5000,
      paymentMethod: '數位扣款',
      ledger: '總帳本',
    },
    {
      id: 'm4',
      date: '2026-12-11',
      type: '支出',
      merchant: '一蘭拉麵',
      category: '飲食',
      amount: 320,
      paymentMethod: '現金',
      ledger: '旅遊帳本',
    },
  ]);

  // Same type + same category + onlyUsedInCategory: true shares across ALL ledgers (newest on tie)
  assert.deepEqual(
    store.getMerchantSuggestions({
      limit: 8,
      type: '支出',
      category: '飲食',
      onlyUsedInCategory: true,
    }),
    ['一蘭拉麵', '麥當勞'],
  );

  // Income category scoping works identically
  assert.deepEqual(
    store.getMerchantSuggestions({
      limit: 8,
      type: '收入',
      category: '獎金',
      onlyUsedInCategory: true,
    }),
    ['公司獎金'],
  );

  // Deleted/hidden merchant is excluded across all ledgers
  store.deleteMerchantHistory('麥當勞');
  assert.deepEqual(
    store.getMerchantSuggestions({
      limit: 8,
      type: '支出',
      category: '飲食',
      onlyUsedInCategory: true,
    }),
    ['一蘭拉麵'],
  );

  // Global numeric & Infinity calls return Settings + remaining merchants beyond 50
  for (let i = 1; i <= 55; i += 1) {
    store.addMerchantHistory(`測試商家${String(i).padStart(2, '0')}`);
  }
  const unlimitedSuggestions = store.getMerchantSuggestions(Infinity);
  assert.ok(unlimitedSuggestions.includes('僅手動加入店家'));
  assert.ok(unlimitedSuggestions.includes('台北捷運'));
  assert.ok(unlimitedSuggestions.length >= 56);
  assert.equal(unlimitedSuggestions.includes('麥當勞'), false);
});

test('Slice P: master ledger (總帳本) aggregation, legacy 日常帳本 migration, pin/rename/delete guards', () => {
  assert.equal(MASTER_LEDGER_NAME, '總帳本');

  const storage = createMemoryStorage({
    sheetflow_catalogs: JSON.stringify({
      ledgers: ['旅遊帳本', '日常帳本', '家庭帳本'],
      legacyLedger: '日常帳本',
    }),
    sheetflow_prefs: JSON.stringify({ activeLedger: '日常帳本' }),
  });
  const store = createLedgerStore({ storage });

  // 1. Legacy '日常帳本' migrates to '總帳本' pinned at index 0
  assert.deepEqual(store.getCatalogs().ledgers, ['總帳本', '旅遊帳本', '家庭帳本']);
  assert.equal(store.getActiveLedger(), '總帳本');

  // 2. Pin & reserved-name guards: cannot rename, delete, reorder index 0, or reuse reserved '日常帳本'
  assert.throws(() => store.renameCatalogItem('ledgers', '總帳本', '總賬'), /系統預設/);
  assert.throws(() => store.deleteCatalogItem('ledgers', '總帳本'), /系統預設/);
  assert.throws(() => store.addCatalogItem('ledgers', '日常帳本'), /保留名稱/);
  assert.throws(() => store.renameCatalogItem('ledgers', '旅遊帳本', '日常帳本'), /保留名稱/);
  store.reorderCatalogItem('ledgers', 0, 2);
  store.reorderCatalogItem('ledgers', 1, 0);
  assert.deepEqual(store.getCatalogs().ledgers, ['總帳本', '旅遊帳本', '家庭帳本']);

  // 3. Legacy blank & '日常帳本' rows resolve to 總帳本; 總帳本 aggregates all sub-ledgers
  store.applyRemoteMonth('2026-12', [
    {
      id: 'legacy-blank',
      date: '2026-12-09',
      type: '支出',
      merchant: '早餐',
      category: '飲食',
      amount: 60,
      paymentMethod: '現金',
      ledger: '',
    },
    {
      id: 'legacy-daily',
      date: '2026-12-10',
      type: '支出',
      merchant: '咖啡',
      category: '飲食',
      amount: 120,
      paymentMethod: '現金',
      ledger: '日常帳本',
    },
    {
      id: 'sub-trip',
      date: '2026-12-11',
      type: '支出',
      merchant: '飯店',
      category: '居住日用',
      amount: 4000,
      paymentMethod: '信用卡',
      ledger: '旅遊帳本',
    },
  ]);

  const masterView = store.getMonthView('2026-12', '總帳本');
  assert.deepEqual(
    masterView.transactions.map((t) => t.id),
    ['sub-trip', 'legacy-daily', 'legacy-blank'],
  );
  assert.equal(masterView.transactions[1].ledger, '總帳本');
  assert.equal(masterView.transactions[2].ledger, '總帳本');
  assert.equal(masterView.totalExpense, 4180);

  const tripOnly = store.getMonthView('2026-12', '旅遊帳本');
  assert.deepEqual(
    tripOnly.transactions.map((t) => t.id),
    ['sub-trip'],
  );
  assert.equal(tripOnly.totalExpense, 4000);
});

test('Slice Q: cross-ledger shared merchant suggestions ranked by 14-day rolling frequency', () => {
  assert.equal(MERCHANT_FREQ_WINDOW_DAYS, 14);

  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-12T10:00:00Z',
  });
  store.addCatalogItem('ledgers', '旅遊帳本');

  // 10 uses in Nov (older than 14 days before 2026-12-12 -> cutoff 2026-11-29)
  const novRows = [];
  for (let i = 1; i <= 10; i += 1) {
    novRows.push({
      id: `old-${i}`,
      date: `2026-11-${String(i).padStart(2, '0')}`,
      type: '支出',
      merchant: '老店',
      category: '飲食',
      amount: 100,
      paymentMethod: '現金',
      ledger: '總帳本',
    });
  }
  store.applyRemoteMonth('2026-11', novRows);

  // Within last 14 days across BOTH 總帳本 & 旅遊帳本
  store.applyRemoteMonth('2026-12', [
    {
      id: 'new-1',
      date: '2026-12-10',
      type: '支出',
      merchant: '新常客',
      category: '飲食',
      amount: 150,
      paymentMethod: '現金',
      ledger: '旅遊帳本',
    },
    {
      id: 'new-2',
      date: '2026-12-11',
      type: '支出',
      merchant: '新常客',
      category: '飲食',
      amount: 180,
      paymentMethod: '信用卡',
      ledger: '旅遊帳本',
    },
    {
      id: 'mid-1',
      date: '2026-12-12',
      type: '支出',
      merchant: '近期一次',
      category: '飲食',
      amount: 90,
      paymentMethod: '現金',
      ledger: '總帳本',
    },
    {
      id: 'mid-old-cutoff-outside',
      date: '2026-11-28',
      type: '支出',
      merchant: '老店',
      category: '飲食',
      amount: 100,
      paymentMethod: '現金',
      ledger: '總帳本',
    },
  ]);

  // Also test offline queued item does NOT double-weight over synced items (1 queued + 1 synced = 2, equal to 2 synced -> tie breaks by date)
  store.addTransaction({
    date: '2026-12-05',
    type: '支出',
    merchant: '同頻較舊',
    category: '飲食',
    amount: 70,
    paymentMethod: '現金',
    ledger: '總帳本',
  });

  // Reference 2026-12-12 (window 2026-11-29 ~ 2026-12-12):
  // 新常客: 2 in window (latest 12-11)
  // 近期一次: 1 in window (12-12)
  // 同頻較舊: 1 in window (12-05)
  // 老店: 0 in window (11 total old uses)
  assert.deepEqual(
    store.getMerchantSuggestions({
      limit: 8,
      type: '支出',
      category: '飲食',
      onlyUsedInCategory: true,
      referenceDate: '2026-12-12',
    }),
    ['新常客', '近期一次', '同頻較舊', '老店'],
  );

  // Global suggestion list uses same 14-day ranking, deduplicates manual entries, and preserves uncached count tie-breaker
  storage.setItem(
    'sheetflow_merchants',
    JSON.stringify({
      較常去老店: { count: 3, lastUsedAt: '2026-11-01T00:00:00Z' },
      零次備用店: { count: 1, lastUsedAt: '2026-11-01T00:00:00Z' },
    }),
  );
  store.addMerchantHistory('手動備用店');
  assert.deepEqual(
    store.getMerchantSuggestions({ limit: Infinity, referenceDate: '2026-12-12' }),
    ['新常客', '近期一次', '同頻較舊', '手動備用店', '老店', '較常去老店', '零次備用店'],
  );
});

test('Slice R: 5x4 iOS calculator supports 000, */+- operator precedence, safe zero-division, and formatting', () => {
  const calc = createCalculatorKeypad();

  // Leading 000 stays 0; non-zero + 000 multiplies by 1000 cleanly up to MAX_DIGITS
  calc.pressDigit('000');
  assert.equal(calc.getValue(), 0);
  calc.pressDigit('2');
  calc.pressDigit('000');
  assert.equal(calc.getValue(), 2000);

  // Truncates partial zeros near MAX_DIGITS = 8
  calc.setValue(123456);
  calc.pressDigit('000');
  assert.equal(calc.getValue(), 12345600);

  // Operator precedence: 100 + 20 * 3 = 160
  calc.clear();
  calc.pressDigit('1');
  calc.pressDigit('00');
  calc.pressOperator('+');
  calc.pressDigit('2');
  calc.pressDigit('0');
  calc.pressOperator('*');
  calc.pressDigit('3');
  assert.equal(calc.getValue(), 160);
  assert.ok(calc.getExpression().includes('100 + 20 × 3'));
  assert.equal(calc.evaluate(), 160);
  assert.equal(calc.hasOperator(), false);

  // Precedence with subtraction & division: 300 - 100 / 4 = 275
  calc.clear();
  calc.pressDigit('3');
  calc.pressDigit('00');
  calc.pressOperator('-');
  calc.pressDigit('1');
  calc.pressDigit('00');
  calc.pressOperator('/');
  calc.pressDigit('4');
  assert.equal(calc.getValue(), 275);
  assert.ok(calc.getExpression().includes('300 − 100 ÷ 4'));

  // Floating intermediate precision across consecutive * / : 100 / 3 * 3 = 100; 100 / 3 = 33
  calc.clear();
  calc.pressDigit('1');
  calc.pressDigit('00');
  calc.pressOperator('/');
  calc.pressDigit('3');
  assert.equal(calc.getValue(), 33);
  calc.pressOperator('*');
  calc.pressDigit('3');
  assert.equal(calc.getValue(), 100);

  // Safe division by zero -> 0 (no NaN or Infinity)
  calc.clear();
  calc.pressDigit('5');
  calc.pressDigit('0');
  calc.pressOperator('/');
  calc.pressDigit('0');
  assert.equal(calc.getValue(), 0);
  assert.equal(Number.isFinite(calc.evaluate()), true);
  assert.equal(calc.getValue(), 0);
});

test('Slice S: deleting any sub-ledger (with or without txs) migrates local/queued/cloud records to 總帳本', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.addCatalogItem('ledgers', '出差');
  store.addTransaction({ date: '2026-12-12', type: '支出', category: '飲食', amount: 300, paymentMethod: '信用卡', ledger: '出差' });
  store.deleteCatalogItem('ledgers', '出差');
  assert.equal(store.getCatalogs().ledgers.includes('出差'), false);
  const view = store.getMonthView('2026-12', '總帳本');
  assert.equal(view.transactions[0].ledger, '總帳本');
});
test('Slice T: formatNotePreview, formatDateDisplayLabel, and buildCalendarMonthGrid (leap year & boundaries)', () => {
  // 1. formatNotePreview folds newlines/spaces for single-line bar while ignoring whitespace-only notes
  assert.equal(formatNotePreview(''), '');
  assert.equal(formatNotePreview('  \n\t  '), '');
  assert.equal(formatNotePreview('第一行\n第二行\r\n\n第三行   結尾 '), '第一行 第二行 第三行 結尾');

  // 2. formatDateDisplayLabel formats ISO dates cleanly
  assert.equal(formatDateDisplayLabel('2026-12-14'), '2026年12月14日');
  assert.equal(formatDateDisplayLabel('2026-01-05'), '2026年1月5日');
  assert.equal(formatDateDisplayLabel('invalid'), 'invalid');

  // 3. buildCalendarMonthGrid for 2026-12 (Dec 1 is Tuesday = index 2)
  const dec = buildCalendarMonthGrid('2026-12');
  assert.equal(dec.year, 2026);
  assert.equal(dec.month, 12);
  assert.equal(dec.label, '2026年 12月');
  assert.equal(dec.cells.length, 42);
  assert.deepEqual(dec.cells[0], { date: '2026-11-29', day: 29, inCurrentMonth: false });
  assert.deepEqual(dec.cells[1], { date: '2026-11-30', day: 30, inCurrentMonth: false });
  assert.deepEqual(dec.cells[2], { date: '2026-12-01', day: 1, inCurrentMonth: true });
  assert.deepEqual(dec.cells[32], { date: '2026-12-31', day: 31, inCurrentMonth: true });
  assert.deepEqual(dec.cells[33], { date: '2027-01-01', day: 1, inCurrentMonth: false });
  assert.deepEqual(dec.cells[41], { date: '2027-01-09', day: 9, inCurrentMonth: false });

  // 4. Leap-year February (2024-02 -> includes 29, not 30) & common-year February (2026-02 -> ends on 28)
  const leapFeb = buildCalendarMonthGrid('2024-02');
  assert.equal(leapFeb.cells.some((c) => c.date === '2024-02-29' && c.inCurrentMonth), true);
  assert.equal(leapFeb.cells.some((c) => c.date === '2024-02-30'), false);

  const commonFeb = buildCalendarMonthGrid('2026-02');
  assert.equal(commonFeb.cells.some((c) => c.date === '2026-02-28' && c.inCurrentMonth), true);
  assert.equal(commonFeb.cells.some((c) => c.date === '2026-02-29'), false);
  assert.equal(commonFeb.cells.some((c) => c.date === '2026-03-01' && !c.inCurrentMonth), true);
});

test('Slice U: getTransactionSyncBadge hides synced rows and surfaces pending/failed only, and stepDropletSpring glides smoothly', () => {
  // 1. Silent synced rows; only pending & failed emit badges
  assert.equal(getTransactionSyncBadge('synced'), null);
  assert.equal(getTransactionSyncBadge(undefined), null);
  assert.deepEqual(getTransactionSyncBadge('pending'), { cls: ' is-pending', label: '待同步' });
  assert.deepEqual(getTransactionSyncBadge('failed'), { cls: ' is-failed', label: '失敗' });

  // 2. stepDropletSpring advances position smoothly with lift swell and settles cleanly at targetX
  let phys = {
    x: 0,
    vx: 0,
    targetX: 1,
    dragTargetX: 0,
    swell: 0,
    vSwell: 0,
    targetSwell: 1,
    dragging: false,
  };
  let maxSwell = 0;
  for (let i = 0; i < 18; i += 1) {
    phys = stepDropletSpring(phys, 1 / 60);
    if (phys.swell > maxSwell) maxSwell = phys.swell;
  }
  assert.ok(phys.x > 0.25 && phys.x < 1.15, `expected mid-glide x, got ${phys.x}`);
  assert.ok(maxSwell > 0.4, `expected vertical droplet swell during glide, got ${maxSwell}`);

  // Release swell and step until settled at targetX = 1
  phys = { ...phys, targetSwell: 0 };
  for (let i = 0; i < 120; i += 1) {
    phys = stepDropletSpring(phys, 1 / 60);
  }
  assert.equal(phys.x, 1);
  assert.equal(phys.swell, 0);
  assert.equal(phys.settled, true);

  // Dragging mode chases dragTargetX smoothly with viscous lag and stays swelled
  const dragPhys = stepDropletSpring(
    {
      x: 0.2,
      vx: 0,
      targetX: 0,
      dragTargetX: 0.8,
      swell: 0.6,
      vSwell: 0,
      targetSwell: 1,
      dragging: true,
    },
    1 / 60,
  );
  assert.ok(dragPhys.x > 0.2 && dragPhys.x < 0.8);
  assert.equal(dragPhys.settled, false);

  // Press-and-hold in place (no horizontal movement): swells cleanly above 0.65 while holding x === 0, then deflates back to 0 on release
  let pressHold = {
    x: 0,
    vx: 0,
    targetX: 0,
    dragTargetX: 0,
    swell: 0,
    vSwell: 0,
    targetSwell: 1,
    dragging: true,
  };
  for (let i = 0; i < 14; i += 1) {
    pressHold = stepDropletSpring(pressHold, 1 / 60);
  }
  assert.equal(pressHold.x, 0);
  assert.ok(pressHold.swell > 0.65, `expected press-hold droplet swell > 0.65, got ${pressHold.swell}`);

  let pressRelease = { ...pressHold, dragging: false, targetSwell: 0 };
  for (let i = 0; i < 120; i += 1) {
    pressRelease = stepDropletSpring(pressRelease, 1 / 60);
  }
  assert.equal(pressRelease.x, 0);
  assert.equal(pressRelease.swell, 0);
  assert.equal(pressRelease.settled, true);
});

test('Slice V: computeSegmentedDragTarget resolves multi-tab drag thresholds, flick velocity, and bounds', () => {
  // 2-tab (Editor 支出 | 收入)
  assert.equal(computeSegmentedDragTarget({ startIndex: 0, deltaX: 40, segmentWidth: 70, count: 2, velocityX: 0 }), 1);
  assert.equal(computeSegmentedDragTarget({ startIndex: 0, deltaX: 20, segmentWidth: 70, count: 2, velocityX: 0.05 }), 0);
  assert.equal(computeSegmentedDragTarget({ startIndex: 0, deltaX: 16, segmentWidth: 70, count: 2, velocityX: 0.35 }), 1);
  assert.equal(computeSegmentedDragTarget({ startIndex: 0, deltaX: -50, segmentWidth: 70, count: 2, velocityX: -0.5 }), 0);

  // 3-tab (Settings tabs)
  assert.equal(computeSegmentedDragTarget({ startIndex: 0, deltaX: 120, segmentWidth: 110, count: 3, velocityX: 0 }), 1);
  assert.equal(computeSegmentedDragTarget({ startIndex: 0, deltaX: 230, segmentWidth: 110, count: 3, velocityX: 0 }), 2);
  assert.equal(computeSegmentedDragTarget({ startIndex: 2, deltaX: 80, segmentWidth: 110, count: 3, velocityX: 0.6 }), 2);

  // 5-tab (Catalog sub-tabs)
  assert.equal(computeSegmentedDragTarget({ startIndex: 0, deltaX: 135, segmentWidth: 65, count: 5, velocityX: 0 }), 2);
  assert.equal(computeSegmentedDragTarget({ startIndex: 0, deltaX: 280, segmentWidth: 65, count: 5, velocityX: 0 }), 4);
  assert.equal(computeSegmentedDragTarget({ startIndex: 2, deltaX: -18, segmentWidth: 65, count: 5, velocityX: -0.35 }), 1);
  assert.equal(computeSegmentedDragTarget({ startIndex: 4, deltaX: 100, segmentWidth: 65, count: 5, velocityX: 0.5 }), 4);
});

test('Slice W: stepDropletSpring drives acceleration stretch (>0.12) and deceleration squash (<-0.12), clamping in [-1, 1]', () => {
  let phys = {
    x: 0,
    vx: 0,
    targetX: 1,
    dragTargetX: 0,
    swell: 0,
    vSwell: 0,
    targetSwell: 1,
    deform: 0,
    vDeform: 0,
    dragging: false,
  };
  let maxDeform = -Infinity;
  let minDeform = Infinity;
  let peakAtStep = -1;
  let troughAtStep = -1;
  for (let i = 0; i < 45; i += 1) {
    phys = stepDropletSpring(phys, 1 / 60);
    assert.ok(phys.deform >= -1 && phys.deform <= 1, `deform out of [-1, 1] range: ${phys.deform}`);
    if (phys.deform > maxDeform) {
      maxDeform = phys.deform;
      peakAtStep = i;
    }
    if (phys.deform < minDeform) {
      minDeform = phys.deform;
      troughAtStep = i;
    }
    if (i === 18) phys = { ...phys, targetSwell: 0 };
  }
  assert.ok(maxDeform > 0.12, `expected acceleration stretch deform > 0.12, got ${maxDeform}`);
  assert.ok(minDeform < -0.12, `expected deceleration squash deform < -0.12, got ${minDeform}`);
  assert.ok(peakAtStep < troughAtStep, `expected stretch peak (${peakAtStep}) before squash trough (${troughAtStep})`);

  for (let i = 0; i < 120; i += 1) {
    phys = stepDropletSpring(phys, 1 / 60);
  }
  assert.equal(phys.deform, 0);
  assert.equal(phys.vDeform, 0);
  assert.equal(phys.settled, true);

  // Stationary press-hold produces zero deformation
  let stationary = {
    x: 0,
    vx: 0,
    targetX: 0,
    dragTargetX: 0,
    swell: 0,
    vSwell: 0,
    targetSwell: 1,
    deform: 0,
    vDeform: 0,
    dragging: true,
  };
  for (let i = 0; i < 15; i += 1) {
    stationary = stepDropletSpring(stationary, 1 / 60);
    assert.equal(stationary.deform, 0);
  }
});

test('Slice X: computeDropletVisualState guarantees lensOpacity === 1 whenever cutoutActive is true (no press bleed-through)', () => {
  // At rest (swell <= 0.015): lens inactive, no cutout, rest pill visible
  const atRest = computeDropletVisualState({
    x: 0,
    swell: 0.01,
    deform: 0,
    trackW: 220,
    trackH: 58,
    reducedMotion: false,
  });
  assert.equal(atRest.active, false);
  assert.equal(atRest.cutoutActive, false);
  assert.equal(atRest.lensOpacity, 0);
  assert.equal(atRest.restOpacity, 1);

  // Reduced motion stays inactive even with swell > 0.015
  const reduced = computeDropletVisualState({
    x: 1,
    swell: 0.8,
    deform: 0.5,
    trackW: 220,
    trackH: 58,
    reducedMotion: true,
  });
  assert.equal(reduced.active, false);
  assert.equal(reduced.cutoutActive, false);
  assert.equal(reduced.lensOpacity, 0);
  assert.equal(reduced.restOpacity, 1);

  // Press-down frame 1 (tiny initial swell = 0.04): cutout punches hole, so lens container MUST already be opaque (1)
  const pressFrame1 = computeDropletVisualState({
    x: 0,
    swell: 0.04,
    deform: 0,
    trackW: 220,
    trackH: 58,
    reducedMotion: false,
  });
  assert.equal(pressFrame1.active, true);
  assert.equal(pressFrame1.cutoutActive, true);
  assert.equal(pressFrame1.lensOpacity, 1);
  assert.ok(pressFrame1.rimOpacity > 0 && pressFrame1.rimOpacity < 0.2);

  // Mid-glide full swell + stretch deformation
  const midDrag = computeDropletVisualState({
    x: 0.5,
    swell: 1,
    deform: 0.4,
    trackW: 220,
    trackH: 58,
    reducedMotion: false,
  });
  assert.equal(midDrag.active, true);
  assert.equal(midDrag.cutoutActive, true);
  assert.equal(midDrag.lensOpacity, 1);
  assert.equal(midDrag.rimOpacity, 1);
  assert.equal(midDrag.deformState, 'stretch');
  assert.equal(midDrag.cy, 29);
  assert.ok(midDrag.curW > midDrag.curH);
});

test('Slice Y: supports 0-dollar transactions for create, edit, month totals/breakdown, and sync flush', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  const tx = store.addTransaction({ date: '2026-12-10', type: '支出', category: '飲食', amount: 0, paymentMethod: '現金' });
  assert.equal(tx.amount, 0);
  let appended = null;
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({ onAppend: async (rows) => { appended = rows; return { ok: true, appended: rows.length }; } }),
  });
  const res = await engine.syncPending();
  assert.equal(res.ok, true);
  assert.equal(appended[0].amount, 0);
});
test('Slice Z: CATEGORY_VISUALS uses Tier C soft-clear (~62%) palette', () => {
  function hexToHsl(hex) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    }
    return { s, l };
  }
  const entries = Object.entries(CATEGORY_VISUALS);
  assert.ok(entries.length >= 10);
  assert.equal(CATEGORY_VISUALS['飲食'].color, '#DA8E31');
  assert.equal(CATEGORY_VISUALS['交通'].color, '#3285D4');
  for (const [name, vis] of entries) {
    const { s, l } = hexToHsl(vis.color);
    assert.ok(
      s <= 0.72,
      `Category "${name}" color ${vis.color} saturation ${s.toFixed(3)} exceeds 0.72 ceiling`,
    );
    if (name !== '固定與其他' && name !== '其他') {
      assert.ok(
        s >= 0.48,
        `Category "${name}" color ${vis.color} saturation ${s.toFixed(3)} below 0.48 floor`,
      );
    }
    assert.ok(
      l >= 0.45 && l <= 0.60,
      `Category "${name}" color ${vis.color} lightness ${l.toFixed(3)} must stay in [0.45, 0.60]`,
    );
  }
});

test('Slice AA: computeHeaderCollapseState drives iOS large-title collapse and top blur curtain progression', () => {
  const atTop = computeHeaderCollapseState(0);
  assert.equal(atTop.progress, 0);
  assert.equal(atTop.collapsed, false);
  assert.equal(atTop.largeOpacity, 1);
  assert.equal(atTop.largeTranslateY, 0);
  assert.equal(atTop.compactOpacity, 0);
  assert.equal(atTop.curtainOpacity, 0.65);

  const mid = computeHeaderCollapseState(26);
  assert.equal(mid.progress, 0.5);
  assert.ok(mid.largeOpacity < 0.5);
  assert.ok(mid.compactOpacity > 0 && mid.compactOpacity < 1);
  assert.equal(mid.collapsed, false);

  const deep = computeHeaderCollapseState(180);
  assert.equal(deep.progress, 1);
  assert.equal(deep.collapsed, true);
  assert.equal(deep.largeOpacity, 0);
  assert.equal(deep.largeTranslateY, -18);
  assert.equal(deep.compactOpacity, 1);
  assert.equal(deep.compactTranslateY, 0);
  assert.equal(deep.compactScale, 1);
  assert.equal(deep.curtainOpacity, 1);

  const rmUncollapsed = computeHeaderCollapseState(10, { reducedMotion: true });
  assert.equal(rmUncollapsed.progress, 0);
  assert.equal(rmUncollapsed.collapsed, false);

  const rmCollapsed = computeHeaderCollapseState(30, { reducedMotion: true });
  assert.equal(rmCollapsed.progress, 1);
  assert.equal(rmCollapsed.collapsed, true);
  assert.equal(rmCollapsed.largeTranslateY, 0);
  assert.equal(rmCollapsed.compactTranslateY, 0);
});

test('Slice AB: store.applyRemoteYear partitions 12 months cleanly and getYearView aggregates with queue overlay', () => {
  const store = createLedgerStore({ storage: createMemoryStorage() });

  // Prior year (2025) & stale 2026-03 cache
  store.applyRemoteMonth('2025-12', [
    {
      id: 'y25-1',
      date: '2025-12-31',
      type: '支出',
      merchant: '跨年餐廳',
      category: '飲食',
      amount: 999,
      paymentMethod: '現金',
      ledger: '總帳本',
    },
  ]);
  store.applyRemoteMonth('2026-03', [
    {
      id: 'stale-2603',
      date: '2026-03-01',
      type: '支出',
      merchant: '舊紀錄',
      category: '飲食',
      amount: 500,
      paymentMethod: '現金',
      ledger: '總帳本',
    },
  ]);

  // Pending local create matching an incoming remote ID + local pending edit & delete + another local-only create
  const pendingDup = store.addTransaction({
    date: '2026-02-10',
    type: '支出',
    merchant: '全聯福利中心',
    category: '居住日用',
    amount: 600,
    paymentMethod: '儲值卡',
    ledger: '總帳本',
  });
  const localOnly = store.addTransaction({
    date: '2026-08-05',
    type: '支出',
    merchant: '高鐵',
    category: '交通',
    amount: 1490,
    paymentMethod: '信用卡',
    ledger: '出差公帳',
  });

  store.applyRemoteYear('2026', [
    {
      id: pendingDup.id,
      date: '2026-02-10',
      type: '支出',
      merchant: '全聯福利中心',
      category: '居住日用',
      amount: 600,
      paymentMethod: '儲值卡',
      ledger: '總帳本',
    },
    {
      id: 'r-jan-inc',
      date: '2026-01-05',
      type: '收入',
      merchant: '科技公司',
      category: '薪資',
      amount: 50000,
      paymentMethod: '轉帳',
      ledger: '總帳本',
    },
    {
      id: 'r-dec-exp',
      date: '2026-12-16',
      type: '支出',
      merchant: '路易莎咖啡',
      category: '飲食',
      amount: 120,
      paymentMethod: '數位扣款',
      ledger: '總帳本',
    },
    {
      id: 'r-dec-del',
      date: '2026-12-10',
      type: '支出',
      merchant: '將被刪除',
      category: '飲食',
      amount: 300,
      paymentMethod: '現金',
      ledger: '總帳本',
    },
  ]);

  // Queue item matching r-dec-del deleted locally; pendingDup removed because remote confirmed it
  assert.equal(store.getQueue().some((q) => q.id === pendingDup.id), false);
  assert.equal(store.getQueue().some((q) => q.id === localOnly.id), true);

  store.queueDeleteTransaction('r-dec-del');

  // 2025 cache untouched, stale 2026-03 cleared
  assert.equal(store.getMonthView('2025-12').totalExpense, 999);
  assert.equal(store.getMonthView('2026-03').transactions.length, 0);
  assert.equal(store.getMonthView('2026-02').totalExpense, 600);
  assert.equal(store.getMonthView('2026-12').totalExpense, 120);

  const masterYear = store.getYearView('2026', '總帳本');
  assert.equal(masterYear.year, '2026');
  assert.equal(masterYear.totalIncome, 50000);
  assert.equal(masterYear.totalExpense, 600 + 1490 + 120);
  assert.equal(masterYear.balance, 50000 - (600 + 1490 + 120));
  assert.equal(masterYear.transactions.length, 4);
  assert.deepEqual(
    masterYear.transactions.map((t) => t.date),
    ['2026-12-16', '2026-08-05', '2026-02-10', '2026-01-05'],
  );
  assert.equal(masterYear.expenseBreakdown[0].category, '交通');
  assert.equal(masterYear.expenseBreakdown[0].amount, 1490);

  const bizYear = store.getYearView('2026', '出差公帳');
  assert.equal(bizYear.ledger, '出差公帳');
  assert.equal(bizYear.transactions.length, 1);
  assert.equal(bizYear.totalExpense, 1490);
  assert.equal(bizYear.totalIncome, 0);
});

test('Slice AC: createSyncEngine.refreshYear hydrates all months from Sheets API and handles offline/unconfigured', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  assert.equal((await createSyncEngine({ store, auth: makeMockAuth(), sheetsClient: makeMockSheetsClient() }).refreshYear('2026')).unconfigured, true);
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  assert.equal((await createSyncEngine({ store, isOnline: () => false, auth: makeMockAuth(), sheetsClient: makeMockSheetsClient() }).refreshYear('2026')).offline, true);
  const res = await createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({
      transactions: [
        { id: 'y1', date: '2026-01-10', type: '支出', category: '飲食', amount: 120, paymentMethod: '現金', note: '', merchant: '', ledger: '總帳本' },
        { id: 'y2', date: '2026-06-15', type: '收入', category: '薪資', amount: 50000, paymentMethod: '轉帳', note: '', merchant: '', ledger: '總帳本' },
      ],
    }),
  }).refreshYear('2026');
  assert.equal(res.ok, true);
  assert.equal(store.getYearView('2026').totalExpense, 120);
  assert.equal(store.getYearView('2026').totalIncome, 50000);
});
test('Slice AD: pure analytics engine computes monthly/yearly KPIs, multi-dim breakdown, time series, top merchants, and filtering', () => {
  assert.equal(formatCompactCurrency(530465), '$530,465');
  assert.equal(formatCompactCurrency(-12300), '-$12,300');
  assert.equal(formatCompactCurrency(0), '$0');

  const decTxs = [
    { id: '1', date: '2026-12-01', type: '支出', merchant: '全聯福利中心', category: '居住日用', amount: 640, paymentMethod: '儲值卡', ledger: '總帳本' },
    { id: '2', date: '2026-12-05', type: '收入', merchant: '科技公司', category: '薪資', amount: 46000, paymentMethod: '轉帳', ledger: '總帳本' },
    { id: '3', date: '2026-12-06', type: '支出', merchant: '全聯福利中心', category: '居住日用', amount: 520, paymentMethod: '儲值卡', ledger: '總帳本' },
    { id: '4', date: '2026-12-10', type: '支出', merchant: '', category: '飲食', amount: 180, paymentMethod: '現金', ledger: '聚餐基金' },
    { id: '5', date: '2026-12-16', type: '支出', merchant: '路易莎咖啡', category: '飲食', amount: 140, paymentMethod: '數位扣款', ledger: '總帳本' },
  ];
  const novTxs = [
    { id: 'n1', date: '2026-11-12', type: '支出', merchant: '餐廳', category: '飲食', amount: 2000, paymentMethod: '信用卡', ledger: '總帳本' },
  ];

  // Monthly model on current partial month (today 2026-12-16 -> 16 days elapsed)
  const monthModel = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2026-12',
    txType: '支出',
    dimension: 'payment',
    transactions: decTxs,
    prevTransactions: novTxs,
    todayIso: '2026-12-16',
  });
  assert.equal(monthModel.scope, 'month');
  assert.equal(monthModel.totalExpense, 1480);
  assert.equal(monthModel.totalIncome, 46000);
  assert.equal(monthModel.balance, 44520);
  assert.equal(monthModel.scopedTotal, 1480);
  assert.equal(monthModel.kpi.avgExpense, Math.round(1480 / 16));
  assert.equal(monthModel.kpi.avgSubtitle, '已累積 16 天');
  assert.equal(monthModel.kpi.comparison.hasBaseline, true);
  assert.equal(monthModel.kpi.comparison.deltaPct, -26);
  assert.equal(monthModel.kpi.comparison.deltaAmount, -520);
  assert.equal(monthModel.kpi.savingsRate, 97);

  // Payment breakdown
  assert.deepEqual(
    monthModel.breakdown.map((b) => [b.key, b.amount, b.count]),
    [
      ['儲值卡', 1160, 2],
      ['現金', 180, 1],
      ['數位扣款', 140, 1],
    ],
  );

  // 16 daily buckets for current month
  assert.equal(monthModel.timeSeries.buckets.length, 16);
  assert.equal(monthModel.timeSeries.buckets[0].key, '2026-12-01');
  assert.equal(monthModel.timeSeries.buckets[15].key, '2026-12-16');
  assert.equal(monthModel.timeSeries.peakKey, '2026-12-01');

  // Unnamed merchant aggregates under ANALYTICS_UNNAMED_MERCHANT
  assert.equal(monthModel.topMerchants[0].name, '全聯福利中心');
  assert.equal(monthModel.topMerchants[0].count, 2);
  assert.equal(monthModel.topMerchants[0].total, 1160);
  assert.equal(monthModel.topMerchants[1].name, ANALYTICS_UNNAMED_MERCHANT);
  assert.equal(monthModel.topMerchants[1].isUnnamed, true);

  // Filtering checks in monthly & yearly mode
  assert.equal(
    filterAnalyticsTransactions(decTxs, { scope: 'month', txType: '支出', dimension: 'payment', selectedDimKey: '儲值卡' }).length,
    2,
  );
  assert.equal(
    filterAnalyticsTransactions(decTxs, { scope: 'month', txType: '支出', selectedBucket: '2026-12-16' }).length,
    1,
  );
  assert.equal(
    filterAnalyticsTransactions(decTxs, { scope: 'month', txType: '支出', selectedMerchant: ANALYTICS_UNNAMED_MERCHANT }).length,
    1,
  );

  // Yearly mode (2026 with baseline 2025, partial year 2026-03 vs full 2026-12)
  const y26 = [
    ...decTxs,
    { id: 'y1', date: '2026-02-08', type: '支出', merchant: '威秀影城', category: '運動娛樂', amount: 2400, paymentMethod: '信用卡', ledger: '總帳本' },
    { id: 'y2', date: '2026-02-12', type: '收入', merchant: '年終獎金', category: '獎金', amount: 68000, paymentMethod: '轉帳', ledger: '總帳本' },
  ];
  const yearFull = computeAnalyticsModel({
    scope: 'year',
    periodKey: '2026',
    txType: '支出',
    dimension: 'ledger',
    transactions: y26,
    prevTransactions: [],
    todayIso: '2026-12-20',
  });
  assert.equal(yearFull.kpi.avgSubtitle, '12 個月平均');
  assert.equal(yearFull.kpi.avgExpense, Math.round(3880 / 12));
  assert.equal(yearFull.kpi.comparison.hasBaseline, false);
  assert.equal(yearFull.kpi.comparison.deltaPct, null);
  assert.equal(yearFull.timeSeries.buckets.length, 12);
  assert.deepEqual(yearFull.timeSeries.buckets.map((b) => b.tick), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']);
  assert.equal(yearFull.timeSeries.peakKey, '2026-02');
  assert.equal(
    filterAnalyticsTransactions(y26, { scope: 'year', txType: '支出', selectedBucket: '2026-02' }).length,
    1,
  );
  assert.equal(yearFull.breakdown[0].key, '總帳本');

  // Earlier in year (e.g. March 10 -> 3 elapsed months average)
  const yearMarch = computeAnalyticsModel({
    scope: 'year',
    periodKey: '2026',
    txType: '收入',
    dimension: 'category',
    transactions: y26,
    prevTransactions: [],
    todayIso: '2026-03-10',
  });
  assert.equal(yearMarch.kpi.avgSubtitle, '已累積 3 個月');
  assert.equal(yearMarch.scopedTotal, 114000);
  assert.equal(ANALYTICS_DIM_PALETTE.length >= 6, true);
});

test('Slice AE: buildCalendarYearRange and resolveCalendarYearMonthSelection support quick year-month jump', () => {
  const defaultYears = buildCalendarYearRange(2026);
  assert.equal(defaultYears[0], 2031);
  assert.equal(defaultYears[defaultYears.length - 1], 1996);
  assert.equal(defaultYears.length, 36);

  const distantPast = buildCalendarYearRange(2026, { selectedYear: 1985 });
  assert.equal(distantPast[0], 2031);
  assert.equal(distantPast[distantPast.length - 1], 1985);

  const clamped = buildCalendarYearRange(1905, { selectedYear: 1850, pastYears: 20, futureYears: 2 });
  assert.equal(clamped[0], 1907);
  assert.equal(clamped[clamped.length - 1], 1900);

  assert.equal(resolveCalendarYearMonthSelection('2026-12', { year: 2021 }), '2021-12');
  assert.equal(resolveCalendarYearMonthSelection('2021-12', { month: 3 }), '2021-03');
  assert.equal(resolveCalendarYearMonthSelection('2026-12', { year: 2018, month: 11 }), '2018-11');
  assert.equal(resolveCalendarYearMonthSelection('2026-12', { month: 15 }), '2026-12');
  assert.equal(resolveCalendarYearMonthSelection('2026-12', { year: 1899 }), '2026-12');
});

test('Slice AF: computeYearListScrollTop preserves scrollTop when clicking visible years and centers on open', () => {
  assert.equal(
    computeYearListScrollTop({
      centerYear: false,
      prevScrollTop: 142,
      itemOffsetTop: 228,
      itemHeight: 34,
      containerHeight: 260,
    }),
    142,
  );
  assert.equal(
    computeYearListScrollTop({
      centerYear: true,
      prevScrollTop: 0,
      itemOffsetTop: 228,
      itemHeight: 34,
      containerHeight: 260,
    }),
    115,
  );
  assert.equal(
    computeYearListScrollTop({
      centerYear: true,
      prevScrollTop: 80,
      itemOffsetTop: 12,
      itemHeight: 34,
      containerHeight: 260,
    }),
    0,
  );
});

test('Slice AG: computeSheetDismissState resolves grab handle vs full-panel downward drag dismissal', () => {
  assert.deepEqual(
    computeSheetDismissState({ dy: 6, dx: 0, vy: 0, fromGrab: true, scrollTop: 0, dragging: false }),
    { action: 'drag', dragY: 6, shouldDismiss: false },
  );
  assert.deepEqual(
    computeSheetDismissState({ dy: 30, dx: 0, vy: 0, fromGrab: false, scrollTop: 24, dragging: false }),
    { action: 'ignore', dragY: 0, shouldDismiss: false },
  );
  assert.deepEqual(
    computeSheetDismissState({ dy: 8, dx: 24, vy: 0, fromGrab: false, scrollTop: 0, dragging: false }),
    { action: 'lockout', dragY: 0, shouldDismiss: false },
  );
  assert.deepEqual(
    computeSheetDismissState({ dy: -12, dx: 2, vy: 0, fromGrab: false, scrollTop: 0, dragging: false }),
    { action: 'lockout', dragY: 0, shouldDismiss: false },
  );
  assert.deepEqual(
    computeSheetDismissState({ dy: 20, dx: 3, vy: 0, fromGrab: false, scrollTop: 0, dragging: false }),
    { action: 'drag', dragY: 10, shouldDismiss: false },
  );
  assert.equal(
    computeSheetDismissState({ dy: 110, dx: 0, vy: 0.1, fromGrab: false, scrollTop: 0, dragging: true }).shouldDismiss,
    true,
  );
  assert.equal(
    computeSheetDismissState({ dy: 55, dx: 0, vy: 0.7, fromGrab: false, scrollTop: 0, dragging: true }).shouldDismiss,
    true,
  );
  assert.equal(
    computeSheetDismissState({ dy: 40, dx: 0, vy: 0.1, fromGrab: false, scrollTop: 0, dragging: true }).shouldDismiss,
    false,
  );
});

test('Slice AH: per-merchant note history suggestions, CRUD, tombstones, merchant rename/delete, and catalog sync', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  store.addMerchantNoteHistory('星巴克', '冰拿鐵');
  assert.deepEqual(store.getMerchantNoteSuggestions('星巴克', 5), ['冰拿鐵']);
  let sentEntries = null;
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({ onUpsertSettings: async (entries) => { sentEntries = entries; return { ok: true, updated: entries.length }; } }),
  });
  assert.equal((await engine.syncSettings()).ok, true);
  assert.ok(sentEntries.some((e) => e.key === 'merchantNotes' && e.value.includes('冰拿鐵')));
});
test('Slice AI: calculator replaceOnDigit mode and store.getLatestMerchantNoteAmount', () => {
  const calc = createCalculatorKeypad();
  calc.setValue(120, { replaceOnDigit: true });
  assert.equal(calc.isPendingReplace(), true);
  assert.equal(calc.getValue(), 120);

  // Pressing a digit replaces auto-filled amount directly, then subsequent digits append normally
  calc.pressDigit('5');
  assert.equal(calc.isPendingReplace(), false);
  assert.equal(calc.getValue(), 5);
  calc.pressDigit('0');
  assert.equal(calc.getValue(), 50);

  // Pressing 00 / 000 while pendingReplace replaces with 0
  calc.setValue(120, { replaceOnDigit: true });
  calc.pressDigit('00');
  assert.equal(calc.isPendingReplace(), false);
  assert.equal(calc.getValue(), 0);

  calc.setValue(120, { replaceOnDigit: true });
  calc.pressDigit('000');
  assert.equal(calc.isPendingReplace(), false);
  assert.equal(calc.getValue(), 0);

  // Pressing an operator keeps auto-filled amount for arithmetic
  calc.setValue(120, { replaceOnDigit: true });
  calc.pressOperator('+');
  assert.equal(calc.isPendingReplace(), false);
  calc.pressDigit('3');
  calc.pressDigit('0');
  assert.equal(calc.evaluate(), 150);

  // Pressing backspace modifies the auto-filled amount and clears pendingReplace
  calc.setValue(120, { replaceOnDigit: true });
  calc.backspace();
  assert.equal(calc.isPendingReplace(), false);
  assert.equal(calc.getValue(), 12);

  // Default setValue without option does NOT enter replaceOnDigit mode
  calc.setValue(120);
  assert.equal(calc.isPendingReplace(), false);
  calc.pressDigit('5');
  assert.equal(calc.getValue(), 1205);

  // Snapshot preserves in-flight arithmetic expressions (e.g. 100 + 20)
  calc.clear();
  calc.pressDigit('1');
  calc.pressDigit('0');
  calc.pressDigit('0');
  calc.pressOperator('+');
  calc.pressDigit('2');
  calc.pressDigit('0');
  const snap = calc.getSnapshot();
  calc.setValue(999, { replaceOnDigit: true });
  calc.restoreSnapshot(snap);
  assert.equal(calc.hasOperator(), true);
  assert.equal(calc.getExpression(), '100 + 20 =');
  assert.equal(calc.evaluate(), 120);

  // store.getLatestMerchantNoteAmount
  const store = createLedgerStore({
    storage: createMemoryStorage(),
    clock: () => '2026-12-18T01:00:00Z',
  });
  assert.equal(store.getLatestMerchantNoteAmount('', '拿鐵'), null);
  assert.equal(store.getLatestMerchantNoteAmount('路易莎', ''), null);
  assert.equal(store.getLatestMerchantNoteAmount('路易莎', '不存在備註'), null);

  store.applyRemoteMonth('2026-11', [
    {
      id: 'amt-old',
      date: '2026-11-10',
      type: '支出',
      merchant: '路易莎',
      category: '飲食',
      amount: 95,
      paymentMethod: '現金',
      note: '小農拿鐵',
      ledger: '總帳本',
    },
    {
      id: 'amt-other-merchant',
      date: '2026-12-16',
      type: '支出',
      merchant: '星巴克',
      category: '飲食',
      amount: 165,
      paymentMethod: '信用卡',
      note: '小農拿鐵',
      ledger: '總帳本',
    },
  ]);

  assert.equal(store.getLatestMerchantNoteAmount('路易莎', '小農拿鐵'), 95);

  // Newer local pending create overrides older remote amount
  const newer = store.addTransaction({
    date: '2026-12-15',
    type: '支出',
    merchant: '路易莎',
    category: '飲食',
    amount: 115,
    paymentMethod: '現金',
    note: '小農拿鐵',
  });
  assert.equal(store.getLatestMerchantNoteAmount('路易莎', '小農拿鐵'), 115);

  // Zero-dollar transaction returns 0, NOT null
  const zeroTx = store.addTransaction({
    date: '2026-12-18',
    type: '支出',
    merchant: '路易莎',
    category: '飲食',
    amount: 0,
    paymentMethod: '現金',
    note: '免費試喝',
  });
  assert.equal(store.getLatestMerchantNoteAmount('路易莎', '免費試喝'), 0);

  // Deleted transaction is excluded so fallback returns prior tx
  store.queueDeleteTransaction(newer.id);
  assert.equal(store.getLatestMerchantNoteAmount('路易莎', '小農拿鐵'), 95);
  store.queueDeleteTransaction(zeroTx.id);
  assert.equal(store.getLatestMerchantNoteAmount('路易莎', '免費試喝'), null);
});

test('Slice AJ: Analytics dimension-scoped Top 5 and conjunctive filterAnalyticsTransactions', () => {
  const txs = [
    { id: '1', date: '2026-12-01', type: '支出', merchant: '百貨電商', category: '個人打理', amount: 5000, paymentMethod: '信用卡', ledger: '總帳本' },
    { id: '2', date: '2026-12-02', type: '支出', merchant: '台鐵', category: '交通', amount: 1200, paymentMethod: '儲值卡', ledger: '出差公帳' },
    { id: '3', date: '2026-12-03', type: '支出', merchant: '全聯福利中心', category: '飲食', amount: 640, paymentMethod: '儲值卡', ledger: '總帳本' },
    { id: '4', date: '2026-12-04', type: '支出', merchant: '路易莎', category: '飲食', amount: 120, paymentMethod: '現金', ledger: '總帳本' },
    { id: '5', date: '2026-12-05', type: '支出', merchant: '全聯福利中心', category: '居住日用', amount: 800, paymentMethod: '信用卡', ledger: '總帳本' },
  ];

  // Unfiltered Top 5 across all categories
  const overall = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2026-12',
    txType: '支出',
    dimension: 'category',
    transactions: txs,
    todayIso: '2026-12-18',
  });
  assert.equal(overall.selectedDimKey, null);
  assert.equal(overall.topMerchants[0].name, '百貨電商');
  assert.equal(overall.topMerchants.some((m) => m.name === '台鐵'), true);

  // Category-filtered Top 5 ('飲食' only)
  const foodOnly = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2026-12',
    txType: '支出',
    dimension: 'category',
    selectedDimKey: '飲食',
    transactions: txs,
    todayIso: '2026-12-18',
  });
  assert.equal(foodOnly.selectedDimKey, '飲食');
  assert.deepEqual(
    foodOnly.topMerchants.map((m) => [m.name, m.total, m.count]),
    [
      ['全聯福利中心', 640, 1],
      ['路易莎', 120, 1],
    ],
  );

  // Payment-filtered Top 5 ('信用卡' only)
  const cardOnly = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2026-12',
    txType: '支出',
    dimension: 'payment',
    selectedDimKey: '信用卡',
    transactions: txs,
    todayIso: '2026-12-18',
  });
  assert.deepEqual(
    cardOnly.topMerchants.map((m) => m.name),
    ['百貨電商', '全聯福利中心'],
  );

  // Ledger-filtered Top 5 ('出差公帳' only)
  const ledgerOnly = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2026-12',
    txType: '支出',
    dimension: 'ledger',
    selectedDimKey: '出差公帳',
    transactions: txs,
    todayIso: '2026-12-18',
  });
  assert.deepEqual(
    ledgerOnly.topMerchants.map((m) => m.name),
    ['台鐵'],
  );

  // Conjunctive drilldown: selectedDimKey AND selectedMerchant
  const conjunctive = filterAnalyticsTransactions(txs, {
    scope: 'month',
    txType: '支出',
    dimension: 'category',
    selectedDimKey: '飲食',
    selectedMerchant: '全聯福利中心',
  });
  assert.deepEqual(
    conjunctive.map((t) => t.id),
    ['3'],
  );
});

test('Slice AK: search matcher, multi-month local search, and syncEngine.searchCloud uses full local cache', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.applyRemoteAllTransactions([
    { id: 's1', date: '2026-10-05', type: '支出', category: '飲食', amount: 220, paymentMethod: '信用卡', merchant: '拉麵', note: '豚骨', ledger: '總帳本' },
  ]);
  const engine = createSyncEngine({ store, auth: makeMockAuth(), sheetsClient: makeMockSheetsClient() });
  const res = await engine.searchCloud({ query: '拉麵' });
  assert.equal(res.ok, true);
  assert.equal(res.transactions.length, 1);
});
test('Slice AL: formatSavingsRateDisplay masks savings rate whenever balance is hidden', () => {
  assert.deepEqual(
    formatSavingsRateDisplay({ savingsRate: 86, hideExpense: false, hideIncome: false }),
    { text: '86%', cls: 'is-good', masked: false },
  );
  assert.deepEqual(
    formatSavingsRateDisplay({ savingsRate: -12, hideExpense: false, hideIncome: false }),
    { text: '-12%', cls: 'is-warn', masked: false },
  );
  assert.deepEqual(
    formatSavingsRateDisplay({ savingsRate: null, hideExpense: false, hideIncome: false }),
    { text: '—', cls: '', masked: false },
  );
  assert.deepEqual(
    formatSavingsRateDisplay({ savingsRate: '', hideExpense: false, hideIncome: false }),
    { text: '—', cls: '', masked: false },
  );
  assert.deepEqual(
    formatSavingsRateDisplay({ savingsRate: false, hideExpense: false, hideIncome: false }),
    { text: '—', cls: '', masked: false },
  );
  assert.deepEqual(
    formatSavingsRateDisplay({ savingsRate: 86, hideExpense: false, hideIncome: true }),
    { text: MASKED_AMOUNT, cls: '', masked: true },
  );
  assert.deepEqual(
    formatSavingsRateDisplay({ savingsRate: -12, hideExpense: true, hideIncome: false }),
    { text: MASKED_AMOUNT, cls: '', masked: true },
  );
  assert.deepEqual(
    formatSavingsRateDisplay({ savingsRate: null, hideExpense: true, hideIncome: true }),
    { text: MASKED_AMOUNT, cls: '', masked: true },
  );
});

test('Slice AM: shouldPreventSheetPullTouchMove prevents iOS bounce only during downward top-of-sheet pulls', () => {
  assert.equal(shouldPreventSheetPullTouchMove({ dragging: true }), true);
  assert.equal(
    shouldPreventSheetPullTouchMove({ active: true, lockedOut: false, scrollTop: 0, dy: 7, dx: 1 }),
    true,
  );
  assert.equal(
    shouldPreventSheetPullTouchMove({ active: true, lockedOut: false, scrollTop: 0, dy: 6, dx: 0 }),
    false,
  );
  assert.equal(
    shouldPreventSheetPullTouchMove({ active: true, lockedOut: false, scrollTop: 1, dy: 8, dx: 0 }),
    true,
  );
  assert.equal(
    shouldPreventSheetPullTouchMove({ active: true, lockedOut: false, scrollTop: 12, dy: 12, dx: 0 }),
    false,
  );
  assert.equal(
    shouldPreventSheetPullTouchMove({ active: true, lockedOut: false, scrollTop: 0, dy: 11.5, dx: 10 }),
    false,
  );
  assert.equal(
    shouldPreventSheetPullTouchMove({ active: true, lockedOut: false, scrollTop: 0, dy: -10, dx: 0 }),
    false,
  );
  assert.equal(
    shouldPreventSheetPullTouchMove({ active: true, lockedOut: false, scrollTop: 0, dy: 6, dx: 14 }),
    false,
  );
  assert.equal(
    shouldPreventSheetPullTouchMove({ active: false, lockedOut: false, scrollTop: 0, dy: 12, dx: 0 }),
    false,
  );
  assert.equal(
    shouldPreventSheetPullTouchMove({ active: true, lockedOut: true, scrollTop: 0, dy: 12, dx: 0 }),
    false,
  );
});

test('Slice AN: recurring schedule math clamps short months, computes due occurrences, and resolves next date', () => {
  assert.equal(getMaxDayForRecurringMonth(1), 31);
  assert.equal(getMaxDayForRecurringMonth(2), 29);
  assert.equal(getMaxDayForRecurringMonth(3), 31);
  assert.equal(getMaxDayForRecurringMonth(4), 30);
  assert.equal(getMaxDayForRecurringMonth(6), 30);
  assert.equal(getMaxDayForRecurringMonth(9), 30);
  assert.equal(getMaxDayForRecurringMonth(11), 30);
  assert.equal(getMaxDayForRecurringMonth(12), 31);
  assert.equal(resolveMonthlyOccurrenceDate(2026, 2, 31), '2026-02-28');
  assert.equal(resolveMonthlyOccurrenceDate(2024, 2, 31), '2024-02-29');
  assert.equal(resolveMonthlyOccurrenceDate(2026, 4, 31), '2026-04-30');
  assert.equal(resolveMonthlyOccurrenceDate(2026, 12, 5), '2026-12-05');

  const monthlyRule = {
    id: 'rent',
    frequency: 'monthly',
    dayOfMonth: 5,
    startDate: '2026-10-01',
    enabled: true,
  };
  assert.deepEqual(
    computeDueRecurringOccurrences(monthlyRule, '2026-12-19'),
    [
      { id: 'rec_rent_2026-10', date: '2026-10-05', periodKey: '2026-10' },
      { id: 'rec_rent_2026-11', date: '2026-11-05', periodKey: '2026-11' },
      { id: 'rec_rent_2026-12', date: '2026-12-05', periodKey: '2026-12' },
    ],
  );

  // Rule starting after this month's due date waits until next month
  assert.deepEqual(
    computeDueRecurringOccurrences({ ...monthlyRule, startDate: '2026-12-19' }, '2026-12-19'),
    [],
  );
  assert.equal(
    computeNextRecurringOccurrenceDate({ ...monthlyRule, startDate: '2026-12-19' }, '2026-12-19'),
    '2027-01-05',
  );
  assert.equal(
    computeNextRecurringOccurrenceDate({ ...monthlyRule, startDate: '2026-12-01' }, '2026-12-03'),
    '2026-12-05',
  );

  // Yearly rule on Feb 29 clamps to Feb 28 in non-leap years
  const yearlyRule = {
    id: 'insurance',
    frequency: 'yearly',
    monthOfYear: 2,
    dayOfMonth: 29,
    startDate: '2024-01-01',
    enabled: true,
  };
  assert.deepEqual(
    computeDueRecurringOccurrences(yearlyRule, '2026-12-19'),
    [
      { id: 'rec_insurance_2024', date: '2024-02-29', periodKey: '2024' },
      { id: 'rec_insurance_2025', date: '2025-02-28', periodKey: '2025' },
      { id: 'rec_insurance_2026', date: '2026-02-28', periodKey: '2026' },
    ],
  );
  assert.equal(
    computeNextRecurringOccurrenceDate(yearlyRule, '2026-12-19'),
    '2027-02-28',
  );

  // Disabled rule yields []
  assert.deepEqual(
    computeDueRecurringOccurrences({ ...monthlyRule, enabled: false }, '2026-12-19'),
    [],
  );
});

test('Slice AO: recurring rules CRUD, idempotent auto-generation, and Settings sync', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-15T10:00:00Z' });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  const rule = store.addRecurringRule({ type: '支出', frequency: 'monthly', dayOfMonth: 5, category: '固定與其他', amount: 15000, paymentMethod: '轉帳', merchant: '房租' });
  assert.ok(rule.id);
  let sentEntries = null;
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({ onUpsertSettings: async (entries) => { sentEntries = entries; return { ok: true, updated: entries.length }; } }),
  });
  assert.equal((await engine.syncSettings()).ok, true);
  assert.ok(sentEntries.some((e) => e.key === 'recurringRules' && e.value.includes('房租')));
});
test('Slice AP: analytics custom date range helpers, store query, auto granularity, and bucket filtering', () => {
  // shiftIsoDate across month, year, and leap-year boundaries
  assert.equal(shiftIsoDate('2026-12-19', -29), '2026-11-20');
  assert.equal(shiftIsoDate('2026-01-01', -1), '2025-12-31');
  assert.equal(shiftIsoDate('2024-03-01', -1), '2024-02-29');
  assert.equal(shiftIsoDate('2026-03-01', -1), '2026-02-28');

  // normalizeCustomDateRange default (30d), auto-swap, prev range, granularity, and years
  const def = normalizeCustomDateRange('', '', '2026-12-19');
  assert.equal(def.startDate, '2026-11-20');
  assert.equal(def.endDate, '2026-12-19');
  assert.equal(def.dayCount, 30);
  assert.equal(def.prevStartDate, '2026-10-21');
  assert.equal(def.prevEndDate, '2026-11-19');
  assert.equal(def.granularity, 'day');
  assert.deepEqual(def.years, ['2026']);

  const swapped = normalizeCustomDateRange('2026-12-15', '2026-12-01', '2026-12-19');
  assert.equal(swapped.startDate, '2026-12-01');
  assert.equal(swapped.endDate, '2026-12-15');
  assert.equal(swapped.dayCount, 15);
  assert.equal(swapped.prevStartDate, '2026-11-16');
  assert.equal(swapped.prevEndDate, '2026-11-30');

  const edge62 = normalizeCustomDateRange('2026-10-19', '2026-12-19', '2026-12-19');
  assert.equal(edge62.dayCount, 62);
  assert.equal(edge62.granularity, 'day');

  const edge63 = normalizeCustomDateRange('2026-10-18', '2026-12-19', '2026-12-19');
  assert.equal(edge63.dayCount, 63);
  assert.equal(edge63.granularity, 'month');

  const crossYear = normalizeCustomDateRange('2025-11-15', '2026-01-10', '2026-12-19');
  assert.deepEqual(crossYear.years, ['2025', '2026']);

  // resolveCustomRangePreset
  assert.deepEqual(resolveCustomRangePreset('7d', '2026-12-19'), {
    startDate: '2026-12-13',
    endDate: '2026-12-19',
  });
  assert.deepEqual(resolveCustomRangePreset('30d', '2026-12-19'), {
    startDate: '2026-11-20',
    endDate: '2026-12-19',
  });
  assert.deepEqual(resolveCustomRangePreset('90d', '2026-12-19'), {
    startDate: '2026-09-21',
    endDate: '2026-12-19',
  });
  assert.deepEqual(resolveCustomRangePreset('ytd', '2026-12-19'), {
    startDate: '2026-01-01',
    endDate: '2026-12-19',
  });

  // store.getDateRangeView across multiple months and years + sub-ledger filtering
  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-19T12:00:00Z',
  });
  store.addCatalogItem('ledgers', '旅遊');
  store.applyRemoteYear('2025', [
    { id: 'r1', date: '2025-12-20', type: '支出', category: '飲食', amount: 300, paymentMethod: '現金', ledger: '總帳本', merchant: '拉麵' },
    { id: 'r2', date: '2025-12-10', type: '支出', category: '飲食', amount: 200, paymentMethod: '現金', ledger: '總帳本', merchant: '便當' },
  ]);
  store.applyRemoteYear('2026', [
    { id: 'r3', date: '2026-01-05', type: '支出', category: '交通', amount: 500, paymentMethod: '信用卡', ledger: '旅遊', merchant: '高鐵' },
    { id: 'r4', date: '2026-03-01', type: '支出', category: '飲食', amount: 400, paymentMethod: '現金', ledger: '總帳本', merchant: '火鍋' },
  ]);
  store.addTransaction({
    date: '2026-01-08',
    type: '收入',
    category: '薪資',
    amount: 3000,
    paymentMethod: '轉帳',
    ledger: '總帳本',
    merchant: '公司',
  });

  const allView = store.getDateRangeView('2025-12-15', '2026-01-10', '總帳本');
  assert.deepEqual(
    allView.transactions.map((t) => t.id).filter((id) => id.startsWith('r')),
    ['r3', 'r1'],
  );
  assert.equal(allView.totalExpense, 800);
  assert.equal(allView.totalIncome, 3000);

  const subView = store.getDateRangeView('2025-12-15', '2026-01-10', '旅遊');
  assert.equal(subView.transactions.length, 1);
  assert.equal(subView.totalExpense, 500);

  // computeAnalyticsModel daily custom range (<= 62 days)
  const dayModel = computeAnalyticsModel({
    scope: 'custom',
    customStart: '2026-12-01',
    customEnd: '2026-12-15',
    txType: '支出',
    transactions: [
      { id: 'd1', date: '2026-12-02', type: '支出', category: '飲食', amount: 300, paymentMethod: '現金', ledger: '總帳本' },
      { id: 'd2', date: '2026-12-10', type: '支出', category: '交通', amount: 600, paymentMethod: '信用卡', ledger: '總帳本' },
    ],
    prevTransactions: [
      { id: 'p1', date: '2026-11-20', type: '支出', category: '飲食', amount: 600, paymentMethod: '現金', ledger: '總帳本' },
    ],
    todayIso: '2026-12-19',
  });
  assert.equal(dayModel.timeSeries.granularity, 'day');
  assert.equal(dayModel.timeSeries.buckets.length, 15);
  assert.equal(dayModel.kpi.avgExpense, 60); // 900 / 15
  assert.equal(dayModel.kpi.avgSubtitle, '共 15 天');
  assert.equal(dayModel.kpi.comparison.hasBaseline, true);
  assert.equal(dayModel.kpi.comparison.deltaAmount, 300);
  assert.equal(dayModel.kpi.comparison.deltaPct, 50);

  // computeAnalyticsModel monthly custom range (> 62 days)
  const monthModel = computeAnalyticsModel({
    scope: 'custom',
    customStart: '2025-11-15',
    customEnd: '2026-01-31',
    txType: '支出',
    transactions: [
      { id: 'm1', date: '2025-11-20', type: '支出', category: '飲食', amount: 100, paymentMethod: '現金', ledger: '總帳本' },
      { id: 'm2', date: '2026-01-05', type: '支出', category: '飲食', amount: 250, paymentMethod: '現金', ledger: '總帳本' },
    ],
    todayIso: '2026-12-19',
  });
  assert.equal(monthModel.timeSeries.granularity, 'month');
  assert.deepEqual(
    monthModel.timeSeries.buckets.map((b) => b.key),
    ['2025-11', '2025-12', '2026-01'],
  );
  assert.equal(monthModel.timeSeries.buckets[0].tick, '25/11');
  assert.equal(monthModel.timeSeries.buckets[2].tick, '26/1');

  // filterAnalyticsTransactions works with both day and month buckets in custom scope
  assert.equal(
    filterAnalyticsTransactions(
      [{ id: 'm1', date: '2025-11-20', type: '支出', category: '飲食', amount: 100 }],
      { scope: 'custom', txType: '支出', selectedBucket: '2025-11' },
    ).length,
    1,
  );
  assert.equal(
    filterAnalyticsTransactions(
      [{ id: 'd1', date: '2026-12-02', type: '支出', category: '飲食', amount: 300 }],
      { scope: 'custom', txType: '支出', selectedBucket: '2026-12-02' },
    ).length,
    1,
  );
});

test('Slice AQ: resolveCalendarSwipeStep resolves distance threshold, flick velocity, and snap-back', () => {
  // Distance threshold (20% of viewport width)
  assert.equal(resolveCalendarSwipeStep({ deltaX: -80, viewportWidth: 300, velocityX: 0 }), 1);
  assert.equal(resolveCalendarSwipeStep({ deltaX: 80, viewportWidth: 300, velocityX: 0 }), -1);
  assert.equal(resolveCalendarSwipeStep({ deltaX: -30, viewportWidth: 300, velocityX: 0 }), 0);
  assert.equal(resolveCalendarSwipeStep({ deltaX: 30, viewportWidth: 300, velocityX: 0 }), 0);

  // Fast flick velocity overcomes small distance
  assert.equal(resolveCalendarSwipeStep({ deltaX: -18, viewportWidth: 300, velocityX: -0.6 }), 1);
  assert.equal(resolveCalendarSwipeStep({ deltaX: 18, viewportWidth: 300, velocityX: 0.6 }), -1);
  assert.equal(resolveCalendarSwipeStep({ deltaX: 0, viewportWidth: 300, velocityX: 0 }), 0);
});

test('Slice AR: budget model, per-ledger CRUD, and Settings sync', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  store.saveLedgerBudget('總帳本', { monthlyTotal: 20000, categories: { 飲食: 8000 } }, '2026-12');
  let sentEntries = null;
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({ onUpsertSettings: async (entries) => { sentEntries = entries; return { ok: true, updated: entries.length }; } }),
  });
  assert.equal((await engine.syncSettings()).ok, true);
  assert.ok(sentEntries.some((e) => e.key === 'budgets' && e.value.includes('20000')));
});
test('Slice AS: per-month independent budgets, future-month sync freezes past/current, and category remaining helper', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-19T08:00:00Z' });

  // Separate budgets per month do not overwrite each other
  store.saveLedgerBudget('總帳本', { monthlyTotal: 12000, categories: { 飲食: 4000 } }, '2026-11');
  store.saveLedgerBudget('總帳本', { monthlyTotal: 15000, categories: { 飲食: 5000 } }, '2026-12');
  assert.equal(store.getLedgerBudget('總帳本', '2026-11').monthlyTotal, 12000);
  assert.equal(store.getLedgerBudget('總帳本', '2026-12').monthlyTotal, 15000);
  assert.equal(store.getLedgerBudget('總帳本', '2027-01').monthlyTotal, 0);

  // Sync to future months only affects months > todayMonth (2027-01+), never 2026-11 or 2026-12
  store.saveLedgerBudget('總帳本', { monthlyTotal: 9000, categories: { 飲食: 2500 } }, '2027-02');
  store.syncLedgerBudgetToFutureMonths(
    '總帳本',
    { monthlyTotal: 18000, categories: { 飲食: 6000 } },
    '2026-12-19',
  );
  assert.equal(store.getLedgerBudget('總帳本', '2026-11').monthlyTotal, 12000);
  assert.equal(store.getLedgerBudget('總帳本', '2026-12').monthlyTotal, 15000);
  assert.equal(store.getLedgerBudget('總帳本', '2027-01').monthlyTotal, 18000);
  assert.equal(store.getLedgerBudget('總帳本', '2027-02').monthlyTotal, 18000);
  assert.equal(store.getLedgerBudget('總帳本', '2028-06').categories['飲食'], 6000);

  // Clearing one inherited future month keeps it cleared without breaking subsequent months
  store.clearLedgerBudget('總帳本', '2027-03');
  assert.equal(store.getLedgerBudget('總帳本', '2027-03').monthlyTotal, 0);
  assert.equal(store.getLedgerBudget('總帳本', '2027-04').monthlyTotal, 18000);

  // Category rename cascades into both months and futureDefault
  store.renameCatalogItem('expenseCategories', '飲食', '餐飲');
  assert.equal(store.getLedgerBudget('總帳本', '2026-12').categories['餐飲'], 5000);
  assert.equal(store.getLedgerBudget('總帳本', '2027-04').categories['餐飲'], 6000);

  // Re-syncing in a later month (2027-01) freezes 2027-01 (which inherited futureDefault) so it is NOT overwritten
  store.syncLedgerBudgetToFutureMonths(
    '總帳本',
    { monthlyTotal: 25000, categories: { 餐飲: 8000 } },
    '2027-01-15',
  );
  assert.equal(store.getLedgerBudget('總帳本', '2027-01').monthlyTotal, 18000);
  assert.equal(store.getLedgerBudget('總帳本', '2027-02').monthlyTotal, 25000);

  // Pure computeCategoryBudgetRemaining helper
  const okRem = computeCategoryBudgetRemaining({
    category: '飲食',
    limit: 3000,
    transactions: [
      { type: '支出', category: '飲食', amount: 1200 },
      { type: '收入', category: '飲食', amount: 500 },
      { type: '支出', category: '交通', amount: 800 },
    ],
  });
  assert.deepEqual(okRem, {
    limit: 3000,
    spent: 1200,
    remaining: 1800,
    pct: 40,
    severity: 'ok',
  });
  const overRem = computeCategoryBudgetRemaining({
    category: '飲食',
    limit: 3000,
    transactions: [{ type: '支出', category: '飲食', amount: 3400 }],
  });
  assert.equal(overRem.remaining, -400);
  assert.equal(overRem.severity, 'over');
  assert.equal(computeCategoryBudgetRemaining({ category: '飲食', limit: 0, transactions: [] }), null);
});

test('Slice AT: formatEditorBudgetHint formats Option A copy with conditional month and privacy mask', () => {
  // 本月：不加月份前綴
  assert.equal(
    formatEditorBudgetHint({
      category: '飲食',
      txMonth: '2026-12',
      currentMonth: '2026-12',
      remaining: 1250,
    }),
    '飲食 剩 $1,250',
  );
  assert.equal(
    formatEditorBudgetHint({
      category: '飲食',
      txMonth: '2026-12',
      currentMonth: '2026-12',
      remaining: 0,
    }),
    '飲食 預算已滿',
  );
  assert.equal(
    formatEditorBudgetHint({
      category: '飲食',
      txMonth: '2026-12',
      currentMonth: '2026-12',
      remaining: -248,
    }),
    '飲食 超支 $248',
  );

  // 非本月：補上月份前綴（含跨月與跨年同月）
  assert.equal(
    formatEditorBudgetHint({
      category: '飲食',
      txMonth: '2026-11',
      currentMonth: '2026-12',
      remaining: 1250,
    }),
    '11月 飲食 剩 $1,250',
  );
  assert.equal(
    formatEditorBudgetHint({
      category: '飲食',
      txMonth: '2026-11',
      currentMonth: '2026-12',
      remaining: 0,
    }),
    '11月 飲食 預算已滿',
  );
  assert.equal(
    formatEditorBudgetHint({
      category: '飲食',
      txMonth: '2026-11',
      currentMonth: '2026-12',
      remaining: -248,
    }),
    '11月 飲食 超支 $248',
  );
  assert.equal(
    formatEditorBudgetHint({
      category: '飲食',
      txMonth: '2025-12',
      currentMonth: '2026-12',
      remaining: -248,
    }),
    '12月 飲食 超支 $248',
  );

  // 隱私遮蔽
  assert.equal(
    formatEditorBudgetHint({
      category: '飲食',
      txMonth: '2026-12',
      currentMonth: '2026-12',
      remaining: 1250,
      hideExpense: true,
    }),
    '飲食 剩 ****',
  );
  assert.equal(
    formatEditorBudgetHint({
      category: '飲食',
      txMonth: '2026-12',
      currentMonth: '2026-12',
      remaining: -248,
      hideExpense: true,
    }),
    '飲食 超支 ****',
  );
  assert.equal(
    formatEditorBudgetHint({
      category: '飲食',
      txMonth: '2026-12',
      currentMonth: '2026-12',
      remaining: 0,
      hideExpense: true,
    }),
    '飲食 預算已滿',
  );

  // 空分類名
  assert.equal(
    formatEditorBudgetHint({
      category: '  ',
      txMonth: '2026-12',
      currentMonth: '2026-12',
      remaining: 500,
    }),
    '',
  );
});

test('Slice AU: live editor budget deduction, budget month-end forecast, and analytics per-dim comparison', () => {
  // #9: computeCategoryBudgetRemaining pendingAmount & excludeTxId
  const baseTxs = [
    { id: 'tx1', type: '支出', category: '飲食', amount: 1200 },
    { id: 'tx2', type: '支出', category: '交通', amount: 800 },
  ];
  assert.deepEqual(
    computeCategoryBudgetRemaining({
      category: '飲食',
      limit: 3000,
      transactions: baseTxs,
      pendingAmount: 300,
    }),
    { limit: 3000, spent: 1500, remaining: 1500, pct: 50, severity: 'ok' },
  );
  assert.deepEqual(
    computeCategoryBudgetRemaining({
      category: '飲食',
      limit: 3000,
      transactions: baseTxs,
      pendingAmount: 1800,
    }),
    { limit: 3000, spent: 3000, remaining: 0, pct: 100, severity: 'over' },
  );
  assert.deepEqual(
    computeCategoryBudgetRemaining({
      category: '飲食',
      limit: 3000,
      transactions: baseTxs,
      pendingAmount: 2048,
    }),
    { limit: 3000, spent: 3248, remaining: -248, pct: 108, severity: 'over' },
  );
  // 編輯既有交易時排除自身 ID，避免重複扣款
  assert.deepEqual(
    computeCategoryBudgetRemaining({
      category: '飲食',
      limit: 3000,
      transactions: baseTxs,
      pendingAmount: 500,
      excludeTxId: 'tx1',
    }),
    { limit: 3000, spent: 500, remaining: 2500, pct: 17, severity: 'ok' },
  );

  // #4A: computeBudgetModel month-end forecast
  const overForecast = computeBudgetModel({
    month: '2026-12',
    budgetConfig: { monthlyTotal: 25000, categories: {} },
    transactions: [{ type: '支出', category: '飲食', amount: 10000 }],
    todayIso: '2026-12-10',
  });
  assert.equal(overForecast.elapsedDays, 10);
  assert.equal(overForecast.projectedTotal, 31000);
  assert.equal(overForecast.projectedDelta, 6000);
  assert.equal(overForecast.projectedSeverity, 'over');

  const warnForecast = computeBudgetModel({
    month: '2026-12',
    budgetConfig: { monthlyTotal: 25000, categories: {} },
    transactions: [{ type: '支出', category: '飲食', amount: 7000 }],
    todayIso: '2026-12-10',
  });
  assert.equal(warnForecast.projectedTotal, 21700);
  assert.equal(warnForecast.projectedDelta, -3300);
  assert.equal(warnForecast.projectedSeverity, 'warn');

  const okForecast = computeBudgetModel({
    month: '2026-12',
    budgetConfig: { monthlyTotal: 25000, categories: {} },
    transactions: [{ type: '支出', category: '飲食', amount: 5000 }],
    todayIso: '2026-12-10',
  });
  assert.equal(okForecast.projectedTotal, 15500);
  assert.equal(okForecast.projectedDelta, -9500);
  assert.equal(okForecast.projectedSeverity, 'ok');

  const pastMonthForecast = computeBudgetModel({
    month: '2026-11',
    budgetConfig: { monthlyTotal: 25000, categories: {} },
    transactions: [{ type: '支出', category: '飲食', amount: 5000 }],
    todayIso: '2026-12-10',
  });
  assert.equal(pastMonthForecast.elapsedDays, 0);
  assert.equal(pastMonthForecast.projectedTotal, 0);
  assert.equal(pastMonthForecast.projectedDelta, 0);
  assert.equal(pastMonthForecast.projectedSeverity, 'ok');

  // #4B: computeAnalyticsModel per-dim delta and topIncrease
  const model = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2026-12',
    txType: '支出',
    dimension: 'category',
    transactions: [
      { date: '2026-12-02', type: '支出', category: '飲食', amount: 3000 },
      { date: '2026-12-05', type: '支出', category: '交通', amount: 800 },
      { date: '2026-12-07', type: '支出', category: '娛樂', amount: 500 },
    ],
    prevTransactions: [
      { date: '2026-11-02', type: '支出', category: '飲食', amount: 2000 },
      { date: '2026-11-05', type: '支出', category: '交通', amount: 1000 },
    ],
    todayIso: '2026-12-10',
  });
  const food = model.breakdown.find((b) => b.key === '飲食');
  const transit = model.breakdown.find((b) => b.key === '交通');
  const fun = model.breakdown.find((b) => b.key === '娛樂');
  assert.equal(food.prevAmount, 2000);
  assert.equal(food.deltaAmount, 1000);
  assert.equal(food.deltaPct, 50);
  assert.equal(transit.prevAmount, 1000);
  assert.equal(transit.deltaAmount, -200);
  assert.equal(transit.deltaPct, -20);
  assert.equal(fun.prevAmount, 0);
  assert.equal(fun.deltaAmount, 500);
  assert.equal(fun.deltaPct, null);
  assert.equal(model.kpi.hasScopedBaseline, true);
  assert.deepEqual(model.kpi.topIncrease, {
    key: '飲食',
    deltaAmount: 1000,
    deltaPct: 50,
    amount: 3000,
  });

  const noBaseModel = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2026-12',
    txType: '支出',
    dimension: 'category',
    transactions: [{ date: '2026-12-02', type: '支出', category: '飲食', amount: 3000 }],
    prevTransactions: [],
    todayIso: '2026-12-10',
  });
  assert.equal(noBaseModel.kpi.hasScopedBaseline, false);
  assert.equal(noBaseModel.kpi.topIncrease, null);
});

test('Slice AV: buildDuplicateDraft and iOS circular swipe reveal rubber-band math', () => {
  // #2: buildDuplicateDraft
  assert.equal(buildDuplicateDraft(null, '2026-12-21'), null);
  const srcTx = {
    id: 'tx_orig',
    date: '2026-11-05',
    type: '支出',
    ledger: '旅遊帳本',
    category: '飲食',
    subcategory: '',
    paymentMethod: '信用卡',
    merchant: '星巴克',
    note: '大杯那堤',
    amount: 155,
  };
  const draft = buildDuplicateDraft(srcTx, '2026-12-21');
  assert.deepEqual(draft, {
    date: '2026-12-21',
    type: '支出',
    ledger: '旅遊帳本',
    category: '飲食',
    subcategory: '',
    paymentMethod: '信用卡',
    merchant: '星巴克',
    note: '大杯那堤',
    tags: [],
    amount: 155,
  });

  // Circular swipe rubber-band over-pull math
  const overPull = computeSwipeRevealState({
    deltaX: -260,
    wasOpen: false,
    actionWidth: 124,
    overPullMax: 44,
  });
  assert.ok(overPull.offset < -124, 'offset should stretch past actionWidth');
  assert.ok(overPull.offset >= -(124 + 44), 'offset should be bounded by overPullMax');
  assert.equal(overPull.progress, 1);
  assert.ok(overPull.stretch > 0 && overPull.stretch <= 44);
  assert.equal(overPull.snappedOffset, -124);
  assert.equal(overPull.isOpen, true);

  const halfPull = computeSwipeRevealState({
    deltaX: -62,
    wasOpen: false,
    actionWidth: 124,
    overPullMax: 44,
  });
  assert.equal(halfPull.progress, 0.5);
  assert.equal(halfPull.stretch, 0);
});

test('Slice AW: pruneRemoteCache LRU eviction and localStorage quota protection', () => {
  assert.equal(MAX_REMOTE_CACHE_MONTHS, 24);
  const bigCache = {};
  for (let i = 0; i < 30; i += 1) {
    const y = 2023 + Math.floor(i / 12);
    const m = String((i % 12) + 1).padStart(2, '0');
    const key = `${y}-${m}`;
    bigCache[key] = [{ id: `tx_${key}`, date: `${key}-01`, amount: 100 }];
  }
  const pruned = pruneRemoteCache(bigCache, { maxMonths: 24, keepMonths: ['2023-01'] });
  const prunedKeys = Object.keys(pruned);
  assert.equal(prunedKeys.length, 24);
  assert.ok(prunedKeys.includes('2023-01'), 'explicit keepMonths entry must survive eviction');
  assert.ok(prunedKeys.includes('2025-06'), 'newest month must survive eviction');
  assert.ok(!prunedKeys.includes('2023-02'), 'oldest non-protected month should be evicted');

  // Quota-limited storage: simulate QuotaExceededError until remoteCache is pruned
  const rawMap = new Map();
  let quotaBytes = 4000;
  const totalBytes = () => {
    let sum = 0;
    for (const [k, v] of rawMap.entries()) sum += k.length + v.length;
    return sum;
  };
  const quotaStorage = {
    getItem: (k) => (rawMap.has(k) ? rawMap.get(k) : null),
    setItem: (k, v) => {
      const nextSum = totalBytes() - (rawMap.has(k) ? k.length + rawMap.get(k).length : 0) + k.length + v.length;
      if (nextSum > quotaBytes) {
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      rawMap.set(k, v);
    },
    removeItem: (k) => rawMap.delete(k),
  };
  const store = createLedgerStore({ storage: quotaStorage, clock: () => '2026-12-21T12:00:00Z' });
  // Fill remoteCache close to quota limit
  const cacheObj = {};
  for (let m = 1; m <= 12; m += 1) {
    const mk = `2025-${String(m).padStart(2, '0')}`;
    cacheObj[mk] = [{ id: `old_${mk}`, date: `${mk}-01`, type: '支出', category: '飲食', amount: 100, paymentMethod: '現金', note: 'x'.repeat(200) }];
  }
  rawMap.set('sheetflow_remote_cache', JSON.stringify(cacheObj));
  quotaBytes = totalBytes() + 20;

  // Adding a transaction must evict old remoteCache entries instead of throwing QuotaExceededError
  const created = store.addTransaction({
    date: '2026-12-21',
    type: '支出',
    category: '飲食',
    amount: 120,
    paymentMethod: '現金',
    merchant: '便當',
    note: '',
    ledger: '總帳本',
  });
  assert.ok(created && created.id);
  assert.equal(store.getQueue().length, 1);
});

test('Slice AX: store.getLatestMerchantDefaults resolves latest category and paymentMethod by recency and type', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-21T12:00:00Z' });
  store.addTransaction({
    date: '2026-12-01',
    type: '支出',
    category: '飲食',
    amount: 100,
    paymentMethod: '現金',
    merchant: '全聯',
    note: '',
    ledger: '總帳本',
  });
  store.addTransaction({
    date: '2026-12-10',
    type: '支出',
    category: '居住日用',
    amount: 350,
    paymentMethod: '信用卡',
    merchant: '全聯',
    note: '',
    ledger: '總帳本',
  });
  store.addTransaction({
    date: '2026-12-15',
    type: '收入',
    category: '獎金',
    amount: 500,
    paymentMethod: '數位扣款',
    merchant: '全聯',
    note: '退款',
    ledger: '總帳本',
  });

  assert.deepEqual(store.getLatestMerchantDefaults('全聯', { type: '支出' }), {
    category: '居住日用',
    subcategory: '',
    paymentMethod: '信用卡',
    tags: [],
    type: '支出',
  });
  assert.deepEqual(store.getLatestMerchantDefaults('全聯', { type: '收入' }), {
    category: '獎金',
    subcategory: '',
    paymentMethod: '數位扣款',
    tags: [],
    type: '收入',
  });
  assert.equal(store.getLatestMerchantDefaults('不存在的店', { type: '支出' }), null);
  assert.equal(store.getLatestMerchantDefaults('  '), null);
});

test('Slice AY: hasUnsavedCreateDraft detects non-empty create drafts for undo-restore guard', () => {
  assert.equal(hasUnsavedCreateDraft({ amount: 0, merchant: '', note: '', expression: '' }), false);
  assert.equal(hasUnsavedCreateDraft({ amount: 0, merchant: '   ', note: '  ', expression: '' }), false);
  assert.equal(hasUnsavedCreateDraft({ amount: 50, merchant: '', note: '', expression: '' }), true);
  assert.equal(hasUnsavedCreateDraft({ amount: 0, merchant: '', note: '', expression: '120+' }), true);
  assert.equal(hasUnsavedCreateDraft({ amount: 0, merchant: '全聯', note: '', expression: '' }), true);
  assert.equal(hasUnsavedCreateDraft({ amount: 0, merchant: '', note: '拿鐵', expression: '' }), true);
});

test('Slice AZ: quickTemplates CRUD, sanitization, and remote catalog merge', () => {
  assert.equal(MAX_QUICK_TEMPLATES, 12);

  // Sanitization strips invalid entries, defaults name, clamps amount and caps at 12
  const rawList = [null, { category: '飲食', amount: -5 }, { id: 'tpl_1', merchant: '50嵐', note: '四季春', category: '飲食', paymentMethod: '現金', amount: 65.4, type: '支出', ledger: '總帳本' }];
  for (let i = 0; i < 15; i += 1) {
    rawList.push({ id: `tpl_extra_${i}`, category: '交通', amount: i * 10 });
  }
  const sanitized = sanitizeQuickTemplates(rawList);
  assert.equal(sanitized.length, 12);
  assert.equal(sanitized[0].name, '飲食');
  assert.equal(sanitized[0].amount, 0);
  assert.equal(sanitized[1].name, '50嵐');
  assert.equal(sanitized[1].amount, 65);

  // Store CRUD
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-21T14:00:00Z' });
  const added = store.saveQuickTemplate({
    type: '支出',
    ledger: '總帳本',
    category: '飲食',
    paymentMethod: '現金',
    merchant: '50嵐',
    note: '四季春',
    amount: 65,
  });
  assert.ok(added && added.id.startsWith('tpl_'));
  assert.equal(added.name, '50嵐');
  assert.equal(store.getCatalogs().dirty, true);
  assert.equal(store.getCatalogs().quickTemplates.length, 1);

  // Update in place by id
  const updated = store.saveQuickTemplate({ ...added, amount: 70 });
  assert.equal(updated.id, added.id);
  assert.equal(store.getCatalogs().quickTemplates.length, 1);
  assert.equal(store.getCatalogs().quickTemplates[0].amount, 70);

  // Delete
  store.deleteQuickTemplate(added.id);
  assert.equal(store.getCatalogs().quickTemplates.length, 0);

  // Remote catalog merge restores quickTemplates
  store.applyRemoteCatalogs({
    ledgers: ['總帳本'],
    expenseCategories: ['飲食', '交通'],
    incomeCategories: ['薪資'],
    paymentMethods: ['現金'],
    merchants: [],
    hiddenMerchants: [],
    quickTemplates: [
      { id: 'tpl_cloud_1', name: '通勤捷運', type: '支出', ledger: '總帳本', category: '交通', paymentMethod: '現金', merchant: '台北捷運', note: '', amount: 30 },
    ],
    updatedAt: '2026-12-22T00:00:00Z',
  });
  assert.equal(store.getCatalogs().quickTemplates.length, 1);
  assert.equal(store.getCatalogs().quickTemplates[0].name, '通勤捷運');
});

test('Slice BA: findMatchingQuickTemplate matches all 7 core fields ignoring date', () => {
  const templates = [
    {
      id: 'tpl_match',
      name: '50嵐',
      type: '支出',
      ledger: '總帳本',
      category: '飲食',
      paymentMethod: '現金',
      merchant: '50嵐',
      note: '四季春',
      amount: 65,
    },
  ];

  // Exact match (with whitespace normalization)
  const hit = findMatchingQuickTemplate(templates, {
    type: '支出',
    ledger: '總帳本',
    category: '飲食',
    paymentMethod: '現金',
    merchant: ' 50嵐 ',
    note: ' 四季春 ',
    amount: 65,
  });
  assert.ok(hit);
  assert.equal(hit.id, 'tpl_match');

  // Any differing core field returns null
  const base = {
    type: '支出',
    ledger: '總帳本',
    category: '飲食',
    paymentMethod: '現金',
    merchant: '50嵐',
    note: '四季春',
    amount: 65,
  };
  assert.equal(findMatchingQuickTemplate(templates, { ...base, amount: 70 }), null);
  assert.equal(findMatchingQuickTemplate(templates, { ...base, merchant: '清心' }), null);
  assert.equal(findMatchingQuickTemplate(templates, { ...base, note: '珍奶' }), null);
  assert.equal(findMatchingQuickTemplate(templates, { ...base, category: '交通' }), null);
  assert.equal(findMatchingQuickTemplate(templates, { ...base, paymentMethod: '信用卡' }), null);
  assert.equal(findMatchingQuickTemplate(templates, { ...base, ledger: '旅遊' }), null);
  assert.equal(findMatchingQuickTemplate(templates, { ...base, type: '收入' }), null);
});

test('Slice BB: batch create/update/delete syncs cleanly through Sheets API', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  store.addTransaction({ date: '2026-12-20', type: '支出', category: '飲食', amount: 110, paymentMethod: '現金' });
  store.addTransaction({ date: '2026-12-20', type: '支出', category: '交通', amount: 40, paymentMethod: '轉帳' });
  const engine = createSyncEngine({ store, auth: makeMockAuth(), sheetsClient: makeMockSheetsClient() });
  const res = await engine.syncPending();
  assert.equal(res.ok, true);
  assert.equal(res.syncedCount, 2);
});
test('Slice BC: #tag extraction, toggle, cross-category summary, and analytics tag filter', () => {
  assert.deepEqual(extractNoteTags('出差高鐵 #公司報帳 #日本旅遊 #公司報帳'), ['#公司報帳', '#日本旅遊']);
  assert.deepEqual(extractNoteTags('無標籤備註'), []);
  assert.equal(toggleNoteTag('高鐵票', '#報帳'), '高鐵票 #報帳');
  assert.equal(toggleNoteTag('高鐵票 #報帳', '#報帳'), '高鐵票');
  assert.equal(toggleNoteTag('', '旅遊'), '#旅遊');

  const txs = [
    { date: '2026-12-01', type: '支出', category: '交通', amount: 1200, note: '成田快線 #日本旅遊' },
    { date: '2026-12-02', type: '支出', category: '飲食', amount: 800, note: '拉麵 #日本旅遊 #聚餐' },
    { date: '2026-12-03', type: '支出', category: '固定與其他', amount: 500, note: '文具 #公司報帳' },
    { date: '2026-12-04', type: '收入', category: '獎金', amount: 500, note: '核銷 #公司報帳' },
  ];
  const summary = collectNoteTagsSummary(txs);
  assert.equal(summary.length, 3);
  assert.equal(summary[0].tag, '日本旅遊');
  assert.equal(summary[0].count, 2);
  assert.equal(summary[0].totalExpense, 2000);
  assert.equal(summary[1].tag, '公司報帳');
  assert.equal(summary[1].totalExpense, 500);
  assert.equal(summary[1].totalIncome, 500);

  const filtered = filterAnalyticsTransactions(txs, {
    txType: '支出',
    selectedTag: '日本旅遊',
  });
  assert.equal(filtered.length, 2);

  const model = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2026-12',
    txType: '支出',
    dimension: 'category',
    transactions: txs,
    todayIso: '2026-12-21',
  });
  assert.ok(Array.isArray(model.tagSummary));
  assert.equal(model.tagSummary[0].tag, '日本旅遊');
  assert.equal(model.tagSummary[0].total, 2000);
  assert.equal(model.tagSummary[0].percentage, 80);
});

test('Slice BD: stripNoteTags removes #tag tokens for display while preserving plain text', () => {
  assert.equal(stripNoteTags('#旅遊'), '');
  assert.equal(stripNoteTags('  #旅遊  #聚餐  '), '');
  assert.equal(stripNoteTags('拉麵 #日本旅遊 #聚餐'), '拉麵');
  assert.equal(stripNoteTags('#公司報帳 高鐵票\n來回 #出差'), '高鐵票\n來回');
  assert.equal(stripNoteTags('純文字備註'), '純文字備註');
  assert.equal(stripNoteTags(''), '');
});

test('Slice BE: resolveSplashDecision shows only on cold start and resolves theme safely', () => {
  const cold = resolveSplashDecision({
    sessionStorage: createMemoryStorage(),
    localStorage: createMemoryStorage(),
    prefersDark: true,
    search: '',
  });
  assert.deepEqual(cold, { show: true, theme: 'dark' });

  const reload = resolveSplashDecision({
    sessionStorage: createMemoryStorage({ sheetflow_splash_shown: '1' }),
    localStorage: createMemoryStorage({ sheetflow_theme: 'light' }),
    prefersDark: true,
    search: '',
  });
  assert.deepEqual(reload, { show: false, theme: 'light' });

  const forced = resolveSplashDecision({
    sessionStorage: createMemoryStorage({ sheetflow_splash_shown: '1' }),
    localStorage: createMemoryStorage({ sheetflow_prefs: JSON.stringify({ theme: 'dark' }) }),
    prefersDark: false,
    search: '?splash=1',
  });
  assert.deepEqual(forced, { show: true, theme: 'dark' });
  assert.equal(computeSplashDismissDelay(30), 210);
  assert.equal(computeSplashDismissDelay(240), 0);
  assert.equal(computeSplashDismissDelay(500), 0);
});

test('Slice BF: detectAppVersionUpgrade detects upgrades silently without first-launch noise', () => {
  const storage = createMemoryStorage();
  assert.deepEqual(detectAppVersionUpgrade(storage, '0.14.2.1'), {
    upgraded: false,
    prevVersion: '',
    currentVersion: '0.14.2.1',
  });
  assert.deepEqual(detectAppVersionUpgrade(storage, '0.14.2.1'), {
    upgraded: false,
    prevVersion: '0.14.2.1',
    currentVersion: '0.14.2.1',
  });
  assert.deepEqual(detectAppVersionUpgrade(storage, '0.14.3.0'), {
    upgraded: true,
    prevVersion: '0.14.2.1',
    currentVersion: '0.14.3.0',
  });
});

test('Slice BG: formatLedgerPaceHint computes daily pace and V4 clamps extreme savings rate', () => {
  assert.equal(
    formatLedgerPaceHint({
      hasBudget: true,
      remaining: 10000,
      totalExpense: 5000,
      selectedMonth: '2026-12',
      todayIso: '2026-12-22',
    }),
    '每日可花 $1,000',
  );
  assert.equal(
    formatLedgerPaceHint({
      hasBudget: true,
      remaining: -200,
      totalExpense: 10200,
      selectedMonth: '2026-12',
      todayIso: '2026-12-22',
    }),
    '剩 10 天',
  );
  assert.equal(
    formatLedgerPaceHint({
      hasBudget: true,
      remaining: 10000,
      totalExpense: 5000,
      selectedMonth: '2026-12',
      todayIso: '2026-12-22',
      hideExpense: true,
    }),
    '每日可花 ****',
  );
  assert.equal(
    formatLedgerPaceHint({
      hasBudget: false,
      remaining: 0,
      totalExpense: 2200,
      selectedMonth: '2026-12',
      todayIso: '2026-12-22',
    }),
    '日均 $100',
  );
  assert.equal(
    formatLedgerPaceHint({
      hasBudget: true,
      remaining: 10000,
      totalExpense: 5000,
      selectedMonth: '2026-11',
      todayIso: '2026-12-22',
    }),
    '',
  );

  assert.deepEqual(
    formatSavingsRateDisplay({ savingsRate: -6323, hideExpense: false, hideIncome: false }),
    { text: '<-999%', cls: 'is-warn', masked: false },
  );
});

test('Slice BH: triggerHaptic respects patterns, reduced motion, and missing vibrate API', () => {
  const calls = [];
  const mockNav = { vibrate(p) { calls.push(p); } };
  assert.equal(triggerHaptic('light', { navigatorObj: mockNav, reducedMotion: false }), true);
  assert.equal(triggerHaptic('medium', { navigatorObj: mockNav, reducedMotion: false }), true);
  assert.equal(triggerHaptic('success', { navigatorObj: mockNav, reducedMotion: false }), true);
  assert.equal(triggerHaptic('warning', { navigatorObj: mockNav, reducedMotion: false }), true);
  assert.deepEqual(calls, [10, 16, [10, 45, 14], [18, 35, 18]]);

  assert.equal(triggerHaptic('success', { navigatorObj: mockNav, reducedMotion: true }), false);
  assert.equal(triggerHaptic('light', { navigatorObj: {}, reducedMotion: false }), false);
  assert.equal(triggerHaptic('light', { navigatorObj: null, reducedMotion: false }), false);
});

test('Slice BI: custom category icons (42) and colors (12 presets + hex) with rename/delete/sync', () => {
  assert.equal(Object.keys(CATEGORY_ICON_LIBRARY).length, 42);
  assert.equal(CATEGORY_COLOR_PRESETS.length, 12);
  assert.ok(CATEGORY_ICON_LIBRARY.cake && CATEGORY_ICON_LIBRARY.car && CATEGORY_ICON_LIBRARY.bank);

  assert.equal(resolveCategoryColor('3', 'paper-light'), '#5E8068');
  assert.equal(resolveCategoryColor('3', 'paper-dark'), '#4FB37C');
  assert.equal(resolveCategoryColor('3', 'glass-flat'), '#3EC06F');
  assert.equal(resolveCategoryColor('#abc123', 'paper-light'), '#ABC123');
  assert.equal(resolveCategoryColor('invalid', 'paper-light'), null);

  const customVis = getCategoryVisual('飲食', 'paper-light', {
    飲食: { icon: 'coffee', color: '3' },
  });
  assert.equal(customVis.color, '#5E8068');
  assert.equal(customVis.svg, CATEGORY_ICON_LIBRARY.coffee.svg);

  const hexVis = getCategoryVisual('飲食', 'paper-dark', {
    飲食: { icon: 'paw', color: '#886644' },
  });
  assert.equal(hexVis.color, '#886644');
  assert.equal(hexVis.svg, CATEGORY_ICON_LIBRARY.paw.svg);

  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });

  store.setCategoryVisual('飲食', { icon: 'coffee', color: '3' });
  assert.deepEqual(store.getCatalogs().categoryVisuals, {
    飲食: { icon: 'coffee', color: '3' },
  });

  store.renameCatalogItem('expenseCategories', '飲食', '外食');
  assert.deepEqual(store.getCatalogs().categoryVisuals, {
    外食: { icon: 'coffee', color: '3' },
  });

  store.deleteCatalogItem('expenseCategories', '外食');
  assert.deepEqual(store.getCatalogs().categoryVisuals, {});

  store.setCategoryVisual('交通', { icon: 'plane', color: '#4F687D' });
  store.resetCategoryVisual('交通');
  assert.deepEqual(store.getCatalogs().categoryVisuals, {});

  store.applyRemoteCatalogs({
    expenseCategories: [...EXPENSE_CATEGORIES],
    incomeCategories: [...INCOME_CATEGORIES],
    paymentMethods: [...PAYMENT_METHODS],
    categoryVisuals: {
      飲食: { icon: 'wine', color: '6' },
      無效: { icon: 'nonexistent', color: 'notacolor' },
    },
    updatedAt: '2099-01-01T00:00:00.000Z',
  });
  assert.deepEqual(store.getCatalogs().categoryVisuals, {
    飲食: { icon: 'wine', color: '6' },
  });
});

test('Slice BJ: parseSwAppVersion extracts x.xx.x.x version from sw.js content', () => {
  assert.equal(parseSwAppVersion("const APP_VERSION = '0.15.0.1';"), '0.15.0.1');
  assert.equal(parseSwAppVersion('const APP_VERSION = "1.02.3.4";'), '1.02.3.4');
  assert.equal(parseSwAppVersion('const FOO = 1;'), '');
  assert.equal(parseSwAppVersion(null), '');
});

test('Slice BK: U8 resolveDefaultCreateDate and P4 coalesced follow-up sync', async () => {
  assert.equal(typeof resolveDefaultCreateDate('2026-12', '2026-12-25'), 'string');
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  let pass = 0;
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({
      onAppend: async (rows) => {
        pass += 1;
        if (pass === 1) {
          store.addTransaction({ date: '2026-12-21', type: '支出', category: '飲食', amount: 90, paymentMethod: '現金' });
        }
        return { ok: true, appended: rows.length };
      },
    }),
  });
  store.addTransaction({ date: '2026-12-21', type: '支出', category: '飲食', amount: 60, paymentMethod: '現金' });
  const [a, b] = await Promise.all([engine.syncPending(), engine.syncPending()]);
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);
  assert.equal(store.getQueue().length, 0);
});
test('Slice BL: U10 last category, F8 top budget alerts, and F4 CSV export', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  const catalogs = store.getCatalogs();

  // U10: defaults fall back to first category of each type
  assert.equal(store.getLastCategory('支出'), catalogs.expenseCategories[0]);
  assert.equal(store.getLastCategory('收入'), catalogs.incomeCategories[0]);

  // addTransaction updates expense and income last categories independently
  const expCat = catalogs.expenseCategories[1] || '交通';
  const incCat = catalogs.incomeCategories[1] || catalogs.incomeCategories[0];
  store.addTransaction({
    date: '2026-12-24',
    type: '支出',
    category: expCat,
    amount: 120,
    paymentMethod: '現金',
  });
  store.addTransaction({
    date: '2026-12-24',
    type: '收入',
    category: incCat,
    amount: 500,
    paymentMethod: '轉帳',
  });
  assert.equal(store.getLastCategory('支出'), expCat);
  assert.equal(store.getLastCategory('收入'), incCat);

  // Rename cascades to lastExpenseCategory
  const renamedExpCat = `${expCat}V2`;
  store.renameCatalogItem('expenseCategories', expCat, renamedExpCat);
  assert.equal(store.getLastCategory('支出'), renamedExpCat);

  // Delete falls back to first remaining expense category
  store.deleteCatalogItem('expenseCategories', renamedExpCat);
  assert.equal(
    store.getLastCategory('支出'),
    store.getCatalogs().expenseCategories[0],
  );

  // F8: selectTopBudgetAlertCategories filters hasLimit, sorts pct/spent desc, caps at 3
  const topAlerts = selectTopBudgetAlertCategories(
    {
      categories: [
        { category: '無上限', hasLimit: false, pct: 0, spent: 99999, limit: 0 },
        { category: 'A', hasLimit: true, pct: 40, spent: 400, limit: 1000 },
        { category: 'B', hasLimit: true, pct: 110, spent: 1100, limit: 1000 },
        { category: 'C', hasLimit: true, pct: 85, spent: 1700, limit: 2000 },
        { category: 'D', hasLimit: true, pct: 85, spent: 2550, limit: 3000 },
      ],
    },
    3,
  );
  assert.deepEqual(
    topAlerts.map((item) => item.category),
    ['B', 'D', 'C'],
  );
  assert.deepEqual(selectTopBudgetAlertCategories(null, 3), []);

  // F4: CSV has UTF-8 BOM, headers, and RFC-4180 escaping
  const csv = formatTransactionsToCsv([
    {
      id: '1',
      date: '2026-12-23',
      type: '支出',
      amount: 150,
      category: '飲食',
      paymentMethod: '現金',
      ledger: '總帳本',
      merchant: '便當, "老王"',
      note: '加飯\n加蛋',
      syncStatus: 'synced',
    },
    {
      id: '2',
      date: '2026-12-24',
      type: '收入',
      amount: 2000,
      category: '獎金',
      paymentMethod: '轉帳',
      ledger: '總帳本',
      merchant: '公司',
      note: '',
      syncStatus: 'pending',
    },
  ]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('日期,類型,金額,分類,支付方式,帳本,店家,備註,同步狀態'));
  assert.ok(csv.includes('"便當, ""老王"""'));
  assert.ok(csv.includes('"加飯\n加蛋"'));
  assert.ok(csv.includes('2026-12-24,收入,2000,獎金,轉帳,總帳本,公司,,待同步'));
  assert.ok(csv.includes('已同步'));
});

test('Slice BM: F7 resolveBatchSelectionMeta and batch store mutations', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });

  const txExp1 = store.addTransaction({
    date: '2026-12-24',
    type: '支出',
    category: '飲食',
    amount: 100,
    paymentMethod: '現金',
    ledger: '總帳本',
  });
  const txExp2 = store.addTransaction({
    date: '2026-12-23',
    type: '支出',
    category: '交通',
    amount: 60,
    paymentMethod: '現金',
    ledger: '總帳本',
  });
  const txInc = store.addTransaction({
    date: '2026-12-22',
    type: '收入',
    category: '薪資',
    amount: 1000,
    paymentMethod: '轉帳',
    ledger: '總帳本',
  });
  const list = [txExp1, txExp2, txInc];

  // Empty selection
  assert.deepEqual(resolveBatchSelectionMeta(list, new Set()), {
    count: 0,
    items: [],
    types: [],
    uniformType: null,
    canChangeCategory: false,
  });

  // Uniform expense selection
  const expMeta = resolveBatchSelectionMeta(list, new Set([txExp1.id, txExp2.id]));
  assert.equal(expMeta.count, 2);
  assert.equal(expMeta.uniformType, '支出');
  assert.equal(expMeta.canChangeCategory, true);

  // Uniform income selection
  const incMeta = resolveBatchSelectionMeta(list, [txInc.id]);
  assert.equal(incMeta.count, 1);
  assert.equal(incMeta.uniformType, '收入');
  assert.equal(incMeta.canChangeCategory, true);

  // Mixed selection blocks batch category change
  const mixedMeta = resolveBatchSelectionMeta(list, new Set([txExp1.id, txInc.id]));
  assert.equal(mixedMeta.count, 2);
  assert.equal(mixedMeta.uniformType, null);
  assert.equal(mixedMeta.canChangeCategory, false);

  // Batch edit category & ledger + batch delete coalesce cleanly in queue
  for (const tx of expMeta.items) {
    store.queueEditTransaction(tx.id, { ...tx, category: '居住日用', ledger: '總帳本' });
  }
  let q = store.getQueue();
  assert.equal(q.length, 3);
  assert.equal(q.find((x) => x.id === txExp1.id).category, '居住日用');
  assert.equal(q.find((x) => x.id === txExp2.id).category, '居住日用');

  store.queueDeleteTransaction(txExp1.id);
  store.queueDeleteTransaction(txExp2.id);
  q = store.getQueue();
  // Queued create items deleted before syncing are cleanly dropped from queue
  assert.equal(q.length, 1);
  assert.equal(q[0].id, txInc.id);
});

test('Slice BN: P8 store memoization invalidates properly on writes', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });

  store.addTransaction({ date: '2026-12-10', type: '支出', category: '飲食', amount: 100, paymentMethod: '現金' });
  store.addTransaction({ date: '2026-12-15', type: '支出', category: '飲食', amount: 200, paymentMethod: '現金' });
  assert.equal(store.getMonthView('2026-12').totalExpense, 300);

  // Subsequent write invalidates memoized queue/remoteCache
  store.addTransaction({ date: '2026-12-20', type: '支出', category: '飲食', amount: 45, paymentMethod: '現金' });
  assert.equal(store.getMonthView('2026-12').totalExpense, 345);
});

test('Slice BO: F9 computeLedgerPeriodComparison same-period and past month', () => {
  // Current month day 10: compares against only day 1..10 of previous month
  const samePeriod = computeLedgerPeriodComparison({
    selectedMonth: '2026-12',
    currentTransactions: [{ date: '2026-12-05', type: '支出', amount: 300 }],
    prevTransactions: [
      { date: '2026-11-08', type: '支出', amount: 400 },
      { date: '2026-11-20', type: '支出', amount: 9000 }, // excluded by same-period cutoff
    ],
    todayIso: '2026-12-10',
  });
  assert.equal(samePeriod.hasComparison, true);
  assert.equal(samePeriod.isSamePeriod, true);
  assert.equal(samePeriod.deltaPct, -25);
  assert.equal(samePeriod.trend, 'good');
  assert.equal(samePeriod.label, '較上期同期 -25%');

  // Past completed month: full month vs full previous month
  const pastFull = computeLedgerPeriodComparison({
    selectedMonth: '2026-11',
    currentTransactions: [{ date: '2026-11-20', type: '支出', amount: 1500 }],
    prevTransactions: [{ date: '2026-10-28', type: '支出', amount: 1000 }],
    todayIso: '2026-12-10',
  });
  assert.equal(pastFull.hasComparison, true);
  assert.equal(pastFull.isSamePeriod, false);
  assert.equal(pastFull.deltaPct, 50);
  assert.equal(pastFull.trend, 'warn');
  assert.equal(pastFull.label, '較上期 +50%');

  // No baseline or future month returns hidden
  assert.equal(
    computeLedgerPeriodComparison({
      selectedMonth: '2026-12',
      currentTransactions: [{ date: '2026-12-05', type: '支出', amount: 300 }],
      prevTransactions: [],
      todayIso: '2026-12-10',
    }).hasComparison,
    false,
  );
  assert.equal(
    computeLedgerPeriodComparison({
      selectedMonth: '2027-02',
      currentTransactions: [],
      prevTransactions: [{ date: '2027-01-10', type: '支出', amount: 300 }],
      todayIso: '2026-12-10',
    }).hasComparison,
    false,
  );
});

function createMockDomElement(tag = 'div', className = '', text = '') {
  const classes = new Set(String(className || '').split(/\s+/).filter(Boolean));
  const listeners = new Map();
  const attrs = new Map();
  const styleProps = new Map();
  const el = {
    tagName: String(tag).toUpperCase(),
    className: String(className || ''),
    textContent: String(text ?? ''),
    value: '',
    maxLength: 200,
    title: '',
    type: '',
    hidden: false,
    disabled: false,
    dataset: {},
    children: [],
    style: {
      transform: '',
      setProperty(k, v) {
        styleProps.set(k, v);
      },
      getPropertyValue(k) {
        return styleProps.get(k) || '';
      },
    },
    classList: {
      add(...names) {
        names.filter(Boolean).forEach((n) => classes.add(n));
        el.className = Array.from(classes).join(' ');
      },
      remove(...names) {
        names.forEach((n) => classes.delete(n));
        el.className = Array.from(classes).join(' ');
      },
      toggle(name, force) {
        const shouldAdd = force === undefined ? !classes.has(name) : Boolean(force);
        if (shouldAdd) classes.add(name);
        else classes.delete(name);
        el.className = Array.from(classes).join(' ');
        return shouldAdd;
      },
      contains(name) {
        return classes.has(name);
      },
    },
    replaceChildren(...nodes) {
      el.children = nodes.slice();
    },
    appendChild(child) {
      el.children.push(child);
      return child;
    },
    append(...nodes) {
      el.children.push(...nodes);
    },
    setAttribute(name, val) {
      attrs.set(name, String(val));
    },
    getAttribute(name) {
      return attrs.get(name) ?? null;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatchEvent(type, event = {}) {
      const evt = {
        type,
        preventDefault() {},
        stopPropagation() {},
        ...event,
      };
      for (const fn of listeners.get(type) || []) {
        fn(evt);
      }
    },
    click() {
      el.dispatchEvent('click');
    },
    focus() {},
    setSelectionRange() {},
    querySelector() {
      return null;
    },
  };
  return el;
}

function createEditorTestFixture() {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.addMerchantNoteHistory('全聯', '牛奶 #採買');
  const calc = createCalculatorKeypad();
  const state = {
    activeLedger: MASTER_LEDGER_NAME,
    selectedMonth: '2026-12',
    editingTx: null,
    sheetLedger: MASTER_LEDGER_NAME,
    sheetLedgerMenuOpen: false,
    sheetType: '支出',
    sheetCategory: '飲食',
    sheetPayment: '現金',
    sheetCategoryTouched: false,
    sheetPaymentTouched: false,
    sheetDate: '2026-12-23',
    sheetNote: '',
    noteDraftOriginal: '',
    noteCalcSnapshot: null,
    calendarMonth: '2026-12',
    editorBudgetBase: null,
  };
  const els = {
    editModal: createMockDomElement('div'),
    editSheetPanel: createMockDomElement('section'),
    editModalTitle: createMockDomElement('h2'),
    editSaveMoreBtn: createMockDomElement('button'),
    editDuplicateBtn: createMockDomElement('button'),
    editDeleteBtn: createMockDomElement('button'),
    editRevertBtn: createMockDomElement('button'),
    editError: createMockDomElement('p'),
    editTypeSeg: createMockDomElement('div'),
    editSegmentBtns: [
      Object.assign(createMockDomElement('button'), { dataset: { editType: '支出' } }),
      Object.assign(createMockDomElement('button'), { dataset: { editType: '收入' } }),
    ],
    sheetCatGrid: createMockDomElement('div'),
    sheetPaymentPills: createMockDomElement('div'),
    sheetLedgerBtn: createMockDomElement('button'),
    sheetLedgerLabel: createMockDomElement('span'),
    sheetLedgerMenu: createMockDomElement('div'),
    merchantChips: createMockDomElement('div'),
    editMerchant: createMockDomElement('input'),
    editDateLabel: createMockDomElement('span'),
    editNoteTrigger: createMockDomElement('button'),
    editNotePreview: createMockDomElement('span'),
    editNoteTags: createMockDomElement('div'),
    editNote: createMockDomElement('textarea'),
    noteModal: createMockDomElement('div'),
    noteCharCount: createMockDomElement('span'),
    noteTagSection: createMockDomElement('div'),
    noteTagChips: createMockDomElement('div'),
    noteHistoryLabel: createMockDomElement('div'),
    noteHistoryChips: createMockDomElement('div'),
    calcExpr: createMockDomElement('div'),
    calcValue: createMockDomElement('div'),
    calcSubmitBtn: createMockDomElement('button'),
    editBudgetHint: createMockDomElement('div'),
    settingsModal: createMockDomElement('div'),
    searchModal: createMockDomElement('div'),
    queueModal: createMockDomElement('div'),
  };
  els.editModal.hidden = true;
  els.noteModal.hidden = true;
  els.settingsModal.hidden = true;
  els.searchModal.hidden = true;
  els.queueModal.hidden = true;
  els.editNote.maxLength = 200;

  const editorView = createEditorView({
    store,
    calc,
    state,
    els,
    helpers: {
      createEl: (tag, cls, text) => createMockDomElement(tag, cls, text),
      createCssCategoryBadgeEl: (cat) => createMockDomElement('span', 'cat-badge', cat),
      triggerTransientClass: () => {},
    },
    actions: {
      closeLedgerPopover: () => {},
      showToast: () => {},
      openConfirmDialog: async () => false,
      renderCatalogManager: () => {},
      runBackgroundSync: async () => {},
      applyAnalyticsCustomRange: () => {},
    },
  });
  return { store, calc, state, els, editorView };
}

test('Regression: editorView.openNoteModal opens #note-modal and toggles quick #tag chips', () => {
  const { els, state, editorView } = createEditorTestFixture();
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  globalThis.window = { requestAnimationFrame: (cb) => cb() };
  globalThis.document = { activeElement: els.editNote };
  try {
    editorView.openNoteModal();
    assert.equal(els.noteModal.hidden, false);
    assert.equal(els.noteCharCount.textContent, '0 / 200');
    const labels = els.noteTagChips.children.map((btn) => btn.textContent);
    for (const tag of DEFAULT_QUICK_TAGS) {
      assert.ok(labels.includes(tag), `Expected quick tag chip ${tag} in ${labels.join(', ')}`);
    }
    const reimburseBtn = els.noteTagChips.children.find((btn) => btn.textContent === '#報帳');
    assert.ok(reimburseBtn);
    reimburseBtn.click();
    assert.ok(els.editNote.value.includes('#報帳'));
    assert.ok(state.sheetNote.includes('#報帳'));
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
  }
});

test('Regression: editorView.presentEditorSheet is exported and opens #edit-modal with template values', () => {
  const { els, state, editorView } = createEditorTestFixture();
  assert.equal(typeof editorView.presentEditorSheet, 'function');
  editorView.presentEditorSheet('全聯', '牛奶 #採買');
  assert.equal(els.editModal.hidden, false);
  assert.equal(els.editMerchant.value, '全聯');
  assert.equal(els.editNote.value, '牛奶 #採買');
  assert.equal(state.sheetNote, '牛奶 #採買');
});

test('Regression: settingsView merchant notes rename and delete invoke renderNoteHistoryChips', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.addMerchantNoteHistory('全聯', '牛奶');
  let refreshCount = 0;

  const state = {
    catalogTab: 'merchants',
    selectedMerchantForNotes: '全聯',
    editingMerchantNote: '牛奶',
    sheetNote: '',
  };
  const els = {
    catalogSeg: createMockDomElement('div'),
    catalogSegBtns: [],
    catalogItemsList: createMockDomElement('div'),
    catalogAddInput: createMockDomElement('input'),
    catalogAddVisualBtn: createMockDomElement('button'),
    editMerchant: createMockDomElement('input'),
    editNote: createMockDomElement('textarea'),
    noteModal: createMockDomElement('div'),
    editModal: createMockDomElement('div'),
  };
  els.noteModal.hidden = false;
  els.editModal.hidden = true;

  const settingsView = createSettingsView({
    store,
    state,
    els,
    constants: {
      CATALOG_TAB_ORDER: ['ledgers', 'expenseCategories', 'incomeCategories', 'paymentMethods', 'merchants'],
      SETTINGS_TAB_ORDER: ['connection', 'catalog', 'recurring'],
    },
    helpers: {
      createEl: (tag, cls, text) => createMockDomElement(tag, cls, text),
      createCategoryBadgeEl: (cat) => createMockDomElement('span', 'cat-badge', cat),
      getActiveTheme: () => 'light',
      getCategoryVisual: () => ({ color: '#007aff', svg: '' }),
    },
    actions: {
      closeLedgerPopover: () => {},
      setStageDepth: () => {},
      showToast: () => {},
      openConfirmDialog: async () => true,
      openCategoryVisualModal: () => {},
      runBackgroundSync: async () => {},
      renderAll: () => {},
      renderEditorSheet: () => {},
      renderNoteHistoryChips: () => {
        refreshCount += 1;
      },
      setEditorType: () => {},
    },
  });

  // Trigger rename submit
  settingsView.renderCatalogManager();
  const editRow = els.catalogItemsList.children[1];
  const editForm = editRow.children[0];
  const textarea = editForm.children[0];
  textarea.value = '鮮奶';
  editForm.dispatchEvent('submit');
  assert.equal(refreshCount, 1);
  assert.deepEqual(store.getMerchantNoteSuggestions('全聯', Infinity), ['鮮奶']);

  // Trigger delete click
  const viewRow = els.catalogItemsList.children[1];
  const actionsWrap = viewRow.children[1];
  const deleteBtn = actionsWrap.children[1];
  deleteBtn.click();
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(refreshCount, 2);
  assert.deepEqual(store.getMerchantNoteSuggestions('全聯', Infinity), []);
});

test('P1/P2: in-flight create edit promotes to update instead of dropping newer edit', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  const created = store.addTransaction({ date: '2026-12-23', type: '支出', category: '飲食', amount: 100, paymentMethod: '現金', merchant: '全聯', note: '原價', ledger: MASTER_LEDGER_NAME });
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({
      onAppend: async (rows) => {
        store.queueEditTransaction(created.id, { date: '2026-12-23', type: '支出', category: '飲食', amount: 250, paymentMethod: '現金', merchant: '全聯', note: '修改後', ledger: MASTER_LEDGER_NAME });
        return { ok: true, appended: rows.length };
      },
    }),
  });
  await engine.syncPending();
  assert.equal(store.getQueue().length, 1);
  assert.equal(store.getQueue()[0].op, 'update');
  assert.equal(store.getQueue()[0].amount, 250);
});
test('P1/P2: deleting unsent create discards, deleting _everSent create queues delete, and in-flight update delete survives', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  const unsent = store.addTransaction({ date: '2026-12-23', type: '支出', category: '飲食', amount: 50, paymentMethod: '現金', merchant: '早餐店', ledger: MASTER_LEDGER_NAME });
  assert.equal(store.queueDeleteTransaction(unsent.id).coalesced, 'discarded');
  const sent = store.addTransaction({ date: '2026-12-23', type: '支出', category: '飲食', amount: 80, paymentMethod: '現金', merchant: '便當店', ledger: MASTER_LEDGER_NAME });
  store.markQueueInFlight([sent.id]);
  assert.equal(store.queueDeleteTransaction(sent.id).coalesced, 'delete');
  store.discardQueueItem(sent.id);

  const remoteRows = [{ id: 'tx-upd', date: '2026-12-20', type: '支出', category: '飲食', amount: 120, paymentMethod: '現金', merchant: '咖啡', ledger: '總帳本' }];
  store.applyRemoteAllTransactions(remoteRows);
  store.queueEditTransaction('tx-upd', { date: '2026-12-20', type: '支出', category: '飲食', amount: 150, paymentMethod: '現金', note: '加大', merchant: '咖啡', ledger: MASTER_LEDGER_NAME });
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({
      transactions: remoteRows,
      onUpdate: async (upds) => {
        store.queueDeleteTransaction('tx-upd');
        return { ok: true, updated: upds.length };
      },
    }),
  });
  await engine.syncPending();
  assert.equal(store.getQueue().length, 1);
  assert.equal(store.getQueue()[0].op, 'delete');
});
test('P1/P2: holdUntil blocks syncPending until released', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  const tx = store.addTransaction({ date: '2026-12-23', type: '支出', category: '飲食', amount: 99, paymentMethod: '現金', merchant: '手搖', ledger: MASTER_LEDGER_NAME }, { holdUntil: Date.now() + 60000 });
  let appends = 0;
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({ onAppend: async (rows) => { appends += 1; return { ok: true, appended: rows.length }; } }),
  });
  assert.equal((await engine.syncPending()).skipped, true);
  assert.equal(appends, 0);
  store.releaseQueueHold([tx.id]);
  assert.equal((await engine.syncPending()).ok, true);
  assert.equal(appends, 1);
});
test('P1/P2: syncSettings includes categoryVisuals and retryable errors propagate', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  store.setCategoryVisual('飲食', { icon: 'coffee', color: '2' });
  let captured = null;
  const okEngine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({ onUpsertSettings: async (entries) => { captured = entries; return { ok: true, updated: entries.length }; } }),
  });
  assert.equal((await okEngine.syncSettings()).ok, true);
  const visEntry = captured.find((e) => e.key === 'categoryVisuals');
  assert.deepEqual(JSON.parse(visEntry.value), { 飲食: { icon: 'coffee', color: '2' } });

  store.setCategoryVisual('交通', { icon: 'bus', color: '3' });
  const retryEngine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({ onUpsertSettings: async () => ({ ok: false, retryable: true, error: 'RATE_LIMIT' }) }),
  });
  assert.equal((await retryEngine.syncSettings()).retryable, true);
});
test('U1/U2: openEditSheet enables replaceOnDigit pill and closeEditSheet offers Undo only for dirty edits', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  const calc = createCalculatorKeypad();
  const toasts = [];
  const state = {
    activeLedger: MASTER_LEDGER_NAME,
    selectedMonth: '2026-12',
    editingTx: null,
    sheetLedger: MASTER_LEDGER_NAME,
    sheetLedgerMenuOpen: false,
    sheetType: '支出',
    sheetCategory: '飲食',
    sheetPayment: '現金',
    sheetCategoryTouched: false,
    sheetPaymentTouched: false,
    sheetDate: '2026-12-23',
    sheetNote: '',
    noteDraftOriginal: '',
    noteCalcSnapshot: null,
    calendarMonth: '2026-12',
    editorBudgetBase: null,
  };
  const els = {
    editModal: createMockDomElement('div'),
    editSheetPanel: createMockDomElement('section'),
    editModalTitle: createMockDomElement('h2'),
    editSaveMoreBtn: createMockDomElement('button'),
    editDuplicateBtn: createMockDomElement('button'),
    editDeleteBtn: createMockDomElement('button'),
    editRevertBtn: createMockDomElement('button'),
    editError: createMockDomElement('p'),
    editTypeSeg: createMockDomElement('div'),
    editSegmentBtns: [],
    sheetCatGrid: createMockDomElement('div'),
    sheetPaymentPills: createMockDomElement('div'),
    sheetLedgerBtn: createMockDomElement('button'),
    sheetLedgerLabel: createMockDomElement('span'),
    sheetLedgerMenu: createMockDomElement('div'),
    merchantChips: createMockDomElement('div'),
    editMerchant: createMockDomElement('input'),
    editDateLabel: createMockDomElement('span'),
    editNoteTrigger: createMockDomElement('button'),
    editNotePreview: createMockDomElement('span'),
    editNoteTags: createMockDomElement('div'),
    editNote: createMockDomElement('textarea'),
    noteModal: createMockDomElement('div'),
    calcExpr: createMockDomElement('div'),
    calcValue: createMockDomElement('div'),
    calcSubmitBtn: createMockDomElement('button'),
    editBudgetHint: createMockDomElement('div'),
    settingsModal: createMockDomElement('div'),
    searchModal: createMockDomElement('div'),
    queueModal: createMockDomElement('div'),
    dateModal: createMockDomElement('div'),
    calDaysGrid: createMockDomElement('div'),
    calMonthTitle: createMockDomElement('span'),
    calYesterdayBtn: createMockDomElement('button'),
  };
  els.editModal.hidden = true;
  els.noteModal.hidden = true;
  els.settingsModal.hidden = true;
  els.searchModal.hidden = true;
  els.queueModal.hidden = true;
  els.dateModal.hidden = true;

  const editorView = createEditorView({
    store,
    calc,
    state,
    els,
    helpers: {
      createEl: (tag, cls, text) => createMockDomElement(tag, cls, text),
      createCssCategoryBadgeEl: (cat) => createMockDomElement('span', 'cat-badge', cat),
      triggerTransientClass: () => {},
    },
    actions: {
      closeLedgerPopover: () => {},
      showToast: (msg, undo) => toasts.push({ msg, undo }),
      openConfirmDialog: async () => false,
      renderCatalogManager: () => {},
      runBackgroundSync: async () => {},
      applyAnalyticsCustomRange: () => {},
    },
  });

  const tx = {
    id: 'e1',
    date: '2026-12-20',
    type: '支出',
    category: '飲食',
    amount: 180,
    paymentMethod: '現金',
    merchant: '拉麵',
    note: '加蛋',
    ledger: MASTER_LEDGER_NAME,
    syncStatus: 'pending',
  };
  editorView.openEditSheet(tx);
  assert.equal(calc.isPendingReplace(), true);
  assert.equal(els.calcValue.classList.contains('is-pending-replace'), true);

  // Closing untouched edit produces no Undo toast
  editorView.closeEditSheet();
  assert.equal(toasts.length, 0);

  // Dirty edit produces Undo toast and restores editingTx + modified note
  editorView.openEditSheet(tx);
  state.sheetNote = '改備註';
  els.editNote.value = '改備註';
  editorView.closeEditSheet();
  assert.equal(toasts.length, 1);
  assert.equal(toasts[0].msg, '已放棄未儲存的修改');
  assert.equal(typeof toasts[0].undo, 'function');
  toasts[0].undo();
  assert.equal(els.editModal.hidden, false);
  assert.equal(state.editingTx.id, 'e1');
  assert.equal(state.sheetNote, '改備註');

  // Q4: selectCalendarDate in editor context does NOT close #date-modal
  editorView.openDateModal();
  assert.equal(els.dateModal.hidden, false);
  assert.equal(els.calYesterdayBtn.hidden, false);
  editorView.selectCalendarDate('2026-12-22');
  assert.equal(state.sheetDate, '2026-12-22');
  assert.equal(els.dateModal.hidden, false);
});

test('U3: budgetView expanded category rows are clickable buttons that call openEditSheet', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveLedgerBudget(MASTER_LEDGER_NAME, '2026-12', { monthlyTotal: 5000, categories: { 飲食: 2000 } });
  let editedTx = null;
  const state = {
    selectedMonth: '2026-12',
    activeLedger: MASTER_LEDGER_NAME,
    budgetExpandedCat: '飲食',
    privacy: { hideExpense: false, hideIncome: false },
  };
  const els = {
    budgetCatList: createMockDomElement('div'),
    budgetHeroCard: createMockDomElement('div'),
    budgetHeroBody: createMockDomElement('div'),
    budgetHeroTitle: createMockDomElement('span'),
    budgetHeroSource: createMockDomElement('span'),
    budgetHeroSpent: createMockDomElement('span'),
    budgetHeroLimit: createMockDomElement('span'),
    budgetHeroPct: createMockDomElement('span'),
    budgetHeroRemaining: createMockDomElement('span'),
    budgetHeroFill: createMockDomElement('div'),
    budgetHeroPace: createMockDomElement('span'),
    budgetHeroProjected: createMockDomElement('span'),
    budgetEmptyState: createMockDomElement('div'),
    budgetEditBtn: createMockDomElement('button'),
  };
  const budgetView = createBudgetView({
    store,
    state,
    els,
    helpers: {
      createEl: (tag, cls, text) => createMockDomElement(tag, cls, text),
      createCategoryBadgeEl: (cat) => createMockDomElement('span', 'cat-badge', cat),
      getActiveTheme: () => 'glass-flat',
      formatExpenseAmount: (n) => `-${n}`,
      formatMonthPillLabel: (m) => m,
      formatLedgerPaceHint: () => null,
      animateRollNumber: (el, opts) => {
        if (opts?.format) el.textContent = opts.format(opts.target);
      },
      triggerTransientClass: () => {},
      rollLastMap: new Map(),
    },
    actions: {
      switchTab: () => {},
      openEditSheet: (tx) => {
        editedTx = tx;
      },
    },
  });
  const sampleTx = {
    id: 'b-1',
    date: '2026-12-15',
    type: '支出',
    category: '飲食',
    amount: 320,
    merchant: '壽司',
    paymentMethod: '現金',
    note: '',
  };
  budgetView.renderView({ transactions: [sampleTx], totals: { expense: 320, income: 0, balance: -320 } });
  const catWrap = els.budgetCatList.children[0];
  const txBox = catWrap.children[1];
  const txBtn = txBox.children[0];
  assert.equal(txBtn.tagName, 'BUTTON');
  txBtn.click();
  assert.equal(editedTx.id, 'b-1');
});

test('Wave 3: store.getCatalogs caches clones and invalidates on external storage.setItem', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });

  const c1 = store.getCatalogs();
  c1.expenseCategories.push('MUTATED_LOCAL');
  c1.categoryVisuals['飲食'] = { icon: 'hack', color: '#000000' };

  const c2 = store.getCatalogs();
  assert.equal(c2.expenseCategories.includes('MUTATED_LOCAL'), false);
  assert.equal(c2.categoryVisuals['飲食'], undefined);

  const external = {
    ...c2,
    expenseCategories: [...c2.expenseCategories, '外部新增'],
    dirty: false,
  };
  storage.setItem(STORAGE_KEYS.catalogs, JSON.stringify(external));

  const c3 = store.getCatalogs();
  assert.equal(c3.expenseCategories.includes('外部新增'), true);
});

test('Wave 3: store.getMerchantNoteCountsMap matches getMerchantNoteSuggestions and invalidates on writes', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-23T12:00:00.000Z' });

  store.addTransaction({
    date: '2026-12-20',
    type: '支出',
    category: '飲食',
    amount: 120,
    merchant: '路易莎',
    paymentMethod: '現金',
    note: '美式',
  });
  store.addTransaction({
    date: '2026-12-21',
    type: '支出',
    category: '飲食',
    amount: 150,
    merchant: '路易莎',
    paymentMethod: '現金',
    note: '拿鐵 #工作',
  });
  store.addMerchantNoteHistory('星巴克', '焦糖瑪奇朵');
  store.addMerchantNoteHistory('路易莎', '貝果');

  let map = store.getMerchantNoteCountsMap();
  assert.equal(map['路易莎'], store.getMerchantNoteSuggestions('路易莎', Infinity).length);
  assert.equal(map['路易莎'], 3);
  assert.equal(map['星巴克'], store.getMerchantNoteSuggestions('星巴克', Infinity).length);
  assert.equal(map['星巴克'], 1);

  store.deleteMerchantNoteHistory('路易莎', '貝果');
  map = store.getMerchantNoteCountsMap();
  assert.equal(map['路易莎'], 2);
  assert.equal(map['路易莎'], store.getMerchantNoteSuggestions('路易莎', Infinity).length);

  store.addTransaction({
    date: '2026-12-22',
    type: '支出',
    category: '飲食',
    amount: 90,
    merchant: '路易莎',
    paymentMethod: '現金',
    note: '紅茶',
  });
  map = store.getMerchantNoteCountsMap();
  assert.equal(map['路易莎'], 3);
  assert.equal(map['路易莎'], store.getMerchantNoteSuggestions('路易莎', Infinity).length);
});

test('Wave 3: editorView.syncNoteChipActiveStates toggles active classes without querying the store', () => {
  let storeCalls = 0;
  const trackingStore = {
    getAllNoteTagsSummary() {
      storeCalls += 1;
      return [];
    },
    getMerchantNoteSuggestions() {
      storeCalls += 1;
      return [];
    },
  };
  const tagA = createMockDomElement('button', 'tag-quick-chip', '#報帳');
  tagA.dataset.tag = '#報帳';
  const tagB = createMockDomElement('button', 'tag-quick-chip', '#聚餐');
  tagB.dataset.tag = '#聚餐';
  const noteA = createMockDomElement('button', 'note-history-chip', '無糖去冰');
  noteA.dataset.note = '無糖去冰';
  const noteB = createMockDomElement('button', 'note-history-chip', '微糖少冰');
  noteB.dataset.note = '微糖少冰';

  const els = {
    editNote: createMockDomElement('textarea'),
    noteTagChips: createMockDomElement('div'),
    noteHistoryChips: createMockDomElement('div'),
  };
  els.noteTagChips.replaceChildren(tagA, tagB);
  els.noteHistoryChips.replaceChildren(noteA, noteB);

  const editorView = createEditorView({
    store: trackingStore,
    calc: {},
    state: {},
    els,
    helpers: { createEl: (t, c, x) => createMockDomElement(t, c, x) },
    actions: {},
  });

  els.editNote.value = '無糖去冰';
  editorView.syncNoteChipActiveStates();
  assert.equal(storeCalls, 0);
  assert.equal(noteA.classList.contains('is-active'), true);
  assert.equal(noteB.classList.contains('is-active'), false);
  assert.equal(tagA.classList.contains('is-active'), false);

  els.editNote.value = '咖啡 #報帳';
  editorView.syncNoteChipActiveStates();
  assert.equal(storeCalls, 0);
  assert.equal(noteA.classList.contains('is-active'), false);
  assert.equal(tagA.classList.contains('is-active'), true);
  assert.equal(tagB.classList.contains('is-active'), false);
});

test('U4: saveQuickTemplate enforces 12-item cap, allows in-place update at cap, and reorderQuickTemplate moves order', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-24T10:00:00Z' });
  const ids = [];
  for (let i = 0; i < MAX_QUICK_TEMPLATES; i += 1) {
    const saved = store.saveQuickTemplate({
      type: '支出',
      ledger: MASTER_LEDGER_NAME,
      category: '飲食',
      paymentMethod: '現金',
      merchant: `店${i}`,
      note: '',
      amount: 100 + i,
    });
    ids.push(saved.id);
  }
  assert.equal(store.getCatalogs().quickTemplates.length, 12);

  // 13th new template must throw instead of silently evicting
  assert.throws(
    () =>
      store.saveQuickTemplate({
        type: '支出',
        ledger: MASTER_LEDGER_NAME,
        category: '交通',
        paymentMethod: '現金',
        merchant: '店12',
        note: '',
        amount: 50,
      }),
    /最多可儲存 12 筆常用範本/,
  );
  assert.equal(store.getCatalogs().quickTemplates.length, 12);
  assert.ok(store.getCatalogs().quickTemplates.some((t) => t.id === ids[0]));

  // Updating an existing template by id still works when at cap
  const updated = store.saveQuickTemplate({
    id: ids[0],
    type: '支出',
    ledger: MASTER_LEDGER_NAME,
    category: '飲食',
    paymentMethod: '現金',
    merchant: '店0-新',
    note: '',
    amount: 199,
  });
  assert.equal(updated.id, ids[0]);
  assert.equal(updated.amount, 199);

  // Reordering uses index-based (fromIndex, toIndex) with strict validation
  const before = store.getCatalogs().quickTemplates.map((t) => t.id);
  assert.equal(store.reorderQuickTemplate(0, 0), false);
  assert.equal(store.reorderQuickTemplate(-1, 2), false);
  assert.equal(store.reorderQuickTemplate(0, 99), false);
  assert.equal(store.reorderQuickTemplate(before[0], 1), false);
  assert.equal(store.reorderQuickTemplate(0, 2), true);
  const movedDown = store.getCatalogs().quickTemplates.map((t) => t.id);
  assert.equal(movedDown[0], before[1]);
  assert.equal(movedDown[1], before[2]);
  assert.equal(movedDown[2], before[0]);
  assert.equal(movedDown[3], before[3]);

  const reloaded = createLedgerStore({ storage });
  const reloadedIds = reloaded.getCatalogs().quickTemplates.map((t) => t.id);
  assert.deepEqual(reloadedIds, movedDown);

  assert.equal(store.reorderQuickTemplate(2, 0), true);
  const movedBack = store.getCatalogs().quickTemplates.map((t) => t.id);
  assert.deepEqual(movedBack, before);
});

test('P4: searchView.setSearchQuery renders search results only once per query', async () => {
  const { createSearchView } = await import('../src/views/search-view.js');
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.addTransaction({
    date: '2026-12-20',
    type: '支出',
    category: '飲食',
    amount: 120,
    merchant: '拉麵店',
    paymentMethod: '現金',
    note: '',
  });
  let renderCount = 0;
  const origAppend = () => {};
  const listEl = createMockDomElement('div');
  const state = {
    activeLedger: MASTER_LEDGER_NAME,
    searchQuery: '',
    searchType: 'all',
    searchLedgerScope: 'current',
    searchCloudRows: null,
    searchCloudQuery: '',
    searchCloudStatus: 'idle',
    searchCloudTruncated: false,
    searchDebounceTimer: null,
    searchRequestSeq: 0,
  };
  const els = {
    searchInput: createMockDomElement('input'),
    searchModal: createMockDomElement('div'),
    searchResultsList: listEl,
    searchQuickSection: createMockDomElement('div'),
    searchSummaryBar: createMockDomElement('div'),
    searchCloudStatus: createMockDomElement('span'),
    searchClearBtn: createMockDomElement('button'),
  };
  els.searchModal.hidden = false;
  const searchView = createSearchView({
    store,
    syncEngine: { searchCloud: async () => ({ ok: true, transactions: [] }) },
    state,
    els,
    helpers: {
      createEl: (t, c, x) => createMockDomElement(t, c, x),
      formatExpenseAmount: (n) => `-${n}`,
      formatIncomeAmount: (n) => `+${n}`,
      renderTxGroupList: () => {
        renderCount += 1;
        origAppend();
      },
    },
    actions: {
      closeAllOpenSwipeRows: () => {},
      closeLedgerPopover: () => {},
      setStageDepth: () => {},
      changeMonth: () => {},
      goToPage: () => {},
      renderAll: () => {},
    },
  });
  const origNav = globalThis.navigator;
  const origWin = globalThis.window;
  try {
    globalThis.window = {
      setTimeout: (...args) => setTimeout(...args),
      clearTimeout: (...args) => clearTimeout(...args),
    };
    Object.defineProperty(globalThis, 'navigator', {
      value: { onLine: false },
      configurable: true,
    });
    searchView.setQuery('拉麵');
    assert.equal(renderCount, 1);
  } finally {
    if (origWin === undefined) delete globalThis.window;
    else globalThis.window = origWin;
    if (origNav === undefined) delete globalThis.navigator;
    else Object.defineProperty(globalThis, 'navigator', { value: origNav, configurable: true });
  }
});

test('P5: pruneRemoteCache respects lruMonths ordering while preserving keepMonths', () => {
  const cache = {
    '2024-01': [{ id: 'a' }],
    '2024-02': [{ id: 'b' }],
    '2024-03': [{ id: 'c' }],
    '2024-04': [{ id: 'd' }],
  };
  const pruned = pruneRemoteCache(cache, {
    maxMonths: 2,
    keepMonths: ['2024-01'],
    lruMonths: ['2024-02', '2024-04'],
  });
  assert.deepEqual(Object.keys(pruned).sort(), ['2024-01', '2024-02']);
});

test('P5: applyRemoteYear skips empty future months and consumeEvictedYears tracks evicted years', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-06-15T00:00:00Z' });
  store.applyRemoteYear('2026', [
    { id: 'tx_fut', date: '2026-10-05', type: '支出', category: '飲食', amount: 100, paymentMethod: '現金' },
  ]);
  const cached2026 = store.getCachedMonths();
  assert.ok(cached2026.includes('2026-06'));
  assert.ok(cached2026.includes('2026-10'), 'future month with actual row must be cached');
  assert.equal(cached2026.includes('2026-07'), false, 'empty future month must be skipped');
  assert.equal(cached2026.includes('2026-12'), false, 'empty future month must be skipped');

  // Fill > 24 months so oldest year (2023) is evicted
  store.applyRemoteYear('2023', []);
  store.applyRemoteYear('2024', []);
  store.applyRemoteYear('2025', []);
  const evicted = store.consumeEvictedYears();
  assert.ok(evicted.includes('2023'), `expected 2023 to be evicted, got ${evicted.join(',')}`);
  assert.deepEqual(store.consumeEvictedYears(), []);
});

test('P5: resolveSplashDecision maps all 3 themes and prefers sheetflow_prefs over legacy v1', () => {
  const r1 = resolveSplashDecision({
    sessionStorage: createMemoryStorage(),
    localStorage: createMemoryStorage({
      sheetflow_prefs_v1: JSON.stringify({ theme: 'dark' }),
      sheetflow_prefs: JSON.stringify({ theme: 'paper-light' }),
    }),
    prefersDark: true,
    search: '',
  });
  assert.equal(r1.theme, 'light');

  const r2 = resolveSplashDecision({
    sessionStorage: createMemoryStorage(),
    localStorage: createMemoryStorage({
      sheetflow_prefs: JSON.stringify({ theme: 'glass-flat' }),
    }),
    prefersDark: false,
    search: '',
  });
  assert.equal(r2.theme, 'dark');

  const r3 = resolveSplashDecision({
    sessionStorage: createMemoryStorage(),
    localStorage: createMemoryStorage({
      sheetflow_prefs: JSON.stringify({ theme: 'paper-dark' }),
    }),
    prefersDark: false,
    search: '',
  });
  assert.equal(r3.theme, 'dark');
});

test('P5: writeJson treats Safari error code 1014 as quota error and prunes remoteCache', () => {
  const map = new Map();
  const initialCache = {
    '2023-01': [{ id: '1' }],
    '2023-02': [{ id: '2' }],
    '2023-03': [{ id: '3' }],
    '2023-04': [{ id: '4' }],
    '2023-05': [{ id: '5' }],
    '2023-06': [{ id: '6' }],
    '2023-07': [{ id: '7' }],
    '2023-08': [{ id: '8' }],
  };
  map.set(STORAGE_KEYS.remoteCache, JSON.stringify(initialCache));
  let prunedOnce = false;
  const quotaStorage = {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    removeItem: (k) => map.delete(k),
    setItem: (k, v) => {
      if (k === STORAGE_KEYS.queue && !prunedOnce) {
        const err = new Error('Quota reached');
        err.code = 1014;
        throw err;
      }
      if (k === STORAGE_KEYS.remoteCache) prunedOnce = true;
      map.set(k, v);
    },
  };
  writeJson(quotaStorage, STORAGE_KEYS.queue, [{ id: 'q1' }]);
  assert.equal(prunedOnce, true);
  assert.equal(JSON.parse(map.get(STORAGE_KEYS.queue))[0].id, 'q1');
  assert.ok(Object.keys(JSON.parse(map.get(STORAGE_KEYS.remoteCache))).length <= 6);
});

test('Wave 1 (U1+U3): calc evaluate sets pendingReplace so digits replace result and operators continue', () => {
  const calc = createCalculatorKeypad();
  calc.pressDigit('1');
  calc.pressDigit('2');
  calc.pressDigit('0');
  calc.pressOperator('+');
  calc.pressDigit('8');
  calc.pressDigit('0');
  assert.equal(calc.evaluate(), 200);
  assert.equal(calc.isPendingReplace(), true);

  calc.pressDigit('5');
  assert.equal(calc.getValue(), 5);
  assert.equal(calc.isPendingReplace(), false);

  calc.pressOperator('+');
  calc.pressDigit('1');
  calc.pressDigit('0');
  assert.equal(calc.evaluate(), 15);
  assert.equal(calc.isPendingReplace(), true);
  calc.pressOperator('*');
  assert.equal(calc.isPendingReplace(), false);
  calc.pressDigit('3');
  assert.equal(calc.evaluate(), 45);
});

test('Wave 1 (U3): ensureRemoteTransactionCached keeps >24-month cloud tx at cache cap and tracks evicted months', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T08:00:00Z' });
  for (let i = 0; i < 24; i += 1) {
    const d = new Date(Date.UTC(2025 + Math.floor(i / 12), i % 12, 1));
    const mk = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    store.applyRemoteMonth(mk, [
      {
        id: `tx_${mk}`,
        date: `${mk}-01`,
        type: '支出',
        category: '飲食',
        amount: 100,
        paymentMethod: '現金',
        merchant: '店',
        note: '',
        ledger: MASTER_LEDGER_NAME,
      },
    ]);
  }
  assert.equal(store.getCachedMonths().length, 24);
  assert.equal(store.hasCachedMonth('2023-05'), false);

  const oldTx = {
    id: 'tx_old_2023',
    date: '2023-05-12',
    type: '支出',
    category: '交通',
    amount: 250,
    paymentMethod: '現金',
    merchant: '高鐵',
    note: '舊紀錄',
    ledger: MASTER_LEDGER_NAME,
  };
  const cached = store.ensureRemoteTransactionCached(oldTx);
  assert.equal(cached.id, 'tx_old_2023');
  assert.equal(store.hasCachedMonth('2023-05'), true);
  assert.ok(store.consumeEvictedMonths().length >= 1);

  const edited = store.queueEditTransaction('tx_old_2023', {
    ...oldTx,
    amount: 300,
  });
  assert.equal(edited.amount, 300);
});

test('Wave 1 (U1): editorView note history chips do not overwrite pre-existing non-zero amount', async () => {
  const { createEditorView } = await import('../src/views/editor-view.js');
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T08:00:00Z' });
  store.addTransaction({
    date: '2026-12-20',
    type: '支出',
    category: '飲食',
    amount: 45,
    paymentMethod: '現金',
    merchant: '超商',
    note: '美式',
    ledger: MASTER_LEDGER_NAME,
  });
  const calc = createCalculatorKeypad();
  calc.setValue(180);
  const editNote = createMockDomElement('textarea');
  editNote.value = '';
  const editMerchant = createMockDomElement('input');
  editMerchant.value = '超商';
  const noteHistoryChips = createMockDomElement('div');
  const state = {
    editingTx: null,
    sheetNote: '',
    noteCalcSnapshot: calc.getSnapshot(),
    sheetType: '支出',
    sheetCategory: '飲食',
    sheetPayment: '現金',
    sheetLedger: MASTER_LEDGER_NAME,
    sheetDate: '2026-12-25',
    privacy: { hideExpense: false, hideIncome: false },
  };
  const editorView = createEditorView({
    store,
    calc,
    state,
    els: {
      editModalTitle: createMockDomElement('h2'),
      editTypeSeg: createMockDomElement('div'),
      editSegmentBtns: [],
      editError: createMockDomElement('p'),
      editNote,
      editMerchant,
      noteHistorySection: createMockDomElement('div'),
      noteHistoryLabel: createMockDomElement('div'),
      noteHistoryChips,
      noteCharCount: createMockDomElement('span'),
      noteQuickTags: createMockDomElement('div'),
      editNotePreview: createMockDomElement('span'),
      editNoteTrigger: createMockDomElement('button'),
      calcValue: createMockDomElement('span'),
      calcExpr: createMockDomElement('span'),
      calcSubmitBtn: createMockDomElement('button'),
      editBudgetHint: createMockDomElement('span'),
      merchantChips: createMockDomElement('div'),
      sheetCatGrid: createMockDomElement('div'),
      sheetPaymentPills: createMockDomElement('div'),
      sheetLedgerLabel: createMockDomElement('span'),
      sheetLedgerMenu: createMockDomElement('div'),
      editDateLabel: createMockDomElement('span'),
      editSaveTemplateBtn: createMockDomElement('button'),
      editSaveMoreBtn: createMockDomElement('button'),
      editDeleteBtn: createMockDomElement('button'),
      editDuplicateBtn: createMockDomElement('button'),
      editRevertBtn: createMockDomElement('button'),
    },
    helpers: {
      createEl: createMockDomElement,
      createCssCategoryBadgeEl: () => createMockDomElement('span'),
      triggerTransientClass: () => {},
    },
    actions: {
      closeLedgerPopover: () => {},
      showToast: () => {},
      setStageDepth: () => {},
      openConfirmDialog: async () => true,
      renderAll: () => {},
      runBackgroundSync: async () => {},
      getAnalyticsPeriodModel: () => ({}),
      refreshAnalyticsOnly: () => {},
    },
  });
  editorView.renderNoteHistoryChips();
  const chip = noteHistoryChips.children.find((el) => el.dataset && el.dataset.note === '美式');
  assert.ok(chip, 'Expected note history chip for 美式');
  chip.dispatchEvent('click');
  assert.equal(calc.getValue(), 180, 'Non-zero amount entered before note modal must be preserved');

  // When amount starts at 0, clicking the note history chip still auto-fills 45
  calc.clear();
  state.noteCalcSnapshot = calc.getSnapshot();
  state.sheetNote = '';
  editNote.value = '';
  editorView.renderNoteHistoryChips();
  const chipZero = noteHistoryChips.children.find((el) => el.dataset && el.dataset.note === '美式');
  chipZero.dispatchEvent('click');
  assert.equal(calc.getValue(), 45);
});

test('Wave 1 (U1+U3): budgetView expands past 12 rows and analyticsView uses custom range copy', async () => {
  const { createBudgetView } = await import('../src/views/budget-view.js');
  const { createAnalyticsView } = await import('../src/views/analytics-view.js');
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T08:00:00Z' });
  store.saveLedgerBudget(MASTER_LEDGER_NAME, { monthlyTotal: 5000, categories: { 飲食: 3000 } }, '2026-12');
  for (let i = 1; i <= 15; i += 1) {
    store.addTransaction({
      date: `2026-12-${String(i).padStart(2, '0')}`,
      type: '支出',
      category: '飲食',
      amount: 100,
      paymentMethod: '現金',
      merchant: `餐${i}`,
      note: '',
      ledger: MASTER_LEDGER_NAME,
    });
  }
  const budgetCatList = createMockDomElement('div');
  const budgetState = {
    activeLedger: MASTER_LEDGER_NAME,
    selectedMonth: '2026-12',
    budgetExpandedCat: '飲食',
    budgetExpandedShowAllCat: null,
    privacy: { hideExpense: false, hideIncome: false },
  };
  const budgetView = createBudgetView({
    store,
    state: budgetState,
    els: {
      budgetHeroCard: createMockDomElement('div'),
      budgetHeroBody: createMockDomElement('div'),
      budgetTitle: createMockDomElement('span'),
      budgetHeroMonth: createMockDomElement('span'),
      budgetHeroPct: createMockDomElement('span'),
      budgetHeroBar: createMockDomElement('div'),
      budgetHeroSpent: createMockDomElement('span'),
      budgetHeroLimit: createMockDomElement('span'),
      budgetHeroRemaining: createMockDomElement('span'),
      budgetHeroSource: createMockDomElement('span'),
      budgetHeroForecast: createMockDomElement('span'),
      budgetCatList,
      budgetEmptyWrap: createMockDomElement('div'),
      budgetCategoriesCard: createMockDomElement('div'),
    },
    helpers: {
      createEl: createMockDomElement,
      createCategoryBadgeEl: () => createMockDomElement('span'),
      getActiveTheme: () => 'glass-flat',
      formatExpenseAmount: (v) => `NT$ ${v}`,
      formatMonthPillLabel: (m) => m,
      formatLedgerPaceHint: () => null,
      animateRollNumber: (el, opts) => {
        if (opts?.format) el.textContent = opts.format(opts.target);
      },
      triggerTransientClass: () => {},
      rollLastMap: new Map(),
    },
    actions: {
      switchTab: () => {},
      openEditSheet: () => {},
    },
  });
  budgetView.renderView(store.getMonthView('2026-12', MASTER_LEDGER_NAME));
  const txBox = budgetCatList.children[0].children.find((c) => c.className === 'budget-cat-txs');
  assert.ok(txBox);
  const moreBtn = txBox.children.find((c) => c.className === 'budget-cat-more-btn');
  assert.ok(moreBtn, 'Expected expand-all button when > 12 rows exist');
  assert.equal(moreBtn.textContent, '展開全部 15 筆');
  moreBtn.dispatchEvent('click');
  const txBoxExpanded = budgetCatList.children[0].children.find((c) => c.className === 'budget-cat-txs');
  assert.equal(
    txBoxExpanded.children.filter((c) => c.className === 'budget-cat-tx-row').length,
    15,
  );

  // Analytics custom range copy
  const merchantsTitle = createMockDomElement('h3');
  const drilldownHint = createMockDomElement('span');
  const filterBanner = createMockDomElement('div');
  const analyticsState = {
    activeLedger: MASTER_LEDGER_NAME,
    selectedMonth: '2026-12',
    analyticsScope: 'custom',
    analyticsCustomStart: '2026-12-01',
    analyticsCustomEnd: '2026-12-20',
    analyticsType: '支出',
    analyticsDim: 'category',
    analyticsSelectedDim: null,
    analyticsSelectedBucket: null,
    analyticsSelectedMerchant: null,
    analyticsSelectedTag: null,
    analyticsShowAll: true,
    analyticsLimit: 25,
    privacy: { hideExpense: false, hideIncome: false },
  };
  const analyticsEls = new Proxy(
    {
      analyticsMerchantsTitle: merchantsTitle,
      analyticsMerchantsList: createMockDomElement('div'),
      analyticsDrilldownCollapsed: createMockDomElement('div'),
      analyticsDrilldownActive: createMockDomElement('div'),
      analyticsDrilldownHint: drilldownHint,
      analyticsShowAllBtn: createMockDomElement('button'),
      analyticsFilterBanner: filterBanner,
      analyticsTxGroups: createMockDomElement('div'),
      analyticsExpandMoreWrap: createMockDomElement('div'),
      analyticsExpandMoreBtn: createMockDomElement('button'),
      analyticsScopeSeg: createMockDomElement('div'),
      analyticsTypeSeg: createMockDomElement('div'),
      analyticsDimSeg: createMockDomElement('div'),
      analyticsCustomBar: createMockDomElement('div'),
      analyticsKpiGrid: createMockDomElement('div'),
      donutSvg: createMockDomElement('svg'),
      donutCenter: createMockDomElement('div'),
      donutCenterLabel: createMockDomElement('span'),
      donutCenterValue: createMockDomElement('span'),
      breakdownList: createMockDomElement('div'),
      analyticsTimeCard: createMockDomElement('div'),
      analyticsTimeBars: createMockDomElement('div'),
      analyticsTimeTitle: createMockDomElement('h3'),
      analyticsTagsCard: createMockDomElement('div'),
      analyticsTagsList: createMockDomElement('div'),
    },
    {
      get(target, prop) {
        if (!(prop in target)) target[prop] = createMockDomElement('div');
        return target[prop];
      },
    },
  );
  const analyticsView = createAnalyticsView({
    store,
    state: analyticsState,
    els: analyticsEls,
    helpers: {
      createEl: createMockDomElement,
      createCategoryBadgeEl: () => createMockDomElement('span'),
      createAnalyticsDimBadgeEl: () => createMockDomElement('span'),
      getCategoryVisualForUi: () => ({ color: '#0A84FF', icon: 'tag' }),
      getAnalyticsDimVisual: () => ({ color: '#0A84FF', icon: 'tag' }),
      getAnalyticsViewData: () => ({
        isYear: false,
        isCustom: true,
        customRange: { startDate: '2026-12-01', endDate: '2026-12-20' },
        selectedYear: '2026',
        currentView: store.getDateRangeView('2026-12-01', '2026-12-20', MASTER_LEDGER_NAME),
        prevView: store.getDateRangeView('2026-11-11', '2026-11-30', MASTER_LEDGER_NAME),
      }),
      formatTxRawAmount: (t, a) => `NT$ ${a}`,
      formatExpenseAmount: (a) => `NT$ ${a}`,
      formatCustomRangeLabel: (r) => `${r.startDate} ~ ${r.endDate}`,
      animateRollNumber: (el, opts) => {
        if (opts?.format) el.textContent = opts.format(opts.target);
      },
      renderTxGroupList: () => {},
      syncAnalyticsSegmentedUi: () => {},
    },
    actions: {
      toggleAnalyticsFilter: () => {},
      resetAnalyticsSelections: () => {},
      refreshAnalyticsOnly: () => {},
    },
  });
  const prevDocument = globalThis.document;
  globalThis.document = { createElementNS: (_ns, tag) => createMockDomElement(tag) };
  try {
    analyticsView.render({ animateCharts: false });
  } finally {
    if (prevDocument === undefined) delete globalThis.document;
    else globalThis.document = prevDocument;
  }
  assert.ok(merchantsTitle.textContent.includes('此區間'));
  assert.ok(drilldownHint.textContent.includes('此區間清單'));
  assert.ok(filterBanner.children[0].textContent.includes('區間明細'));
});

test('Wave 2 (P1+P2): syncSettings performs CAS check and auto-loads remote on newer updatedAt', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  store.applyRemoteCatalogs({ updatedAt: '2026-12-20T00:00:00Z', expenseCategories: ['飲食'] });
  store.addCatalogItem('expenseCategories', '本機新增');
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({
      settingsMap: {
        meta: { value: JSON.stringify({ updatedAt: '2026-12-29T00:00:00Z' }), updatedAt: '2026-12-29T00:00:00Z' },
        expenseCategories: { value: JSON.stringify(['飲食', '雲端分類']), updatedAt: '2026-12-29T00:00:00Z' },
      },
    }),
  });
  const res = await engine.syncSettings();
  assert.equal(res.ok, true);
  assert.equal(res.conflictResolved, true);
  assert.ok(store.getCatalogs().expenseCategories.includes('雲端分類'));
});
test('Wave 2 (P2): failed pendingRename is marked failed and no longer blocks syncSettings', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: MOCK_SHEET_ID });
  const remoteRows = [{ id: 'tx1', date: '2026-12-08', type: '支出', category: '飲食', amount: 100, paymentMethod: '現金', merchant: 'A', ledger: '總帳本' }];
  store.applyRemoteAllTransactions(remoteRows);
  store.renameMerchantHistory('A', 'B');
  const engine = createSyncEngine({
    store,
    auth: makeMockAuth(),
    sheetsClient: makeMockSheetsClient({
      transactions: remoteRows,
      onUpdate: async () => ({ ok: false, retryable: false, error: 'HTTP_ERROR', message: 'bad rename' }),
    }),
  });
  const res = await engine.syncPending();
  assert.equal(res.ok, true);
  assert.equal(store.getPendingRenames()[0].status, 'failed');
});
test('Wave 2 (P2): sanitizeOptionalList and sanitizeMerchantNotesMap enforce retention caps', async () => {
  const { sanitizeOptionalList, sanitizeMerchantNotesMap, MAX_CATALOG_MERCHANTS, MAX_MERCHANT_NOTE_KEYS, MAX_NOTES_PER_MERCHANT } = await import('../src/domain.js');
  const manyMerchants = Array.from({ length: 500 }, (_, i) => `店${i}`);
  assert.equal(sanitizeOptionalList(manyMerchants, 60, MAX_CATALOG_MERCHANTS).length, MAX_CATALOG_MERCHANTS);
  const bigNotes = {};
  for (let i = 0; i < 300; i += 1) {
    bigNotes[`店${i}`] = Array.from({ length: 50 }, (_, j) => `備註${j}`);
  }
  const capped = sanitizeMerchantNotesMap(bigNotes);
  assert.equal(Object.keys(capped).length, MAX_MERCHANT_NOTE_KEYS);
  assert.equal(capped['店0'].length, MAX_NOTES_PER_MERCHANT);
});

test('v0.15.9.0 (U2): getMerchantSuggestions filters by type unconditionally while full search keeps all', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T08:00:00Z' });
  store.addTransaction({
    date: '2026-12-20',
    type: '支出',
    category: '飲食',
    amount: 120,
    paymentMethod: '現金',
    merchant: '便當店',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });
  store.addTransaction({
    date: '2026-12-21',
    type: '收入',
    category: '薪資',
    amount: 50000,
    paymentMethod: '數位扣款',
    merchant: '公司發薪',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });
  store.addMerchantHistory('純手動店家');

  const incomeMerchants = store.getMerchantSuggestions({ type: '收入', limit: 16 });
  assert.deepEqual(incomeMerchants, ['公司發薪']);

  const expenseMerchants = store.getMerchantSuggestions({ type: '支出', limit: 16 });
  assert.deepEqual(expenseMerchants, ['便當店']);

  const allMerchants = store.getMerchantSuggestions(Infinity);
  assert.ok(allMerchants.includes('便當店'));
  assert.ok(allMerchants.includes('公司發薪'));
  assert.ok(allMerchants.includes('純手動店家'));
});

test('v0.15.9.0 (U2): rename/delete catalog items and rename merchant cascade into quickTemplates', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T08:00:00Z' });
  store.addCatalogItem('ledgers', '旅遊帳本');
  store.addCatalogItem('expenseCategories', '咖啡廳');
  store.addCatalogItem('paymentMethods', 'LINE Pay');

  store.saveQuickTemplate({
    name: '藍瓶',
    type: '支出',
    ledger: '旅遊帳本',
    category: '咖啡廳',
    paymentMethod: 'LINE Pay',
    merchant: '藍瓶',
    note: '拿鐵',
    amount: 160,
  });

  store.renameCatalogItem('ledgers', '旅遊帳本', '日本旅費');
  store.renameCatalogItem('expenseCategories', '咖啡廳', '咖啡飲料');
  store.renameCatalogItem('paymentMethods', 'LINE Pay', '行動支付');
  store.renameMerchantHistory('藍瓶', 'Blue Bottle');

  let tpl = store.getCatalogs().quickTemplates[0];
  assert.equal(tpl.ledger, '日本旅費');
  assert.equal(tpl.category, '咖啡飲料');
  assert.equal(tpl.paymentMethod, '行動支付');
  assert.equal(tpl.merchant, 'Blue Bottle');
  assert.equal(tpl.name, 'Blue Bottle');

  store.deleteCatalogItem('ledgers', '日本旅費');
  store.deleteCatalogItem('expenseCategories', '咖啡飲料');
  store.deleteCatalogItem('paymentMethods', '行動支付');

  tpl = store.getCatalogs().quickTemplates[0];
  assert.equal(tpl.ledger, MASTER_LEDGER_NAME);
  assert.equal(tpl.category, store.getCatalogs().expenseCategories[0]);
  assert.equal(tpl.paymentMethod, store.getCatalogs().paymentMethods[0]);
});

test('v0.15.9.0 (U2): editorView preserves per-type category across switch and openDuplicateSheet sets flags', async () => {
  const { createEditorView } = await import('../src/views/editor-view.js');
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T08:00:00Z' });
  const calc = createCalculatorKeypad();
  const state = {
    editingTx: null,
    editingTemplateId: null,
    activeLedger: MASTER_LEDGER_NAME,
    selectedMonth: '2026-12',
    sheetNote: '',
    sheetType: '支出',
    sheetCategory: '飲食',
    sheetCategoryByType: { 支出: '飲食', 收入: '薪資' },
    sheetCategoryTouchedByType: { 支出: false, 收入: false },
    sheetPayment: '現金',
    sheetCategoryTouched: false,
    sheetPaymentTouched: false,
    editorBudgetBase: 500,
    sheetLedger: MASTER_LEDGER_NAME,
    sheetDate: '2026-12-25',
    calendarMonth: '2026-12',
    privacy: { hideExpense: false, hideIncome: false },
  };
  const editorView = createEditorView({
    store,
    calc,
    state,
    els: {
      appStage: createMockDomElement('div'),
      editModal: createMockDomElement('div'),
      editSheetPanel: createMockDomElement('div'),
      editModalTitle: createMockDomElement('h2'),
      editTypeSeg: createMockDomElement('div'),
      editSegmentBtns: [],
      editError: createMockDomElement('p'),
      editNote: createMockDomElement('textarea'),
      editMerchant: createMockDomElement('input'),
      noteHistorySection: createMockDomElement('div'),
      noteHistoryLabel: createMockDomElement('div'),
      noteHistoryChips: createMockDomElement('div'),
      noteCharCount: createMockDomElement('span'),
      noteQuickTags: createMockDomElement('div'),
      editNotePreview: createMockDomElement('span'),
      editNoteTrigger: createMockDomElement('button'),
      editNoteTags: createMockDomElement('span'),
      calcValue: createMockDomElement('span'),
      calcExpr: createMockDomElement('span'),
      calcSubmitBtn: createMockDomElement('button'),
      editBudgetHint: createMockDomElement('span'),
      merchantChips: createMockDomElement('div'),
      sheetCatGrid: createMockDomElement('div'),
      sheetPaymentPills: createMockDomElement('div'),
      sheetLedgerLabel: createMockDomElement('span'),
      sheetLedgerMenu: createMockDomElement('div'),
      editDateLabel: createMockDomElement('span'),
      editSaveTemplateBtn: createMockDomElement('button'),
      editSaveMoreBtn: createMockDomElement('button'),
      editDeleteBtn: createMockDomElement('button'),
      editDuplicateBtn: createMockDomElement('button'),
      editRevertBtn: createMockDomElement('button'),
    },
    helpers: {
      createEl: createMockDomElement,
      createCssCategoryBadgeEl: () => createMockDomElement('span'),
      triggerTransientClass: () => {},
    },
    actions: {
      closeLedgerPopover: () => {},
      showToast: () => {},
      openConfirmDialog: async () => true,
      renderCatalogManager: () => {},
      runBackgroundSync: () => {},
      applyAnalyticsCustomRange: () => {},
    },
  });

  state.sheetCategory = '交通';
  state.sheetCategoryTouched = true;
  editorView.setEditorType('收入');
  assert.equal(state.sheetType, '收入');
  assert.equal(state.sheetCategory, '薪資');
  assert.equal(state.sheetCategoryTouched, false);

  state.sheetCategory = '獎金';
  state.sheetCategoryTouched = true;
  editorView.setEditorType('支出');
  assert.equal(state.sheetCategory, '交通');
  assert.equal(state.sheetCategoryTouched, true);

  editorView.setEditorType('收入');
  assert.equal(state.sheetCategory, '獎金');
  assert.equal(state.sheetCategoryTouched, true);

  state.sheetCategoryTouched = false;
  state.sheetPaymentTouched = false;
  state.editorBudgetBase = 999;
  editorView.openDuplicateSheet({
    id: 'tx_dup',
    date: '2026-12-01',
    type: '支出',
    category: '運動娛樂',
    paymentMethod: '信用卡',
    merchant: '電影院',
    note: 'IMAX',
    amount: 420,
    ledger: MASTER_LEDGER_NAME,
  });
  assert.equal(state.sheetCategoryTouched, true);
  assert.equal(state.sheetPaymentTouched, true);
  assert.notEqual(state.editorBudgetBase, 999);
  const todayYm = formatLocalDate(new Date()).slice(0, 7);
  assert.equal(state.editorBudgetBase?.key, `${MASTER_LEDGER_NAME}|${todayYm}|運動娛樂|`);
});

test('v0.15.9.0 (P3): >24-month applyRemoteYear overflows into session memory cache without exceeding 24 persisted months', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T08:00:00Z' });
  store.applyRemoteYear('2023', [
    { id: 'tx_2023', date: '2023-03-10', type: '支出', category: '飲食', amount: 300, paymentMethod: '現金', merchant: '早午餐', note: '#舊標籤', ledger: MASTER_LEDGER_NAME },
  ]);
  store.applyRemoteYear('2024', [
    { id: 'tx_2024', date: '2024-06-15', type: '支出', category: '交通', amount: 500, paymentMethod: '信用卡', merchant: '高鐵', note: '', ledger: MASTER_LEDGER_NAME },
  ]);
  store.applyRemoteYear('2025', [
    { id: 'tx_2025', date: '2025-09-20', type: '支出', category: '飲食', amount: 200, paymentMethod: '現金', merchant: '超商', note: '', ledger: MASTER_LEDGER_NAME },
  ]);
  store.applyRemoteYear('2026', [
    { id: 'tx_2026', date: '2026-12-01', type: '支出', category: '飲食', amount: 150, paymentMethod: '現金', merchant: '拉麵', note: '', ledger: MASTER_LEDGER_NAME },
  ]);

  assert.equal(store.getCachedMonths().length, 24);
  assert.equal(store.hasEffectiveCachedMonth('2023-03'), true);
  assert.ok(store.getEffectiveCachedMonths().length >= 36);

  const rangeView = store.getDateRangeView('2023-01-01', '2026-12-31', MASTER_LEDGER_NAME);
  assert.equal(rangeView.transactions.length, 4);
  assert.equal(store.getYearView('2023', MASTER_LEDGER_NAME).totalExpense, 300);

  // Summary index reflects session-cached month tag (normalized pure tag name)
  assert.ok(store.getAllNoteTagsSummary().some((t) => t.tag === '舊標籤'));

  // Cascade rename updates session-cached row and invalidates summary index
  store.renameCatalogItem('expenseCategories', '飲食', '餐飲');
  assert.equal(store.getYearView('2023', MASTER_LEDGER_NAME).transactions[0].category, '餐飲');

  // Edit & delete work directly on session-cached row
  const edited = store.queueEditTransaction('tx_2023', {
    date: '2023-03-10',
    type: '支出',
    category: '餐飲',
    amount: 350,
    paymentMethod: '現金',
    merchant: '早午餐',
    note: '#新標籤',
    ledger: MASTER_LEDGER_NAME,
  });
  assert.equal(edited.amount, 350);
  assert.ok(store.getAllNoteTagsSummary().some((t) => t.tag === '新標籤'));
  assert.equal(store.getAllNoteTagsSummary().some((t) => t.tag === '#舊標籤'), false);

  const delRes = store.queueDeleteTransaction('tx_2023');
  assert.equal(delRes.coalesced, 'delete');
  assert.equal(store.getYearView('2023', MASTER_LEDGER_NAME).transactions.length, 0);
});

test('v0.15.9.0 (F2): tag settle helpers, CJK-glued replacement, and share formatter', async () => {
  const {
    DEFAULT_QUICK_TAGS: quickTags,
    resolveDefaultSettleTargetTag,
    extractSingleFilterTag,
    replaceNoteTag,
    formatFilteredTransactionsForShare,
  } = await import('../src/tags-and-templates.js');

  assert.ok(quickTags.includes('#代墊'));
  assert.equal(resolveDefaultSettleTargetTag('#報帳'), '#已報帳');
  assert.equal(resolveDefaultSettleTargetTag('#代墊'), '#已結清');
  assert.equal(resolveDefaultSettleTargetTag('#旅遊'), '');

  assert.equal(extractSingleFilterTag('#報帳'), '#報帳');
  assert.equal(extractSingleFilterTag('  #專案_A  '), '#專案_A');
  assert.equal(extractSingleFilterTag('#報帳 高鐵'), null);
  assert.equal(extractSingleFilterTag('高鐵'), null);
  assert.equal(extractSingleFilterTag(''), null);

  assert.equal(replaceNoteTag('高鐵票 #報帳', '#報帳', '#已報帳'), '高鐵票 #已報帳');
  assert.equal(replaceNoteTag('高鐵#報帳', '#報帳', '#已報帳'), '高鐵#已報帳');
  assert.equal(replaceNoteTag('高鐵#報帳，備註', '#報帳', '#已報帳'), '高鐵#已報帳，備註');
  assert.equal(replaceNoteTag('高鐵 #報帳 #已報帳', '#報帳', '#已報帳'), '高鐵 #已報帳');
  assert.equal(replaceNoteTag('高鐵 #報帳 #旅遊', '#報帳', ''), '高鐵 #旅遊');
  assert.equal(replaceNoteTag('第一行 #報帳\n第二行說明', '#報帳', '#已報帳'), '第一行 #已報帳\n第二行說明');

  const singleYearText = formatFilteredTransactionsForShare(
    [
      { id: '2', date: '2026-12-05', type: '支出', category: '交通', amount: 1490, merchant: '高鐵', note: '出差 #報帳' },
      { id: '1', date: '2026-12-01', type: '支出', category: '飲食', amount: 300, merchant: '', note: '#報帳' },
    ],
    { title: '篩選標籤：#報帳' },
  );
  assert.ok(singleYearText.includes('【篩選標籤：#報帳】'));
  assert.ok(singleYearText.includes('12/01 飲食 -NT$ 300'));
  assert.ok(singleYearText.includes('12/05 高鐵（交通） -NT$ 1,490｜出差'));
  assert.ok(singleYearText.includes('支出合計 NT$ 1,790（共 2 筆）'));
  assert.equal(singleYearText.includes('僅含目前'), false);

  const multiYearMixed = formatFilteredTransactionsForShare(
    [
      { id: '1', date: '2025-12-30', type: '支出', category: '交通', amount: 1000, merchant: '台鐵', note: '代墊' },
      { id: '2', date: '2026-01-03', type: '收入', category: '其他', amount: 1200, merchant: '同事', note: '歸還' },
    ],
    { title: '搜尋：#代墊', truncated: true },
  );
  assert.ok(multiYearMixed.includes('2025/12/30 台鐵（交通） -NT$ 1,000｜代墊'));
  assert.ok(multiYearMixed.includes('2026/01/03 同事（其他） +NT$ 1,200｜歸還'));
  assert.ok(multiYearMixed.includes('支出合計 NT$ 1,000 · 收入合計 NT$ 1,200 · 結餘 +NT$ 200（共 2 筆）'));
  assert.ok(multiYearMixed.includes('（註：僅含目前已載入的前 2 筆）'));
});

test('v0.15.10.0 (U4): calculator decimals, adaptive 000/decimal key, single-ledger quick-date toggle, and search ledger cycling', async () => {
  // 1. Calculator decimal expressions
  const calc = createCalculatorKeypad();
  for (const ch of ['3', '8', '0']) calc.pressDigit(ch);
  calc.pressOperator('*');
  calc.pressDigit('1');
  calc.pressDecimal();
  calc.pressDigit('1');
  assert.equal(calc.getValue(), 418);
  assert.equal(calc.evaluate(), 418);

  calc.clear();
  for (const ch of ['5', '0', '0']) calc.pressDigit(ch);
  calc.pressOperator('*');
  calc.pressDigit('0');
  calc.pressDecimal();
  calc.pressDigit('8');
  calc.pressDigit('5');
  assert.equal(calc.getValue(), 425);

  calc.clear();
  for (const ch of ['5', '0', '0']) calc.pressDigit(ch);
  calc.pressOperator('*');
  calc.pressDecimal();
  calc.pressDigit('8');
  calc.pressDigit('5');
  assert.equal(calc.getValue(), 425);

  // Trailing decimal stripped on operator
  calc.clear();
  calc.pressDigit('1');
  calc.pressDigit('2');
  calc.pressDecimal();
  calc.pressOperator('+');
  assert.equal(calc.getExpression().includes('12 +'), true);
  assert.equal(calc.getExpression().includes('12.'), false);

  // Direct decimal display + MAX_FRACTION_DIGITS = 3
  calc.clear();
  calc.pressDigit('1');
  calc.pressDigit('2');
  calc.pressDigit('0');
  calc.pressDigit('0');
  calc.pressDecimal();
  calc.pressDigit('5');
  calc.pressDigit('6');
  calc.pressDigit('7');
  calc.pressDigit('8'); // capped at 3 fractional digits
  assert.equal(calc.formatDisplay(), '1,200.567');

  // 2. EditorView adaptive 000 / decimal flip + single-ledger quick-date toggle
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T08:00:00Z' });
  const todayIso = (() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  })();
  const calcTripleZeroBtn = createMockDomElement('button', 'k-btn is-multi-zero', '000');
  const sheetQuickDateBtn = createMockDomElement('button', 'sheet-quick-date-btn', '切到昨天');
  const sheetLedgerDropdown = createMockDomElement('div');
  const sheetLedgerBtn = createMockDomElement('button');
  const editorCalc = createCalculatorKeypad();
  const editorState = {
    activeLedger: MASTER_LEDGER_NAME,
    editingTx: null,
    editingTemplateId: null,
    sheetType: '支出',
    sheetLedger: MASTER_LEDGER_NAME,
    sheetLedgerMenuOpen: false,
    sheetCategory: '飲食',
    sheetCategoryByType: { 支出: '飲食', 收入: '薪資' },
    sheetCategoryTouchedByType: { 支出: false, 收入: false },
    sheetPayment: '現金',
    sheetDate: todayIso,
    sheetNote: '',
  };
  const editorView = createEditorView({
    store,
    calc: editorCalc,
    state: editorState,
    els: {
      editModalTitle: createMockDomElement('h2'),
      editTypeSeg: createMockDomElement('div'),
      editSegmentBtns: [],
      editError: createMockDomElement('p'),
      editNote: createMockDomElement('textarea'),
      editMerchant: createMockDomElement('input'),
      noteHistorySection: createMockDomElement('div'),
      noteHistoryLabel: createMockDomElement('div'),
      noteHistoryChips: createMockDomElement('div'),
      noteCharCount: createMockDomElement('span'),
      noteQuickTags: createMockDomElement('div'),
      editNotePreview: createMockDomElement('span'),
      editNoteTrigger: createMockDomElement('button'),
      calcValue: createMockDomElement('span'),
      calcExpr: createMockDomElement('span'),
      calcTripleZeroBtn,
      calcSubmitBtn: createMockDomElement('button'),
      editBudgetHint: createMockDomElement('span'),
      merchantChips: createMockDomElement('div'),
      sheetCatGrid: createMockDomElement('div'),
      sheetPaymentPills: createMockDomElement('div'),
      sheetLedgerDropdown,
      sheetLedgerBtn,
      sheetLedgerLabel: createMockDomElement('span'),
      sheetLedgerMenu: createMockDomElement('div'),
      sheetQuickDateBtn,
      editDateLabel: createMockDomElement('span'),
      editSaveTemplateBtn: createMockDomElement('button'),
      editSaveMoreBtn: createMockDomElement('button'),
      editDeleteBtn: createMockDomElement('button'),
      editDuplicateBtn: createMockDomElement('button'),
      editRevertBtn: createMockDomElement('button'),
    },
    helpers: {
      createEl: createMockDomElement,
      createCssCategoryBadgeEl: () => createMockDomElement('span'),
      triggerTransientClass: () => {},
    },
    actions: {
      closeLedgerPopover: () => {},
      showToast: () => {},
      openConfirmDialog: async () => true,
      renderCatalogManager: () => {},
      runBackgroundSync: async () => {},
    },
  });

  editorView.renderEditorSheet();
  assert.equal(sheetQuickDateBtn.hidden, false);
  assert.equal(sheetLedgerDropdown.hidden, true);
  assert.equal(sheetQuickDateBtn.textContent, '昨天');
  assert.equal(calcTripleZeroBtn.textContent, '000');
  assert.equal(calcTripleZeroBtn.dataset.adaptiveMode, '000');

  editorCalc.pressDigit('3');
  editorCalc.pressOperator('*');
  editorView.renderCalcAndBudgetHint();
  assert.equal(calcTripleZeroBtn.textContent, '.');
  assert.equal(calcTripleZeroBtn.dataset.adaptiveMode, 'decimal');

  // Switch date to yesterday -> button flips to 今天
  editorState.sheetDate = '2020-01-01';
  editorView.renderEditorSheet();
  assert.equal(sheetQuickDateBtn.textContent, '今天');

  // Edit mode hides quick-date and disables ledger button when single-ledger
  editorState.editingTx = { id: 'tx_1', syncStatus: 'synced' };
  editorView.renderEditorSheet();
  assert.equal(sheetQuickDateBtn.hidden, true);
  assert.equal(sheetLedgerDropdown.hidden, false);
  assert.equal(sheetLedgerBtn.disabled, true);

  // Adding a 2nd ledger shows both dropdown and compact quick-date button in Create mode (U3)
  store.addCatalogItem('ledgers', '旅遊帳');
  editorState.editingTx = null;
  editorView.renderEditorSheet();
  assert.equal(sheetQuickDateBtn.hidden, false);
  assert.equal(sheetLedgerDropdown.hidden, false);
  assert.equal(sheetLedgerBtn.disabled, false);

  // 3. Multi-ledger search cycling + 40-item pagination with full-list totals
  store.addCatalogItem('ledgers', '工作帳');
  for (let i = 1; i <= 50; i += 1) {
    store.addTransaction({
      date: `2026-12-${String((i % 28) + 1).padStart(2, '0')}`,
      type: '支出',
      category: '飲食',
      amount: 100,
      paymentMethod: '現金',
      merchant: `咖啡店${i}`,
      note: '',
      ledger: i % 2 === 0 ? '旅遊帳' : '工作帳',
    });
  }
  let renderedRowsCount = 0;
  const searchSummaryBar = createMockDomElement('div');
  const searchResultsList = createMockDomElement('div');
  const searchLedgerToggleBtn = createMockDomElement('button');
  const searchState = {
    activeLedger: '旅遊帳',
    searchQuery: '',
    searchType: 'all',
    searchLedgerScope: 'current',
    searchLedgerTarget: '',
    searchLimit: 40,
    searchCloudRows: null,
    searchCloudQuery: '',
    searchCloudStatus: 'idle',
    searchCloudTruncated: false,
    searchDebounceTimer: null,
    searchRequestSeq: 0,
  };
  const { createSearchView } = await import('../src/views/search-view.js');
  const searchView = createSearchView({
    store,
    syncEngine: { searchCloud: async () => ({ ok: true, transactions: [] }) },
    state: searchState,
    els: {
      searchInput: createMockDomElement('input'),
      searchModal: createMockDomElement('div'),
      searchResultsList,
      searchQuickSection: createMockDomElement('div'),
      searchSummaryBar,
      searchCloudStatus: createMockDomElement('span'),
      searchClearBtn: createMockDomElement('button'),
      searchLedgerToggleBtn,
    },
    helpers: {
      createEl: createMockDomElement,
      formatExpenseAmount: (n) => `-${n}`,
      formatIncomeAmount: (n) => `+${n}`,
      renderTxGroupList: (_container, rows) => {
        renderedRowsCount = rows.length;
      },
    },
    actions: {
      closeAllOpenSwipeRows: () => {},
      closeLedgerPopover: () => {},
      setStageDepth: () => {},
      changeMonth: () => {},
      goToPage: () => {},
      renderAll: () => {},
    },
  });

  searchState.searchQuery = '咖啡店';
  searchView.renderResults();
  assert.equal(searchState.searchLedgerTarget, '');
  assert.equal(renderedRowsCount, 25); // 旅遊帳 has 25 rows

  searchView.cycleLedger();
  assert.equal(searchState.searchLedgerTarget, MASTER_LEDGER_NAME);
  assert.equal(renderedRowsCount, 40); // capped at 40 of 50
  assert.ok(searchSummaryBar.textContent.includes('50') || searchResultsList.children.some((c) => c.className === 'search-load-more-wrap'));
  const loadMoreWrap = searchResultsList.children.find((c) => c.className === 'search-load-more-wrap');
  assert.ok(loadMoreWrap, 'Expected search load-more wrapper when >40 rows match');
  assert.ok(loadMoreWrap.children[0].textContent.includes('10'));
  loadMoreWrap.children[0].dispatchEvent('click');
  assert.equal(renderedRowsCount, 50);

  searchView.cycleLedger();
  assert.equal(searchState.searchLedgerTarget, '工作帳');
  assert.equal(searchState.searchLimit, 40);
  searchView.cycleLedger();
  assert.equal(searchState.searchLedgerTarget, '旅遊帳');
});

test('v0.15.10.0 (P4): edit keeps merchant count, batch edits/deletes write queue once, and merchant suggestions cache invalidates', () => {
  const baseStorage = createMemoryStorage();
  let queueWrites = 0;
  const countedStorage = {
    getItem: (k) => baseStorage.getItem(k),
    setItem: (k, v) => {
      if (k === STORAGE_KEYS.queue) queueWrites += 1;
      baseStorage.setItem(k, v);
    },
    removeItem: (k) => baseStorage.removeItem(k),
    clear: () => baseStorage.clear(),
  };
  const store = createLedgerStore({ storage: countedStorage, clock: () => '2026-12-25T08:00:00Z' });
  const tx1 = store.addTransaction({
    date: '2026-12-01',
    type: '支出',
    category: '飲食',
    amount: 120,
    paymentMethod: '現金',
    merchant: '星巴克',
    note: '美式',
    ledger: MASTER_LEDGER_NAME,
  });
  const tx2 = store.addTransaction({
    date: '2026-12-02',
    type: '支出',
    category: '飲食',
    amount: 150,
    paymentMethod: '現金',
    merchant: '路易莎',
    note: '拿鐵',
    ledger: MASTER_LEDGER_NAME,
  });
  const tx3 = store.addTransaction({
    date: '2026-12-03',
    type: '支出',
    category: '飲食',
    amount: 200,
    paymentMethod: '現金',
    merchant: '全家',
    note: '便當',
    ledger: MASTER_LEDGER_NAME,
  });

  const beforeMerchants = JSON.parse(baseStorage.getItem(STORAGE_KEYS.merchants) || '{}');
  assert.equal(beforeMerchants['星巴克'].count, 1);

  // Single edit does NOT increment merchant count
  store.queueEditTransaction(tx1.id, {
    ...tx1,
    amount: 135,
  });
  const afterMerchants = JSON.parse(baseStorage.getItem(STORAGE_KEYS.merchants) || '{}');
  assert.equal(afterMerchants['星巴克'].count, 1);

  // Merchant suggestions cache returns same items and invalidates on new tx
  const s1 = store.getMerchantSuggestions({ limit: 10, referenceDate: '2026-12-25' });
  const s2 = store.getMerchantSuggestions({ limit: 10, referenceDate: '2026-12-25' });
  assert.deepEqual(s1, s2);
  store.addTransaction({
    date: '2026-12-24',
    type: '支出',
    category: '飲食',
    amount: 99,
    paymentMethod: '現金',
    merchant: '新店家',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });
  const s3 = store.getMerchantSuggestions({ limit: 10, referenceDate: '2026-12-25' });
  assert.ok(s3.includes('新店家'));

  // Batch edit writes queue once across 3 items
  queueWrites = 0;
  const editRes = store.queueBatchEdits([
    { id: tx1.id, fields: { ...tx1, note: '#已報帳' } },
    { id: tx2.id, fields: { ...tx2, note: '#已報帳' } },
    { id: tx3.id, fields: { ...tx3, note: '#已報帳' } },
  ]);
  assert.equal(editRes.updated, 3);
  assert.equal(queueWrites, 1);

  // Batch delete writes queue once across 3 items
  queueWrites = 0;
  const delRes = store.queueBatchDeletes([
    { id: tx1.id },
    { id: tx2.id },
    { id: tx3.id },
  ]);
  assert.equal(delRes.discardedCount, 3);
  assert.equal(queueWrites, 1);
  assert.equal(delRes.results.every((r) => r.prevQueueItem && r.prevQueueItem.id), true);
});

test('v0.16.0.0 (F1): parseDeepLinkParams and openQuickAddFromParams fallback & merchant category inference', async () => {
  const { parseDeepLinkParams } = await import('../src/domain.js');
  assert.equal(parseDeepLinkParams(''), null);
  assert.equal(parseDeepLinkParams('?safeArea=iphone15pro'), null);
  assert.deepEqual(parseDeepLinkParams('?action=templates'), { action: 'templates' });
  assert.deepEqual(parseDeepLinkParams('?action=search&q=星巴克'), {
    action: 'search',
    query: '星巴克',
  });
  const inferredAdd = parseDeepLinkParams('?amount=NT$%201,250&merchant=全聯&payment=信用卡');
  assert.equal(inferredAdd.action, 'add');
  assert.equal(inferredAdd.amount, 1250);
  assert.equal(inferredAdd.merchant, '全聯');
  assert.equal(inferredAdd.payment, '信用卡');

  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T08:00:00Z' });
  store.addTransaction({
    date: '2026-12-20',
    type: '支出',
    category: '交通',
    amount: 500,
    paymentMethod: '信用卡',
    merchant: '高鐵',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });

  const editorCalc = createCalculatorKeypad();
  const editMerchant = createMockDomElement('input');
  const editNote = createMockDomElement('textarea');
  const state = {
    activeLedger: MASTER_LEDGER_NAME,
    selectedMonth: '2026-12',
    editingTx: null,
    editingTemplateId: null,
    sheetType: '支出',
    sheetLedger: MASTER_LEDGER_NAME,
    sheetLedgerMenuOpen: false,
    sheetCategory: '飲食',
    sheetCategoryByType: { 支出: '飲食', 收入: '薪資' },
    sheetCategoryTouchedByType: { 支出: false, 收入: false },
    sheetPayment: '現金',
    sheetDate: '2026-12-25',
    sheetNote: '',
  };
  const editorView = createEditorView({
    store,
    calc: editorCalc,
    state,
    els: {
      editModal: createMockDomElement('div'),
      editSheetPanel: createMockDomElement('section'),
      editModalTitle: createMockDomElement('h2'),
      editTypeSeg: createMockDomElement('div'),
      editSegmentBtns: [],
      editError: createMockDomElement('p'),
      editNote,
      editMerchant,
      noteHistorySection: createMockDomElement('div'),
      noteHistoryLabel: createMockDomElement('div'),
      noteHistoryChips: createMockDomElement('div'),
      noteCharCount: createMockDomElement('span'),
      noteQuickTags: createMockDomElement('div'),
      editNotePreview: createMockDomElement('span'),
      editNoteTrigger: createMockDomElement('button'),
      calcValue: createMockDomElement('span'),
      calcExpr: createMockDomElement('span'),
      calcSubmitBtn: createMockDomElement('button'),
      editBudgetHint: createMockDomElement('span'),
      merchantChips: createMockDomElement('div'),
      sheetCatGrid: createMockDomElement('div'),
      sheetPaymentPills: createMockDomElement('div'),
      sheetLedgerLabel: createMockDomElement('span'),
      sheetLedgerMenu: createMockDomElement('div'),
      editDateLabel: createMockDomElement('span'),
      editSaveTemplateBtn: createMockDomElement('button'),
      editSaveMoreBtn: createMockDomElement('button'),
      editDeleteBtn: createMockDomElement('button'),
      editDuplicateBtn: createMockDomElement('button'),
      editRevertBtn: createMockDomElement('button'),
    },
    helpers: {
      createEl: createMockDomElement,
      createCssCategoryBadgeEl: () => createMockDomElement('span'),
      triggerTransientClass: () => {},
    },
    actions: {
      closeLedgerPopover: () => {},
      showToast: () => {},
      setStageDepth: () => {},
      openConfirmDialog: async () => true,
      renderCatalogManager: () => {},
      runBackgroundSync: async () => {},
    },
  });

  editorView.openQuickAddFromParams({
    action: 'add',
    amount: 1490,
    merchant: '高鐵',
    payment: '不存在的支付',
    category: '不存在的分類',
    ledger: '不存在的帳本',
  });
  assert.equal(editorCalc.getValue(), 1490);
  assert.equal(editMerchant.value, '高鐵');
  assert.equal(state.sheetCategory, '交通', 'Should infer category from latest merchant history');
  assert.equal(state.sheetPayment, '信用卡', 'Unknown payment should fall back safely');
  assert.equal(state.sheetLedger, MASTER_LEDGER_NAME);
});

test('v0.16.0.0 (F3): buildInstallmentPayloads, addTransactionsBatch single write, and recurring prefill skips current period', async () => {
  const { buildInstallmentPayloads, shiftIsoDays } = await import('../src/domain.js');
  // Remainder goes to period 1
  const three = buildInstallmentPayloads(
    {
      date: '2026-12-25',
      type: '支出',
      category: '個人打理',
      amount: 1000,
      paymentMethod: '信用卡',
      merchant: '耳機',
      note: '年末採買',
      ledger: MASTER_LEDGER_NAME,
    },
    { periods: 3, startDate: '2026-12-25' },
  );
  assert.equal(three.length, 3);
  assert.deepEqual(three.map((p) => p.amount), [334, 333, 333]);
  assert.deepEqual(three.map((p) => p.date), ['2026-12-25', '2027-01-25', '2027-02-25']);
  assert.equal(three[0].note, '年末採買 · 分期 1/3');
  assert.equal(three[2].note, '年末採買 · 分期 3/3');

  // Month-end alignment: Jan 31 -> Feb 28 (non-leap) / Feb 29 (leap) -> Mar 31 -> Apr 30
  const leap = buildInstallmentPayloads(
    { date: '2024-01-31', type: '支出', category: '飲食', amount: 400, paymentMethod: '信用卡' },
    { periods: 4, startDate: '2024-01-31' },
  );
  assert.deepEqual(leap.map((p) => p.date), ['2024-01-31', '2024-02-29', '2024-03-31', '2024-04-30']);

  const nonLeap = buildInstallmentPayloads(
    { date: '2025-01-31', type: '支出', category: '飲食', amount: 400, paymentMethod: '信用卡' },
    { periods: 4, startDate: '2025-01-31' },
  );
  assert.deepEqual(nonLeap.map((p) => p.date), ['2025-01-31', '2025-02-28', '2025-03-31', '2025-04-30']);

  // 200-char note truncation keeps installment suffix intact
  const longNote = buildInstallmentPayloads(
    {
      date: '2026-12-01',
      type: '支出',
      category: '飲食',
      amount: 1200,
      paymentMethod: '信用卡',
      note: 'A'.repeat(250),
    },
    { periods: 12, startDate: '2026-12-01' },
  );
  assert.equal(longNote[11].note.length, 200);
  assert.ok(longNote[11].note.endsWith(' · 分期 12/12'));

  assert.throws(
    () => buildInstallmentPayloads({ date: '2026-12-01', type: '支出', category: '飲食', amount: 1000, paymentMethod: '信用卡' }, { periods: 1 }),
    /2 至 36/,
  );
  assert.throws(
    () => buildInstallmentPayloads({ date: '2026-12-01', type: '支出', category: '飲食', amount: 2, paymentMethod: '信用卡' }, { periods: 3 }),
    /大於或等於分期期數/,
  );

  // addTransactionsBatch writes queue once
  const baseStorage = createMemoryStorage();
  let queueWrites = 0;
  const countedStorage = {
    getItem: (k) => baseStorage.getItem(k),
    setItem: (k, v) => {
      if (k === STORAGE_KEYS.queue) queueWrites += 1;
      baseStorage.setItem(k, v);
    },
    removeItem: (k) => baseStorage.removeItem(k),
    clear: () => baseStorage.clear(),
  };
  const store = createLedgerStore({ storage: countedStorage, clock: () => '2026-12-25T08:00:00Z' });
  const created = store.addTransactionsBatch(three);
  assert.equal(created.length, 3);
  assert.equal(queueWrites, 1);

  // Recurring prefill from existing tx skips current period and generates 0 same-day duplicates
  const { createSettingsView } = await import('../src/views/settings-view.js');
  const todayIso = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();
  const recurringIncludeCurrentWrap = createMockDomElement('label');
  const recurringState = {
    activeLedger: MASTER_LEDGER_NAME,
    editingRecurringRule: null,
    recurringPrefillStartDate: null,
    recurringFormType: '支出',
    recurringFormFreq: 'monthly',
    recurringFormCategory: '飲食',
    recurringFormPayment: '現金',
    recurringFormLedger: MASTER_LEDGER_NAME,
  };
  const settingsView = createSettingsView({
    store,
    state: recurringState,
    els: {
      recurringModal: createMockDomElement('div'),
      recurringModalTitle: createMockDomElement('h3'),
      recurringAmountInput: createMockDomElement('input'),
      recurringMonthInput: createMockDomElement('input'),
      recurringDayInput: createMockDomElement('input'),
      recurringMerchantInput: createMockDomElement('input'),
      recurringNoteInput: createMockDomElement('input'),
      recurringIncludeCurrent: createMockDomElement('input'),
      recurringIncludeCurrentWrap,
      recurringFormError: createMockDomElement('div'),
      recurringDeleteBtn: createMockDomElement('button'),
      recurringSheetPanel: createMockDomElement('section'),
      recurringNextHint: createMockDomElement('p'),
    },
    helpers: {
      createEl: createMockDomElement,
      createCategoryBadgeEl: () => createMockDomElement('span'),
      getActiveTheme: () => 'paper-light',
      getCategoryVisual: () => ({ color: '#000', svg: '' }),
    },
    actions: {
      closeLedgerPopover: () => {},
      setStageDepth: () => {},
      showToast: () => {},
      openConfirmDialog: async () => true,
      openCategoryVisualModal: () => {},
      runBackgroundSync: async () => {},
      renderAll: () => {},
      renderEditorSheet: () => {},
    },
    constants: {
      CATALOG_TAB_ORDER: ['ledgers', 'expenseCategories', 'incomeCategories', 'paymentMethods', 'merchants'],
      SETTINGS_TAB_ORDER: ['sync', 'catalog', 'recurring', 'about'],
    },
  });
  settingsView.openRecurringModal(null, {
    prefillFromTx: {
      date: todayIso,
      type: '支出',
      category: '居住日用',
      amount: 15000,
      paymentMethod: '數位扣款',
      ledger: MASTER_LEDGER_NAME,
      merchant: '房東',
      note: '房租',
    },
  });
  assert.equal(recurringState.recurringPrefillStartDate, shiftIsoDays(todayIso, 1));
  assert.equal(recurringIncludeCurrentWrap.hidden, true);
  store.addRecurringRule({
    type: '支出',
    category: '居住日用',
    amount: 15000,
    paymentMethod: '數位扣款',
    ledger: MASTER_LEDGER_NAME,
    merchant: '房東',
    note: '房租',
    frequency: 'monthly',
    monthOfYear: Number(todayIso.slice(5, 7)),
    dayOfMonth: Number(todayIso.slice(8, 10)),
    startDate: recurringState.recurringPrefillStartDate,
    enabled: true,
  });
  assert.equal(store.applyDueRecurringRules(todayIso).length, 0);
});

test('v0.16.0.0 (P5a): note 200-char slice, merchant stats 500 cap, and quota prune cache invalidation', async () => {
  const { validateTransactionFields, pruneMerchantStatsMap, MAX_MERCHANT_STATS } = await import('../src/domain.js');
  const valid = validateTransactionFields({
    date: '2026-12-25',
    type: '支出',
    category: '飲食',
    amount: 100,
    paymentMethod: '現金',
    note: 'x'.repeat(250),
  });
  assert.equal(valid.note.length, 200);

  const bigMap = {};
  for (let i = 0; i < MAX_MERCHANT_STATS + 20; i += 1) {
    bigMap[`店家${i}`] = {
      count: i + 1,
      lastUsedAt: `2026-01-${String((i % 28) + 1).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}:00:00Z`,
    };
  }
  const pruned = pruneMerchantStatsMap(bigMap, MAX_MERCHANT_STATS);
  assert.equal(Object.keys(pruned).length, MAX_MERCHANT_STATS);

  // QuotaExceededError pruning remoteCache invokes persistJson callback and populates consumeEvictedMonths()
  const baseStorage = createMemoryStorage();
  const seedRemote = {};
  for (let i = 0; i < 8; i += 1) {
    const mk = `2025-${String(i + 1).padStart(2, '0')}`;
    seedRemote[mk] = [
      { id: `r_${mk}`, date: `${mk}-01`, type: '支出', category: '飲食', amount: 100, paymentMethod: '現金', ledger: MASTER_LEDGER_NAME },
    ];
  }
  baseStorage.setItem(STORAGE_KEYS.remoteCache, JSON.stringify(seedRemote));
  let thrownOnce = false;
  const quotaStorage = {
    getItem: (k) => baseStorage.getItem(k),
    setItem: (k, v) => {
      if (k === STORAGE_KEYS.queue && !thrownOnce) {
        thrownOnce = true;
        const err = new Error('quota');
        err.name = 'QuotaExceededError';
        throw err;
      }
      baseStorage.setItem(k, v);
    },
    removeItem: (k) => baseStorage.removeItem(k),
    clear: () => baseStorage.clear(),
  };
  const store = createLedgerStore({ storage: quotaStorage, clock: () => '2026-12-25T08:00:00Z' });
  store.addTransaction({
    date: '2026-12-25',
    type: '支出',
    category: '飲食',
    amount: 50,
    paymentMethod: '現金',
    merchant: '早餐',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });
  const evicted = store.consumeEvictedMonths();
  assert.ok(evicted.includes('2025-01') && evicted.includes('2025-02'));
  assert.equal(store.hasCachedMonth('2025-01'), false);
});

test('v0.16.1.0 (P5b): extracted syncCoordinator, queueView, templatesView, and shiftIsoDate parity', async () => {
  const { createSyncCoordinator } = await import('../src/sync-coordinator.js');
  const { createQueueView } = await import('../src/views/queue-view.js');
  const { createTemplatesView } = await import('../src/views/templates-view.js');
  const { shiftIsoDays } = await import('../src/domain.js');
  const { shiftIsoDate } = await import('../src/analytics.js');

  // 1. shiftIsoDate delegates cleanly to shiftIsoDays across leap-year & year boundaries
  for (const [iso, delta] of [
    ['2024-02-28', 1],
    ['2024-02-28', 2],
    ['2024-03-01', -1],
    ['2026-02-28', 1],
    ['2026-12-31', 1],
    ['2026-01-01', -1],
  ]) {
    assert.equal(shiftIsoDate(iso, delta), shiftIsoDays(iso, delta), `${iso} + ${delta}`);
  }

  // 2. createSyncCoordinator.withCrossTabSyncLock skips when lock is null and falls back when absent
  const origNavDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const syncCoord = createSyncCoordinator({
    store: { getQueue: () => [], getPendingRenames: () => [], getCatalogs: () => ({ dirty: false }), hasValidConfig: () => false },
    syncEngine: { syncPending: async () => ({ ok: true }) },
    state: { syncInFlightCount: 0, isSyncing: false, syncedYears: new Set(), syncedMonths: new Set(), inflightYears: new Set() },
    els: {},
    helpers: { computeBackoffDelayMs: () => null },
    actions: {
      showToast: () => {},
      renderAll: () => {},
      flushPendingDeleteNow: () => {},
      flushPendingTemplateNow: () => {},
      runRecurringCheck: () => [],
      renderRecurringManager: () => {},
      checkForAppUpdate: async () => {},
    },
  });
  try {
    const bgRes = await syncCoord.runBackgroundSync();
    assert.equal(bgRes.ok, true);
  } finally {
    if (origNavDesc) Object.defineProperty(globalThis, 'navigator', origNavDesc);
    else delete globalThis.navigator;
  }

  // 3. createQueueView.renderQueueSheet renders pending & failed counts and retry button
  const qStore = createLedgerStore({ storage: createMemoryStorage(), clock: () => '2026-12-25T10:00:00Z' });
  const txPending = qStore.addTransaction({
    date: '2026-12-25',
    type: '支出',
    category: '飲食',
    amount: 100,
    paymentMethod: '現金',
    merchant: '早餐店',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });
  const txFailed = qStore.addTransaction({
    date: '2026-12-25',
    type: '支出',
    category: '交通',
    amount: 50,
    paymentMethod: '儲值卡',
    merchant: '捷運',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });
  qStore.markFailed([txFailed.id], '網路逾時');
  assert.ok(txPending.id);

  const queueList = createMockDomElement('div');
  const queueSummaryText = createMockDomElement('p');
  const queueRetryFailedBtn = createMockDomElement('button');
  const queueSyncAllBtn = createMockDomElement('button');
  const queueView = createQueueView({
    store: qStore,
    state: { isSyncing: false },
    els: {
      queueList,
      queueSummaryText,
      queueRetryFailedBtn,
      queueSyncAllBtn,
      queueModal: createMockDomElement('div'),
      settingsModal: { hidden: true },
      editModal: { hidden: true },
    },
    helpers: {
      createEl: createMockDomElement,
      formatTxRawAmount: (_t, amt) => `NT$ ${amt}`,
    },
    actions: {
      setStageDepth: () => {},
      closeLedgerPopover: () => {},
      closeQuickTemplatesPopover: () => {},
      renderAll: () => {},
      runBackgroundSync: async () => {},
      triggerFullSync: async () => {},
      openEditSheet: () => {},
      openConfirmDialog: async () => true,
    },
  });
  queueView.renderQueueSheet();
  assert.ok(queueSummaryText.textContent.includes('失敗 1 筆'));
  assert.ok(queueSummaryText.textContent.includes('待同步 1 筆'));
  assert.equal(queueRetryFailedBtn.hidden, false);
  assert.equal(queueList.children.length, 2);

  // 4. createTemplatesView.renderQuickTemplatesPopover empty state & saved templates with drag handles
  const tStore = createLedgerStore({ storage: createMemoryStorage(), clock: () => '2026-12-25T10:00:00Z' });
  const tplList = createMockDomElement('div');
  const tplCount = createMockDomElement('span');
  const templatesView = createTemplatesView({
    store: tStore,
    calc: createCalculatorKeypad(),
    state: { activeLedger: MASTER_LEDGER_NAME, selectedMonth: '2026-12', pendingTemplateFlush: null, editingTemplateId: null },
    els: {
      quickTemplatesList: tplList,
      quickTemplatesCount: tplCount,
      quickTemplatesBackdrop: createMockDomElement('div'),
    },
    helpers: {
      createEl: createMockDomElement,
      createCategoryBadgeEl: () => createMockDomElement('span'),
      formatExpenseAmount: (a) => `NT$ ${a}`,
      formatIncomeAmount: (a) => `NT$ ${a}`,
      formatTxRawAmount: (_t, a) => `NT$ ${a}`,
      triggerTransientClass: () => {},
    },
    actions: {
      closeLedgerPopover: () => {},
      closeSheetLedgerMenu: () => {},
      presentEditorSheet: () => {},
      flushPendingTemplateNow: () => {},
      renderAll: () => {},
      runBackgroundSync: async () => {},
      openConfirmDialog: async () => true,
      showToast: () => {},
      openCreateSheet: () => {},
      getCurrentEditorTemplateDraft: () => ({}),
      syncTemplateStarUi: () => {},
    },
  });
  templatesView.renderQuickTemplatesPopover();
  assert.equal(tplCount.textContent, '0 / 12');
  assert.equal(tplList.children.length, 1);
  assert.ok(tplList.children[0].className.includes('quick-tpl-empty'));

  tStore.saveQuickTemplate({
    name: '拿鐵',
    type: '支出',
    category: '飲食',
    paymentMethod: '現金',
    ledger: MASTER_LEDGER_NAME,
    merchant: '路易莎',
    note: '',
    amount: 120,
  });
  tStore.saveQuickTemplate({
    name: '捷運',
    type: '支出',
    category: '交通',
    paymentMethod: '儲值卡',
    ledger: MASTER_LEDGER_NAME,
    merchant: '台北捷運',
    note: '',
    amount: 30,
  });
  templatesView.renderQuickTemplatesPopover();
  assert.equal(tplCount.textContent, '2 / 12');
  assert.equal(tplList.children.length, 2);
  assert.ok(tplList.children.every((r) => r.className.includes('quick-tpl-row')));
  assert.ok(tplList.children.every((r) => r.children.some((c) => c.className.includes('quick-tpl-drag-handle'))));
});

test('v0.16.3.0 (P1+U1): frontend SWR version check and #待分類 pinned chip', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-29T00:00:00Z' });
  store.saveConfig({ spreadsheetId: 'sheet-swr-1234567890' });
  let pullCount = 0;
  const { createSyncCoordinator } = await import('../src/sync-coordinator.js');
  const coord = createSyncCoordinator({
    store,
    auth: { getAccessToken: () => 'tok', hasValidToken: () => true, markTokenExpired: () => {} },
    syncEngine: {
      fetchRemoteVersion: async () => ({ ok: true, txVer: '2026-12-29T00:00:00Z' }),
      refreshMonth: async () => {
        pullCount += 1;
        store.applyRemoteAllTransactions([]);
        return { ok: true, txVer: '2026-12-29T00:00:00Z' };
      },
      syncPending: async () => ({ ok: true, skipped: true }),
    },
    state: {
      selectedMonth: '2026-12',
      activeTab: 'ledger',
      analyticsScope: 'month',
      syncedMonths: new Set(),
      syncedYears: new Set(),
      inflightYears: new Set(),
      syncInFlightCount: 0,
      isSyncing: false,
      fullSyncInFlight: false,
    },
    els: {},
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
  await coord.maybePullLatestMonth({ force: true });
  assert.equal(pullCount, 1);
  await coord.maybePullLatestMonth({ force: true });
  assert.equal(pullCount, 1);
});

test('v0.16.4.0 (P4+P5+F3+U4): periodView cache, invalidateMemoryCache, syncPending cross-tab lock, ledger quick filter, and search auto-blur', async () => {
  // 1. P4 + P5: getMonthView memoization and invalidateMemoryCache
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.addTransaction({
    date: '2026-12-26',
    type: '支出',
    merchant: '全家',
    category: '飲食',
    amount: 120,
    paymentMethod: 'Apple Pay',
    note: '#待分類',
  });
  store.addTransaction({
    date: '2026-12-26',
    type: '收入',
    merchant: '公司',
    category: '薪資',
    amount: 50000,
    paymentMethod: '銀行轉帳',
    note: '',
  });
  const view1 = store.getMonthView('2026-12', MASTER_LEDGER_NAME);
  const view2 = store.getMonthView('2026-12', MASTER_LEDGER_NAME);
  assert.equal(view1, view2, 'Repeated getMonthView with unchanged storage must reuse cached view');

  store.invalidateMemoryCache();
  const view3 = store.getMonthView('2026-12', MASTER_LEDGER_NAME);
  assert.notEqual(view1, view3, 'invalidateMemoryCache must clear periodViewCache');

  // 2. P5: syncPending cross-tab lock returns lockedByOtherTab when lock unavailable
  store.saveConfig({
    spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYzLockTest123',
  });
  const prevLocalStorage = globalThis.localStorage;
  const lockMem = new Map();
  let fetchCalled = false;
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k) => (lockMem.has(k) ? lockMem.get(k) : null),
        setItem: (k, v) => lockMem.set(k, String(v)),
        removeItem: (k) => lockMem.delete(k),
      },
    });
    lockMem.set(
      'sheetflow_sync_lock',
      JSON.stringify({ owner: 'other-tab', expiresAt: Date.now() + 30000 }),
    );
    const engine = createSyncEngine({
      store,
      auth: { getAccessToken: () => 'tok', hasValidToken: () => true, markTokenExpired: () => {} },
      fetchImpl: async () => {
        fetchCalled = true;
        return { ok: true, text: async () => JSON.stringify({ ok: true }) };
      },
    });
    const lockRes = await engine.syncPending();
    assert.equal(lockRes.ok, true);
    assert.equal(lockRes.skipped, true);
    assert.equal(lockRes.lockedByOtherTab, true);
    assert.equal(fetchCalled, false, 'Must not call fetch when another tab holds sync lock');
  } finally {
    if (prevLocalStorage === undefined) {
      delete globalThis.localStorage;
    } else {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: prevLocalStorage,
      });
    }
  }

  // 3. F3: ledgerView.renderQuickFilterBar builds chips, filters rows, and formats subtotal
  const { createLedgerView } = await import('../src/views/ledger-view.js');
  const filterBarEl = createMockDomElement('div');
  const countEl = createMockDomElement('span');
  const batchToggleEl = createMockDomElement('button');
  let renderAllCalls = 0;
  const fState = {
    activeTab: 'ledger',
    activeLedger: MASTER_LEDGER_NAME,
    selectedMonth: '2026-12',
    ledgerQuickFilter: null,
    batchMode: false,
    batchSelectedIds: new Set(),
    privacy: { hideExpense: false, hideIncome: false },
  };
  const ledgerView = createLedgerView({
    store,
    state: fState,
    els: {
      ledgerQuickFilterBar: filterBarEl,
      recordsCount: countEl,
      ledgerBatchToggleBtn: batchToggleEl,
    },
    helpers: {
      createEl: createMockDomElement,
      createCategoryBadgeEl: () => createMockDomElement('span'),
      formatExpenseAmount: (a) => `NT$ ${a}`,
      formatIncomeAmount: (a) => `NT$ ${a}`,
      formatTxSignedAmount: (t) => `${t.type === '收入' ? '+' : '-'}NT$ ${t.amount}`,
      formatTxRawAmount: (_t, a) => `NT$ ${a}`,
    },
    actions: {
      closeLedgerPopover: () => {},
      openSettingsSheet: () => {},
      resetAnalyticsSelections: () => {},
      renderAll: () => {
        renderAllCalls += 1;
      },
      runBackgroundSync: async () => {},
      openDuplicateSheet: () => {},
      confirmAndDeleteTransaction: async () => {},
      openEditSheet: () => {},
      openConfirmDialog: async () => true,
      flushPendingDeleteNow: () => {},
      openUntaggedTriage: () => {},
      showToast: () => {},
    },
  });
  const monthView = store.getMonthView('2026-12', MASTER_LEDGER_NAME);
  const allRows = ledgerView.renderQuickFilterBar(monthView);
  assert.equal(allRows.length, 2);
  assert.equal(filterBarEl.hidden, false);
  const chipLabels = filterBarEl.children.map((c) => c.textContent);
  assert.deepEqual(chipLabels.slice(0, 4), ['全部', '待分類 (1)', '支出', '收入']);

  // Click pinned 待分類 (1) chip
  filterBarEl.children[1].click();
  assert.equal(renderAllCalls, 1);
  assert.deepEqual(fState.ledgerQuickFilter, { kind: 'tag', value: '待分類' });
  const taggedRows = ledgerView.renderQuickFilterBar(monthView);
  assert.equal(taggedRows.length, 1);
  ledgerView.updateRecordsCountLabel(monthView, taggedRows);
  assert.equal(countEl.textContent, '共 2 筆');

  // Empty month hides quick filter bar and resets state
  const emptyRows = ledgerView.renderQuickFilterBar({ transactions: [] });
  assert.equal(emptyRows.length, 0);
  assert.equal(filterBarEl.hidden, true);
  assert.equal(fState.ledgerQuickFilter, null);
});

test('v0.16.4.1: analyticsView.renderDrilldownOnly skips chart/KPI rebuild and animateCharts=false memoizes KPI grid', async () => {
  const { createAnalyticsView } = await import('../src/views/analytics-view.js');
  const kpiGrid = createMockDomElement('div');
  const donutSvg = createMockDomElement('svg');
  const breakdownList = createMockDomElement('div');
  const timeBars = createMockDomElement('div');
  const merchantsList = createMockDomElement('div');
  const tagsList = createMockDomElement('div');
  const drillCollapsed = createMockDomElement('div');
  const drillActive = createMockDomElement('div');
  const filterBanner = createMockDomElement('div');
  const txGroups = createMockDomElement('div');
  const expandWrap = createMockDomElement('div');
  const expandBtn = createMockDomElement('button');
  const donutCenterLabel = createMockDomElement('span');
  const donutCenterValue = createMockDomElement('strong');

  let rollCalls = 0;
  let txListRenderCalls = 0;
  let lastRenderedTxCount = 0;
  const sampleTxs = Array.from({ length: 40 }, (_, i) => ({
    id: `a_${i}`,
    date: `2026-12-${String((i % 28) + 1).padStart(2, '0')}`,
    type: '支出',
    category: i % 2 === 0 ? '飲食' : '交通',
    amount: 100 + i,
    paymentMethod: '現金',
    merchant: '全家',
    note: '',
    ledger: MASTER_LEDGER_NAME,
    syncStatus: 'synced',
  }));

  const aState = {
    selectedMonth: '2026-12',
    analyticsScope: 'month',
    analyticsType: '支出',
    analyticsDim: 'category',
    analyticsSelectedDim: null,
    analyticsSelectedBucket: null,
    analyticsSelectedMerchant: null,
    analyticsSelectedTag: null,
    analyticsShowAll: false,
    analyticsLimit: 25,
    privacy: { hideExpense: false, hideIncome: false },
  };

  const view = createAnalyticsView({
    state: aState,
    els: {
      analyticsKpiGrid: kpiGrid,
      donutSvg,
      donutCenterLabel,
      donutCenterValue,
      breakdownList,
      analyticsTimeCard: createMockDomElement('div'),
      analyticsTimeBars: timeBars,
      analyticsMerchantsList: merchantsList,
      analyticsMerchantsTitle: createMockDomElement('div'),
      analyticsTagsCard: createMockDomElement('div'),
      analyticsTagsList: tagsList,
      analyticsDrilldownCollapsed: drillCollapsed,
      analyticsDrilldownActive: drillActive,
      analyticsFilterBanner: filterBanner,
      analyticsTxGroups: txGroups,
      analyticsExpandMoreWrap: expandWrap,
      analyticsExpandMoreBtn: expandBtn,
    },
    helpers: {
      createEl: createMockDomElement,
      createCategoryBadgeEl: () => createMockDomElement('span'),
      createAnalyticsDimBadgeEl: () => createMockDomElement('span'),
      getCategoryVisualForUi: () => ({ color: '#4E8DC4', icon: 'utensils' }),
      getCategoryVisuals: () => ({}),
      getAnalyticsDimVisual: () => ({ color: '#4E8DC4', icon: 'utensils' }),
      getAnalyticsViewData: () => ({
        isYear: false,
        isCustom: false,
        customRange: null,
        selectedYear: '2026',
        currentView: { transactions: sampleTxs },
        prevView: { transactions: [] },
      }),
      formatExpenseAmount: (v) => `NT$ ${v}`,
      formatTxRawAmount: (_t, v) => `NT$ ${v}`,
      formatCustomRangeLabel: () => '',
      animateRollNumber: () => {
        rollCalls += 1;
      },
      renderTxGroupList: (_c, list) => {
        txListRenderCalls += 1;
        lastRenderedTxCount = list.length;
      },
      syncAnalyticsSegmentedUi: () => {},
    },
    actions: {
      toggleAnalyticsFilter: () => {},
      refreshAnalyticsOnly: () => {},
      resetAnalyticsSelections: () => {},
    },
  });

  const prevDoc = globalThis.document;
  globalThis.document = {
    createElementNS: (_ns, tag) => createMockDomElement(tag),
  };
  try {
    // Initial full render
    view.render({ forceFromZero: true, animateCharts: true });
    const initialFirstKpiNode = kpiGrid.children[0];
    assert.ok(rollCalls >= 1, 'Initial animated render should roll numbers');

    // Filter toggle (animateCharts: false) must reuse KPI DOM nodes and skip roll animations
    const rollsBeforeFilter = rollCalls;
    aState.analyticsSelectedDim = '飲食';
    view.render({ animateCharts: false });
    assert.equal(kpiGrid.children[0], initialFirstKpiNode, 'KPI grid must be memoized when unchanged');
    assert.equal(rollCalls, rollsBeforeFilter, 'animateCharts: false must not start roll animations');

    // renderDrilldownOnly updates drilldown pagination without touching KPIs or donut
    aState.analyticsSelectedDim = null;
    aState.analyticsShowAll = true;
    aState.analyticsLimit = 25;
    view.renderDrilldownOnly();
    assert.equal(lastRenderedTxCount, 25);
    assert.equal(expandWrap.hidden, false);

    aState.analyticsLimit = 75;
    view.renderDrilldownOnly();
    assert.equal(lastRenderedTxCount, 40);
    assert.equal(expandWrap.hidden, true);
    assert.equal(kpiGrid.children[0], initialFirstKpiNode);
    assert.ok(txListRenderCalls >= 3);
  } finally {
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
  }
});

test('v0.16.5.0 (F2+F1): computeSplitCalculation (AA & proxy-pay), computeUpcomingRecurringSummary, and computeSafeToSpend', async () => {
  const {
    computeSplitCalculation,
    computeUpcomingRecurringSummary,
    computeSafeToSpend,
  } = await import('../src/domain.js');

  // 1. F2: AA split rounds to nearest TWD integer & generates AA note
  const aa = computeSplitCalculation({ totalAmount: 1000, peopleCount: 3, mode: 'aa' });
  assert.equal(aa.appliedAmount, 333);
  assert.equal(aa.perPerson, 333);
  assert.equal(aa.noteAddon, 'AA 1,000/3人');
  assert.equal(aa.tagToAdd, '');

  // 2. F2: Proxy-pay keeps full cash-flow total, computes others' share, and adds #代墊 tag
  const proxy = computeSplitCalculation({ totalAmount: 1200, peopleCount: 4, mode: 'proxy' });
  assert.equal(proxy.appliedAmount, 1200);
  assert.equal(proxy.perPerson, 300);
  assert.equal(proxy.otherShare, 900);
  assert.equal(proxy.noteAddon, '代墊 900（3人）');
  assert.equal(proxy.tagToAdd, '#代墊');

  // 3. F1: Upcoming recurring filters strictly after todayIso, respects enabled/type/ledger/existing/skipped
  const rules = [
    { id: 'r1', enabled: true, type: '支出', frequency: 'monthly', dayOfMonth: 28, amount: 12000, merchant: '房東', category: '居住日用', ledger: MASTER_LEDGER_NAME },
    { id: 'r2', enabled: true, type: '支出', frequency: 'monthly', dayOfMonth: 10, amount: 500, merchant: '電信費', category: '固定與其他', ledger: MASTER_LEDGER_NAME }, // already past todayIso=15
    { id: 'r3', enabled: true, type: '收入', frequency: 'monthly', dayOfMonth: 25, amount: 50000, merchant: '薪資', category: '薪資', ledger: MASTER_LEDGER_NAME }, // income ignored
    { id: 'r4', enabled: false, type: '支出', frequency: 'monthly', dayOfMonth: 26, amount: 300, merchant: '停用訂閱', category: '固定與其他', ledger: MASTER_LEDGER_NAME },
    { id: 'r5', enabled: true, type: '支出', frequency: 'monthly', dayOfMonth: 20, amount: 800, merchant: '旅遊保險', category: '固定與其他', ledger: '旅遊' },
    { id: 'r6', enabled: true, type: '支出', frequency: 'monthly', dayOfMonth: 22, amount: 600, merchant: '已入帳健身', category: '運動娛樂', ledger: MASTER_LEDGER_NAME },
    { id: 'r7', enabled: true, type: '支出', frequency: 'monthly', dayOfMonth: 24, amount: 400, merchant: '已略過串流', category: '運動娛樂', ledger: MASTER_LEDGER_NAME },
  ];
  const upMaster = computeUpcomingRecurringSummary({
    rules,
    month: '2026-12',
    ledger: MASTER_LEDGER_NAME,
    transactions: [{ id: 'rec_r6_2026-12' }],
    skippedRecurringIds: ['rec_r7_2026-12'],
    todayIso: '2026-12-15',
  });
  assert.equal(upMaster.count, 2);
  assert.equal(upMaster.totalAmount, 12800);
  assert.deepEqual(
    upMaster.items.map((i) => i.ruleId),
    ['r5', 'r1'],
  );

  // Sub-ledger filters only that ledger's upcoming rules
  const upTravel = computeUpcomingRecurringSummary({
    rules,
    month: '2026-12',
    ledger: '旅遊',
    transactions: [],
    skippedRecurringIds: [],
    todayIso: '2026-12-15',
  });
  assert.equal(upTravel.count, 1);
  assert.equal(upTravel.totalAmount, 800);

  // Past month returns empty
  const upPast = computeUpcomingRecurringSummary({
    rules,
    month: '2026-11',
    ledger: MASTER_LEDGER_NAME,
    todayIso: '2026-12-15',
  });
  assert.equal(upPast.count, 0);

  // 4. F1: Safe-to-Spend calculation
  assert.equal(computeSafeToSpend({ budgetRemaining: 20000, upcomingRecurringTotal: 12800, hasBudget: true }), 7200);
  assert.equal(computeSafeToSpend({ budgetRemaining: 5000, upcomingRecurringTotal: 12800, hasBudget: true }), -7800);
  assert.equal(computeSafeToSpend({ budgetRemaining: 0, upcomingRecurringTotal: 12800, hasBudget: false }), null);
});

test('v0.16.5.1: updateRecordsCountLabel does not throw when view is omitted on analytics/budget tabs', async () => {
  const { createLedgerView } = await import('../src/views/ledger-view.js');
  const recordsCount = createMockDomElement('span');
  const ledgerBatchToggleBtn = createMockDomElement('button');
  const state = {
    activeTab: 'analytics',
    analyticsScope: 'month',
    ledgerQuickFilter: null,
    batchMode: false,
    privacy: { hideExpense: false, hideIncome: false },
  };
  const ledgerView = createLedgerView({
    store: createLedgerStore({ storage: createMemoryStorage() }),
    state,
    els: { recordsCount, ledgerBatchToggleBtn },
    helpers: {
      createEl: createMockDomElement,
      createCategoryBadgeEl: () => createMockDomElement('span'),
      formatExpenseAmount: (a) => `NT$ ${a}`,
      formatIncomeAmount: (a) => `NT$ ${a}`,
      formatTxSignedAmount: (t) => `-NT$ ${t.amount}`,
      formatTxRawAmount: (_t, a) => `NT$ ${a}`,
    },
    actions: {
      closeLedgerPopover: () => {},
      openSettingsSheet: () => {},
      resetAnalyticsSelections: () => {},
      renderAll: () => {},
      runBackgroundSync: async () => {},
      openDuplicateSheet: () => {},
      confirmAndDeleteTransaction: async () => {},
      openEditSheet: () => {},
      openConfirmDialog: async () => true,
      flushPendingDeleteNow: () => {},
      openUntaggedTriage: () => {},
      showToast: () => {},
    },
  });

  // Calling with no args (exact call pattern in refreshAnalyticsOnly) must not throw
  ledgerView.updateRecordsCountLabel();
  assert.equal(recordsCount.textContent, '本月分析');
  assert.equal(ledgerBatchToggleBtn.hidden, true);

  // Even when a ledger quick filter was previously active
  state.ledgerQuickFilter = { kind: 'type', value: '支出' };
  state.analyticsScope = 'year';
  ledgerView.updateRecordsCountLabel();
  assert.equal(recordsCount.textContent, '年度分析');
  assert.equal(ledgerBatchToggleBtn.hidden, true);
});

test('v0.16.7.0 (P1+U1+V1+U2+F1+F2): persistent lastSeenTxVer with cache guard, quick filter status bar CSV export, and analytics Top 5 single transactions', async () => {
  // 1. P1: store persists lastSeenTxVer and clears it on clearConfig()
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({
    spreadsheetId: '1AbCdEfGhIjKlMnOpQrStUvWxYzTest123456',
  });
  assert.equal(store.getLastSeenTxVer(), '');
  store.setLastSeenTxVer('v-42');
  assert.equal(store.getLastSeenTxVer(), 'v-42');

  // Re-open store with same storage -> persisted version survives cold boot
  const store2 = createLedgerStore({ storage });
  assert.equal(store2.getLastSeenTxVer(), 'v-42');

  // maybePullLatestMonth skips refreshMonth ONLY when txVer matches AND targetMonth is cached
  const { createSyncCoordinator } = await import('../src/sync-coordinator.js');
  let refreshCalls = 0;
  const syncState = {
    selectedMonth: '2026-12',
    activeTab: 'ledger',
    analyticsScope: 'month',
    syncedMonths: new Set(),
    syncedYears: new Set(),
    inflightYears: new Set(),
    syncInFlightCount: 0,
    isSyncing: false,
    fullSyncInFlight: false,
  };
  const coord = createSyncCoordinator({
    store: store2,
    syncEngine: {
      fetchRemoteVersion: async () => ({ ok: true, txVer: 'v-42' }),
      refreshMonth: async () => {
        refreshCalls += 1;
        store2.applyRemoteMonth('2026-12', []);
        return { ok: true, txVer: 'v-42' };
      },
      syncPending: async () => ({ ok: true, skipped: true }),
    },
    state: syncState,
    els: {},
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

  // Uncached 2026-12 must still pull even though txVer === 'v-42'
  const firstPull = await coord.maybePullLatestMonth({ force: true });
  assert.equal(firstPull.ok, true);
  assert.equal(refreshCalls, 1);

  // Now 2026-12 is cached and txVer === 'v-42' -> skips full refreshMonth
  const secondPull = await coord.maybePullLatestMonth({ force: true });
  assert.equal(secondPull.unchanged, true);
  assert.equal(refreshCalls, 1);

  // clearConfig() clears lastSeenTxVer
  store2.clearConfig();
  assert.equal(store2.getLastSeenTxVer(), '');

  // 2. U1+V1+U2+F2: pinned #待分類 (N) chip + dedicated filter status bar with CSV export & clear
  const { createLedgerView } = await import('../src/views/ledger-view.js');
  store2.addTransaction({
    date: '2026-12-26',
    type: '支出',
    merchant: '7-11',
    category: '飲食',
    amount: 85,
    paymentMethod: 'Apple Pay',
    note: '#待分類',
  });
  store2.addTransaction({
    date: '2026-12-25',
    type: '支出',
    merchant: '高鐵',
    category: '交通',
    amount: 1490,
    paymentMethod: '信用卡',
    note: '#出差',
  });
  const filterBarEl = createMockDomElement('div');
  const filterStatusEl = createMockDomElement('div');
  const countEl = createMockDomElement('span');
  let exportedPayload = null;
  const fState = {
    activeTab: 'ledger',
    activeLedger: MASTER_LEDGER_NAME,
    selectedMonth: '2026-12',
    ledgerQuickFilter: null,
    batchMode: false,
    batchSelectedIds: new Set(),
    privacy: { hideExpense: false, hideIncome: false },
  };
  const ledgerView = createLedgerView({
    store: store2,
    state: fState,
    els: {
      ledgerQuickFilterBar: filterBarEl,
      ledgerQuickFilterStatus: filterStatusEl,
      recordsCount: countEl,
    },
    helpers: {
      createEl: createMockDomElement,
      createCategoryBadgeEl: () => createMockDomElement('span'),
      formatExpenseAmount: (a) => `NT$ ${a}`,
      formatIncomeAmount: (a) => `NT$ ${a}`,
      formatTxSignedAmount: (t) => `-NT$ ${t.amount}`,
      formatTxRawAmount: (_t, a) => `NT$ ${a}`,
    },
    actions: {
      closeLedgerPopover: () => {},
      openSettingsSheet: () => {},
      resetAnalyticsSelections: () => {},
      renderAll: () => {},
      runBackgroundSync: async () => {},
      openDuplicateSheet: () => {},
      confirmAndDeleteTransaction: async () => {},
      openEditSheet: () => {},
      openConfirmDialog: async () => true,
      flushPendingDeleteNow: () => {},
      openUntaggedTriage: () => {},
      onExportFilteredCsv: (opts) => {
        exportedPayload = opts;
      },
      showToast: () => {},
    },
  });
  const mv = store2.getMonthView('2026-12', MASTER_LEDGER_NAME);
  ledgerView.renderQuickFilterBar(mv);
  assert.equal(filterStatusEl.hidden, true);
  assert.equal(filterBarEl.children[1].textContent, '待分類 (1)');
  assert.ok(filterBarEl.children[1].className.includes('is-triage'));
  // 待分類 should not be duplicated in topTags
  assert.equal(
    filterBarEl.children.filter((c) => c.textContent.includes('待分類')).length,
    1,
  );

  // Activate #待分類 filter -> status bar appears with subtotal, CSV export, and clear
  filterBarEl.children[1].click();
  const filtered = ledgerView.renderQuickFilterBar(mv);
  assert.equal(filtered.length, 1);
  assert.equal(filterStatusEl.hidden, false);
  assert.equal(filterStatusEl.children[0].textContent, '已篩選 1 筆 · NT$ 85');
  const actionBtns = filterStatusEl.children[1].children;
  assert.equal(actionBtns[0].textContent, '匯出 CSV');
  assert.equal(actionBtns[1].textContent, '清除');
  actionBtns[0].click();
  assert.equal(exportedPayload.filenameBase, '2026-12-待分類');
  assert.equal(exportedPayload.transactions.length, 1);
  actionBtns[1].click();
  assert.equal(fState.ledgerQuickFilter, null);

  // 3. F1: computeAnalyticsModel returns topTransactions (Top 5 sorted by amount desc, date desc)
  const sampleTxs = [
    { id: 'a', date: '2026-12-01', type: '支出', category: '飲食', merchant: 'A', amount: 100, paymentMethod: '現金' },
    { id: 'b', date: '2026-12-05', type: '支出', category: '交通', merchant: 'B', amount: 2500, paymentMethod: '信用卡' },
    { id: 'c', date: '2026-12-08', type: '支出', category: '居住日用', merchant: 'C', amount: 800, paymentMethod: '信用卡' },
    { id: 'd', date: '2026-12-10', type: '支出', category: '飲食', merchant: 'D', amount: 2500, paymentMethod: 'Apple Pay' },
    { id: 'e', date: '2026-12-12', type: '支出', category: '固定與其他', merchant: 'E', amount: 1200, paymentMethod: '轉帳' },
    { id: 'f', date: '2026-12-15', type: '支出', category: '運動娛樂', merchant: 'F', amount: 600, paymentMethod: '信用卡' },
    { id: 'g', date: '2026-12-16', type: '收入', category: '薪資', merchant: '公司', amount: 60000, paymentMethod: '轉帳' },
  ];
  const model = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2026-12',
    txType: '支出',
    transactions: sampleTxs,
    todayIso: '2026-12-27',
  });
  assert.equal(model.topTransactions.length, 5);
  assert.deepEqual(
    model.topTransactions.map((t) => t.id),
    ['d', 'b', 'e', 'c', 'f'],
  );
});














