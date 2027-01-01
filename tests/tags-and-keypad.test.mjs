import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  SHEET_SCHEMA,
  DEFAULT_CATEGORY_TAGS,
  DEFAULT_COMMON_TAGS,
  normalizeTagName,
  parseTagsField,
  serializeTagsField,
} from '../src/config/sheetSchema.js';
import {
  TX_TYPE,
  MASTER_LEDGER_NAME,
  matchesTransactionSearch,
} from '../src/domain.js';
import {
  getTransactionTags,
  toggleTagInList,
  collectNoteTagsSummary,
  buildDuplicateDraft,
  sanitizeQuickTemplates,
  findMatchingQuickTemplate,
} from '../src/tags-and-templates.js';
import { createLedgerStore } from '../src/store.js';
import { createSyncEngine } from '../src/sync.js';
import {
  computeAnalyticsModel,
  filterAnalyticsTransactions,
} from '../src/analytics.js';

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

test('v0.18 Schema: Transactions defines 11th column 標籤 and tag helpers normalize/parse/serialize cleanly', () => {
  const txCols = SHEET_SCHEMA.transactions.columns;
  assert.equal(txCols.length, 11);
  assert.deepEqual(txCols[10], {
    key: 'tags',
    header: '標籤',
    type: 'string',
    required: false,
  });

  assert.equal(normalizeTagName('  #早餐  '), '早餐');
  assert.equal(normalizeTagName('##聚餐, '), '聚餐');
  assert.equal(normalizeTagName('   '), '');

  assert.deepEqual(parseTagsField('早餐, #聚餐、早餐，報帳'), ['早餐', '聚餐', '報帳']);
  assert.deepEqual(parseTagsField(['#旅遊', '旅遊', '代墊']), ['旅遊', '代墊']);
  assert.equal(serializeTagsField(['早餐', '#聚餐', '早餐']), '早餐, 聚餐');

  assert.ok(Array.isArray(DEFAULT_CATEGORY_TAGS['飲食']) && DEFAULT_CATEGORY_TAGS['飲食'].includes('早餐'));
  assert.ok(Array.isArray(DEFAULT_COMMON_TAGS) && DEFAULT_COMMON_TAGS.includes('報帳'));
});

test('v0.18 Tags merge & search: getTransactionTags merges dedicated tags + legacy note #tags without # prefix', () => {
  const tx = {
    id: 'tx_1',
    date: '2027-01-01',
    type: TX_TYPE.expense,
    category: '飲食',
    amount: 120,
    paymentMethod: '現金',
    merchant: '早餐店',
    note: '蛋餅 #早餐 #報帳',
    tags: ['早餐', '聚餐'],
    ledger: MASTER_LEDGER_NAME,
  };
  assert.deepEqual(getTransactionTags(tx), ['早餐', '聚餐', '報帳']);
  assert.deepEqual(toggleTagInList(['早餐'], '聚餐'), ['早餐', '聚餐']);
  assert.deepEqual(toggleTagInList(['早餐', '聚餐'], '#早餐'), ['聚餐']);

  assert.equal(matchesTransactionSearch(tx, '聚餐'), true);
  assert.equal(matchesTransactionSearch(tx, '#聚餐'), true);
  assert.equal(matchesTransactionSearch(tx, '報帳'), true);

  const dup = buildDuplicateDraft(tx, '2027-01-02');
  assert.equal(dup.note, '蛋餅');
  assert.deepEqual(dup.tags, ['早餐', '聚餐', '報帳']);

  const summary = collectNoteTagsSummary([tx]);
  assert.deepEqual(
    summary.map((s) => s.tag),
    ['早餐', '聚餐', '報帳'],
  );
});

test('v0.18 Store Tag CRUD: categoryTags/commonTags CRUD, reorder, category rename migration, and cascading tag rename', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });

  assert.ok(store.getCategoryTags('飲食').includes('早餐'));
  assert.ok(store.getCommonTags().includes('報帳'));

  store.addTag('飲食', '宵夜');
  assert.ok(store.getCategoryTags('飲食').includes('宵夜'));

  store.addTag('__common__', '公司專案');
  assert.ok(store.getCommonTags().includes('公司專案'));

  const beforeReorder = store.getCategoryTags('飲食');
  store.reorderTag('飲食', 0, 1);
  const afterReorder = store.getCategoryTags('飲食');
  assert.equal(afterReorder[0], beforeReorder[1]);
  assert.equal(afterReorder[1], beforeReorder[0]);

  // Add tx with dedicated tag + legacy note tag + triage tag
  store.addTransaction({
    date: '2027-01-01',
    type: TX_TYPE.expense,
    category: '飲食',
    amount: 200,
    paymentMethod: '現金',
    merchant: '鹽酥雞',
    note: '好吃 #宵夜',
    tags: ['宵夜', '公司專案', '待分類'],
    ledger: MASTER_LEDGER_NAME,
  });

  // getLatestMerchantDefaults returns latest tags (excluding 待分類)
  const merchantDefaults = store.getLatestMerchantDefaults('鹽酥雞', { type: TX_TYPE.expense });
  assert.deepEqual(merchantDefaults.tags, ['宵夜', '公司專案']);

  // Cascade rename tag
  store.renameTag('飲食', '宵夜', '深夜美食');
  assert.ok(store.getCategoryTags('飲食').includes('深夜美食'));
  assert.equal(store.getCategoryTags('飲食').includes('宵夜'), false);

  const viewAfterRename = store.getMonthView('2027-01', MASTER_LEDGER_NAME);
  assert.deepEqual(viewAfterRename.transactions[0].tags, ['深夜美食', '公司專案', '待分類']);
  assert.equal(viewAfterRename.transactions[0].note, '好吃 #深夜美食');
  assert.ok(
    store.getPendingRenames().some((r) => r.kind === 'tags' && r.oldName === '宵夜' && r.newName === '深夜美食'),
  );

  // Category rename migrates categoryTags[old] -> categoryTags[new]
  store.renameCatalogItem('expenseCategories', '飲食', '餐飲');
  assert.ok(store.getCategoryTags('餐飲').includes('深夜美食'));
  assert.deepEqual(store.getCategoryTags('飲食'), []);

  // Delete tag
  store.deleteTag('__common__', '公司專案');
  assert.equal(store.getCommonTags().includes('公司專案'), false);
});

test('v0.18 Analytics & Sync: analytics tagSummary + Sheets sync writes tags column and cascades tags rename', async () => {
  const txs = [
    { id: 't1', date: '2027-01-01', type: TX_TYPE.expense, category: '飲食', amount: 150, tags: ['早餐'], note: '' },
    { id: 't2', date: '2027-01-02', type: TX_TYPE.expense, category: '交通', amount: 300, tags: ['報帳'], note: '#早餐' },
  ];
  const model = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2027-01',
    txType: TX_TYPE.expense,
    dimension: 'category',
    transactions: txs,
    todayIso: '2027-01-05',
  });
  assert.equal(model.tagSummary[0].tag, '早餐');
  assert.equal(model.tagSummary[0].total, 450);

  const filtered = filterAnalyticsTransactions(txs, { txType: TX_TYPE.expense, selectedTag: '報帳' });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 't2');

  // Verify syncEngine writes `tags` column in appendTransactions and syncs categoryTags/commonTags
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });
  store.saveConfig({ spreadsheetId: '1SxaTfLeR2L7ApweKxvFAjPe_ILle0azFnZ-test', accountEmail: 'a@b.com' });
  store.addTransaction({
    date: '2027-01-01',
    type: TX_TYPE.expense,
    category: '飲食',
    amount: 99,
    paymentMethod: '現金',
    merchant: '豆漿店',
    note: '',
    tags: ['早餐', '報帳'],
    ledger: MASTER_LEDGER_NAME,
  });

  const appendedRecords = [];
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
      appendedRecords.push(...records);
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
  store.addTag('飲食', '早午餐');
  const res = await syncEngine.syncPending();
  assert.equal(res.ok, true);
  assert.equal(appendedRecords.length, 1);
  assert.equal(appendedRecords[0].tags, '早餐, 報帳');
  const setRes = await syncEngine.syncSettings();
  assert.equal(setRes.ok, true);
  assert.ok(writtenSettings.some((e) => e.key === 'categoryTags'));
  assert.ok(writtenSettings.some((e) => e.key === 'commonTags'));
});

test('v0.18 Static checks: collapsible keypad markup, category-linked tag picker, settings tag subview, and ADR-0023', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  const editorSrc = fs.readFileSync(path.join(ROOT, 'src/views/editor-view.js'), 'utf8');
  const settingsSrc = fs.readFileSync(path.join(ROOT, 'src/views/settings-view.js'), 'utf8');
  const adr23 = fs.readFileSync(
    path.join(ROOT, 'docs/adr/0023-dedicated-tags-and-collapsible-editor-keypad.md'),
    'utf8',
  );

  assert.ok(html.includes('id="calc-submit-btn" class="k-btn is-submit" data-action="confirm-amount"'));
  assert.ok(html.includes('id="editor-bottom-bar"'));
  assert.ok(html.includes('id="edit-reopen-keypad-btn"'));
  assert.ok(html.includes('id="edit-save-btn-bottom"'));
  assert.ok(html.includes('id="edit-save-btn-top"'));
  assert.ok(html.includes('id="sheet-tag-section"'));
  assert.ok(html.includes('id="calc-expand-hint"'));
  assert.ok(html.includes('enterkeyhint="done"'));

  assert.ok(html.includes('id="editor-row-cat-btn"'));
  assert.ok(html.includes('id="editor-row-tags-btn"'));
  assert.ok(html.includes('id="editor-row-merchant-btn"'));
  assert.ok(html.includes('id="editor-row-payment-btn"'));
  assert.equal(html.includes('id="note-tag-section"'), false);
  assert.equal(html.includes('id="edit-note-tags"'), false);
  assert.ok(css.includes('.editor-list-group'));
  assert.ok(css.includes('.editor-accordion-panel'));
  assert.ok(css.includes('.sheet-panel-editor.is-native-kbd-open .calc-keypad'));
  assert.ok(css.includes('.sheet-panel-editor.is-closing'));
  assert.ok(css.includes('.tx-row-fg.is-just-added'));
  assert.ok(css.includes('.editor-bottom-bar'));
  assert.ok(css.includes('.sheet-tag-chip'));
  assert.ok(editorSrc.includes('setEditorExpandedRow'));

  // Quick templates preserve and match dedicated tags
  const sanitizedTpls = sanitizeQuickTemplates([
    {
      id: 'tpl_1',
      name: '早餐豆漿',
      type: TX_TYPE.expense,
      ledger: MASTER_LEDGER_NAME,
      category: '飲食',
      paymentMethod: '現金',
      merchant: '豆好早',
      note: '溫豆漿',
      tags: ['早餐', '#報帳'],
      amount: 65,
    },
  ]);
  assert.deepEqual(sanitizedTpls[0].tags, ['早餐', '報帳']);
  assert.ok(
    findMatchingQuickTemplate(sanitizedTpls, {
      type: TX_TYPE.expense,
      ledger: MASTER_LEDGER_NAME,
      category: '飲食',
      paymentMethod: '現金',
      merchant: '豆好早',
      note: '溫豆漿',
      tags: ['早餐', '報帳'],
      amount: 65,
    }),
  );
  assert.equal(
    findMatchingQuickTemplate(sanitizedTpls, {
      type: TX_TYPE.expense,
      ledger: MASTER_LEDGER_NAME,
      category: '飲食',
      paymentMethod: '現金',
      merchant: '豆好早',
      note: '溫豆漿',
      tags: ['晚餐'],
      amount: 65,
    }),
    null,
  );

  assert.ok(editorSrc.includes('setEditorKeypadOpen'));
  assert.ok(editorSrc.includes('renderSheetTagPicker'));
  assert.ok(settingsSrc.includes('renderCategoryTagsSubView'));
  assert.ok(adr23.includes('categoryTags'));
});
