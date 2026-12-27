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
  validateGasUrl,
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
    '交通',
    '居住日用',
    '運動娛樂',
    '個人打理',
    '固定與其他',
  ]);
  assert.deepEqual(INCOME_CATEGORIES, ['薪資', '獎金', '投資', '副業', '其他']);
  assert.deepEqual(PAYMENT_METHODS, ['現金', '信用卡', '數位扣款']);

  assert.equal(formatLocalDate(new Date(2026, 11, 8, 23, 50, 0)), '2026-12-08');
  assert.equal(formatLocalDate(new Date(2026, 0, 5, 0, 15, 0)), '2026-01-05');
  assert.equal(formatCurrency(0), '0');
  assert.equal(formatCurrency(12500), '12,500');

  assert.equal(
    validateGasUrl('  https://script.google.com/macros/s/demo/exec  '),
    'https://script.google.com/macros/s/demo/exec',
  );
  assert.equal(validateGasUrl('http://example.com/exec'), null);
  assert.equal(validateGasUrl('not-a-url'), null);
  assert.equal(validateGasUrl(''), null);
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
  assert.deepEqual(store.getConfig(), { gasUrl: '', token: '' });
  assert.equal(store.hasValidConfig(), false);
  assert.equal(store.getLastPaymentMethod(), '現金');

  // Rejects invalid URL or blank token
  assert.throws(() => store.saveConfig({ gasUrl: 'http://insecure.example/exec', token: 'abc' }));
  assert.throws(() => store.saveConfig({ gasUrl: 'https://script.google.com/macros/s/demo/exec', token: '   ' }));

  // Saves valid trimmed config
  const saved = store.saveConfig({
    gasUrl: '  https://script.google.com/macros/s/demo/exec  ',
    token: '  secret-token-123  ',
  });
  assert.deepEqual(saved, {
    gasUrl: 'https://script.google.com/macros/s/demo/exec',
    token: 'secret-token-123',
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
  assert.deepEqual(store.getConfig(), { gasUrl: '', token: '' });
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

test('Slice 5: createSyncEngine handles testConnection, text/plain POST, re-entrancy lock, offline vs auth failure, and refreshMonth', async () => {
  let seq = 0;
  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-08T14:00:00.000Z',
    idGenerator: () => `tx-${++seq}`,
  });

  // Unconfigured skip
  let fetchCalls = [];
  let online = true;
  const engine = createSyncEngine({
    store,
    isOnline: () => online,
    fetchImpl: async (url, options = {}) => {
      fetchCalls.push({ url, options });
      if (url.includes('action=ping')) {
        return {
          ok: true,
          async json() {
            return { ok: true, action: 'ping', sheetName: 'Transactions', serverTime: '2026-12-08T14:00:00Z' };
          },
        };
      }
      if (url.includes('action=list')) {
        return {
          ok: true,
          async json() {
            return {
              ok: true,
              month: '2026-12',
              transactions: [
                {
                  id: 'tx-1',
                  date: '2026-12-08',
                  type: '支出',
                  merchant: '老張麵店',
                  category: '飲食',
                  amount: 120,
                  paymentMethod: '現金',
                  note: '牛肉麵',
                },
              ],
            };
          },
        };
      }
      // POST
      await new Promise((r) => setTimeout(r, 15));
      const payload = JSON.parse(options.body);
      return {
        ok: true,
        async json() {
          return {
            ok: true,
            insertedIds: payload.transactions.slice(0, 1).map((t) => t.id),
            duplicateIds: payload.transactions.slice(1).map((t) => t.id),
          };
        },
      };
    },
  });

  // testConnection validates before fetch
  const invalidTest = await engine.testConnection({ gasUrl: 'http://bad', token: 'abc' });
  assert.equal(invalidTest.ok, false);
  assert.equal(fetchCalls.length, 0);

  const validTest = await engine.testConnection({
    gasUrl: 'https://script.google.com/macros/s/demo/exec',
    token: 'tok-123',
  });
  assert.equal(validTest.ok, true);
  assert.equal(validTest.sheetName, 'Transactions');
  assert.equal(fetchCalls[0].options.redirect, 'follow');
  assert.ok(fetchCalls[0].url.includes('action=ping'));
  assert.ok(fetchCalls[0].url.includes('token=tok-123'));

  // Offline transaction before saving config stays pending
  const tx1 = store.addTransaction({
    date: '2026-12-08',
    type: '支出',
    merchant: '老張麵店',
    category: '飲食',
    amount: 120,
    paymentMethod: '現金',
    note: '牛肉麵',
  });
  const skipped = await engine.syncPending();
  assert.equal(skipped.skipped, true);
  assert.equal(store.getQueue().length, 1);

  // Save config & add a second item, test re-entrancy lock on concurrent syncPending calls
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/demo/exec',
    token: 'tok-123',
  });
  store.addTransaction({
    date: '2026-12-08',
    type: '支出',
    merchant: '公車',
    category: '交通',
    amount: 30,
    paymentMethod: '數位扣款',
    note: '公車',
  });

  fetchCalls = [];
  const p1 = engine.syncPending();
  const p2 = engine.syncPending();
  assert.equal(p1, p2);
  const res = await p1;
  assert.equal(res.ok, true);
  assert.equal(res.syncedCount, 2);
  assert.equal(fetchCalls.length, 1);
  assert.equal(fetchCalls[0].options.method, 'POST');
  assert.equal(fetchCalls[0].options.redirect, 'follow');
  assert.equal(fetchCalls[0].options.headers['Content-Type'], 'text/plain;charset=utf-8');
  assert.equal(store.getQueue().length, 0);

  // Refresh month fetches from GAS list
  const refreshed = await engine.refreshMonth('2026-12');
  assert.equal(refreshed.ok, true);
  assert.equal(refreshed.view.totalExpense, 120);
  assert.equal(refreshed.view.transactions[0].id, tx1.id);

  // Network error keeps item as pending (does not mark failed)
  const offlineEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async () => {
      throw new Error('Network down');
    },
  });
  const tx3 = store.addTransaction({
    date: '2026-12-08',
    type: '支出',
    merchant: '全聯',
    category: '居住日用',
    amount: 99,
    paymentMethod: '現金',
  });
  const netFail = await offlineEngine.syncPending();
  assert.equal(netFail.ok, false);
  assert.equal(netFail.offline, true);
  assert.equal(store.getQueue().find((i) => i.id === tx3.id).syncStatus, 'pending');

  // Server auth rejection marks item as failed with reason
  const authRejectEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async () => ({
      ok: true,
      async json() {
        return { ok: false, error: 'UNAUTHORIZED', message: 'Token 驗證失敗' };
      },
    }),
  });
  const authFail = await authRejectEngine.syncPending();
  assert.equal(authFail.ok, false);
  const failedItem = store.getQueue().find((i) => i.id === tx3.id);
  assert.equal(failedItem.syncStatus, 'failed');
  assert.equal(failedItem.lastError, 'Token 驗證失敗');

  // Transient LOCK_TIMEOUT or HTTP 503 keeps items pending (not failed)
  store.retryQueueItem(tx3.id);
  const transientEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async () => ({
      ok: true,
      async json() {
        return { ok: false, error: 'LOCK_TIMEOUT', message: '試算表忙碌中，請稍後重試' };
      },
    }),
  });
  const transientRes = await transientEngine.syncPending();
  assert.equal(transientRes.ok, false);
  assert.equal(store.getQueue().find((i) => i.id === tx3.id).syncStatus, 'pending');

  // Empty insertedIds & duplicateIds does NOT falsely remove sentIds from queue
  const emptyAckEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async () => ({
      ok: true,
      async json() {
        return { ok: true, insertedIds: [], duplicateIds: [] };
      },
    }),
  });
  const emptyAckRes = await emptyAckEngine.syncPending();
  assert.equal(emptyAckRes.ok, true);
  assert.equal(emptyAckRes.syncedCount, 0);
  assert.equal(store.getQueue().some((i) => i.id === tx3.id), true);

  // Request timeout aborts hung fetch and keeps item pending
  const timeoutEngine = createSyncEngine({
    store,
    isOnline: () => true,
    timeoutMs: 25,
    fetchImpl: (_url, opts) =>
      new Promise((_resolve, reject) => {
        opts.signal?.addEventListener('abort', () => reject(new Error('Aborted')));
      }),
  });
  const timeoutRes = await timeoutEngine.syncPending();
  assert.equal(timeoutRes.ok, false);
  assert.equal(timeoutRes.offline, true);
  assert.equal(store.getQueue().find((i) => i.id === tx3.id).syncStatus, 'pending');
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
  let seq = 0;
  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-10T01:00:00.000Z',
    idGenerator: () => `new-${++seq}`,
  });
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/demo/exec',
    token: 'tok-abc',
  });
  store.applyRemoteMonth('2026-12', [
    {
      id: 'sync-edit-ok',
      date: '2026-12-05',
      type: '支出',
      category: '餐飲',
      amount: 150,
      paymentMethod: '現金',
      note: '原早餐',
    },
    {
      id: 'sync-del-idempotent',
      date: '2026-12-06',
      type: '支出',
      category: '交通',
      amount: 50,
      paymentMethod: '儲值卡',
      note: '已人工刪除',
    },
    {
      id: 'sync-edit-missing',
      date: '2026-12-07',
      type: '支出',
      category: '購物',
      amount: 300,
      paymentMethod: '信用卡',
      note: '被雲端刪除',
    },
  ]);

  // Queue all 3 operations while offline
  let online = false;
  const calls = [];
  const engine = createSyncEngine({
    store,
    isOnline: () => online,
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      if (url.includes('action=list')) {
        return {
          ok: true,
          async json() {
            return { ok: true, month: '2026-12', transactions: [] };
          },
        };
      }
      const body = JSON.parse(options.body);
      if (Array.isArray(body.transactions)) {
        return {
          ok: true,
          async json() {
            return {
              ok: true,
              insertedIds: body.transactions.map((t) => t.id),
              duplicateIds: [],
            };
          },
        };
      }
      if (body.action === 'update') {
        if (body.transaction.id === 'sync-edit-missing') {
          return {
            ok: true,
            async json() {
              return { ok: false, error: 'NOT_FOUND', message: '試算表中找不到該筆紀錄' };
            },
          };
        }
        return {
          ok: true,
          async json() {
            return { ok: true, action: 'update', id: body.transaction.id };
          },
        };
      }
      if (body.action === 'delete') {
        if (body.id === 'sync-del-idempotent') {
          return {
            ok: true,
            async json() {
              return { ok: false, error: 'NOT_FOUND', message: '試算表中找不到該筆紀錄' };
            },
          };
        }
        return {
          ok: true,
          async json() {
            return { ok: true, action: 'delete', id: body.id };
          },
        };
      }
      if (body.action === 'batchMutations') {
        return {
          ok: true,
          async json() {
            return { ok: true, insertedIds: [], duplicateIds: [] };
          },
        };
      }
      throw new Error('Unexpected call');
    },
  });

  // Queue delete, update, and create in reverse order while offline
  store.queueDeleteTransaction('sync-del-idempotent');
  store.queueEditTransaction('sync-edit-ok', {
    date: '2026-12-05',
    type: '支出',
    merchant: '捷運',
    category: '交通',
    amount: 220,
    paymentMethod: '數位扣款',
    note: '更新後',
  });
  store.queueEditTransaction('sync-edit-missing', {
    date: '2026-12-07',
    type: '支出',
    merchant: '百貨',
    category: '個人打理',
    amount: 350,
    paymentMethod: '信用卡',
    note: '補改不存在列',
  });
  const created = store.addTransaction({
    date: '2026-12-10',
    type: '支出',
    merchant: '咖啡廳',
    category: '飲食',
    amount: 100,
    paymentMethod: '現金',
    note: '新消費',
  });

  // Offline flush skips without network calls
  const offlineRes = await engine.syncPending();
  assert.equal(offlineRes.offline, true);
  assert.equal(calls.length, 0);

  // Online flush executes create -> update -> delete in order
  online = true;
  const syncRes = await engine.syncPending();
  assert.equal(syncRes.ok, false); // because sync-edit-missing returned NOT_FOUND
  assert.equal(syncRes.syncedCount, 3); // created + sync-edit-ok + sync-del-idempotent

  const sentKinds = calls.map((c) => {
    const b = JSON.parse(c.options.body);
    return Array.isArray(b.transactions) ? 'create' : b.action;
  });
  assert.deepEqual(sentKinds, ['create', 'batchMutations', 'update', 'update', 'delete']);

  // Only sync-edit-missing remains in queue as failed
  const queue = store.getQueue();
  assert.equal(queue.length, 1);
  assert.equal(queue[0].id, 'sync-edit-missing');
  assert.equal(queue[0].syncStatus, 'failed');

  // sync-del-idempotent was removed cleanly, sync-edit-ok and created are synced
  const decView = store.getMonthView('2026-12');
  assert.deepEqual(
    decView.transactions.map((t) => [t.id, t.amount, t.syncStatus]),
    [
      [created.id, 100, 'synced'],
      ['sync-edit-missing', 350, 'failed'],
      ['sync-edit-ok', 220, 'synced'],
    ],
  );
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
    '交通',
    '居住日用',
    '運動娛樂',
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

  // 6. SyncEngine syncSettings & refreshMonth catalog ingestion
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/demo/exec',
    token: 'tok-999',
  });
  const postedActions = [];
  const engine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (url, options = {}) => {
      if (url.includes('action=list')) {
        return {
          ok: true,
          async json() {
            return {
              ok: true,
              month: '2026-12',
              transactions: [],
              catalogs: {
                expenseCategories: ['飲食', '醫療保健'],
                incomeCategories: ['薪資'],
                paymentMethods: ['現金', '銀行卡'],
                updatedAt: '2099-01-01T00:00:00.000Z',
              },
            };
          },
        };
      }
      const body = JSON.parse(options.body);
      postedActions.push(body.action || 'create');
      if (Array.isArray(body.transactions)) {
        return {
          ok: true,
          async json() {
            return { ok: true, insertedIds: body.transactions.map((t) => t.id), duplicateIds: [] };
          },
        };
      }
      return {
        ok: true,
        async json() {
          return { ok: true, action: body.action || 'saveSettings', updatedAt: '2026-12-11T01:25:00Z' };
        },
      };
    },
  });

  const syncSetRes = await engine.syncSettings();
  assert.equal(syncSetRes.ok, true);
  assert.ok(postedActions.includes('saveSettings'));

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

  // 8. Outdated GAS response lacking action:'saveSettings' fails safely without clearing dirty
  legacyStore.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/demo/exec',
    token: 'tok-999',
  });
  legacyStore.addCatalogItem('paymentMethods', 'Apple Pay');
  assert.equal(legacyStore.getCatalogs().dirty, true);
  const outdatedEngine = createSyncEngine({
    store: legacyStore,
    isOnline: () => true,
    fetchImpl: async () => ({
      ok: true,
      async json() {
        return { ok: true, insertedIds: [], duplicateIds: [] };
      },
    }),
  });
  const outdatedSetRes = await outdatedEngine.syncSettings();
  assert.equal(outdatedSetRes.ok, false);
  assert.equal(outdatedSetRes.error, 'OUTDATED_GAS');
  assert.equal(legacyStore.getCatalogs().dirty, true);

  // syncPending propagates syncSettings OUTDATED_GAS failure when only catalogsDirty is true
  legacyStore.discardQueueItem('pre-v05-create');
  const pendingSetRes = await outdatedEngine.syncPending();
  assert.equal(pendingSetRes.ok, false);
  assert.equal(pendingSetRes.error, 'OUTDATED_GAS');
});

test('Slice K: merchant history CRUD, hidden tombstones, cascading rename across all 4 kinds, and bulkRename sync', async () => {
  let seq = 0;
  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => `2026-12-11T02:00:${String(++seq).padStart(2, '0')}.000Z`,
    idGenerator: () => `k-${seq}`,
  });

  // 1. Seed cached remote + queued transactions across types & categories
  store.applyRemoteMonth('2026-12', [
    {
      id: 'rem-exp',
      date: '2026-12-05',
      type: '支出',
      merchant: '星巴克',
      category: '飲食',
      amount: 165,
      paymentMethod: '信用卡',
      note: '咖啡',
    },
    {
      id: 'rem-inc',
      date: '2026-12-06',
      type: '收入',
      merchant: '總公司',
      category: '薪資',
      amount: 50000,
      paymentMethod: '數位扣款',
      note: '月薪',
    },
  ]);
  store.addTransaction({
    date: '2026-12-11',
    type: '支出',
    merchant: '星巴克',
    category: '飲食',
    amount: 120,
    paymentMethod: '現金',
  });
  store.setLastPaymentMethod('信用卡');

  // 2. Add, rename (cascades + merges), and delete (hides even if present in remote cache)
  store.addMerchantHistory('迷客夏');
  assert.ok(store.getMerchantSuggestions(20).includes('迷客夏'));

  store.deleteMerchantHistory('迷客夏');
  assert.equal(store.getMerchantSuggestions(20).includes('迷客夏'), false);

  // Deleting '星巴克' hides it even though rem-exp & queue reference it; new tx later un-hides it
  store.deleteMerchantHistory('星巴克');
  assert.equal(store.getMerchantSuggestions(20).includes('星巴克'), false);
  assert.ok(store.getCatalogs().hiddenMerchants.includes('星巴克'));

  store.addTransaction({
    date: '2026-12-11',
    type: '支出',
    merchant: '星巴克',
    category: '飲食',
    amount: 95,
    paymentMethod: '信用卡',
  });
  assert.ok(store.getMerchantSuggestions(20).includes('星巴克'));
  assert.equal(store.getCatalogs().hiddenMerchants.includes('星巴克'), false);

  // 3. Cascading rename for all 4 kinds updates local remoteCache, queue, prefs, and pendingRenames
  store.renameMerchantHistory('星巴克', 'Starbucks');
  assert.equal(store.getMerchantSuggestions(20).includes('Starbucks'), true);
  assert.equal(store.getMerchantSuggestions(20).includes('星巴克'), false);
  const viewAfterMerchant = store.getMonthView('2026-12');
  assert.equal(viewAfterMerchant.transactions.find((t) => t.id === 'rem-exp').merchant, 'Starbucks');

  store.renameCatalogItem('expenseCategories', '飲食', '外食');
  store.renameCatalogItem('incomeCategories', '薪資', '正職薪資');
  store.renameCatalogItem('paymentMethods', '信用卡', 'VISA卡');
  assert.equal(store.getLastPaymentMethod(), 'VISA卡');

  const viewAfterCats = store.getMonthView('2026-12');
  const remExpAfter = viewAfterCats.transactions.find((t) => t.id === 'rem-exp');
  const remIncAfter = viewAfterCats.transactions.find((t) => t.id === 'rem-inc');
  assert.equal(remExpAfter.category, '外食');
  assert.equal(remExpAfter.paymentMethod, 'VISA卡');
  assert.equal(remIncAfter.category, '正職薪資');

  // Pending renames should have 4 items in order
  const pendingRenames = store.getPendingRenames();
  assert.equal(pendingRenames.length, 4);
  assert.deepEqual(
    pendingRenames.map((r) => [r.kind, r.oldName, r.newName]),
    [
      ['merchants', '星巴克', 'Starbucks'],
      ['expenseCategories', '飲食', '外食'],
      ['incomeCategories', '薪資', '正職薪資'],
      ['paymentMethods', '信用卡', 'VISA卡'],
    ],
  );

  // 4. SyncEngine flushes bulkRename + saveSettings (with merchants/hiddenMerchants) and respects OUTDATED_GAS
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/demo/exec',
    token: 'tok-999',
  });
  const calls = [];
  const engine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, options = {}) => {
      const body = JSON.parse(options.body);
      calls.push(body);
      if (Array.isArray(body.transactions)) {
        return {
          ok: true,
          async json() {
            return { ok: true, insertedIds: body.transactions.map((t) => t.id), duplicateIds: [] };
          },
        };
      }
      if (body.action === 'bulkRename') {
        return {
          ok: true,
          async json() {
            return { ok: true, action: 'bulkRename', updatedCount: 2, syncTime: '2026-12-11 02:10:00' };
          },
        };
      }
      return {
        ok: true,
        async json() {
          return { ok: true, action: body.action || 'saveSettings', updatedAt: '2026-12-11T02:10:00Z' };
        },
      };
    },
  });

  const syncRes = await engine.syncPending();
  assert.equal(syncRes.ok, true);
  assert.equal(store.getPendingRenames().length, 0);
  const renameCalls = calls.filter((c) => c.action === 'bulkRename');
  assert.equal(renameCalls.length, 4);
  const settingsCall = calls.find((c) => c.action === 'saveSettings');
  assert.ok(Array.isArray(settingsCall.catalogs.merchants));
  assert.ok(Array.isArray(settingsCall.catalogs.hiddenMerchants));
  assert.ok(settingsCall.catalogs.merchants.includes('Starbucks'));
  assert.ok(settingsCall.catalogs.hiddenMerchants.includes('迷客夏'));

  // 5. Outdated GAS lacking action:'bulkRename' preserves rename queue AND refreshMonth preserves renamed view
  store.renameMerchantHistory('Starbucks', '星巴克Reserve');
  assert.equal(store.getPendingRenames().length, 1);

  // Offline rename followed by post-rename tx using old name flushes bulkRename BEFORE create
  store.addMerchantHistory('小七');
  store.renameMerchantHistory('小七', '7-ELEVEN');
  store.addTransaction({
    date: '2026-12-11',
    type: '支出',
    merchant: '小七',
    category: '外食',
    amount: 45,
    paymentMethod: '現金',
  });
  const orderedActions = [];
  const orderEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, options = {}) => {
      const body = JSON.parse(options.body);
      orderedActions.push(Array.isArray(body.transactions) ? 'create' : body.action);
      if (Array.isArray(body.transactions)) {
        return {
          ok: true,
          async json() {
            return { ok: true, insertedIds: body.transactions.map((t) => t.id), duplicateIds: [] };
          },
        };
      }
      return {
        ok: true,
        async json() {
          return { ok: true, action: body.action || 'saveSettings', updatedAt: '2026-12-11T02:15:00Z' };
        },
      };
    },
  });
  await orderEngine.syncPending();
  assert.equal(orderedActions.indexOf('bulkRename') < orderedActions.indexOf('create'), true);

  // Merge rename into existing merchant deduplicates and sums frequency cleanly
  store.addMerchantHistory('全家');
  store.renameMerchantHistory('7-ELEVEN', '全家');
  assert.equal(store.getMerchantSuggestions(20).filter((m) => m === '全家').length, 1);

  const outdatedEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (url) => {
      if (url.includes('action=list')) {
        return {
          ok: true,
          async json() {
            return {
              ok: true,
              month: '2026-12',
              transactions: [
                {
                  id: 'rem-exp',
                  date: '2026-12-05',
                  type: '支出',
                  merchant: '7-ELEVEN',
                  category: '外食',
                  amount: 165,
                  paymentMethod: 'VISA卡',
                },
              ],
            };
          },
        };
      }
      return {
        ok: true,
        async json() {
          return { ok: true, insertedIds: [], duplicateIds: [] };
        },
      };
    },
  });
  const outdatedRenameRes = await outdatedEngine.syncPending();
  assert.equal(outdatedRenameRes.ok, false);
  assert.equal(outdatedRenameRes.error, 'OUTDATED_GAS');
  assert.equal(store.getPendingRenames().length, 1);

  const refreshAfterFail = await outdatedEngine.refreshMonth('2026-12');
  assert.equal(refreshAfterFail.ok, false);
  assert.equal(refreshAfterFail.error, 'OUTDATED_GAS');
  // Still-pending rename keeps local view updated to '全家' even after remote list pull
  assert.equal(refreshAfterFail.view.transactions.find((t) => t.id === 'rem-exp').merchant, '全家');

  // 6. Remote Settings ingestion syncs merchants and hiddenMerchants
  store.applyRemoteCatalogs(
    {
      expenseCategories: ['外食'],
      incomeCategories: ['正職薪資'],
      paymentMethods: ['VISA卡'],
      merchants: ['家樂福'],
      hiddenMerchants: ['總公司'],
      updatedAt: '2099-01-01T00:00:00.000Z',
    },
    { force: true },
  );
  const syncedMerchants = store.getMerchantSuggestions(20);
  assert.ok(syncedMerchants.includes('家樂福'));
  assert.equal(syncedMerchants.includes('總公司'), false);
});

test('Slice L: reorderListItem and store.reorderCatalogItem reorder catalogs, persist, and preserve custom order in syncSettings', async () => {
  assert.deepEqual(reorderListItem(['A', 'B', 'C'], 2, 0), ['C', 'A', 'B']);
  assert.deepEqual(reorderListItem(['A', 'B', 'C'], 0, 1), ['B', 'A', 'C']);
  assert.deepEqual(reorderListItem(['A', 'B', 'C'], 1, 1), ['A', 'B', 'C']);
  assert.deepEqual(reorderListItem(['A', 'B', 'C'], -1, 2), ['A', 'B', 'C']);
  assert.deepEqual(reorderListItem(['A', 'B', 'C'], 0, 9), ['A', 'B', 'C']);

  let seq = 0;
  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => `2026-12-11T02:35:0${++seq}.000Z`,
  });

  // Reorder expenseCategories (move index 5 '固定與其他' to index 0)
  const afterExp = store.reorderCatalogItem('expenseCategories', 5, 0);
  assert.equal(afterExp.expenseCategories[0], '固定與其他');
  assert.equal(afterExp.expenseCategories[1], '飲食');
  assert.equal(afterExp.dirty, true);

  // Reorder incomeCategories & paymentMethods
  store.reorderCatalogItem('incomeCategories', 4, 0);
  store.reorderCatalogItem('paymentMethods', 2, 0);

  // Persist across fresh store reload
  const reloadedStore = createLedgerStore({ storage });
  assert.equal(reloadedStore.getCatalogs().expenseCategories[0], '固定與其他');
  assert.equal(reloadedStore.getCatalogs().incomeCategories[0], '其他');
  assert.deepEqual(reloadedStore.getCatalogs().paymentMethods, ['數位扣款', '現金', '信用卡']);

  // Unsupported kind throws
  assert.throws(() => reloadedStore.reorderCatalogItem('merchants', 0, 1));

  // SyncEngine sends exact custom order to saveSettings
  reloadedStore.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/demo/exec',
    token: 'tok-999',
  });
  let sentCatalogs = null;
  const engine = createSyncEngine({
    store: reloadedStore,
    isOnline: () => true,
    fetchImpl: async (_url, options = {}) => {
      const body = JSON.parse(options.body);
      if (body.action === 'saveSettings') sentCatalogs = body.catalogs;
      return {
        ok: true,
        async json() {
          return { ok: true, action: 'saveSettings', updatedAt: '2026-12-11T02:35:30Z' };
        },
      };
    },
  });
  const syncRes = await engine.syncPending();
  assert.equal(syncRes.ok, true);
  assert.equal(sentCatalogs.expenseCategories[0], '固定與其他');
  assert.deepEqual(sentCatalogs.paymentMethods, ['數位扣款', '現金', '信用卡']);

  // Remote catalog ingestion preserves custom order
  reloadedStore.applyRemoteCatalogs(
    {
      expenseCategories: ['交通', '飲食'],
      incomeCategories: ['投資', '薪資'],
      paymentMethods: ['信用卡', '現金'],
      updatedAt: '2099-01-01T00:00:00.000Z',
    },
    { force: true },
  );
  assert.deepEqual(reloadedStore.getCatalogs().expenseCategories, ['交通', '飲食']);
  assert.deepEqual(reloadedStore.getCatalogs().paymentMethods, ['信用卡', '現金']);

  // Drag target index computation across snapshotted row rects
  const rects = [
    { top: 0, bottom: 44, height: 44, midY: 22 },
    { top: 44, bottom: 88, height: 44, midY: 66 },
    { top: 88, bottom: 132, height: 44, midY: 110 },
    { top: 132, bottom: 176, height: 44, midY: 154 },
  ];
  assert.equal(computeDragTargetIndex({ fromIndex: 0, draggedCenterY: 30, rowRects: rects }), 0);
  assert.equal(computeDragTargetIndex({ fromIndex: 0, draggedCenterY: 70, rowRects: rects }), 1);
  assert.equal(computeDragTargetIndex({ fromIndex: 0, draggedCenterY: 165, rowRects: rects }), 3);
  assert.equal(computeDragTargetIndex({ fromIndex: 2, draggedCenterY: 15, rowRects: rects }), 0);
  assert.equal(computeDragTargetIndex({ fromIndex: 2, draggedCenterY: 60, rowRects: rects }), 1);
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
  assert.equal(DEFAULT_LEDGER_NAME, '總帳本');
  assert.deepEqual(DEFAULT_LEDGERS, ['總帳本']);

  const storage = createMemoryStorage();
  let seq = 0;
  const store = createLedgerStore({
    storage,
    clock: () => `2026-12-11T00:00:0${++seq}Z`,
    idGenerator: () => `id-${++seq}`,
  });
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/test-deploy/exec',
    token: 'secret',
  });

  // 1. Default master ledger
  assert.deepEqual(store.getCatalogs().ledgers, ['總帳本']);
  assert.equal(store.getCatalogs().legacyLedger, '總帳本');
  assert.equal(store.getActiveLedger(), '總帳本');

  // 2. Add and switch custom sub-ledger (persists across store reload)
  store.addCatalogItem('ledgers', '旅遊帳本');
  store.addCatalogItem('ledgers', '家庭帳本');
  assert.deepEqual(store.getCatalogs().ledgers, ['總帳本', '旅遊帳本', '家庭帳本']);
  store.setActiveLedger('旅遊帳本');
  assert.equal(createLedgerStore({ storage }).getActiveLedger(), '旅遊帳本');

  // 3. Apply remote rows: 總帳本 aggregates all, sub-ledgers stay isolated
  store.applyRemoteMonth('2026-12', [
    {
      id: 'legacy-1',
      date: '2026-12-10',
      type: '支出',
      merchant: '早餐店',
      category: '飲食',
      amount: 80,
      paymentMethod: '現金',
      note: '',
      ledger: '',
    },
    {
      id: 'trip-1',
      date: '2026-12-11',
      type: '支出',
      merchant: '新幹線',
      category: '交通',
      amount: 3200,
      paymentMethod: '信用卡',
      note: '東京',
      ledger: '旅遊帳本',
    },
  ]);

  const masterView = store.getMonthView('2026-12', '總帳本');
  assert.deepEqual(
    masterView.transactions.map((t) => t.id),
    ['trip-1', 'legacy-1'],
  );
  assert.equal(masterView.totalExpense, 3280);

  const tripView = store.getMonthView('2026-12', '旅遊帳本');
  assert.deepEqual(
    tripView.transactions.map((t) => t.id),
    ['trip-1'],
  );
  assert.equal(tripView.totalExpense, 3200);

  // Backward-compatible global view when ledger is omitted
  assert.equal(store.getMonthView('2026-12').transactions.length, 2);

  // 4. Reordering custom sub-ledgers (1 <-> 2) keeps 總帳本 at index 0
  store.reorderCatalogItem('ledgers', 1, 2);
  assert.deepEqual(store.getCatalogs().ledgers, ['總帳本', '家庭帳本', '旅遊帳本']);

  // 5. Renaming custom sub-ledger cascades locally, updates activeLedger, and enqueues bulkRename
  store.renameCatalogItem('ledgers', '旅遊帳本', '日本旅費');
  assert.deepEqual(store.getCatalogs().ledgers, ['總帳本', '家庭帳本', '日本旅費']);
  assert.equal(store.getActiveLedger(), '日本旅費');
  assert.deepEqual(
    store.getMonthView('2026-12', '日本旅費').transactions.map((t) => t.id),
    ['trip-1'],
  );
  assert.ok(
    store
      .getPendingRenames()
      .some((r) => r.kind === 'ledgers' && r.oldName === '旅遊帳本' && r.newName === '日本旅費'),
  );

  // 6. Reassign trip-1 to 家庭帳本 and delete 日本旅費 sub-ledger
  store.queueEditTransaction('trip-1', {
    date: '2026-12-11',
    type: '支出',
    merchant: '新幹線',
    category: '交通',
    amount: 3200,
    paymentMethod: '信用卡',
    note: '東京',
    ledger: '家庭帳本',
  });
  assert.equal(store.getMonthView('2026-12', '日本旅費').transactions.length, 0);
  assert.equal(store.getMonthView('2026-12', '家庭帳本').transactions.length, 1);

  store.deleteCatalogItem('ledgers', '日本旅費');
  assert.deepEqual(store.getCatalogs().ledgers, ['總帳本', '家庭帳本']);

  // 7. Sync engine sends ledger in update, kind:'ledgers' in bulkRename, ledgers+legacyLedger in saveSettings, and checkLedgerUsage
  const requests = [];
  const syncEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (url, init = {}) => {
      const method = (init.method || 'GET').toUpperCase();
      if (method === 'GET') {
        requests.push({ method, url });
        if (url.includes('action=ledgerUsage')) {
          return { ok: true, json: async () => ({ ok: true, action: 'ledgerUsage', ledger: '家庭帳本', count: 1 }) };
        }
        return { ok: true, json: async () => ({ ok: true, action: 'list', transactions: [] }) };
      }
      const body = JSON.parse(init.body);
      requests.push({ method, body });
      if (body.action === 'bulkRename') {
        return { ok: true, json: async () => ({ ok: true, action: 'bulkRename', updatedCount: 1 }) };
      }
      if (body.action === 'update') {
        return { ok: true, json: async () => ({ ok: true, action: 'update', id: body.transaction.id }) };
      }
      if (body.action === 'saveSettings') {
        return { ok: true, json: async () => ({ ok: true, action: 'saveSettings', updatedAt: body.catalogs.updatedAt }) };
      }
      return { ok: true, json: async () => ({ ok: true }) };
    },
  });

  const usageRes = await syncEngine.checkLedgerUsage('家庭帳本');
  assert.equal(usageRes.ok, true);
  assert.equal(usageRes.count, 1);
  assert.ok(requests.some((r) => r.method === 'GET' && r.url.includes('action=ledgerUsage')));

  const syncRes = await syncEngine.syncPending();
  assert.equal(syncRes.ok, true);
  const renamePost = requests.find((r) => r.method === 'POST' && r.body.action === 'bulkRename');
  assert.equal(renamePost.body.kind, 'ledgers');
  assert.equal(renamePost.body.oldName, '旅遊帳本');
  assert.equal(renamePost.body.newName, '日本旅費');
  const updatePost = requests.find((r) => r.method === 'POST' && r.body.action === 'update');
  assert.equal(updatePost.body.transaction.ledger, '家庭帳本');
  const settingsPost = requests.find((r) => r.method === 'POST' && r.body.action === 'saveSettings');
  assert.deepEqual(settingsPost.body.catalogs.ledgers, ['總帳本', '家庭帳本']);
  assert.equal(settingsPost.body.catalogs.legacyLedger, '總帳本');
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
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-12T08:00:00Z',
  });
  store.addCatalogItem('ledgers', '旅遊');
  store.addCatalogItem('ledgers', '副業');
  store.setActiveLedger('旅遊');

  // Seed synced transaction in remote cache (旅遊) + pending create in queue (旅遊)
  store.applyRemoteMonth('2026-11', [
    {
      id: 'trip-cached-1',
      date: '2026-11-20',
      type: '支出',
      merchant: '新幹線',
      category: '交通',
      amount: 2800,
      paymentMethod: '信用卡',
      note: '早鳥票',
      ledger: '旅遊',
    },
  ]);
  const queuedTx = store.addTransaction({
    date: '2026-12-12',
    type: '支出',
    merchant: '溫泉旅館',
    category: '居住日用',
    amount: 4500,
    paymentMethod: '信用卡',
    note: '一泊二食',
    ledger: '旅遊',
  });

  // Deleting sub-ledger WITH records must succeed without throwing
  store.deleteCatalogItem('ledgers', '旅遊');
  assert.deepEqual(store.getCatalogs().ledgers, ['總帳本', '副業']);
  assert.equal(store.getActiveLedger(), '總帳本');

  // Local cache & pending queue items migrated to 總帳本
  const novView = store.getMonthView('2026-11', '總帳本');
  assert.equal(novView.transactions.find((t) => t.id === 'trip-cached-1').ledger, '總帳本');
  const queueItem = store.getQueue().find((q) => q.id === queuedTx.id);
  assert.equal(queueItem.ledger, '總帳本');

  // Enqueues cloud bulkRename migration to 總帳本
  assert.ok(
    store
      .getPendingRenames()
      .some((r) => r.kind === 'ledgers' && r.oldName === '旅遊' && r.newName === '總帳本'),
  );

  // Deleting an empty sub-ledger also succeeds and still enqueues migration to 總帳本 for uncached cloud months
  store.deleteCatalogItem('ledgers', '副業');
  assert.deepEqual(store.getCatalogs().ledgers, ['總帳本']);
  assert.ok(
    store
      .getPendingRenames()
      .some((r) => r.kind === 'ledgers' && r.oldName === '副業' && r.newName === '總帳本'),
  );

  // Master ledger 總帳本 still cannot be deleted
  assert.throws(() => store.deleteCatalogItem('ledgers', '總帳本'), /系統預設/);

  // Cloud safety: if bulkRename fails (e.g. old GAS returning INVALID_RENAME), saveSettings is deferred and refreshMonth keeps local migration & surfaces error
  storage.setItem(
    'sheetflow_config',
    JSON.stringify({ gasUrl: 'https://script.google.com/macros/s/demo/exec', token: 'tok' }),
  );
  const sentActions = [];
  const syncEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (url, init = {}) => {
      const method = (init.method || 'GET').toUpperCase();
      if (method === 'GET') {
        return {
          ok: true,
          json: async () => ({
            ok: true,
            action: 'list',
            transactions: [
              {
                id: 'trip-cached-1',
                date: '2026-11-20',
                type: '支出',
                merchant: '新幹線',
                category: '交通',
                amount: 2800,
                paymentMethod: '信用卡',
                note: '早鳥票',
                ledger: '旅遊',
              },
            ],
          }),
        };
      }
      const body = JSON.parse(init.body);
      sentActions.push(body.action);
      if (body.action === 'bulkRename') {
        return { ok: true, json: async () => ({ ok: false, error: 'INVALID_RENAME', message: '舊版 GAS 拒絕搬移' }) };
      }
      return { ok: true, json: async () => ({ ok: true }) };
    },
  });
  const refreshRes = await syncEngine.refreshMonth('2026-11');
  assert.equal(refreshRes.ok, false);
  assert.equal(refreshRes.error, 'INVALID_RENAME');
  assert.equal(sentActions.includes('saveSettings'), false);
  assert.equal(store.getMonthView('2026-11', '總帳本').transactions[0].ledger, '總帳本');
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

test('Slice Y: supports 0-dollar transactions for create, edit, month totals/breakdown, and GAS sync flush', async () => {
  const storage = createMemoryStorage();
  let seq = 0;
  const store = createLedgerStore({
    storage,
    clock: () => `2026-12-16T12:00:0${seq}.000Z`,
    idGenerator: () => `tx-zero-${++seq}`,
  });
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/test/exec',
    token: 'token-0',
  });

  const zeroExpense = store.addTransaction({
    date: '2026-12-16',
    type: '支出',
    merchant: '試吃',
    category: '飲食',
    amount: 0,
    paymentMethod: '現金',
    note: '免費兌換',
  });
  assert.equal(zeroExpense.amount, 0);

  const zeroIncome = store.addTransaction({
    date: '2026-12-16',
    type: '收入',
    merchant: '',
    category: '獎金',
    amount: 0,
    paymentMethod: '數位扣款',
  });
  assert.equal(zeroIncome.amount, 0);

  const paid = store.addTransaction({
    date: '2026-12-16',
    type: '支出',
    merchant: '咖啡廳',
    category: '飲食',
    amount: 120,
    paymentMethod: '現金',
  });
  const editedToZero = store.queueEditTransaction(paid.id, {
    date: '2026-12-16',
    type: '支出',
    merchant: '咖啡廳',
    category: '飲食',
    amount: 0,
    paymentMethod: '現金',
    note: '點數全額折抵',
  });
  assert.equal(editedToZero.amount, 0);

  const view = store.getMonthView('2026-12');
  assert.equal(view.transactions.length, 3);
  assert.equal(view.totalExpense, 0);
  assert.equal(view.totalIncome, 0);
  assert.equal(view.balance, 0);
  assert.deepEqual(view.expenseBreakdown, []);

  const posted = [];
  const engine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      if (opts && opts.body) posted.push(JSON.parse(opts.body));
      const body = opts && opts.body ? JSON.parse(opts.body) : {};
      if (body.action === 'update') {
        return { ok: true, json: async () => ({ ok: true, action: 'update', syncTime: '2026-12-16T12:01:00Z' }) };
      }
      if (Array.isArray(body.transactions)) {
        return {
          ok: true,
          json: async () => ({
            ok: true,
            insertedIds: body.transactions.map((x) => x.id),
            syncTime: '2026-12-16T12:01:00Z',
          }),
        };
      }
      return {
        ok: true,
        json: async () => ({
          ok: true,
          items: [
            { ...zeroExpense, id: zeroExpense.id },
            { ...zeroIncome, id: zeroIncome.id },
            { ...editedToZero, id: editedToZero.id },
          ],
          settings: store.getCatalogs(),
        }),
      };
    },
  });

  const syncRes = await engine.syncPending();
  assert.equal(syncRes.ok, true);
  assert.equal(store.getQueue().length, 0);
  assert.equal(posted[0].transactions.length, 3);
  assert.equal(posted[0].transactions.every((item) => item.amount === 0), true);

  // Editing an already-synced remote tx to 0 also syncs cleanly
  store.applyRemoteMonth('2026-12', [
    {
      id: zeroExpense.id,
      date: '2026-12-16',
      type: '支出',
      merchant: '試吃',
      category: '飲食',
      amount: 50,
      paymentMethod: '現金',
      note: '',
      ledger: '總帳本',
    },
  ]);
  store.queueEditTransaction(zeroExpense.id, {
    date: '2026-12-16',
    type: '支出',
    merchant: '試吃',
    category: '飲食',
    amount: 0,
    paymentMethod: '現金',
    note: '改為 0 元',
  });
  const editSyncRes = await engine.syncPending();
  assert.equal(editSyncRes.ok, true);
  assert.equal(posted[1].action, 'update');
  assert.equal(posted[1].transaction.amount, 0);
});

function hexToHsl(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(hex || ''));
  assert.ok(m, `Expected 6-digit hex color, got ${hex}`);
  const r = parseInt(m[1].slice(0, 2), 16) / 255;
  const g = parseInt(m[1].slice(2, 4), 16) / 255;
  const b = parseInt(m[1].slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { s, l };
}

test('Slice Z: CATEGORY_VISUALS uses Tier C soft-clear (~62%) palette', () => {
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

test('Slice AC: createSyncEngine.refreshYear syncs pending, pulls listYear, and handles offline/unconfigured/UNKNOWN_ACTION', async () => {
  const unconfStore = createLedgerStore({ storage: createMemoryStorage() });
  const unconfEngine = createSyncEngine({ store: unconfStore, isOnline: () => true });
  const unconfRes = await unconfEngine.refreshYear('2026');
  assert.equal(unconfRes.ok, false);
  assert.equal(unconfRes.unconfigured, true);
  assert.equal(unconfRes.view.year, '2026');

  const store = createLedgerStore({ storage: createMemoryStorage() });
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/AKfycbTestMock123/exec',
    token: 'secret-token-123',
  });

  const offEngine = createSyncEngine({ store, isOnline: () => false });
  const offRes = await offEngine.refreshYear('2026');
  assert.equal(offRes.ok, false);
  assert.equal(offRes.offline, true);
  assert.equal(offRes.view.year, '2026');

  // Online listYear success
  const seenUrls = [];
  const okEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (url) => {
      seenUrls.push(String(url));
      return {
        ok: true,
        json: async () => ({
          ok: true,
          action: 'listYear',
          year: '2026',
          transactions: [
            {
              id: 'yr-1',
              date: '2026-02-14',
              type: '支出',
              merchant: '全聯福利中心',
              category: '居住日用',
              amount: 880,
              paymentMethod: '儲值卡',
              ledger: '總帳本',
            },
            {
              id: 'yr-2',
              date: '2026-11-11',
              type: '支出',
              merchant: 'Momo',
              category: '個人打理',
              amount: 2100,
              paymentMethod: '信用卡',
              ledger: '總帳本',
            },
          ],
          catalogs: {
            ledgers: ['總帳本', '投資組合'],
            expenseCategories: ['飲食', '居住日用', '個人打理'],
            incomeCategories: ['薪資'],
            paymentMethods: ['現金', '信用卡', '儲值卡'],
          },
        }),
      };
    },
  });

  const okRes = await okEngine.refreshYear('2026');
  assert.equal(okRes.ok, true);
  assert.ok(seenUrls.some((u) => u.includes('action=listYear') && u.includes('year=2026')));
  assert.equal(okRes.view.transactions.length, 2);
  assert.equal(okRes.view.totalExpense, 2980);
  assert.equal(store.getCatalogs().ledgers.includes('投資組合'), true);

  // Older GAS returning UNKNOWN_ACTION degrades to OUTDATED_GAS without wiping cache
  const outdatedEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({
        ok: false,
        error: 'UNKNOWN_ACTION',
        message: '不支援的 action 參數',
      }),
    }),
  });
  const outdatedRes = await outdatedEngine.refreshYear('2026');
  assert.equal(outdatedRes.ok, false);
  assert.equal(outdatedRes.error, 'OUTDATED_GAS');
  assert.equal(outdatedRes.view.totalExpense, 2980);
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
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-18T10:00:00Z',
  });

  // 1. Empty / blank merchant yields []
  assert.deepEqual(store.getMerchantNoteSuggestions(''), []);
  assert.deepEqual(store.getMerchantNoteSuggestions('   '), []);

  // 2. Aggregated from transactions per exact merchant, ranked by 14-day freq -> recency -> total count
  store.applyRemoteMonth('2026-11', [
    {
      id: 'mn-old-1',
      date: '2026-11-10',
      type: '支出',
      merchant: '路易莎咖啡',
      category: '飲食',
      amount: 95,
      paymentMethod: '現金',
      note: '黑咖啡',
      ledger: '總帳本',
    },
    {
      id: 'mn-old-2',
      date: '2026-11-12',
      type: '支出',
      merchant: '路易莎咖啡',
      category: '飲食',
      amount: 95,
      paymentMethod: '現金',
      note: '黑咖啡',
      ledger: '總帳本',
    },
    {
      id: 'mn-other',
      date: '2026-12-17',
      type: '支出',
      merchant: '星巴克',
      category: '飲食',
      amount: 145,
      paymentMethod: '信用卡',
      note: '那堤大杯',
      ledger: '總帳本',
    },
  ]);

  store.addTransaction({
    date: '2026-12-15',
    type: '支出',
    merchant: '路易莎咖啡',
    category: '飲食',
    amount: 110,
    paymentMethod: '現金',
    note: '  小農拿鐵 無糖  ',
  });
  store.addTransaction({
    date: '2026-12-17',
    type: '支出',
    merchant: '路易莎咖啡',
    category: '飲食',
    amount: 110,
    paymentMethod: '現金',
    note: '小農拿鐵 無糖',
  });

  assert.deepEqual(store.getMerchantNoteSuggestions('路易莎咖啡'), ['小農拿鐵 無糖', '黑咖啡']);
  assert.deepEqual(store.getMerchantNoteSuggestions('星巴克'), ['那堤大杯']);

  // 3. Manual addMerchantNoteHistory validates, deduplicates, and sets dirty
  assert.throws(() => store.addMerchantNoteHistory('', '測試'), /店家/);
  assert.throws(() => store.addMerchantNoteHistory('路易莎咖啡', '   '), /備註/);
  assert.throws(() => store.addMerchantNoteHistory('路易莎咖啡', '小農拿鐵 無糖'), /已存在/);

  const longNote = '備'.repeat(230);
  store.addMerchantNoteHistory('路易莎咖啡', longNote);
  assert.equal(store.getCatalogs().dirty, true);
  const suggestionsAfterAdd = store.getMerchantNoteSuggestions('路易莎咖啡');
  assert.ok(suggestionsAfterAdd.includes('備'.repeat(200)));

  // 4. renameMerchantNoteHistory updates list and tombstones oldNote so cached tx won't resurrect it
  assert.throws(() => store.renameMerchantNoteHistory('路易莎咖啡', '黑咖啡', '   '), /備註/);
  assert.throws(() => store.renameMerchantNoteHistory('路易莎咖啡', '黑咖啡', '小農拿鐵 無糖'), /已存在/);
  store.renameMerchantNoteHistory('路易莎咖啡', '黑咖啡', '莊園美式');
  const afterRename = store.getMerchantNoteSuggestions('路易莎咖啡');
  assert.equal(afterRename.includes('黑咖啡'), false);
  assert.equal(afterRename.includes('莊園美式'), true);

  // 5. deleteMerchantNoteHistory tombstones note against cached tx, then manual add or new tx un-hides it
  store.deleteMerchantNoteHistory('路易莎咖啡', '小農拿鐵 無糖');
  assert.equal(store.getMerchantNoteSuggestions('路易莎咖啡').includes('小農拿鐵 無糖'), false);

  store.addMerchantNoteHistory('路易莎咖啡', '小農拿鐵 無糖');
  assert.equal(store.getMerchantNoteSuggestions('路易莎咖啡').includes('小農拿鐵 無糖'), true);

  store.deleteMerchantNoteHistory('路易莎咖啡', '莊園美式');
  assert.equal(store.getMerchantNoteSuggestions('路易莎咖啡').includes('莊園美式'), false);
  store.addTransaction({
    date: '2026-12-18',
    type: '支出',
    merchant: '路易莎咖啡',
    category: '飲食',
    amount: 95,
    paymentMethod: '現金',
    note: '莊園美式',
  });
  assert.equal(store.getMerchantNoteSuggestions('路易莎咖啡').includes('莊園美式'), true);

  // Re-recording deleted note via queueEditTransaction also un-hides it
  store.deleteMerchantNoteHistory('星巴克', '那堤大杯');
  assert.deepEqual(store.getMerchantNoteSuggestions('星巴克'), []);
  store.queueEditTransaction('mn-other', {
    date: '2026-12-17',
    type: '支出',
    merchant: '星巴克',
    category: '飲食',
    amount: 155,
    paymentMethod: '信用卡',
    note: '那堤大杯',
  });
  assert.deepEqual(store.getMerchantNoteSuggestions('星巴克'), ['那堤大杯']);

  // 6. renameMerchantHistory migrates merchantNotes & hiddenMerchantNotes; deleteMerchantHistory cleans them up
  store.deleteMerchantNoteHistory('路易莎咖啡', '黑咖啡');
  store.renameMerchantHistory('路易莎咖啡', 'Louisa Coffee');
  assert.equal(store.getMerchantNoteSuggestions('Louisa Coffee').includes('小農拿鐵 無糖'), true);
  assert.equal(store.getCatalogs().hiddenMerchantNotes['Louisa Coffee']?.includes('黑咖啡'), true);
  assert.equal(store.getCatalogs().merchantNotes['路易莎咖啡'], undefined);
  assert.equal(store.getCatalogs().hiddenMerchantNotes['路易莎咖啡'], undefined);

  store.deleteMerchantHistory('星巴克');
  assert.equal(store.getCatalogs().merchantNotes['星巴克'], undefined);
  assert.equal(store.getCatalogs().hiddenMerchantNotes['星巴克'], undefined);

  // 7. applyRemoteCatalogs & syncPending saveSettings round-trip
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/AKfycbTestMock123/exec',
    token: 'secret-token-123',
  });
  const postedPayloads = [];
  const engine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      const body = opts && opts.body ? JSON.parse(opts.body) : {};
      postedPayloads.push(body);
      if (body.action === 'bulkRename') {
        return { ok: true, json: async () => ({ ok: true, action: 'bulkRename', updatedRows: 1 }) };
      }
      if (body.action === 'update') {
        return { ok: true, json: async () => ({ ok: true, action: 'update', syncTime: '2026-12-18T10:01:00Z' }) };
      }
      if (body.action === 'saveSettings') {
        return { ok: true, json: async () => ({ ok: true, action: 'saveSettings', updatedAt: '2026-12-18T10:02:00Z' }) };
      }
      return {
        ok: true,
        json: async () => ({
          ok: true,
          insertedIds: Array.isArray(body.transactions) ? body.transactions.map((t) => t.id) : [],
          syncTime: '2026-12-18T10:01:00Z',
        }),
      };
    },
  });
  const syncRes = await engine.syncPending();
  assert.equal(syncRes.ok, true);
  const saveSettingsBody = postedPayloads.find((p) => p.action === 'saveSettings');
  assert.ok(saveSettingsBody, 'syncPending must post saveSettings with merchantNotes');
  assert.ok(saveSettingsBody.catalogs.merchantNotes['Louisa Coffee']?.includes('小農拿鐵 無糖'));
  assert.ok(saveSettingsBody.catalogs.hiddenMerchantNotes['Louisa Coffee']?.includes('黑咖啡'));

  // applyRemoteCatalogs merges newer remote merchantNotes and preserves local when older GAS omits keys
  store.applyRemoteCatalogs(
    {
      ledgers: ['總帳本'],
      expenseCategories: ['飲食'],
      incomeCategories: ['薪資'],
      paymentMethods: ['現金'],
      merchants: ['Louisa Coffee'],
      hiddenMerchants: [],
      merchantNotes: { 'Louisa Coffee': ['遠端新備註'] },
      hiddenMerchantNotes: { 'Louisa Coffee': ['已隱藏'] },
      updatedAt: '2026-12-18T11:00:00Z',
    },
    { force: true },
  );
  assert.deepEqual(store.getCatalogs().merchantNotes, { 'Louisa Coffee': ['遠端新備註'] });
  assert.deepEqual(store.getCatalogs().hiddenMerchantNotes, { 'Louisa Coffee': ['已隱藏'] });

  store.applyRemoteCatalogs(
    {
      ledgers: ['總帳本'],
      expenseCategories: ['飲食'],
      incomeCategories: ['薪資'],
      paymentMethods: ['現金'],
      merchants: ['Louisa Coffee'],
      hiddenMerchants: [],
      updatedAt: '2026-12-18T12:00:00Z',
    },
    { force: true },
  );
  assert.deepEqual(store.getCatalogs().merchantNotes, { 'Louisa Coffee': ['遠端新備註'] });
  assert.deepEqual(store.getCatalogs().hiddenMerchantNotes, { 'Louisa Coffee': ['已隱藏'] });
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

test('Slice AK: search matcher, multi-month local search, cloud merge, lazy cache, and syncEngine.searchCloud', async () => {
  const sample = {
    id: 's-1',
    date: '2025-11-20',
    type: '支出',
    merchant: '全聯福利中心',
    category: '居住日用',
    amount: 1280,
    paymentMethod: '儲值卡',
    note: '衛生紙與清潔劑',
    ledger: '家庭帳本',
  };

  assert.equal(matchesTransactionSearch(sample, ''), false);
  assert.equal(matchesTransactionSearch(sample, '全聯'), true);
  assert.equal(matchesTransactionSearch(sample, '全聯 清潔劑'), true);
  assert.equal(matchesTransactionSearch(sample, '全聯 不存在'), false);
  assert.equal(matchesTransactionSearch(sample, '1,280'), true);
  assert.equal(matchesTransactionSearch(sample, '$1280'), true);
  assert.equal(matchesTransactionSearch(sample, 'NT$1280'), true);
  assert.equal(matchesTransactionSearch(sample, 't1280'), false);
  assert.equal(matchesTransactionSearch(sample, '家庭帳本 儲值卡'), true);
  assert.equal(matchesTransactionSearch(sample, '2025-11'), true);

  const summary = filterAndSummarizeSearchTransactions(
    [
      sample,
      {
        id: 's-2',
        date: '2026-12-01',
        type: '收入',
        merchant: '全聯退款',
        category: '其他',
        amount: 200,
        paymentMethod: '現金',
        note: '退貨',
        ledger: '總帳本',
      },
    ],
    { query: '全聯', txType: 'all', ledger: MASTER_LEDGER_NAME },
  );
  assert.equal(summary.count, 2);
  assert.equal(summary.totalExpense, 1280);
  assert.equal(summary.totalIncome, 200);
  assert.equal(summary.balance, 200 - 1280);

  // Store local search across multiple months + queue overlay
  const store = createLedgerStore({ storage: createMemoryStorage() });
  store.addCatalogItem('ledgers', '家庭帳本');
  store.applyRemoteMonth('2025-11', [sample]);
  store.applyRemoteMonth('2026-12', [
    {
      id: 'dec-del',
      date: '2026-12-03',
      type: '支出',
      merchant: '路易莎',
      category: '飲食',
      amount: 95,
      paymentMethod: '現金',
      note: '咖啡',
      ledger: '總帳本',
    },
  ]);
  store.addTransaction({
    date: '2026-12-18',
    type: '支出',
    merchant: '路易莎',
    category: '飲食',
    amount: 120,
    paymentMethod: '現金',
    note: '小農拿鐵',
    ledger: '家庭帳本',
  });
  store.queueDeleteTransaction('dec-del');

  const localRes = store.searchLocalTransactions({ query: '路易莎', txType: '支出', ledger: '總帳本' });
  assert.equal(localRes.count, 1);
  assert.equal(localRes.transactions[0].amount, 120);

  const ledgerScopedRes = store.searchLocalTransactions({ query: '全聯', txType: '支出', ledger: '家庭帳本' });
  assert.equal(ledgerScopedRes.count, 1);
  assert.equal(ledgerScopedRes.transactions[0].id, 's-1');

  // mergeCloudSearchResults deduplicates, respects deleted tombstones, and keeps pending edits
  const merged = store.mergeCloudSearchResults(
    [
      sample,
      {
        id: 'dec-del',
        date: '2026-12-03',
        type: '支出',
        merchant: '路易莎',
        category: '飲食',
        amount: 95,
        paymentMethod: '現金',
        note: '咖啡',
        ledger: '總帳本',
      },
      {
        id: 'cloud-only-2024',
        date: '2024-05-12',
        type: '支出',
        merchant: '全聯福利中心',
        category: '飲食',
        amount: 450,
        paymentMethod: '信用卡',
        note: '鮮奶水果',
        ledger: '總帳本',
      },
    ],
    { query: '全聯', txType: '支出', ledger: '總帳本' },
  );
  assert.equal(merged.count, 2);
  assert.deepEqual(
    merged.transactions.map((t) => t.id),
    ['s-1', 'cloud-only-2024'],
  );

  // ensureRemoteTransactionCached allows editing/deleting a cloud-only search hit immediately
  const cachedHit = store.ensureRemoteTransactionCached(merged.transactions[1]);
  assert.equal(cachedHit.id, 'cloud-only-2024');
  // Calling twice does not duplicate in remote cache
  store.ensureRemoteTransactionCached(merged.transactions[1]);
  assert.equal(store.getMonthView('2024-05').transactions.length, 1);

  store.queueEditTransaction('cloud-only-2024', {
    date: '2024-05-12',
    type: '支出',
    merchant: '全聯福利中心',
    category: '飲食',
    amount: 480,
    paymentMethod: '信用卡',
    note: '鮮奶水果更正',
  });
  assert.equal(store.getMonthView('2024-05').totalExpense, 480);

  // syncEngine.searchCloud
  const unconfEngine = createSyncEngine({
    store: createLedgerStore({ storage: createMemoryStorage() }),
    isOnline: () => true,
  });
  const unconfRes = await unconfEngine.searchCloud({ query: '全聯' });
  assert.equal(unconfRes.ok, false);
  assert.equal(unconfRes.unconfigured, true);

  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/AKfycbTestMock123/exec',
    token: 'secret-token-123',
  });
  const offlineEngine = createSyncEngine({ store, isOnline: () => false });
  assert.equal((await offlineEngine.searchCloud({ query: '全聯' })).offline, true);

  let requestedUrl = '';
  const okEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (url) => {
      requestedUrl = String(url);
      return {
        ok: true,
        json: async () => ({
          ok: true,
          action: 'search',
          query: '全聯',
          totalMatched: 1,
          truncated: false,
          transactions: [
            {
              id: 'cloud-only-2024',
              date: '2024-05-12',
              type: '支出',
              merchant: '全聯福利中心',
              category: '飲食',
              amount: 450,
              paymentMethod: '信用卡',
              note: '鮮奶水果',
              ledger: '總帳本',
            },
          ],
        }),
      };
    },
  });
  const okRes = await okEngine.searchCloud({ query: '全聯', limit: 150 });
  assert.equal(okRes.ok, true);
  assert.ok(requestedUrl.includes('action=search'));
  assert.ok(requestedUrl.includes('q=%E5%85%A8%E8%81%AF'));
  assert.ok(requestedUrl.includes('limit=150'));

  const outdatedEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({ ok: false, error: 'UNKNOWN_ACTION', message: '不支援的 action 參數' }),
    }),
  });
  const outdatedRes = await outdatedEngine.searchCloud({ query: '全聯' });
  assert.equal(outdatedRes.ok, false);
  assert.equal(outdatedRes.error, 'OUTDATED_GAS');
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

test('Slice AO: recurring rules CRUD, idempotent auto-generation, delete-skip + undo, cascade, and GAS sync', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({
    storage,
    clock: () => '2026-12-19T06:00:00Z',
    idGenerator: (() => {
      let seq = 0;
      return () => `rule_${++seq}`;
    })(),
  });

  // 1. Add validation + CRUD
  assert.throws(() => store.addRecurringRule({ amount: 0, category: '飲食', frequency: 'monthly', dayOfMonth: 5 }), /金額/);
  const rule = store.addRecurringRule({
    type: '支出',
    amount: 15000,
    category: '居住日用',
    paymentMethod: '現金',
    ledger: '總帳本',
    merchant: '房東',
    note: '房租',
    frequency: 'monthly',
    dayOfMonth: 5,
    startDate: '2026-11-01',
    enabled: true,
  });
  assert.equal(rule.id, 'rule_1');
  assert.equal(store.getRecurringRules().length, 1);
  assert.equal(store.getCatalogs().dirty, true);

  // 2. Auto-generation is idempotent and respects remoteCache
  store.applyRemoteMonth('2026-11', [
    {
      id: 'rec_rule_1_2026-11',
      date: '2026-11-05',
      type: '支出',
      merchant: '房東',
      category: '居住日用',
      amount: 15000,
      paymentMethod: '現金',
      note: '房租',
      ledger: '總帳本',
    },
  ]);

  const createdFirst = store.applyDueRecurringRules('2026-12-19');
  assert.equal(createdFirst.length, 1);
  assert.equal(createdFirst[0].id, 'rec_rule_1_2026-12');
  assert.equal(createdFirst[0].date, '2026-12-05');
  assert.equal(createdFirst[0].amount, 15000);

  // Calling again creates 0 duplicates
  assert.equal(store.applyDueRecurringRules('2026-12-19').length, 0);

  // 3. Deleting a generated tx records skippedRecurringIds so it is NOT re-created; undo removes skip
  store.queueDeleteTransaction('rec_rule_1_2026-12');
  assert.ok(store.getCatalogs().skippedRecurringIds.includes('rec_rule_1_2026-12'));
  assert.equal(store.applyDueRecurringRules('2026-12-19').length, 0);

  store.restoreQueueItem({
    id: 'rec_rule_1_2026-12',
    op: 'create',
    date: '2026-12-05',
    type: '支出',
    merchant: '房東',
    category: '居住日用',
    amount: 15000,
    paymentMethod: '現金',
    note: '房租',
    ledger: '總帳本',
  });
  assert.equal(store.getCatalogs().skippedRecurringIds.includes('rec_rule_1_2026-12'), false);

  // Deleting the remote-cached November generated tx also marks it skipped, and discardQueueItem unskips
  store.queueDeleteTransaction('rec_rule_1_2026-11');
  assert.ok(store.getCatalogs().skippedRecurringIds.includes('rec_rule_1_2026-11'));
  store.discardQueueItem('rec_rule_1_2026-11');
  assert.equal(store.getCatalogs().skippedRecurringIds.includes('rec_rule_1_2026-11'), false);

  // 4. Updating / pausing / deleting a rule never alters past generated txs
  store.updateRecurringRule('rule_1', { amount: 16000, merchant: '王房東' });
  assert.equal(store.getMonthView('2026-12').transactions.find((t) => t.id === 'rec_rule_1_2026-12').amount, 15000);
  store.toggleRecurringRule('rule_1', false);
  assert.equal(store.getRecurringRules()[0].enabled, false);
  store.toggleRecurringRule('rule_1', true);
  assert.equal(store.getRecurringRules()[0].enabled, true);

  // Yearly rules clamp dayOfMonth to the month's maximum (April -> 30, Feb -> 29)
  const aprilYearly = store.addRecurringRule({
    type: '支出',
    amount: 5000,
    category: '固定與其他',
    paymentMethod: '現金',
    ledger: '總帳本',
    merchant: '牌照稅',
    frequency: 'yearly',
    monthOfYear: 4,
    dayOfMonth: 31,
  });
  assert.equal(aprilYearly.dayOfMonth, 30);
  const febYearly = store.addRecurringRule({
    type: '支出',
    amount: 3000,
    category: '固定與其他',
    paymentMethod: '現金',
    ledger: '總帳本',
    merchant: '保險',
    frequency: 'yearly',
    monthOfYear: 2,
    dayOfMonth: 31,
  });
  assert.equal(febYearly.dayOfMonth, 29);
  store.deleteRecurringRule(aprilYearly.id);
  store.deleteRecurringRule(febYearly.id);

  // 5. Catalog rename & sub-ledger deletion cascade to recurringRules
  store.addCatalogItem('ledgers', '租屋帳本');
  const subRule = store.addRecurringRule({
    type: '支出',
    amount: 599,
    category: '居住日用',
    paymentMethod: '信用卡',
    ledger: '租屋帳本',
    merchant: '中華電信',
    note: '網路',
    frequency: 'monthly',
    dayOfMonth: 25,
    startDate: '2026-12-19',
    enabled: true,
  });
  store.renameCatalogItem('expenseCategories', '居住日用', '居家');
  store.renameCatalogItem('paymentMethods', '信用卡', '刷卡');
  store.renameMerchantHistory('中華電信', 'CHT');
  store.deleteCatalogItem('ledgers', '租屋帳本');
  const updatedSub = store.getRecurringRules().find((r) => r.id === subRule.id);
  assert.equal(updatedSub.category, '居家');
  assert.equal(updatedSub.paymentMethod, '刷卡');
  assert.equal(updatedSub.merchant, 'CHT');
  assert.equal(updatedSub.ledger, '總帳本');

  // Delete rule preserves past generated tx
  store.deleteRecurringRule('rule_1');
  assert.equal(store.getRecurringRules().some((r) => r.id === 'rule_1'), false);
  assert.equal(store.getMonthView('2026-12').transactions.some((t) => t.id === 'rec_rule_1_2026-12'), true);

  // 6. GAS saveSettings & applyRemoteCatalogs round-trip
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/AKfycbTestMock123/exec',
    token: 'secret-token-123',
  });
  const posted = [];
  const engine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      const body = opts && opts.body ? JSON.parse(opts.body) : {};
      posted.push(body);
      if (body.action === 'bulkRename') {
        return { ok: true, json: async () => ({ ok: true, action: 'bulkRename', updatedRows: 1 }) };
      }
      if (body.action === 'saveSettings') {
        return { ok: true, json: async () => ({ ok: true, action: 'saveSettings', updatedAt: '2026-12-19T06:01:00Z' }) };
      }
      return {
        ok: true,
        json: async () => ({
          ok: true,
          insertedIds: Array.isArray(body.transactions) ? body.transactions.map((t) => t.id) : [],
          syncTime: '2026-12-19T06:01:00Z',
        }),
      };
    },
  });
  const syncRes = await engine.syncPending();
  assert.equal(syncRes.ok, true);
  const saveBody = posted.find((p) => p.action === 'saveSettings');
  assert.ok(saveBody);
  assert.equal(saveBody.catalogs.recurringRules.length, 1);
  assert.equal(saveBody.catalogs.recurringRules[0].merchant, 'CHT');
  assert.ok(Array.isArray(saveBody.catalogs.skippedRecurringIds));

  // Older GAS omitting recurringRules preserves local rules
  store.applyRemoteCatalogs(
    {
      ledgers: ['總帳本'],
      expenseCategories: ['居家'],
      incomeCategories: ['薪資'],
      paymentMethods: ['現金', '刷卡'],
      updatedAt: '2026-12-19T07:00:00Z',
    },
    { force: true },
  );
  assert.equal(store.getRecurringRules().length, 1);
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

test('Slice AR: budget model, per-ledger CRUD, cascade, GAS sync, and 3-tab swipe/droplet math', async () => {
  // 1. Explicit total vs auto-sum fallback, severity levels, daily allowance, and sorting
  const model = computeBudgetModel({
    month: '2026-12',
    ledger: '總帳本',
    budgetConfig: {
      monthlyTotal: 0, // omit explicit total -> auto-sum categories (3000 + 2000 + 1000 = 6000)
      categories: { 飲食: 3000, 交通: 2000, 個人打理: 1000 },
    },
    expenseCategories: ['飲食', '交通', '個人打理', '居住日用'],
    transactions: [
      { id: 't1', date: '2026-12-01', type: '支出', category: '個人打理', amount: 1200 }, // 120% over
      { id: 't2', date: '2026-12-02', type: '支出', category: '飲食', amount: 2550 }, // 85% warn
      { id: 't3', date: '2026-12-03', type: '支出', category: '交通', amount: 500 }, // 25% ok
      { id: 't4', date: '2026-12-04', type: '支出', category: '居住日用', amount: 800 }, // unbudgeted
      { id: 't5', date: '2026-12-05', type: '收入', category: '薪資', amount: 30000 }, // income ignored
    ],
    todayIso: '2026-12-19',
  });
  assert.equal(model.hasBudget, true);
  assert.equal(model.totalLimit, 6000);
  assert.equal(model.totalSource, 'sum');
  assert.equal(model.totalSpent, 5050);
  assert.equal(model.remaining, 950);
  assert.equal(model.pct, 84);
  assert.equal(model.severity, 'warn');
  assert.equal(model.isCurrentMonth, true);
  assert.equal(model.remainingDays, 13); // 31 - 19 + 1
  assert.equal(model.dailyAllowance, Math.floor(950 / 13));
  assert.deepEqual(
    model.categories.map((c) => c.category),
    ['個人打理', '飲食', '交通', '居住日用'],
  );
  assert.equal(model.categories[0].severity, 'over');
  assert.equal(model.categories[1].severity, 'warn');
  assert.equal(model.categories[2].severity, 'ok');
  assert.equal(model.categories[3].hasLimit, false);

  // Explicit monthlyTotal overrides auto-sum
  const explicit = computeBudgetModel({
    month: '2026-11',
    ledger: '總帳本',
    budgetConfig: { monthlyTotal: 10000, categories: { 飲食: 3000 } },
    expenseCategories: ['飲食'],
    transactions: [{ id: 't1', date: '2026-11-10', type: '支出', category: '飲食', amount: 2000 }],
    todayIso: '2026-12-19',
  });
  assert.equal(explicit.totalLimit, 10000);
  assert.equal(explicit.totalSource, 'explicit');
  assert.equal(explicit.isCurrentMonth, false);
  assert.equal(explicit.remainingDays, 0);
  assert.equal(explicit.severity, 'ok');

  // 2. Store per-ledger isolation, rename cascade, delete cleanup, and GAS sync
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-19T08:00:00Z' });
  store.addCatalogItem('ledgers', '旅遊');
  store.saveLedgerBudget('總帳本', { monthlyTotal: 15000, categories: { 飲食: 6000 } }, '2026-12');
  store.saveLedgerBudget('旅遊', { monthlyTotal: 8000, categories: { 交通: 3000 } }, '2026-12');
  assert.equal(store.getLedgerBudget('總帳本', '2026-12').monthlyTotal, 15000);
  assert.equal(store.getLedgerBudget('旅遊', '2026-12').monthlyTotal, 8000);

  // Category rename cascades into all ledger budgets
  store.renameCatalogItem('expenseCategories', '飲食', '餐飲');
  assert.equal(store.getLedgerBudget('總帳本', '2026-12').categories['飲食'], undefined);
  assert.equal(store.getLedgerBudget('總帳本', '2026-12').categories['餐飲'], 6000);

  // Ledger rename cascades budget key
  store.renameCatalogItem('ledgers', '旅遊', '出國');
  assert.equal(store.getLedgerBudget('旅遊', '2026-12').monthlyTotal, 0);
  assert.equal(store.getLedgerBudget('出國', '2026-12').monthlyTotal, 8000);

  // Ledger delete cleans up its budget
  store.deleteCatalogItem('ledgers', '出國');
  assert.equal(store.getCatalogs().budgets['出國'], undefined);

  // GAS saveSettings sync includes budgets; older GAS omitting budgets preserves local
  const posted = [];
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/AKfycbTest123/exec',
    token: 'secret-token',
  });
  const engine = createSyncEngine({
    store,
    fetchImpl: async (_url, init) => {
      const body = JSON.parse(init.body);
      posted.push(body);
      if (body.action === 'bulkRename') {
        return { ok: true, json: async () => ({ ok: true, action: 'bulkRename', updatedRows: 0 }) };
      }
      return { ok: true, json: async () => ({ ok: true, action: 'saveSettings', updatedAt: '2026-12-19T08:05:00Z' }) };
    },
  });
  const res = await engine.syncPending();
  assert.equal(res.ok, true);
  const saveBody = posted.find((p) => p.action === 'saveSettings');
  assert.ok(saveBody);
  assert.equal(saveBody.catalogs.budgets['總帳本'].months['2026-12'].monthlyTotal, 15000);

  store.applyRemoteCatalogs(
    {
      ledgers: ['總帳本'],
      expenseCategories: ['餐飲'],
      incomeCategories: ['薪資'],
      paymentMethods: ['現金'],
      updatedAt: '2026-12-19T09:00:00Z',
    },
    { force: true },
  );
  assert.equal(store.getLedgerBudget('總帳本', '2026-12').monthlyTotal, 15000);

  store.clearLedgerBudget('總帳本', '2026-12');
  assert.equal(store.getLedgerBudget('總帳本', '2026-12').monthlyTotal, 0);

  // 3. 3-tab swipe & droplet math
  assert.equal(computeSwipeTargetPage({ currentPage: 0, deltaX: -120, viewportWidth: 390, pageCount: 3 }), 1);
  assert.equal(computeSwipeTargetPage({ currentPage: 1, deltaX: -120, viewportWidth: 390, pageCount: 3 }), 2);
  assert.equal(computeSwipeTargetPage({ currentPage: 2, deltaX: -120, viewportWidth: 390, pageCount: 3 }), 2);
  assert.equal(computeSwipeTargetPage({ currentPage: 2, deltaX: 120, viewportWidth: 390, pageCount: 3 }), 1);
  assert.equal(computeSwipeTargetPage({ currentPage: 1, deltaX: 120, viewportWidth: 390, pageCount: 3 }), 0);

  const d3 = computeDropletVisualState({ x: 2, swell: 0, trackW: 260, trackH: 58, tabCount: 3 });
  assert.ok(Math.abs(d3.curW - (260 - 8) / 3) < 0.01);
  assert.ok(d3.lensLeft > 165);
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
    paymentMethod: '信用卡',
    merchant: '星巴克',
    note: '大杯那堤',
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
    paymentMethod: '信用卡',
    type: '支出',
  });
  assert.deepEqual(store.getLatestMerchantDefaults('全聯', { type: '收入' }), {
    category: '獎金',
    paymentMethod: '數位扣款',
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

test('Slice BB: batchMutations single-request sync, legacy GAS fallback, and queue display sort', async () => {
  assert.equal(MAX_CREATE_BATCH_SIZE, 50);
  assert.equal(MAX_MUTATION_BATCH_SIZE, 50);

  // Queue display sort: failed first, then date/createdAt descending
  const sorted = sortSyncQueueForDisplay([
    { id: 'p1', syncStatus: 'pending', date: '2026-12-20', createdAt: '2026-12-20T01:00:00Z' },
    { id: 'f1', syncStatus: 'failed', date: '2026-12-10', createdAt: '2026-12-10T01:00:00Z' },
    { id: 'p2', syncStatus: 'pending', date: '2026-12-21', createdAt: '2026-12-21T02:00:00Z' },
    { id: 'f2', syncStatus: 'failed', date: '2026-12-15', createdAt: '2026-12-15T01:00:00Z' },
  ]);
  assert.deepEqual(sorted.map((x) => x.id), ['f2', 'f1', 'p2', 'p1']);

  // Single batchMutations POST handles multiple updates + deletes
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-21T15:00:00Z' });
  store.saveConfig({ gasUrl: 'https://script.google.com/macros/s/demo/exec', token: 'tok-xyz' });
  store.applyRemoteMonth('2026-12', [
    { id: 'u1', date: '2026-12-01', type: '支出', category: '飲食', amount: 100, paymentMethod: '現金', note: '' },
    { id: 'u2', date: '2026-12-02', type: '支出', category: '交通', amount: 50, paymentMethod: '現金', note: '' },
    { id: 'd1', date: '2026-12-03', type: '支出', category: '飲食', amount: 80, paymentMethod: '現金', note: '' },
    { id: 'd2', date: '2026-12-04', type: '支出', category: '飲食', amount: 60, paymentMethod: '現金', note: '' },
  ]);
  store.queueEditTransaction('u1', { date: '2026-12-01', type: '支出', category: '飲食', amount: 120, paymentMethod: '現金', note: 'a' });
  store.queueEditTransaction('u2', { date: '2026-12-02', type: '支出', category: '交通', amount: 70, paymentMethod: '現金', note: 'b' });
  store.queueDeleteTransaction('d1');
  store.queueDeleteTransaction('d2');

  const calls = [];
  const engine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      const body = JSON.parse(opts.body);
      calls.push(body);
      return {
        ok: true,
        json: async () => ({
          ok: true,
          action: 'batchMutations',
          updatedIds: ['u1'],
          notFoundUpdateIds: ['u2'],
          deletedIds: ['d1'],
          notFoundDeleteIds: ['d2'],
        }),
      };
    },
  });
  const res = await engine.syncPending();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].action, 'batchMutations');
  assert.equal(calls[0].updates.length, 2);
  assert.equal(calls[0].deleteIds.length, 2);
  assert.equal(res.syncedCount, 3);
  const remQueue = store.getQueue();
  assert.equal(remQueue.length, 1);
  assert.equal(remQueue[0].id, 'u2');
  assert.equal(remQueue[0].syncStatus, 'failed');

  // Legacy GAS fallback when action !== 'batchMutations'
  const legStorage = createMemoryStorage();
  const legStore = createLedgerStore({ storage: legStorage, clock: () => '2026-12-21T15:00:00Z' });
  legStore.saveConfig({ gasUrl: 'https://script.google.com/macros/s/demo/exec', token: 'tok-xyz' });
  legStore.applyRemoteMonth('2026-12', [
    { id: 'lu1', date: '2026-12-01', type: '支出', category: '飲食', amount: 100, paymentMethod: '現金', note: '' },
    { id: 'ld1', date: '2026-12-02', type: '支出', category: '飲食', amount: 80, paymentMethod: '現金', note: '' },
  ]);
  legStore.queueEditTransaction('lu1', { date: '2026-12-01', type: '支出', category: '飲食', amount: 150, paymentMethod: '現金', note: '' });
  legStore.queueDeleteTransaction('ld1');

  const legCalls = [];
  const legEngine = createSyncEngine({
    store: legStore,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      const body = JSON.parse(opts.body);
      legCalls.push(body.action);
      if (body.action === 'batchMutations') {
        return { ok: true, json: async () => ({ ok: true, insertedIds: [], duplicateIds: [] }) };
      }
      return { ok: true, json: async () => ({ ok: true, action: body.action, id: body.id || body.transaction?.id }) };
    },
  });
  const legRes = await legEngine.syncPending();
  assert.equal(legRes.ok, true);
  assert.deepEqual(legCalls, ['batchMutations', 'update', 'delete']);
  assert.equal(legStore.getQueue().length, 0);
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
  assert.equal(summary[0].tag, '#日本旅遊');
  assert.equal(summary[0].count, 2);
  assert.equal(summary[0].totalExpense, 2000);
  assert.equal(summary[1].tag, '#公司報帳');
  assert.equal(summary[1].totalExpense, 500);
  assert.equal(summary[1].totalIncome, 500);

  const filtered = filterAnalyticsTransactions(txs, {
    txType: '支出',
    selectedTag: '#日本旅遊',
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
  assert.equal(model.tagSummary[0].tag, '#日本旅遊');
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

test('Slice BK: U8 resolveDefaultCreateDate and P4 backoff + coalesced follow-up sync', async () => {
  assert.equal(resolveDefaultCreateDate('2026-12', '2026-12-24'), '2026-12-24');
  assert.equal(resolveDefaultCreateDate('2026-11', '2026-12-24'), '2026-11-30');
  assert.equal(resolveDefaultCreateDate('2026-02', '2026-12-24'), '2026-02-28');
  assert.equal(resolveDefaultCreateDate('2024-02', '2026-12-24'), '2024-02-29');
  assert.equal(resolveDefaultCreateDate('2027-01', '2026-12-24'), '2027-01-01');
  assert.equal(resolveDefaultCreateDate('', '2026-12-24'), '2026-12-24');

  assert.equal(computeBackoffDelayMs(0), 5000);
  assert.equal(computeBackoffDelayMs(1), 15000);
  assert.equal(computeBackoffDelayMs(2), 45000);
  assert.equal(computeBackoffDelayMs(3), null);

  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/AKfycbTest123456789/exec',
    token: 'secret-token',
  });

  const tx1 = store.addTransaction({
    date: '2026-12-24',
    type: '支出',
    category: '飲食',
    amount: 100,
    paymentMethod: '現金',
    note: 'first',
  });

  let releaseFirstFetch;
  let fetchCount = 0;
  const firstFetchGate = new Promise((resolve) => {
    releaseFirstFetch = resolve;
  });

  const syncEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      fetchCount += 1;
      const body = JSON.parse(opts.body);
      if (fetchCount === 1) {
        await firstFetchGate;
      }
      const insertedIds = (body.transactions || []).map((t) => t.id);
      const payload = {
        ok: true,
        insertedIds,
        syncedAt: '2026-12-24T00:00:00.000Z',
      };
      return {
        ok: true,
        status: 200,
        async text() {
          return JSON.stringify(payload);
        },
        async json() {
          return payload;
        },
      };
    },
  });

  const p1 = syncEngine.syncPending();
  // Enqueue tx2 while tx1 is mid-flight and trigger a concurrent syncPending()
  await Promise.resolve();
  const tx2 = store.addTransaction({
    date: '2026-12-24',
    type: '支出',
    category: '飲食',
    amount: 200,
    paymentMethod: '現金',
    note: 'second',
  });
  const p2 = syncEngine.syncPending();
  assert.equal(p1, p2);
  releaseFirstFetch();

  const res = await p1;
  assert.equal(res.ok, true);
  assert.equal(res.syncedCount, 2);
  assert.equal(fetchCount, 2);
  assert.equal(store.getQueue().length, 0);
  assert.ok(tx1.id && tx2.id);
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
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/test123/exec',
    token: 'tok-123',
  });
  const created = store.addTransaction({
    date: '2026-12-23',
    type: '支出',
    category: '飲食',
    amount: 100,
    paymentMethod: '現金',
    merchant: '全聯',
    note: '原價',
    ledger: MASTER_LEDGER_NAME,
  });

  const bodies = [];
  const syncEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      const body = JSON.parse(opts.body);
      bodies.push(body);
      if (bodies.length === 1) {
        // Simulate local edit while create POST is in flight
        assert.equal('_rev' in body.transactions[0], false);
        assert.equal('_everSent' in body.transactions[0], false);
        store.queueEditTransaction(created.id, {
          date: '2026-12-23',
          type: '支出',
          category: '飲食',
          amount: 250,
          paymentMethod: '現金',
          merchant: '全聯',
          note: '修改後',
          ledger: MASTER_LEDGER_NAME,
        });
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ ok: true, insertedIds: [created.id], duplicateIds: [] }),
        };
      }
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ ok: true, action: 'update' }),
      };
    },
  });

  const res = await syncEngine.syncPending();
  assert.equal(res.ok, true);
  assert.equal(store.getQueue().length, 0);
  assert.equal(bodies.length, 2);
  assert.equal(bodies[1].action, 'update');
  assert.equal(bodies[1].transaction.amount, 250);
  assert.equal(bodies[1].transaction.note, '修改後');
});

test('P1/P2: deleting unsent create discards, deleting _everSent create queues delete, and in-flight update delete survives', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/test123/exec',
    token: 'tok-123',
  });

  // Unsent create + delete discards
  const unsent = store.addTransaction({
    date: '2026-12-23',
    type: '支出',
    category: '飲食',
    amount: 50,
    paymentMethod: '現金',
    merchant: '早餐店',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });
  assert.equal(store.queueDeleteTransaction(unsent.id).coalesced, 'discarded');
  assert.equal(store.getQueue().length, 0);

  // _everSent create + delete converts to delete
  const sent = store.addTransaction({
    date: '2026-12-23',
    type: '支出',
    category: '飲食',
    amount: 80,
    paymentMethod: '現金',
    merchant: '便當店',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });
  store.markQueueInFlight([sent.id]);
  assert.equal(store.queueDeleteTransaction(sent.id).coalesced, 'delete');
  assert.equal(store.getQueue()[0].op, 'delete');
  store.discardQueueItem(sent.id);

  // Delete during in-flight update does not drop delete
  store.applyRemoteMonth('2026-12', [
    { id: 'tx-upd', date: '2026-12-20', type: '支出', category: '飲食', amount: 120, paymentMethod: '現金', note: '', merchant: '咖啡' },
  ]);
  store.queueEditTransaction('tx-upd', {
    date: '2026-12-20',
    type: '支出',
    category: '飲食',
    amount: 150,
    paymentMethod: '現金',
    note: '加大',
    merchant: '咖啡',
    ledger: MASTER_LEDGER_NAME,
  });
  const syncEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async () => {
      store.queueDeleteTransaction('tx-upd');
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ ok: true, action: 'update' }),
      };
    },
  });
  await syncEngine.syncPending();
  assert.equal(store.getQueue().length, 1);
  assert.equal(store.getQueue()[0].op, 'delete');
});

test('P1/P2: holdUntil blocks syncPending until released', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/test123/exec',
    token: 'tok-123',
  });
  const tx = store.addTransaction(
    {
      date: '2026-12-23',
      type: '支出',
      category: '飲食',
      amount: 99,
      paymentMethod: '現金',
      merchant: '手搖',
      note: '',
      ledger: MASTER_LEDGER_NAME,
    },
    { holdUntil: Date.now() + 60000 },
  );

  let fetchCalls = 0;
  const syncEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async () => {
      fetchCalls += 1;
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ ok: true, insertedIds: [tx.id], duplicateIds: [] }),
      };
    },
  });

  const heldRes = await syncEngine.syncPending();
  assert.equal(heldRes.skipped, true);
  assert.equal(fetchCalls, 0);

  store.releaseQueueHold([tx.id]);
  const flushedRes = await syncEngine.syncPending();
  assert.equal(flushedRes.ok, true);
  assert.equal(fetchCalls, 1);
  assert.equal(store.getQueue().length, 0);
});

test('P1/P2: syncSettings includes categoryVisuals, retryable errors propagate, deletes chunk at 20, and searchCloud aborts cleanly', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/test123/exec',
    token: 'tok-123',
  });
  store.setCategoryVisual('飲食', { icon: 'coffee', color: '2' });

  let capturedSettings = null;
  const settingsEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      capturedSettings = JSON.parse(opts.body);
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ ok: true, action: 'saveSettings', updatedAt: '2026-12-23T00:00:00Z' }),
      };
    },
  });
  const setRes = await settingsEngine.syncSettings();
  assert.equal(setRes.ok, true);
  assert.deepEqual(capturedSettings.catalogs.categoryVisuals, { 飲食: { icon: 'coffee', color: '2' } });

  // LOCK_TIMEOUT & HTTP 503 return retryable: true
  const lockEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ ok: false, error: 'LOCK_TIMEOUT', message: 'busy' }),
    }),
  });
  assert.equal((await lockEngine.syncSettings()).retryable, true);

  const err503Engine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async () => ({ ok: false, status: 503, text: async () => 'unavailable' }),
  });
  assert.equal((await err503Engine.syncSettings()).retryable, true);

  // Body read timeout aborts cleanly
  const timeoutEngine = createSyncEngine({
    store,
    isOnline: () => true,
    timeoutMs: 25,
    fetchImpl: async (_url, opts) => ({
      ok: true,
      status: 200,
      text: () =>
        new Promise((_, reject) => {
          opts.signal.addEventListener('abort', () => {
            const err = new Error('aborted');
            err.name = 'AbortError';
            reject(err);
          });
        }),
    }),
  });
  const timeoutRes = await timeoutEngine.syncSettings();
  assert.equal(timeoutRes.offline, true);
  assert.equal(timeoutRes.retryable, true);

  // Deletes chunk at 20 while MAX_MUTATION_BATCH_SIZE remains 50
  assert.equal(MAX_MUTATION_BATCH_SIZE, 50);
  const remoteRows = Array.from({ length: 25 }, (_, i) => ({
    id: `del-${i}`,
    date: '2026-12-10',
    type: '支出',
    category: '飲食',
    amount: 10,
    paymentMethod: '現金',
    note: '',
    merchant: 'M',
  }));
  store.applyRemoteMonth('2026-12', remoteRows);
  for (const r of remoteRows) store.queueDeleteTransaction(r.id);
  const deleteChunkSizes = [];
  const delEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      const body = JSON.parse(opts.body);
      deleteChunkSizes.push(body.deleteIds.length);
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ ok: true, action: 'batchMutations', deletedIds: body.deleteIds }),
      };
    },
  });
  const delRes = await delEngine.syncPending();
  assert.equal(delRes.ok, true);
  assert.deepEqual(deleteChunkSizes, [20, 5]);

  // searchCloud abort signal
  const abortCtrl = new AbortController();
  const searchEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) =>
      new Promise((_, reject) => {
        opts.signal.addEventListener('abort', () => {
          const err = new Error('aborted');
          err.name = 'AbortError';
          reject(err);
        });
      }),
  });
  const searchPromise = searchEngine.searchCloud({ query: '咖啡', signal: abortCtrl.signal });
  abortCtrl.abort();
  const searchRes = await searchPromise;
  assert.equal(searchRes.aborted, true);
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

test('Wave 2 (P1+P2): syncSettings sends baseUpdatedAt and auto-loads remote on SETTINGS_CONFLICT', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T10:00:00Z' });
  store.saveConfig({ gasUrl: 'https://script.google.com/macros/s/abc/exec', token: 'secret' });
  store.applyRemoteCatalogs({
    ledgers: [MASTER_LEDGER_NAME],
    expenseCategories: ['飲食', '交通'],
    incomeCategories: ['薪資'],
    paymentMethods: ['現金'],
    merchants: [],
    hiddenMerchants: [],
    updatedAt: '2026-12-25T09:00:00Z',
  });
  store.addCatalogItem('expenseCategories', '咖啡');
  const sentPayloads = [];
  const syncEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      sentPayloads.push(JSON.parse(opts.body));
      return {
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            ok: false,
            error: 'SETTINGS_CONFLICT',
            serverUpdatedAt: '2026-12-25T11:00:00Z',
            catalogs: {
              ledgers: [MASTER_LEDGER_NAME],
              expenseCategories: ['飲食', '旅遊'],
              incomeCategories: ['薪資'],
              paymentMethods: ['現金'],
              merchants: [],
              hiddenMerchants: [],
              updatedAt: '2026-12-25T11:00:00Z',
            },
          }),
      };
    },
  });
  const res = await syncEngine.syncSettings();
  assert.equal(sentPayloads[0].baseUpdatedAt, '2026-12-25T09:00:00Z');
  assert.equal(res.error, 'SETTINGS_CONFLICT');
  assert.equal(res.conflictResolved, true);
  assert.deepEqual(store.getCatalogs().expenseCategories, ['飲食', '旅遊']);
  assert.equal(store.getCatalogs().dirty, false);
  assert.equal(store.getCatalogs().syncedUpdatedAt, '2026-12-25T11:00:00Z');
});

test('Wave 2 (P2): failed pendingRename is marked failed and no longer blocks syncSettings', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2026-12-25T10:00:00Z' });
  store.saveConfig({ gasUrl: 'https://script.google.com/macros/s/abc/exec', token: 'secret' });
  store.renameCatalogItem('expenseCategories', '飲食', '餐飲');
  const actions = [];
  const syncEngine = createSyncEngine({
    store,
    isOnline: () => true,
    fetchImpl: async (_url, opts) => {
      const body = JSON.parse(opts.body);
      actions.push(body.action);
      if (body.action === 'bulkRename') {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({ ok: false, error: 'INVALID_RENAME', message: '測試錯誤' }),
        };
      }
      if (body.action === 'saveSettings') {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({ ok: true, action: 'saveSettings', updatedAt: '2026-12-25T10:00:00Z' }),
        };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true }) };
    },
  });
  const res = await syncEngine.syncPending();
  assert.equal(res.ok, false);
  assert.equal(res.error, 'INVALID_RENAME');
  assert.deepEqual(actions, ['bulkRename', 'saveSettings']);
  const renames = store.getPendingRenames();
  assert.equal(renames.length, 1);
  assert.equal(renames[0].status, 'failed');
  assert.equal(renames[0].lastError, '測試錯誤');
  assert.equal(store.getCatalogs().dirty, false);

  store.retryPendingRename(renames[0].id);
  assert.equal(store.getPendingRenames()[0].status, 'pending');
  store.removePendingRename(renames[0].id);
  assert.equal(store.getPendingRenames().length, 0);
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
  assert.equal(state.editorBudgetBase?.key, `${MASTER_LEDGER_NAME}|2026-12|運動娛樂|`);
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

  // Summary index reflects session-cached month tag
  assert.ok(store.getAllNoteTagsSummary().some((t) => t.tag === '#舊標籤'));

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
  assert.ok(store.getAllNoteTagsSummary().some((t) => t.tag === '#新標籤'));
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

test('v0.16.2.0 (Apple Pay auto-record): buildShortcutAutoPostTemplate and GAS auto-ID/date/amount/category logic', async () => {
  const vm = await import('node:vm');
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { buildShortcutAutoPostTemplate } = await import('../src/domain.js');

  // 1. Frontend JSON template uses placeholder token and normalizes ledger
  const tplRaw = buildShortcutAutoPostTemplate({ ledger: '旅遊帳本', paymentMethod: '信用卡' });
  const tplObj = JSON.parse(tplRaw);
  assert.equal(tplObj.token, '貼上你的 GAS 密鑰');
  assert.equal(tplObj.transaction.category, 'auto');
  assert.equal(tplObj.transaction.amount, '[數量]');
  assert.equal(tplObj.transaction.merchant, '[商家]');
  assert.equal(tplObj.transaction.paymentMethod, '信用卡');
  assert.equal(tplObj.transaction.ledger, '旅遊帳本');

  // 2. Evaluate gas/Code.gs helper functions in isolated vm sandbox
  const gsCode = fs.readFileSync(new URL('../gas/Code.gs', import.meta.url), 'utf8');
  const sandbox = {
    Utilities: {
      formatDate: (_d, _tz, fmt) => (fmt === 'yyyy-MM-dd' ? '2026-12-26' : '20261226103000'),
      newBlob: (s) => ({ getBytes: () => Buffer.from(String(s), 'utf8') }),
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(gsCode, sandbox);

  // parseNonNegativeAmount_ cleans NT$, $, TWD, commas, whitespace, and rejects negatives/NaN
  assert.equal(sandbox.parseNonNegativeAmount_(120), 120);
  assert.equal(sandbox.parseNonNegativeAmount_('NT$ 1,250'), 1250);
  assert.equal(sandbox.parseNonNegativeAmount_('$350.4'), 350);
  assert.equal(sandbox.parseNonNegativeAmount_('TWD 89.6'), 90);
  assert.equal(sandbox.parseNonNegativeAmount_('0'), 0);
  assert.equal(sandbox.parseNonNegativeAmount_('-50'), -1);
  assert.equal(sandbox.parseNonNegativeAmount_('NT$ '), -1);
  assert.equal(sandbox.parseNonNegativeAmount_('abc'), -1);

  // generateAutoTransactionId_ & normalizeTransactionDate_
  const autoId = sandbox.generateAutoTransactionId_('Asia/Taipei', 2);
  assert.match(autoId, /^ap_20261226103000_2_\d{4}$/);
  assert.equal(sandbox.normalizeTransactionDate_('', 'Asia/Taipei'), '2026-12-26');
  assert.equal(sandbox.normalizeTransactionDate_('2026-11-05', 'Asia/Taipei'), '2026-11-05');

  // appendNoteTagIfMissing_ avoids duplicates and respects 200-char limit
  assert.equal(sandbox.appendNoteTagIfMissing_('', '#待分類'), '#待分類');
  assert.equal(sandbox.appendNoteTagIfMissing_('早餐 #待分類', '#待分類'), '早餐 #待分類');
  const longTagged = sandbox.appendNoteTagIfMissing_('備'.repeat(210), '#待分類');
  assert.ok(longTagged.length <= 200 && longTagged.endsWith('#待分類'));

  // Historical merchant category lookup: exact match, substring match, skips #待分類 rows, fallback on unknown
  const fakeRows = [
    ['支出', '交通', 30, '儲值卡', '', '2026-12-01', '台北捷運'],
    ['支出', '飲食', 120, '信用卡', '', '2026-12-10', 'STARBUCKS'],
    ['支出', '飲食', 65, '信用卡', '', '2026-12-15', '7-ELEVEN'],
    ['支出', '固定與其他', 90, '信用卡', '#待分類', '2026-12-20', '7-ELEVEN'],
  ];
  const fakeSheet = {
    getLastRow: () => fakeRows.length + 1,
    getRange: (_r, _c, _nr, _nc) => ({ getValues: () => fakeRows }),
  };
  const idx = sandbox.buildRecentMerchantCategoryIndex_(fakeSheet);
  assert.deepEqual(
    JSON.parse(JSON.stringify(sandbox.resolveAutoCategoryForMerchant_(idx, '7-ELEVEN', '支出'))),
    { category: '飲食', matched: true },
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(sandbox.resolveAutoCategoryForMerchant_(idx, 'STARBUCKS COFFEE 忠孝店', '支出'))),
    { category: '飲食', matched: true },
  );
  assert.deepEqual(
    JSON.parse(JSON.stringify(sandbox.resolveAutoCategoryForMerchant_(idx, '未知新商家', '支出'))),
    { category: '固定與其他', matched: false },
  );
});

test('v0.16.3.0 (P1+P2+U1): SWR txVer pull, GAS cache/dedupe/INVALID_AMOUNT, and #待分類 triage banner', async () => {
  const vm = await import('node:vm');
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { createSyncCoordinator } = await import('../src/sync-coordinator.js');
  const { createLedgerView } = await import('../src/views/ledger-view.js');

  // 1. P1: maybePullLatestMonth skips refreshMonth when txVer is unchanged, pulls when changed, and falls back on OUTDATED_GAS
  let refreshCount = 0;
  let versionResp = { ok: true, txVer: 'v1' };
  const coord = createSyncCoordinator({
    store: {
      hasValidConfig: () => true,
      getQueue: () => [],
      getPendingRenames: () => [],
      getCatalogs: () => ({ dirty: false }),
    },
    syncEngine: {
      syncPending: async () => ({ ok: true, skipped: true }),
      fetchRemoteVersion: async () => versionResp,
      refreshMonth: async () => {
        refreshCount += 1;
        return { ok: true, txVer: versionResp.txVer || '' };
      },
    },
    state: {
      selectedMonth: '2026-12',
      fullSyncInFlight: false,
      syncedMonths: new Set(['2026-12']),
      syncedYears: new Set(),
      inflightYears: new Set(),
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
      checkForAppUpdate: async () => {},
    },
  });

  // First pull: lastSeenTxVer is empty -> pulls and records v1
  const r1 = await coord.maybePullLatestMonth({ force: true });
  assert.equal(r1.ok, true);
  assert.equal(refreshCount, 1);

  // Second pull with same txVer -> unchanged, does not call refreshMonth
  const r2 = await coord.maybePullLatestMonth({ force: true });
  assert.equal(r2.unchanged, true);
  assert.equal(refreshCount, 1);

  // Third pull with new txVer -> pulls again
  versionResp = { ok: true, txVer: 'v2' };
  const r3 = await coord.maybePullLatestMonth({ force: true });
  assert.equal(r3.ok, true);
  assert.equal(refreshCount, 2);

  // Outdated GAS fallback -> falls back to refreshMonth directly
  versionResp = { ok: false, error: 'OUTDATED_GAS' };
  const r4 = await coord.maybePullLatestMonth({ force: true });
  assert.equal(r4.ok, true);
  assert.equal(refreshCount, 3);

  // 2. P2: GAS CacheService merchant index caching & 60s dedupe key/read/write
  const gsCode = fs.readFileSync(new URL('../gas/Code.gs', import.meta.url), 'utf8');
  const cacheMap = new Map();
  let sheetScanCount = 0;
  const sandbox = {
    Utilities: {
      formatDate: (_d, _tz, fmt) => (fmt === 'yyyy-MM-dd' ? '2026-12-26' : '20261226115000'),
      newBlob: (s) => ({ getBytes: () => Buffer.from(String(s), 'utf8') }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => (cacheMap.has(k) ? cacheMap.get(k) : null),
        put: (k, v) => {
          cacheMap.set(k, String(v));
        },
        putAll: (obj) => {
          for (const [k, v] of Object.entries(obj)) cacheMap.set(k, String(v));
        },
        getAll: (keys) => {
          const out = {};
          for (const k of keys) if (cacheMap.has(k)) out[k] = cacheMap.get(k);
          return out;
        },
        remove: (k) => cacheMap.delete(k),
        removeAll: (keys) => {
          for (const k of keys) cacheMap.delete(k);
        },
      }),
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(gsCode, sandbox);

  const fakeSheet = {
    getLastRow: () => 2,
    getRange: () => {
      sheetScanCount += 1;
      return { getValues: () => [['支出', '飲食', 120, '信用卡', '', '2026-12-25', '星巴克']] };
    },
  };
  sandbox.getCachedMerchantCategoryIndex_(fakeSheet);
  sandbox.getCachedMerchantCategoryIndex_(fakeSheet);
  assert.equal(sheetScanCount, 1, 'Second getCachedMerchantCategoryIndex_ call must hit CacheService');

  const dKey = sandbox.buildAutoRecordDedupeKey_(
    { date: '2026-12-26', type: '支出', merchant: '星巴克', paymentMethod: '信用卡', ledger: '總帳本' },
    120,
  );
  assert.equal(sandbox.readAutoRecordDedupeId_(dKey), '');
  sandbox.writeAutoRecordDedupeId_(dKey, 'ap_test_1');
  assert.equal(sandbox.readAutoRecordDedupeId_(dKey), 'ap_test_1');

  // 3. U1: ledgerView.renderStatusBanner surfaces #待分類 triage button when untagged items exist
  let triageTriggered = false;
  const bannerEl = createMockDomElement('div');
  const lStore = createLedgerStore({ storage: createMemoryStorage() });
  lStore.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/AKfycbTestMock123/exec',
    token: 'secret-token-123',
  });
  const ledgerView = createLedgerView({
    store: lStore,
    state: { privacy: { hideExpense: false, hideIncome: false }, activeLedger: MASTER_LEDGER_NAME },
    els: { recordsStatusBanner: bannerEl },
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
      openUntaggedTriage: () => {
        triageTriggered = true;
      },
      showToast: () => {},
    },
  });
  ledgerView.renderStatusBanner({
    failedDeletes: [],
    pendingDeletesCount: 0,
    transactions: [
      { id: 't1', note: '#待分類', syncStatus: 'synced' },
      { id: 't2', note: '午餐 #待分類', syncStatus: 'synced' },
    ],
  });
  // v0.16.7.0 (U1): #待分類 banner removed in favor of pinned quick filter chip
  assert.equal(bannerEl.hidden, true);
  assert.equal(triageTriggered, false);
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
    gasUrl: 'https://script.google.com/macros/s/AKfycbLockTest123/exec',
    token: 'lock-token-123',
  });
  const prevNavigator = globalThis.navigator;
  let fetchCalled = false;
  try {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        onLine: true,
        locks: {
          request: async (_name, _opts, cb) => cb(null),
        },
      },
    });
    const engine = createSyncEngine({
      store,
      fetchImpl: async () => {
        fetchCalled = true;
        return { ok: true, json: async () => ({ ok: true }) };
      },
    });
    const lockRes = await engine.syncPending();
    assert.equal(lockRes.ok, true);
    assert.equal(lockRes.skipped, true);
    assert.equal(lockRes.lockedByOtherTab, true);
    assert.equal(fetchCalled, false, 'Must not call fetch when another tab holds sync lock');
  } finally {
    if (prevNavigator === undefined) {
      delete globalThis.navigator;
    } else {
      Object.defineProperty(globalThis, 'navigator', {
        configurable: true,
        value: prevNavigator,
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
  assert.deepEqual(chipLabels.slice(0, 4), ['全部', '#待分類 (1)', '支出', '收入']);

  // Click pinned #待分類 (1) chip
  filterBarEl.children[1].click();
  assert.equal(renderAllCalls, 1);
  assert.deepEqual(fState.ledgerQuickFilter, { kind: 'tag', value: '#待分類' });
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

test('v0.16.6.0 (P3): GAS per-period cache versions isolate month/year invalidation and applyContiguousRowUpdates_ batches runs', async () => {
  const fs = await import('node:fs');
  const vm = await import('node:vm');
  const gsCode = fs.readFileSync(new URL('../gas/Code.gs', import.meta.url), 'utf8');
  const cacheStore = new Map();
  const fakeCache = {
    get: (k) => (cacheStore.has(k) ? cacheStore.get(k) : null),
    getAll: (keys) => {
      const out = {};
      for (const k of keys) {
        if (cacheStore.has(k)) out[k] = cacheStore.get(k);
      }
      return out;
    },
    put: (k, v) => cacheStore.set(k, String(v)),
    putAll: (obj) => {
      for (const [k, v] of Object.entries(obj)) cacheStore.set(k, String(v));
    },
    remove: (k) => cacheStore.delete(k),
    removeAll: (keys) => keys.forEach((k) => cacheStore.delete(k)),
  };
  const sandbox = {
    CacheService: { getScriptCache: () => fakeCache },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSpreadsheetTimeZone: () => 'Asia/Taipei' }) },
    Utilities: {
      newBlob: (s) => ({ getBytes: () => Buffer.from(String(s), 'utf8') }),
    },
    Date,
    Math,
    JSON,
    String,
    Number,
    Array,
    Object,
    RegExp,
    Boolean,
  };
  vm.runInNewContext(gsCode, sandbox);

  // 1. Seed cached data for 2026-12, 2026-11, 2026, and 2025
  const decVer0 = sandbox.getPeriodCacheVersion_('2026-12');
  const novVer0 = sandbox.getPeriodCacheVersion_('2026-11');
  const y26Ver0 = sandbox.getPeriodCacheVersion_('2026');
  const y25Ver0 = sandbox.getPeriodCacheVersion_('2025');
  sandbox.writeCachedTransactionsByPrefix_('2026-12', [{ id: 'd1' }], decVer0);
  sandbox.writeCachedTransactionsByPrefix_('2026-11', [{ id: 'n1' }], novVer0);
  sandbox.writeCachedTransactionsByPrefix_('2026', [{ id: 'd1' }, { id: 'n1' }], y26Ver0);
  sandbox.writeCachedTransactionsByPrefix_('2025', [{ id: 'o1' }], y25Ver0);

  // Mutating 2026-12 invalidates ONLY 2026-12 and 2026; 2026-11 & 2025 stay warm!
  sandbox.bumpTxCacheVersion_(['2026-12-27']);
  assert.equal(sandbox.readCachedTransactionsByPrefix_('2026-12'), null);
  assert.equal(sandbox.readCachedTransactionsByPrefix_('2026'), null);
  assert.deepEqual(sandbox.readCachedTransactionsByPrefix_('2026-11'), [{ id: 'n1' }]);
  assert.deepEqual(sandbox.readCachedTransactionsByPrefix_('2025'), [{ id: 'o1' }]);

  // Global bump (no args, e.g. bulkRename) invalidates ALL periods including 2026-11 & 2025
  sandbox.bumpTxCacheVersion_();
  assert.equal(sandbox.readCachedTransactionsByPrefix_('2026-11'), null);
  assert.equal(sandbox.readCachedTransactionsByPrefix_('2025'), null);

  // 2. applyContiguousRowUpdates_ coalesces [5, 6, 7, 10, 11] into 2 setValues calls
  const rangeCalls = [];
  const fakeSheet = {
    getRange: (row, col, numRows, numCols) => ({
      setValues: (vals) => {
        rangeCalls.push({ row, col, numRows, numCols, vals });
      },
    }),
  };
  const writeCalls = sandbox.applyContiguousRowUpdates_(fakeSheet, [
    { row: 11, cells: ['r11'] },
    { row: 6, cells: ['r6_old'] },
    { row: 5, cells: ['r5'] },
    { row: 10, cells: ['r10'] },
    { row: 7, cells: ['r7'] },
    { row: 6, cells: ['r6_new'] }, // duplicate row -> last write wins
  ]);
  assert.equal(writeCalls, 2);
  assert.equal(rangeCalls.length, 2);
  assert.equal(rangeCalls[0].row, 5);
  assert.equal(rangeCalls[0].numRows, 3);
  assert.deepEqual(JSON.parse(JSON.stringify(rangeCalls[0].vals)), [['r5'], ['r6_new'], ['r7']]);
  assert.equal(rangeCalls[1].row, 10);
  assert.equal(rangeCalls[1].numRows, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(rangeCalls[1].vals)), [['r10'], ['r11']]);
});

test('v0.16.7.0 (P1+U1+V1+U2+F1+F2): persistent lastSeenTxVer with cache guard, quick filter status bar CSV export, and analytics Top 5 single transactions', async () => {
  // 1. P1: store persists lastSeenTxVer and clears it on clearConfig()
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({
    gasUrl: 'https://script.google.com/macros/s/test/exec',
    token: 'secret-token',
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
  assert.equal(filterBarEl.children[1].textContent, '#待分類 (1)');
  assert.ok(filterBarEl.children[1].className.includes('is-triage'));
  // #待分類 should not be duplicated in topTags
  assert.equal(
    filterBarEl.children.filter((c) => c.textContent.includes('#待分類')).length,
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
  assert.equal(exportedPayload.filenameBase, '2026-12-#待分類');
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














