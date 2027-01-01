import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  TX_TYPE,
  MASTER_LEDGER_NAME,
  normalizeTxType,
  validateTransactionFields,
  groupTransactionsByDate,
  computeCategoryBudgetRemaining,
  computeLedgerPeriodComparison,
  computeStoredValueCardBalance,
  computeCalibratedInitialBalance,
} from '../src/domain.js';
import { createLedgerStore } from '../src/store.js';
import { computeAnalyticsModel } from '../src/analytics.js';
import { createSyncEngine } from '../src/sync.js';
import { SHEET_SCHEMA } from '../src/config/sheetSchema.js';

const ROOT = path.resolve(import.meta.dirname, '..');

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

test('v0.18 Stored-Value Cards: TX_TYPE.topup validates and is strictly excluded from expense/income/budget/analytics', () => {
  assert.equal(TX_TYPE.topup, '儲值');
  assert.equal(normalizeTxType('儲值'), TX_TYPE.topup);

  const validTopup = validateTransactionFields({
    date: '2027-01-02',
    type: TX_TYPE.topup,
    category: '銀行轉帳',
    amount: 1000,
    paymentMethod: '悠遊卡',
    note: '自動加值',
    ledger: MASTER_LEDGER_NAME,
  });
  assert.equal(validTopup.type, TX_TYPE.topup);

  const txs = [
    { id: 't1', date: '2027-01-02', type: TX_TYPE.topup, category: '銀行轉帳', amount: 1000, paymentMethod: '悠遊卡' },
    { id: 't2', date: '2027-01-02', type: TX_TYPE.expense, category: '交通', amount: 35, paymentMethod: '悠遊卡' },
    { id: 't3', date: '2027-01-02', type: TX_TYPE.income, category: '薪資', amount: 50000, paymentMethod: '轉帳' },
  ];

  // Daily groups exclude topup from dayExpense and dayIncome
  const groups = groupTransactionsByDate(txs, '2027-01-02');
  assert.equal(groups.length, 1);
  assert.equal(groups[0].items.length, 3);
  assert.equal(groups[0].dayExpense, 35);
  assert.equal(groups[0].dayIncome, 50000);

  // Budget excludes topup
  const catRem = computeCategoryBudgetRemaining({
    category: '交通',
    limit: 1000,
    transactions: txs,
  });
  assert.equal(catRem.spent, 35);

  // Period comparison excludes topup
  const cmp = computeLedgerPeriodComparison({
    currentMonth: '2027-01',
    currentTransactions: txs,
    prevTransactions: [
      { id: 'p1', date: '2026-12-01', type: TX_TYPE.expense, category: '交通', amount: 100 },
      { id: 'p2', date: '2026-12-01', type: TX_TYPE.topup, category: '現金', amount: 500 },
    ],
    todayIso: '2027-01-02',
  });
  assert.equal(cmp.hasComparison, true);
  assert.equal(cmp.deltaAmount, -65);

  // Analytics excludes topup
  const analytics = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2027-01',
    txType: TX_TYPE.expense,
    dimension: 'category',
    transactions: txs,
    todayIso: '2027-01-02',
  });
  assert.equal(analytics.totalExpense, 35);
  assert.equal(analytics.totalIncome, 50000);
  assert.equal(analytics.scopedCount, 1);

  // Pure balance calculation
  const bal = computeStoredValueCardBalance({
    paymentMethod: '悠遊卡',
    cardConfig: { initialBalance: 200, lowBalanceThreshold: 1200 },
    transactions: txs,
  });
  assert.equal(bal.balance, 1165); // 200 + 1000 - 35
  assert.equal(bal.isLow, true);
  assert.equal(
    computeCalibratedInitialBalance({ currentInitialBalance: 200, currentBalance: 1165, targetBalance: 1100 }),
    135,
  );
});

test('v0.18 Store Stored-Value Cards: multi-card config, live balance, calibration, rename migration, and delete cleanup', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.addCatalogItem('paymentMethods', '悠遊卡');

  store.setStoredValueCardConfig('悠遊卡', {
    enabled: true,
    initialBalance: 300,
    lowBalanceThreshold: 200,
  });
  assert.equal(store.getEnabledStoredValueCards().length, 1);

  // Top-up +1000, spend -1150 -> balance = 300 + 1000 - 1150 = 150 (low!)
  store.addTransaction({
    date: '2027-01-02',
    type: TX_TYPE.topup,
    category: '銀行轉帳',
    amount: 1000,
    paymentMethod: '悠遊卡',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });
  store.addTransaction({
    date: '2027-01-02',
    type: TX_TYPE.expense,
    category: '交通',
    amount: 1150,
    paymentMethod: '悠遊卡',
    note: '高鐵',
    ledger: MASTER_LEDGER_NAME,
  });

  const mv = store.getMonthView('2027-01', MASTER_LEDGER_NAME);
  assert.equal(mv.totalExpense, 1150);
  assert.equal(mv.totalIncome, 0);
  assert.equal(mv.transactions.length, 2);

  const cardBal = store.getStoredValueCardBalance('悠遊卡');
  assert.equal(cardBal.balance, 150);
  assert.equal(cardBal.isLow, true);

  // Calibrate balance to 500 -> initialBalance adjusts from 300 to 650
  const calibrated = store.calibrateStoredValueCardBalance('悠遊卡', 500);
  assert.equal(calibrated.balance, 500);
  assert.equal(calibrated.initialBalance, 650);
  assert.equal(calibrated.isLow, false);

  // Rename payment method migrates storedValueCards config and transactions
  store.renameCatalogItem('paymentMethods', '悠遊卡', '台北悠遊卡');
  assert.equal(store.getStoredValueCardBalance('台北悠遊卡').enabled, true);
  assert.equal(store.getStoredValueCardBalance('台北悠遊卡').balance, 500);

  // Delete payment method cleans up storedValueCards entry
  store.deleteCatalogItem('paymentMethods', '台北悠遊卡');
  assert.equal(store.getEnabledStoredValueCards().length, 0);
});

test('v0.18 Sync & Static Checks: sync writes storedValueCards + topup type, and UI/ADR-0024 exist', async () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: '1SxaTfLeR2L7ApweKxvFAjPe_ILle0azFnZ-test', accountEmail: 'a@b.com' });
  store.addCatalogItem('paymentMethods', '悠遊卡');
  store.setStoredValueCardConfig('悠遊卡', { enabled: true, initialBalance: 100, lowBalanceThreshold: 200 });
  store.addTransaction({
    date: '2027-01-02',
    type: TX_TYPE.topup,
    category: '現金',
    amount: 500,
    paymentMethod: '悠遊卡',
    note: '',
    ledger: MASTER_LEDGER_NAME,
  });

  const appended = [];
  const writtenSettings = [];
  const mockClient = {
    async ensureSchema() {
      return { ok: true };
    },
    async readAllSheets() {
      return {
        ok: true,
        headers: {
          [SHEET_SCHEMA.transactions.title]: SHEET_SCHEMA.transactions.columns.map((c) => c.header),
          [SHEET_SCHEMA.settings.title]: SHEET_SCHEMA.settings.columns.map((c) => c.header),
        },
        sheetIds: {
          [SHEET_SCHEMA.transactions.title]: 0,
          [SHEET_SCHEMA.settings.title]: 1,
        },
        txRowMetaById: new Map(),
        settingsMap: {},
      };
    },
    async upsertSettingsRows(_id, entries) {
      writtenSettings.push(...entries);
      return { ok: true };
    },
    async appendTransactions(_id, records) {
      appended.push(...records);
      return { ok: true };
    },
    async batchUpdateTransactions() {
      return { ok: true };
    },
    async batchDeleteTransactions() {
      return { ok: true };
    },
  };

  const syncEngine = createSyncEngine({
    store,
    auth: { hasValidToken: () => true, getAccessToken: () => 'tok' },
    sheetsClient: mockClient,
    isOnline: () => true,
  });
  const res = await syncEngine.syncPending();
  assert.equal(res.ok, true);
  assert.equal(appended.length, 1);
  assert.equal(appended[0].type, TX_TYPE.topup);
  assert.ok(writtenSettings.some((e) => e.key === 'storedValueCards'));

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const settingsSrc = fs.readFileSync(path.join(ROOT, 'src/views/settings-view.js'), 'utf8');
  const adr24 = fs.readFileSync(
    path.join(ROOT, 'docs/adr/0024-stored-value-cards-and-topup-transfers.md'),
    'utf8',
  );
  assert.ok(html.includes('id="stored-value-strip"'));
  assert.ok(html.includes('data-edit-type="儲值"'));
  assert.ok(settingsSrc.includes('renderStoredValueCardSubView'));
  assert.ok(adr24.includes('TX_TYPE.topup'));
});
