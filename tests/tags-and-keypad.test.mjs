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
  sanitizeSkippedRecurringIds,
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

test('v0.18 Schema: Transactions defines 11th column 標籤 & 12th column 小分類 and tag helpers normalize/parse/serialize cleanly', () => {
  const txCols = SHEET_SCHEMA.transactions.columns;
  assert.equal(txCols.length, 12);
  assert.deepEqual(txCols[10], {
    key: 'tags',
    header: '標籤',
    type: 'string',
    required: false,
  });
  assert.deepEqual(txCols[11], {
    key: 'subcategory',
    header: '小分類',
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
  assert.ok(writtenSettings.some((e) => e.key === 'subcategories'));
  assert.equal(writtenSettings.some((e) => e.key === 'categoryTags'), false);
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
  assert.ok(editorSrc.includes('renderSheetSubcatPicker'));
  assert.ok(html.includes('id="sheet-subcat-section"'));
  assert.ok(settingsSrc.includes('renderCategoryTagsSubView'));
  assert.ok(adr23.includes('categoryTags'));

  const adr25 = fs.readFileSync(
    path.join(ROOT, 'docs/adr/0025-subcategories-and-cross-category-tags.md'),
    'utf8',
  );
  assert.ok(adr25.includes('subcategory'));
});

test('v0.18 Subcategories: store CRUD, cascade rename, category migration, merchant defaults, and analytics subcategory drilldown', () => {
  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage });

  assert.ok(store.getSubcategories('飲食').includes('早餐'));
  store.addSubcategory('飲食', '早午餐');
  assert.ok(store.getSubcategories('飲食').includes('早午餐'));

  store.addTransaction({
    date: '2027-01-02',
    type: TX_TYPE.expense,
    category: '飲食',
    subcategory: '早午餐',
    amount: 260,
    paymentMethod: '現金',
    merchant: '好初早餐',
    note: '',
    tags: ['報帳'],
    ledger: MASTER_LEDGER_NAME,
  });
  store.addTransaction({
    date: '2027-01-02',
    type: TX_TYPE.expense,
    category: '飲食',
    subcategory: '飲料',
    amount: 65,
    paymentMethod: '現金',
    merchant: '50嵐',
    note: '',
    tags: [],
    ledger: MASTER_LEDGER_NAME,
  });

  // Merchant defaults include subcategory
  const defaults = store.getLatestMerchantDefaults('好初早餐', { type: TX_TYPE.expense });
  assert.equal(defaults.subcategory, '早午餐');

  // Cascade rename subcategory
  store.renameSubcategory('飲食', '早午餐', '美式早午餐');
  const mv = store.getMonthView('2027-01', MASTER_LEDGER_NAME);
  assert.ok(mv.transactions.some((t) => t.subcategory === '美式早午餐'));

  // Analytics subcategoryBreakdown & filter
  const model = computeAnalyticsModel({
    scope: 'month',
    periodKey: '2027-01',
    txType: TX_TYPE.expense,
    dimension: 'category',
    selectedDimKey: '飲食',
    transactions: mv.transactions,
    todayIso: '2027-01-02',
  });
  assert.equal(model.subcategoryBreakdown.length, 2);
  assert.equal(model.subcategoryBreakdown[0].subcategory, '美式早午餐');
  assert.equal(model.subcategoryBreakdown[0].percentage, 80);

  const filtered = filterAnalyticsTransactions(mv.transactions, {
    txType: TX_TYPE.expense,
    dimension: 'category',
    selectedDimKey: '飲食',
    selectedSubcategory: '飲料',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].merchant, '50嵐');

  // Category rename migrates subcategories
  store.renameCatalogItem('expenseCategories', '飲食', '餐飲');
  assert.ok(store.getSubcategories('餐飲').includes('美式早午餐'));

  // Painless legacy default subcategory upgrade preserves user edits while upgrading untouched legacy defaults
  const legacyStorage = createMemoryStorage();
  legacyStorage.setItem(
    'sheetflow_catalogs',
    JSON.stringify({
      subcategories: {
        飲食: ['早餐', '午餐', '晚餐', '飲料', '聚餐'], // exact legacy default -> auto-upgrade
        運動娛樂: ['自訂健身', '攀岩'], // user customized -> preserve
      },
    }),
  );
  const upgradedStore = createLedgerStore({ storage: legacyStorage });
  assert.deepEqual(upgradedStore.getSubcategories('飲食'), ['早餐', '午餐', '晚餐', '飲料點心']);
  assert.deepEqual(upgradedStore.getSubcategories('運動娛樂'), ['自訂健身', '攀岩']);
});

test('v0.18 UI Polish: elevated 3-theme accordion markup/CSS, M1 shimmer skeleton, and M2 incremental DOM diff', async () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');

  // Accordion icons & grid-row shell
  assert.ok(html.includes('class="editor-row-icon is-cat"'));
  assert.ok(html.includes('class="editor-row-icon is-tags"'));
  assert.ok(html.includes('class="editor-row-icon is-payment"'));
  assert.ok(html.includes('class="editor-accordion-shell"'));
  assert.ok(css.includes('.editor-accordion-shell'));
  assert.ok(css.includes('grid-template-rows: 0fr;'));
  assert.ok(css.includes('--accordion-tray-bg: rgba(10, 12, 16, 0.56);'));
  assert.ok(css.includes('--accordion-tray-bg: rgba(8, 12, 22, 0.4);'));
  assert.ok(css.includes('.tx-skeleton-group'));

  // Functional M1 + M2 test using createLedgerView with lightweight mock DOM
  const { createLedgerView } = await import('../src/views/ledger-view.js');
  const makeEl = (tag, cls = '', text = '') => {
    const el = {
      tagName: String(tag || 'div').toUpperCase(),
      className: cls,
      textContent: text,
      children: [],
      childNodes: [],
      dataset: {},
      style: { setProperty() {} },
      attrs: {},
      parentNode: null,
      classList: {
        _set: new Set(cls ? cls.split(/\s+/).filter(Boolean) : []),
        add(...cs) { cs.forEach((c) => this._set.add(c)); el.className = Array.from(this._set).join(' '); },
        remove(...cs) { cs.forEach((c) => this._set.delete(c)); el.className = Array.from(this._set).join(' '); },
        toggle(c, force) {
          const next = force === undefined ? !this._set.has(c) : Boolean(force);
          if (next) this._set.add(c); else this._set.delete(c);
          el.className = Array.from(this._set).join(' ');
          return next;
        },
        contains(c) { return this._set.has(c); },
      },
      setAttribute(k, v) { this.attrs[k] = String(v); },
      addEventListener() {},
      appendChild(child) {
        if (!child) return child;
        child.parentNode = this;
        this.children.push(child);
        this.childNodes.push(child);
        return child;
      },
      append(...nodes) { nodes.forEach((n) => this.appendChild(n)); },
      removeChild(child) {
        this.children = this.children.filter((c) => c !== child);
        this.childNodes = this.childNodes.filter((c) => c !== child);
        if (child) child.parentNode = null;
      },
      remove() {
        if (this.parentNode) this.parentNode.removeChild(this);
      },
      replaceChildrenCalls: 0,
      replaceChildren(...nodes) {
        this.replaceChildrenCalls += 1;
        this.children = [];
        this.childNodes = [];
        nodes.forEach((n) => this.appendChild(n));
      },
      querySelector(sel) {
        const clsName = sel.startsWith('.') ? sel.slice(1) : '';
        for (const c of this.children) {
          if (clsName && c.classList?.contains(clsName)) return c;
          const nested = c.querySelector?.(sel);
          if (nested) return nested;
        }
        return null;
      },
    };
    return el;
  };

  const prevDoc = globalThis.document;
  globalThis.document = {
    createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
  };
  try {
    const storage = createMemoryStorage();
    const store = createLedgerStore({ storage });
    const txGroups = makeEl('div', 'tx-groups');
    const state = {
      selectedMonth: '2026-10',
      loadingMonth: '2026-10',
      activeLedger: MASTER_LEDGER_NAME,
      activeTab: 'ledger',
      batchMode: false,
      batchSelectedIds: new Set(),
      privacy: { hideExpense: false, hideIncome: false },
    };
    const ledgerView = createLedgerView({
      store,
      state,
      els: { txGroups },
      helpers: {
        createEl: (t, c, txt) => makeEl(t, c, txt),
        createCategoryBadgeEl: () => makeEl('span', 'cat-badge'),
        formatExpenseAmount: (n) => `NT$ ${n}`,
        formatIncomeAmount: (n) => `NT$ ${n}`,
        formatTxSignedAmount: (tx) => `-NT$ ${tx.amount}`,
        formatTxRawAmount: (_t, a) => `NT$ ${a}`,
      },
      actions: {},
    });

    // M1: loadingMonth === selectedMonth with 0 rows -> renders 4 skeleton rows
    ledgerView.renderTxGroupList(txGroups, [], '空', false, { enableBatchSelect: true });
    assert.equal(txGroups.children[0].classList.contains('tx-skeleton-group'), true);
    const skelCard = txGroups.children[0].children[1];
    assert.equal(skelCard.children.length, 4);

    // Loaded: renders real row with pending badge
    state.loadingMonth = '';
    const txPending = {
      id: 'tx_diff_1',
      date: '2026-10-12',
      type: TX_TYPE.expense,
      category: '飲食',
      subcategory: '午餐',
      amount: 180,
      paymentMethod: '現金',
      merchant: '拉麵店',
      note: '',
      tags: [],
      ledger: MASTER_LEDGER_NAME,
      syncStatus: 'pending',
    };
    ledgerView.renderTxGroupList(txGroups, [txPending], '空', false, { enableBatchSelect: true });
    const callsAfterFirstRender = txGroups.replaceChildrenCalls;
    assert.ok(txGroups.querySelector('.tx-sync-tag'));

    // M2: syncStatus changes pending -> synced -> patches in-place WITHOUT replaceChildren!
    const txSynced = { ...txPending, syncStatus: 'synced' };
    ledgerView.renderTxGroupList(txGroups, [txSynced], '空', false, { enableBatchSelect: true });
    assert.equal(txGroups.replaceChildrenCalls, callsAfterFirstRender);
    assert.equal(txGroups.querySelector('.tx-sync-tag'), null);

    // M2: batch selection toggle patches in-place WITHOUT replaceChildren!
    state.batchMode = true;
    ledgerView.renderTxGroupList(txGroups, [txSynced], '空', false, { enableBatchSelect: true });
    const callsAfterBatchEnter = txGroups.replaceChildrenCalls;
    state.batchSelectedIds.add('tx_diff_1');
    ledgerView.renderTxGroupList(txGroups, [txSynced], '空', false, { enableBatchSelect: true });
    assert.equal(txGroups.replaceChildrenCalls, callsAfterBatchEnter);
    assert.equal(txGroups.querySelector('.tx-row-fg').classList.contains('is-batch-selected'), true);
    assert.equal(txGroups.querySelector('.tx-batch-check').classList.contains('is-checked'), true);

    // M2 regression: toggling privacy invalidates in-place cache so masked amounts re-render
    state.batchMode = false;
    state.batchSelectedIds.clear();
    ledgerView.renderTxGroupList(txGroups, [txSynced], '空', false, { enableBatchSelect: true });
    const callsBeforePrivacy = txGroups.replaceChildrenCalls;
    state.privacy.hideExpense = true;
    ledgerView.renderTxGroupList(txGroups, [txSynced], '空', false, { enableBatchSelect: true });
    assert.equal(txGroups.replaceChildrenCalls, callsBeforePrivacy + 1);
    state.privacy.hideExpense = false;

    // ADR-0024 regression: pure top-up day must NOT render "支出 NT$ 0" in day header
    const txTopupOnly = {
      id: 'tx_topup_only',
      date: '2026-10-15',
      type: TX_TYPE.topup,
      category: '銀行轉帳',
      subcategory: '',
      amount: 1000,
      paymentMethod: '悠遊卡',
      merchant: '',
      note: '',
      tags: [],
      ledger: MASTER_LEDGER_NAME,
      syncStatus: 'synced',
    };
    ledgerView.renderTxGroupList(txGroups, [txTopupOnly], '空', false, { enableBatchSelect: true });
    const dayHeader = txGroups.querySelector('.day-header');
    assert.equal(dayHeader.children[1].textContent, '');
  } finally {
    globalThis.document = prevDoc;
  }
});

test('v0.18 Settings hygiene: skippedRecurringIds prunes entries older than 24 months while keeping recent, future, and non-dated IDs', () => {
  const input = [
    'rec_rent_2024-12', // > 24 months before 2027-01 -> pruned
    'rec_rent_2025-01', // exactly 24 months -> kept
    'rec_rent_2026-12', // recent -> kept
    'rec_rent_2027-03', // future -> kept
    'rec_ins_2024',     // year < 2025 -> pruned
    'rec_ins_2025',     // year === 2025 -> kept
    'rec_legacy_custom', // no date suffix -> kept conservatively
  ];
  const result = sanitizeSkippedRecurringIds(input, { todayIso: '2027-01-02', retentionMonths: 24 });
  assert.deepEqual(result, [
    'rec_rent_2025-01',
    'rec_rent_2026-12',
    'rec_rent_2027-03',
    'rec_ins_2025',
    'rec_legacy_custom',
  ]);
});

test('v0.18 Recurring Rules: subcategory & tags persistence, materialization, cascade rename, and modal markup', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('id="recurring-subcat-pills"'));
  assert.ok(html.includes('id="recurring-tags-pills"'));

  const storage = createMemoryStorage();
  const store = createLedgerStore({ storage, clock: () => '2027-01-05T10:00:00.000Z' });

  const rule = store.addRecurringRule({
    type: TX_TYPE.expense,
    amount: 15000,
    category: '居住日用',
    subcategory: '房租',
    tags: ['報帳', '代墊'],
    paymentMethod: '轉帳',
    ledger: MASTER_LEDGER_NAME,
    merchant: '房東',
    note: '每月房租',
    frequency: 'monthly',
    dayOfMonth: 5,
    startDate: '2027-01-01',
    enabled: true,
  });
  assert.equal(rule.subcategory, '房租');
  assert.deepEqual(rule.tags, ['報帳', '代墊']);

  // Materialize due recurring occurrence -> inherits subcategory & tags
  const created = store.applyDueRecurringRules('2027-01-05');
  assert.equal(created.length, 1);
  assert.equal(created[0].subcategory, '房租');
  assert.deepEqual(created[0].tags, ['報帳', '代墊']);

  // Cascade rename subcategory & common tag -> updates recurringRules
  store.renameSubcategory('居住日用', '房租', '租金');
  store.renameTag('__common__', '報帳', '公司報帳');
  const updatedRule = store.getCatalogs().recurringRules.find((r) => r.id === rule.id);
  assert.equal(updatedRule.subcategory, '租金');
  assert.deepEqual(updatedRule.tags, ['公司報帳', '代墊']);
});
