import {
  findVerticalScrollTop,
  attachSheetDrag,
  applySwipeVisualVars,
  closeAllOpenSwipeRows,
  bindSwipeRow,
  renderDonutSvg,
  createDropletLensRenderer,
} from './src/views/optics-and-gestures.js';
import { createAnalyticsView } from './src/views/analytics-view.js';
import { createBudgetView } from './src/views/budget-view.js';

import {
  createCalculatorKeypad,
  createAmountKeypad,
} from './src/calculator.js';
import {
  computeSwipeTargetPage,
  computeSettingsTabPage,
  computeSegmentedDragTarget,
  computeMonthSlideDirection,
  getTransactionSyncBadge,
  stepDropletSpring,
  computeDropletVisualState,
  computeHeaderCollapseState,
  computeSheetDismissState,
  shouldPreventSheetPullTouchMove,
  prefersReducedMotion,
  HAPTIC_PATTERNS,
  triggerHaptic,
} from './src/gestures-and-motion.js';
import {
  extractNoteTags,
  stripNoteTags,
  toggleNoteTag,
  collectNoteTagsSummary,
  MAX_CREATE_BATCH_SIZE,
  MAX_MUTATION_BATCH_SIZE,
  sortSyncQueueForDisplay,
  MAX_QUICK_TEMPLATES,
  sanitizeQuickTemplates,
  findMatchingQuickTemplate,
  hasUnsavedCreateDraft,
  buildDuplicateDraft,
  computeSwipeRevealState,
} from './src/tags-and-templates.js';
import {
  ANALYTICS_DIM_PALETTE,
  ANALYTICS_UNNAMED_MERCHANT,
  formatCompactCurrency,
  formatSavingsRateDisplay,
  shiftIsoDate,
  normalizeCustomDateRange,
  resolveCustomRangePreset,
  computeAnalyticsModel,
  filterAnalyticsTransactions,
} from './src/analytics.js';

export {
  createCalculatorKeypad,
  createAmountKeypad,
  computeSwipeTargetPage,
  computeSettingsTabPage,
  computeSegmentedDragTarget,
  computeMonthSlideDirection,
  getTransactionSyncBadge,
  stepDropletSpring,
  computeDropletVisualState,
  computeHeaderCollapseState,
  computeSheetDismissState,
  shouldPreventSheetPullTouchMove,
  prefersReducedMotion,
  HAPTIC_PATTERNS,
  triggerHaptic,
  extractNoteTags,
  stripNoteTags,
  toggleNoteTag,
  collectNoteTagsSummary,
  MAX_CREATE_BATCH_SIZE,
  MAX_MUTATION_BATCH_SIZE,
  sortSyncQueueForDisplay,
  MAX_QUICK_TEMPLATES,
  sanitizeQuickTemplates,
  findMatchingQuickTemplate,
  hasUnsavedCreateDraft,
  buildDuplicateDraft,
  computeSwipeRevealState,
  ANALYTICS_DIM_PALETTE,
  ANALYTICS_UNNAMED_MERCHANT,
  formatCompactCurrency,
  formatSavingsRateDisplay,
  shiftIsoDate,
  normalizeCustomDateRange,
  resolveCustomRangePreset,
  computeAnalyticsModel,
  filterAnalyticsTransactions,
};

/**
 * SheetFlow 核心領域模型、同步引擎與 iOS PWA 介面控制器。
 * 純 ES6+ 零依賴模組，直接相容靜態託管與 Node 測試環境。
 */

export const APP_VERSION = '0.15.4.0';
import {
  MASKED_AMOUNT,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  MASTER_LEDGER_NAME,
  LEGACY_DAILY_LEDGER_NAME,
  DEFAULT_LEDGER_NAME,
  DEFAULT_LEDGERS,
  CATEGORY_ICONS,
  CATEGORY_VISUALS,
  CATEGORY_ICON_LIBRARY,
  CATEGORY_COLOR_PRESETS,
  resolveCategoryColor,
  CUSTOM_BADGE_PALETTE,
  getCategoryVisual,
  reorderListItem,
  computeDragTargetIndex,
  filterTransactions,
  WEEKDAY_LABELS,
  shiftIsoDays,
  groupTransactionsByDate,
  formatLocalDate,
  sanitizeBillingStartDay,
  resolveBillingCycleRange,
  resolveBillingMonthForDate,
  resolveDefaultCreateDate,
  selectTopBudgetAlertCategories,
  formatTransactionsToCsv,
  resolveBatchSelectionMeta,
  formatCurrency,
  resolveYearMonth,
  shiftYearMonth,
  MAX_SKIPPED_RECURRING_IDS,
  getMaxDayForRecurringMonth,
  resolveMonthlyOccurrenceDate,
  computeDueRecurringOccurrences,
  computeNextRecurringOccurrenceDate,
  sanitizeRecurringRules,
  sanitizeBudgetSnapshot,
  hasBudgetSnapshotValues,
  sanitizeBudgetsMap,
  cloneBudgetsMap,
  computeCategoryBudgetRemaining,
  formatEditorBudgetHint,
  getBudgetSeverity,
  computeBudgetModel,
  sanitizeSkippedRecurringIds,
  resolveDateInput,
  formatNotePreview,
  formatDateDisplayLabel,
  buildCalendarMonthGrid,
  buildCalendarYearRange,
  resolveCalendarYearMonthSelection,
  computeYearListScrollTop,
  MERCHANT_FREQ_WINDOW_DAYS,
  computeRollingWindowCutoff,
  toggleMerchantChipValue,
  resolveHeaderMonthSwipe,
  resolveCalendarSwipeStep,
  TX_TYPE,
  SYNC_STATUS,
  QUEUE_OP,
  validateConfigInput,
  toggleAmountPrivacy,
  validateTransactionFields,
  validateGasUrl,
  STORAGE_KEYS,
  sanitizeOptionalList,
  sanitizeMerchantNotesMap,
  cloneNotesMap,
  matchesTransactionSearch,
  filterAndSummarizeSearchTransactions,
  normalizeLedgerName,
  sanitizeLedgersList,
  sanitizeCatalogList,
  readJson,
  MAX_REMOTE_CACHE_MONTHS,
  pruneRemoteCache,
  writeJson,
  isPlainObject,
} from './src/domain.js';

import { createLedgerStore } from './src/store.js';
import { createSyncEngine } from './src/sync.js';

export {
  MASKED_AMOUNT,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  MASTER_LEDGER_NAME,
  LEGACY_DAILY_LEDGER_NAME,
  DEFAULT_LEDGER_NAME,
  DEFAULT_LEDGERS,
  CATEGORY_ICONS,
  CATEGORY_VISUALS,
  reorderListItem,
  computeDragTargetIndex,
  filterTransactions,
  groupTransactionsByDate,
  formatLocalDate,
  sanitizeBillingStartDay,
  resolveBillingCycleRange,
  resolveBillingMonthForDate,
  resolveDefaultCreateDate,
  selectTopBudgetAlertCategories,
  formatTransactionsToCsv,
  resolveBatchSelectionMeta,
  formatCurrency,
  resolveYearMonth,
  shiftYearMonth,
  getMaxDayForRecurringMonth,
  resolveMonthlyOccurrenceDate,
  computeDueRecurringOccurrences,
  computeNextRecurringOccurrenceDate,
  computeCategoryBudgetRemaining,
  formatEditorBudgetHint,
  computeBudgetModel,
  resolveDateInput,
  formatNotePreview,
  formatDateDisplayLabel,
  buildCalendarMonthGrid,
  buildCalendarYearRange,
  resolveCalendarYearMonthSelection,
  computeYearListScrollTop,
  MERCHANT_FREQ_WINDOW_DAYS,
  toggleMerchantChipValue,
  resolveHeaderMonthSwipe,
  resolveCalendarSwipeStep,
  TX_TYPE,
  SYNC_STATUS,
  QUEUE_OP,
  toggleAmountPrivacy,
  validateGasUrl,
  matchesTransactionSearch,
  filterAndSummarizeSearchTransactions,
  normalizeLedgerName,
  MAX_REMOTE_CACHE_MONTHS,
  pruneRemoteCache,
  createLedgerStore,
  createSyncEngine,
};

function formatSignedCurrency(amount) {
  if (amount < 0) return `-NT$ ${formatCurrency(Math.abs(amount))}`;
  return `NT$ ${formatCurrency(amount)}`;
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

const THEME_META_BG = Object.freeze({
  'paper-light': '#F5F2EB',
  'paper-dark': '#161719',
  'glass-flat': '#070709',
});

function normalizeThemeId(value) {
  if (value === 'paper-light' || value === 'paper-dark' || value === 'glass-flat') {
    return value;
  }
  if (value === 'light') return 'paper-light';
  if (value === 'dark') return 'glass-flat';
  return 'paper-light';
}

function getActiveTheme() {
  if (typeof document !== 'undefined' && document.documentElement?.dataset?.theme) {
    return normalizeThemeId(document.documentElement.dataset.theme);
  }
  return 'paper-light';
}

let storeRefForUi = null;

function getCategoryVisualForUi(category) {
  return getCategoryVisual(
    category,
    getActiveTheme(),
    storeRefForUi?.getCatalogs?.().categoryVisuals || null,
  );
}

function createCssCategoryBadgeEl(category) {
  const vis = getCategoryVisualForUi(category);
  const badge = createEl('span', 'sf-badge');
  badge.style.backgroundColor = vis.color;
  badge.style.setProperty('--badge-color', vis.color);
  badge.innerHTML = vis.svg;
  return badge;
}

function createCategoryBadgeEl(category, sizePx = 36, radiusPx = 10) {
  const badge = createCssCategoryBadgeEl(category);
  badge.style.width = `${sizePx}px`;
  badge.style.height = `${sizePx}px`;
  badge.style.borderRadius = `${radiusPx}px`;
  return badge;
}

function formatMonthPillLabel(monthKey) {
  const [y, m] = String(monthKey).split('-').map(Number);
  return `${y}年 ${m}月`;
}



function triggerTransientClass(el, className, durationMs = 340) {
  if (!el || prefersReducedMotion()) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  window.setTimeout(() => el.classList.remove(className), durationMs);
}


// optics, gestures, and renderDonutSvg extracted to ./src/views/optics-and-gestures.js

/**
 * 偵測本次啟動是否剛從舊版本升級（純函式，便於單元測試）。
 */
export function detectAppVersionUpgrade(storage, currentVersion) {
  const key = 'sheetflow_last_version';
  let prev = '';
  try {
    prev = String(storage?.getItem?.(key) || '').trim();
  } catch {
    prev = '';
  }
  const curr = String(currentVersion || '').trim();
  try {
    if (curr && storage?.setItem) {
      storage.setItem(key, curr);
    }
  } catch {
    // 忽略儲存限制
  }
  return {
    upgraded: Boolean(prev && curr && prev !== curr),
    prevVersion: prev,
    currentVersion: curr,
  };
}

export function computeBackoffDelayMs(attempt, schedule = [5000, 15000, 45000]) {
  const idx = Math.floor(Number(attempt));
  if (!Number.isFinite(idx) || idx < 0 || idx >= schedule.length) return null;
  return schedule[idx];
}

export function parseSwAppVersion(swText) {
  const match = String(swText || '').match(
    /APP_VERSION\s*=\s*['"]([0-9]+\.[0-9]+\.[0-9]+\.[0-9]+)['"]/,
  );
  return match ? match[1] : '';
}

function initServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    return { checkForUpdate: async () => ({ updated: false, unsupported: true }) };
  }

  const isLocalPreview =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  if (isLocalPreview) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
    if (typeof caches !== 'undefined') {
      caches
        .keys()
        .then((keys) =>
          Promise.all(keys.filter((k) => k.startsWith('sheetflow-')).map((k) => caches.delete(k))),
        )
        .catch(() => {});
    }
    return { checkForUpdate: async () => ({ updated: false }) };
  }

  const hadController = Boolean(navigator.serviceWorker.controller);
  let swReloading = false;
  let userRequestedReload = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || swReloading || !userRequestedReload) return;
    swReloading = true;
    window.location.reload();
  });

  function activateWaiting(reg, { forceReload = false } = {}) {
    if (reg?.waiting) {
      if (forceReload) userRequestedReload = true;
      reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      return true;
    }
    return false;
  }

  let regPromise = null;
  function ensureRegistered() {
    if (!regPromise) {
      regPromise = navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          reg.update().catch(() => {});
          return reg;
        })
        .catch(() => null);
    }
    return regPromise;
  }

  if (document.readyState === 'complete') {
    void ensureRegistered();
  } else {
    window.addEventListener('load', () => void ensureRegistered(), { once: true });
  }

  async function waitForInstallingAndActivate(installingWorker, reg, applyImmediately) {
    if (!installingWorker) return false;
    if (!applyImmediately) return true;
    return new Promise((resolve) => {
      let settled = false;
      const finish = (val) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve(val);
      };
      const timer = window.setTimeout(() => finish(false), 12000);
      const onStateChange = () => {
        if (installingWorker.state === 'installed') {
          if (reg.waiting) {
            activateWaiting(reg, { forceReload: true });
            finish(true);
          } else {
            userRequestedReload = true;
            window.location.reload();
            finish(true);
          }
        } else if (installingWorker.state === 'activated') {
          if (hadController && !swReloading) {
            swReloading = true;
            window.location.reload();
          }
          finish(true);
        } else if (installingWorker.state === 'redundant') {
          finish(false);
        }
      };
      installingWorker.addEventListener('statechange', onStateChange);
      onStateChange();
    });
  }

  async function checkForUpdate({ applyImmediately = false } = {}) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { updated: false, offline: true };
    }
    try {
      const reg = await ensureRegistered();
      if (!reg) return { updated: false, offline: true };
      await reg.update();
      if (reg.waiting) {
        if (applyImmediately) {
          activateWaiting(reg, { forceReload: true });
        }
        return { updated: true };
      }
      if (reg.installing) {
        const installed = await waitForInstallingAndActivate(
          reg.installing,
          reg,
          applyImmediately,
        );
        return { updated: installed };
      }
      if (applyImmediately && typeof fetch === 'function') {
        const res = await fetch(`./sw.js?t=${Date.now()}`, { cache: 'no-store' });
        if (res && res.ok) {
          const remoteVer = parseSwAppVersion(await res.text());
          if (remoteVer && remoteVer !== APP_VERSION) {
            if (typeof caches !== 'undefined') {
              const keys = await caches.keys();
              await Promise.all(
                keys.filter((k) => k.startsWith('sheetflow-')).map((k) => caches.delete(k)),
              );
            }
            await reg.unregister().catch(() => {});
            swReloading = true;
            window.setTimeout(() => window.location.reload(), 180);
            return { updated: true };
          }
        }
      }
      return { updated: false };
    } catch {
      return { updated: false, offline: true };
    }
  }

  return { checkForUpdate };
}

/**
 * 建立跨平台 App Store 凸透鏡水滴光學渲染器（WebGL1 為主，無 WebGL 時自動切換 2D Canvas）。
 */
// createDropletLensRenderer extracted to ./src/views/optics-and-gestures.js

/**
 * 瀏覽器端 PWA UI 控制器（Variant A 純淨 Apple 原生體驗，Node 測試環境不會執行）。
 */
function initBrowserApp() {
  if (
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('safeArea') === 'iphone15pro'
  ) {
    document.documentElement.classList.add('preview-iphone15pro');
  }
  const store = createLedgerStore({ storage: window.localStorage });
  storeRefForUi = store;
  const syncEngine = createSyncEngine({ store });
  const calc = createCalculatorKeypad();
  const CATALOG_TAB_ORDER = [
    'ledgers',
    'expenseCategories',
    'incomeCategories',
    'paymentMethods',
    'merchants',
  ];
  const SETTINGS_TAB_ORDER = ['connection', 'catalogs', 'recurring', 'about'];
  const ANALYTICS_SCOPE_ORDER = ['month', 'year', 'custom'];
  const MAIN_TABS = ['ledger', 'analytics', 'budget'];
  const defaultCustomRange = resolveCustomRangePreset('30d', formatLocalDate(new Date()));

  const state = {
    activeTab: 'ledger', // 'ledger' | 'analytics' | 'budget'
    currentPage: 0,
    dirtyPages: { ledger: false, analytics: false, budget: false },
    budgetExpandedCat: null,
    ledgerBudgetExpanded: false,
    ledgerBudgetHasAlerts: false,
    batchMode: false,
    batchSelectedIds: new Set(),
    batchPickerKind: null,
    batchPickerDraftValue: '',
    selectedMonth: resolveBillingMonthForDate(
      formatLocalDate(new Date()),
      store.getBillingStartDay(),
    ),
    activeLedger: store.getActiveLedger(),
    ledgerPopoverOpen: false,
    analyticsScope: 'month', // 'month' | 'year' | 'custom'
    analyticsCustomStart: defaultCustomRange.startDate,
    analyticsCustomEnd: defaultCustomRange.endDate,
    analyticsCustomPreset: '30d',
    analyticsType: TX_TYPE.expense,
    analyticsDim: 'category', // 'category' | 'payment' | 'ledger'
    analyticsSelectedDim: null,
    analyticsSelectedBucket: null,
    analyticsSelectedMerchant: null,
    analyticsSelectedTag: null,
    analyticsShowAll: false,
    analyticsLimit: 25,
    syncedYears: new Set(),
    inflightYears: new Set(),
    catalogTab: 'ledgers',
    pendingNewCategoryVisual: { icon: '', color: '' },
    editingCatalogName: null,
    selectedMerchantForNotes: null,
    editingMerchantNote: null,
    editingRecurringRule: null,
    recurringFormType: TX_TYPE.expense,
    recurringFormFreq: 'monthly',
    recurringFormCategory: EXPENSE_CATEGORIES[0],
    recurringFormPayment: PAYMENT_METHODS[0],
    recurringFormLedger: MASTER_LEDGER_NAME,
    settingsTabIndex: 0,
    privacy: store.getPrivacyPrefs(),
    isSyncing: false,
    editingTx: null,
    sheetType: TX_TYPE.expense,
    sheetLedger: store.getActiveLedger(),
    sheetLedgerMenuOpen: false,
    sheetCategory: EXPENSE_CATEGORIES[0],
    sheetPayment: store.getLastPaymentMethod(),
    sheetCategoryTouched: false,
    sheetPaymentTouched: false,
    editorBudgetBase: null,
    sheetDate: formatLocalDate(new Date()),
    sheetNote: '',
    noteDraftOriginal: '',
    noteCalcSnapshot: null,
    searchQuery: '',
    searchType: 'all', // 'all' | '支出' | '收入'
    searchLedgerScope: 'current', // 'current' | 'all'
    searchCloudRows: null,
    searchCloudQuery: '',
    searchCloudStatus: 'idle', // 'idle' | 'loading' | 'cloud' | 'offline' | 'unconfigured' | 'outdated' | 'error'
    searchCloudTruncated: false,
    searchDebounceTimer: null,
    searchRequestSeq: 0,
    calendarMonth: formatLocalDate(new Date()).slice(0, 7),
    calendarViewMode: 'days', // 'days' | 'ym'
    calendarContext: 'editor', // 'editor' | 'period'
    toastTimer: null,
    pendingDeleteFlush: null,
    suppressTabClick: false,
    suppressHeaderClick: false,
    lastDisplayedAmounts: { expense: null, income: null, balance: null },
  };

  const els = {
    appStage: document.getElementById('app-stage'),
    headerCurtain: document.getElementById('header-curtain'),
    topHeader: document.getElementById('top-header'),
    headerLeft: document.getElementById('header-left'),
    monthPill: document.getElementById('month-pill'),
    monthLabel: document.getElementById('month-label'),
    compactLedgerBtn: document.getElementById('compact-ledger-btn'),
    compactLedgerTitle: document.getElementById('compact-ledger-title'),
    syncNowBtn: document.getElementById('sync-now-btn'),
    syncPillText: document.getElementById('sync-pill-text'),
    openSearchBtn: document.getElementById('open-search-btn'),
    openSettingsBtn: document.getElementById('open-settings-btn'),
    searchModal: document.getElementById('search-modal'),
    searchSheetPanel: document.getElementById('search-sheet-panel'),
    searchSheetGrab: document.getElementById('search-sheet-grab'),
    searchDoneBtn: document.getElementById('search-done-btn'),
    searchInput: document.getElementById('search-input'),
    searchClearBtn: document.getElementById('search-clear-btn'),
    searchTypeSeg: document.getElementById('search-type-seg'),
    searchTypeBtns: Array.from(document.querySelectorAll('.search-type-btn')),
    searchLedgerToggleBtn: document.getElementById('search-ledger-toggle-btn'),
    searchSummaryBar: document.getElementById('search-summary-bar'),
    searchSummaryText: document.getElementById('search-summary-text'),
    searchCloudStatus: document.getElementById('search-cloud-status'),
    searchQuickSection: document.getElementById('search-quick-section'),
    searchQuickChips: document.getElementById('search-quick-chips'),
    searchTagSection: document.getElementById('search-tag-section'),
    searchTagChips: document.getElementById('search-tag-chips'),
    noteTagSection: document.getElementById('note-tag-section'),
    noteTagChips: document.getElementById('note-tag-chips'),
    analyticsTagsCard: document.getElementById('analytics-tags-card'),
    analyticsTagsList: document.getElementById('analytics-tags-list'),
    searchResultsList: document.getElementById('search-results-list'),
    largeTitleRow: document.getElementById('large-title-row'),
    ledgerSwitcherBtn: document.getElementById('ledger-switcher-btn'),
    headerTitle: document.getElementById('header-title'),
    ledgerPopover: document.getElementById('ledger-popover'),
    recordsCount: document.getElementById('records-count'),
    pagerViewport: document.getElementById('pager-viewport'),
    pagerTrack: document.getElementById('pager-track'),
    recordsStatusBanner: document.getElementById('records-status-banner'),
    ledgerSummaryStrip: document.getElementById('ledger-summary-strip'),
    viewLedger: document.getElementById('view-ledger'),
    viewAnalytics: document.getElementById('view-analytics'),
    viewBudget: document.getElementById('view-budget'),
    ledgerBudgetStrip: document.getElementById('ledger-budget-strip'),
    ledgerBudgetLabel: document.getElementById('ledger-budget-label'),
    ledgerBudgetText: document.getElementById('ledger-budget-text'),
    ledgerBudgetChevron: document.getElementById('ledger-budget-chevron'),
    ledgerBudgetDrawer: document.getElementById('ledger-budget-drawer'),
    ledgerBudgetFill: document.getElementById('ledger-budget-fill'),
    budgetHeroSource: document.getElementById('budget-hero-source'),
    budgetEditBtn: document.getElementById('budget-edit-btn'),
    budgetHeroBody: document.getElementById('budget-hero-body'),
    budgetCatList: document.getElementById('budget-cat-list'),
    budgetModal: document.getElementById('budget-modal'),
    budgetSheetPanel: document.getElementById('budget-sheet-panel'),
    budgetSheetGrab: document.getElementById('budget-sheet-grab'),
    budgetModalTitle: document.getElementById('budget-modal-title'),
    budgetCancelBtn: document.getElementById('budget-cancel-btn'),
    budgetSaveBtn: document.getElementById('budget-save-btn'),
    budgetForm: document.getElementById('budget-form'),
    budgetTotalInput: document.getElementById('budget-total-input'),
    budgetCatSumHint: document.getElementById('budget-cat-sum-hint'),
    budgetCatInputs: document.getElementById('budget-cat-inputs'),
    budgetSyncFutureBtn: document.getElementById('budget-sync-future-btn'),
    budgetClearBtn: document.getElementById('budget-clear-btn'),
    editBudgetHint: document.getElementById('edit-budget-hint'),
    analyticsScopeSeg: document.getElementById('analytics-scope-seg'),
    analyticsScopeBtns: Array.from(document.querySelectorAll('[data-analytics-scope]')),
    analyticsCustomBar: document.getElementById('analytics-custom-bar'),
    analyticsCustomStartBtn: document.getElementById('analytics-custom-start-btn'),
    analyticsCustomEndBtn: document.getElementById('analytics-custom-end-btn'),
    analyticsCustomDays: document.getElementById('analytics-custom-days'),
    analyticsPresetBtns: Array.from(document.querySelectorAll('[data-analytics-preset]')),
    analyticsKpiGrid: document.getElementById('analytics-kpi-grid'),
    analyticsTopIncrease: document.getElementById('analytics-top-increase'),
    analyticsCard: document.getElementById('analytics-card'),
    analyticsDonutTitle: document.getElementById('analytics-donut-title'),
    analyticsTypeSeg: document.getElementById('analytics-type-seg'),
    analyticsTypeBtns: Array.from(document.querySelectorAll('[data-analytics-type]')),
    analyticsDimSeg: document.getElementById('analytics-dim-seg'),
    analyticsDimBtns: Array.from(document.querySelectorAll('[data-analytics-dim]')),
    analyticsTimeCard: document.getElementById('analytics-time-card'),
    analyticsTimeTitle: document.getElementById('analytics-time-title'),
    analyticsTimeRange: document.getElementById('analytics-time-range'),
    analyticsTimeCallout: document.getElementById('analytics-time-callout'),
    analyticsAvgRule: document.getElementById('analytics-avg-rule'),
    analyticsAvgTag: document.getElementById('analytics-avg-tag'),
    analyticsTimeBars: document.getElementById('analytics-time-bars'),
    analyticsMerchantsCard: document.getElementById('analytics-merchants-card'),
    analyticsMerchantsTitle: document.getElementById('analytics-merchants-title'),
    analyticsMerchantsList: document.getElementById('analytics-merchants-list'),
    analyticsDrilldownCollapsed: document.getElementById('analytics-drilldown-collapsed'),
    analyticsDrilldownHint: document.getElementById('analytics-drilldown-hint'),
    analyticsShowAllBtn: document.getElementById('analytics-show-all-btn'),
    analyticsDrilldownActive: document.getElementById('analytics-drilldown-active'),
    analyticsExpandMoreWrap: document.getElementById('analytics-expand-more-wrap'),
    analyticsExpandMoreBtn: document.getElementById('analytics-expand-more-btn'),
    summaryExpense: document.getElementById('summary-expense'),
    summaryIncome: document.getElementById('summary-income'),
    summaryBalance: document.getElementById('summary-balance'),
    toggleHideExpense: document.getElementById('toggle-hide-expense'),
    toggleHideIncome: document.getElementById('toggle-hide-income'),
    toggleHideAll: document.getElementById('toggle-hide-all'),
    txGroups: document.getElementById('tx-groups'),
    breakdownHint: document.getElementById('breakdown-hint'),
    donutSvg: document.getElementById('donut-svg'),
    donutCenterLabel: document.getElementById('donut-center-label'),
    donutCenterValue: document.getElementById('donut-center-value'),
    breakdownList: document.getElementById('breakdown-list'),
    analyticsFilterBanner: document.getElementById('analytics-filter-banner'),
    analyticsTxGroups: document.getElementById('analytics-tx-groups'),
    toast: document.getElementById('toast'),
    toastText: document.getElementById('toast-text'),
    toastUndoBtn: document.getElementById('toast-undo-btn'),
    glassTabs: document.getElementById('glass-tabs'),
    glassTabsTrack: document.getElementById('glass-tabs-track'),
    glassTabsBaseItems: document.getElementById('glass-tabs-base-items'),
    glassTabRest: document.getElementById('glass-tab-rest'),
    glassTabLens: document.getElementById('glass-tab-lens'),
    lensCanvas: document.getElementById('lens-optics-canvas'),
    tabBtns: Array.from(document.querySelectorAll('.glass-tab-btn')),
    tabInners: Array.from(document.querySelectorAll('.glass-tab-btn .tab-inner')),
    navQueueBadge: document.getElementById('nav-queue-badge'),
    openCreateBtn: document.getElementById('open-create-btn'),
    editSaveTemplateBtn: document.getElementById('edit-save-template-btn'),
    quickTemplatesBackdrop: document.getElementById('quick-templates-backdrop'),
    quickTemplatesPopover: document.getElementById('quick-templates-popover'),
    quickTemplatesCount: document.getElementById('quick-templates-count'),
    quickTemplatesCloseBtn: document.getElementById('quick-templates-close-btn'),
    quickTemplatesList: document.getElementById('quick-templates-list'),
    queueModal: document.getElementById('queue-modal'),
    queueSheetPanel: document.getElementById('queue-sheet-panel'),
    queueSheetGrab: document.getElementById('queue-sheet-grab'),
    queueDoneBtn: document.getElementById('queue-done-btn'),
    queueSummaryText: document.getElementById('queue-summary-text'),
    queueSyncAllBtn: document.getElementById('queue-sync-all-btn'),
    queueRetryFailedBtn: document.getElementById('queue-retry-failed-btn'),
    queueList: document.getElementById('queue-list'),
    editModal: document.getElementById('edit-modal'),
    editSheetPanel: document.getElementById('edit-sheet-panel'),
    editSheetGrab: document.getElementById('edit-sheet-grab'),
    editCancelBtn: document.getElementById('edit-cancel-btn'),
    editModalTitle: document.getElementById('edit-modal-title'),
    editTypeSeg: document.getElementById('edit-type-seg'),
    editSegmentBtns: Array.from(document.querySelectorAll('.edit-segment-btn')),
    editSaveMoreBtn: document.getElementById('edit-save-more-btn'),
    editDuplicateBtn: document.getElementById('edit-duplicate-btn'),
    editRevertBtn: document.getElementById('edit-revert-btn'),
    editDeleteBtn: document.getElementById('edit-delete-btn'),
    editForm: document.getElementById('edit-form'),
    calcExpr: document.getElementById('calc-expr'),
    calcValue: document.getElementById('calc-value'),
    sheetCatGrid: document.getElementById('sheet-cat-grid'),
    sheetPaymentPills: document.getElementById('sheet-payment-pills'),
    sheetLedgerDropdown: document.getElementById('sheet-ledger-dropdown'),
    sheetLedgerBtn: document.getElementById('sheet-ledger-btn'),
    sheetLedgerLabel: document.getElementById('sheet-ledger-label'),
    sheetLedgerMenu: document.getElementById('sheet-ledger-menu'),
    editMerchant: document.getElementById('edit-merchant'),
    merchantChips: document.getElementById('merchant-chips'),
    editDateBtn: document.getElementById('edit-date-btn'),
    editDateLabel: document.getElementById('edit-date-label'),
    editDateQuickBtn: document.getElementById('edit-date-quick-btn'),
    editNoteTrigger: document.getElementById('edit-note-trigger'),
    editNotePreview: document.getElementById('edit-note-preview'),
    editNoteTags: document.getElementById('edit-note-tags'),
    noteModal: document.getElementById('note-modal'),
    noteCancelBtn: document.getElementById('note-cancel-btn'),
    noteDoneBtn: document.getElementById('note-done-btn'),
    noteClearBtn: document.getElementById('note-clear-btn'),
    noteCharCount: document.getElementById('note-char-count'),
    noteHistorySection: document.getElementById('note-history-section'),
    noteHistoryLabel: document.getElementById('note-history-label'),
    noteHistoryChips: document.getElementById('note-history-chips'),
    editNote: document.getElementById('edit-note'),
    dateModal: document.getElementById('date-modal'),
    calCard: document.querySelector('#date-modal .ios-calendar-card'),
    calPrevMonthBtn: document.getElementById('cal-prev-month-btn'),
    calNextMonthBtn: document.getElementById('cal-next-month-btn'),
    calMonthToggleBtn: document.getElementById('cal-month-toggle-btn'),
    calMonthTitle: document.getElementById('cal-month-title'),
    calWeekdays: document.getElementById('cal-weekdays'),
    calDaysViewport: document.getElementById('cal-days-viewport'),
    calDaysTrack: document.getElementById('cal-days-track'),
    calDaysPrev: document.getElementById('cal-days-prev'),
    calDaysGrid: document.getElementById('cal-days-grid'),
    calDaysNext: document.getElementById('cal-days-next'),
    calYmPicker: document.getElementById('cal-ym-picker'),
    calYearList: document.getElementById('cal-year-list'),
    calMonthGrid: document.getElementById('cal-month-grid'),
    calTodayBtn: document.getElementById('cal-today-btn'),
    calDoneBtn: document.getElementById('cal-done-btn'),
    editError: document.getElementById('edit-error'),
    calcKeypad: document.getElementById('calc-keypad'),
    calcSubmitBtn: document.getElementById('calc-submit-btn'),
    settingsModal: document.getElementById('settings-modal'),
    settingsSheetPanel: document.getElementById('settings-sheet-panel'),
    settingsSheetGrab: document.getElementById('settings-sheet-grab'),
    settingsDoneBtn: document.getElementById('settings-done-btn'),
    settingsTabSeg: document.getElementById('settings-tab-seg'),
    settingsTabBtns: Array.from(document.querySelectorAll('.settings-tab-btn')),
    settingsPagerViewport: document.getElementById('settings-pager-viewport'),
    settingsPagerTrack: document.getElementById('settings-pager-track'),
    onboardingBanner: document.getElementById('onboarding-banner'),
    settingsForm: document.getElementById('settings-form'),
    gasUrlInput: document.getElementById('gas-url-input'),
    gasTokenInput: document.getElementById('gas-token-input'),
    toggleTokenBtn: document.getElementById('toggle-token-btn'),
    testConnectionBtn: document.getElementById('test-connection-btn'),
    connectionResult: document.getElementById('connection-result'),
    clearConfigBtn: document.getElementById('clear-config-btn'),
    catalogSeg: document.getElementById('catalog-seg'),
    catalogSegBtns: Array.from(document.querySelectorAll('.catalog-seg-btn')),
    catalogAddForm: document.getElementById('catalog-add-form'),
    catalogAddVisualBtn: document.getElementById('catalog-add-visual-btn'),
    catalogAddInput: document.getElementById('catalog-add-input'),
    catalogItemsList: document.getElementById('catalog-items-list'),
    recurringSummaryText: document.getElementById('recurring-summary-text'),
    recurringAddBtn: document.getElementById('recurring-add-btn'),
    recurringRulesList: document.getElementById('recurring-rules-list'),
    recurringModal: document.getElementById('recurring-modal'),
    recurringSheetPanel: document.getElementById('recurring-sheet-panel'),
    recurringSheetGrab: document.getElementById('recurring-sheet-grab'),
    recurringModalTitle: document.getElementById('recurring-modal-title'),
    recurringCancelBtn: document.getElementById('recurring-cancel-btn'),
    recurringSaveBtn: document.getElementById('recurring-save-btn'),
    recurringForm: document.getElementById('recurring-form'),
    recurringTypeSeg: document.getElementById('recurring-type-seg'),
    recurringTypeBtns: Array.from(document.querySelectorAll('.recurring-type-btn')),
    recurringFreqSeg: document.getElementById('recurring-freq-seg'),
    recurringFreqBtns: Array.from(document.querySelectorAll('.recurring-freq-btn')),
    recurringAmountInput: document.getElementById('recurring-amount-input'),
    recurringMonthWrap: document.getElementById('recurring-month-wrap'),
    recurringMonthInput: document.getElementById('recurring-month-input'),
    recurringDayPrefix: document.getElementById('recurring-day-prefix'),
    recurringDayInput: document.getElementById('recurring-day-input'),
    recurringNextHint: document.getElementById('recurring-next-hint'),
    recurringIncludeCurrentWrap: document.getElementById('recurring-include-current-wrap'),
    recurringIncludeCurrent: document.getElementById('recurring-include-current'),
    recurringIncludeCurrentLabel: document.getElementById('recurring-include-current-label'),
    recurringCategoryPills: document.getElementById('recurring-category-pills'),
    recurringPaymentPills: document.getElementById('recurring-payment-pills'),
    recurringLedgerPills: document.getElementById('recurring-ledger-pills'),
    recurringMerchantInput: document.getElementById('recurring-merchant-input'),
    recurringNoteInput: document.getElementById('recurring-note-input'),
    recurringFormError: document.getElementById('recurring-form-error'),
    recurringDeleteBtn: document.getElementById('recurring-delete-btn'),
    checkUpdateBtn: document.getElementById('check-update-btn'),
    billingDayDecBtn: document.getElementById('billing-day-dec-btn'),
    billingDayIncBtn: document.getElementById('billing-day-inc-btn'),
    billingStartDayLabel: document.getElementById('billing-start-day-label'),
    billingDayPresetBtns: Array.from(document.querySelectorAll('.billing-preset-btn')),
    billingCyclePreview: document.getElementById('billing-cycle-preview'),
    billingCycleBadge: document.getElementById('billing-cycle-badge'),
    exportCsvMonthBtn: document.getElementById('export-csv-month-btn'),
    exportCsvYearBtn: document.getElementById('export-csv-year-btn'),
    ledgerBatchToggleBtn: document.getElementById('ledger-batch-toggle-btn'),
    bottomDock: document.querySelector('.bottom-dock'),
    batchActionBar: document.getElementById('batch-action-bar'),
    batchSelectAllBtn: document.getElementById('batch-select-all-btn'),
    batchCountLabel: document.getElementById('batch-count-label'),
    batchCategoryBtn: document.getElementById('batch-category-btn'),
    batchLedgerBtn: document.getElementById('batch-ledger-btn'),
    batchDeleteBtn: document.getElementById('batch-delete-btn'),
    batchDoneBtn: document.getElementById('batch-done-btn'),
    batchPickerModal: document.getElementById('batch-picker-modal'),
    batchPickerTitle: document.getElementById('batch-picker-title'),
    batchPickerList: document.getElementById('batch-picker-list'),
    batchPickerCancelBtn: document.getElementById('batch-picker-cancel-btn'),
    batchPickerApplyBtn: document.getElementById('batch-picker-apply-btn'),
    appVersion: document.getElementById('app-version'),
    confirmModal: document.getElementById('confirm-modal'),
    confirmTitle: document.getElementById('confirm-title'),
    confirmMessage: document.getElementById('confirm-message'),
    confirmCancelBtn: document.getElementById('confirm-cancel-btn'),
    confirmOkBtn: document.getElementById('confirm-ok-btn'),
  };

  let activeConfirmResolver = null;

  function resolveConfirmDialog(confirmed) {
    if (els.confirmModal) {
      els.confirmModal.hidden = true;
    }
    const resolve = activeConfirmResolver;
    activeConfirmResolver = null;
    if (resolve) resolve(Boolean(confirmed));
  }

  function openConfirmDialog({ title, message, confirmLabel = '確認', danger = false }) {
    if (!els.confirmModal || !els.confirmTitle || !els.confirmMessage || !els.confirmOkBtn) {
      return Promise.resolve(true);
    }
    if (activeConfirmResolver) {
      resolveConfirmDialog(false);
    }
    els.confirmTitle.textContent = title;
    els.confirmMessage.textContent = message;
    els.confirmOkBtn.textContent = confirmLabel;
    els.confirmOkBtn.className = `ios-alert-btn${danger ? ' is-danger' : ' is-primary'}`;
    els.confirmModal.hidden = false;
    return new Promise((resolve) => {
      activeConfirmResolver = resolve;
    });
  }

  const EYE_OPEN_SVG =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF_SVG =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.4 18.4 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.9 10.9 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

  function formatExpenseAmount(amount) {
    return state.privacy.hideExpense ? `NT$ ${MASKED_AMOUNT}` : `NT$ ${formatCurrency(amount)}`;
  }

  function formatIncomeAmount(amount) {
    return state.privacy.hideIncome ? `NT$ ${MASKED_AMOUNT}` : `NT$ ${formatCurrency(amount)}`;
  }

  function formatBalanceAmount(amount) {
    return state.privacy.hideExpense || state.privacy.hideIncome
      ? `NT$ ${MASKED_AMOUNT}`
      : formatSignedCurrency(amount);
  }

  function formatTxSignedAmount(tx) {
    const isInc = tx.type === TX_TYPE.income;
    const isMasked = isInc ? state.privacy.hideIncome : state.privacy.hideExpense;
    return `${isInc ? '+' : '-'}NT$ ${isMasked ? MASKED_AMOUNT : formatCurrency(tx.amount)}`;
  }

  function formatTxRawAmount(type, amount) {
    return type === TX_TYPE.income ? formatIncomeAmount(amount) : formatExpenseAmount(amount);
  }

  function renderPrivacyButtons() {
    const hideExp = state.privacy.hideExpense;
    const hideInc = state.privacy.hideIncome;
    const hideAll = hideExp && hideInc;
    const specs = [
      {
        el: els.toggleHideExpense,
        hidden: hideExp,
        hiddenLabel: '顯示支出金額',
        shownLabel: '隱藏支出金額',
      },
      {
        el: els.toggleHideIncome,
        hidden: hideInc,
        hiddenLabel: '顯示收入金額',
        shownLabel: '隱藏收入金額',
      },
      {
        el: els.toggleHideAll,
        hidden: hideAll,
        hiddenLabel: '顯示全部收支金額',
        shownLabel: '隱藏全部收支金額',
      },
    ];
    for (const item of specs) {
      if (!item.el) continue;
      item.el.classList.toggle('is-hidden-active', item.hidden);
      item.el.setAttribute('aria-pressed', String(item.hidden));
      item.el.setAttribute('aria-label', item.hidden ? item.hiddenLabel : item.shownLabel);
      item.el.innerHTML = item.hidden ? EYE_OFF_SVG : EYE_OPEN_SVG;
    }
  }

  function flushPendingDeleteNow() {
    if (!state.pendingDeleteFlush) return;
    window.clearTimeout(state.pendingDeleteFlush.timer);
    const shouldSync = state.pendingDeleteFlush.shouldSync;
    state.pendingDeleteFlush = null;
    if (shouldSync) void runBackgroundSync();
  }

  function showToast(message, undoHandler = null) {
    window.clearTimeout(state.toastTimer);
    els.toastText.textContent = message;
    if (undoHandler) {
      els.toastUndoBtn.hidden = false;
      els.toastUndoBtn.onclick = () => {
        window.clearTimeout(state.toastTimer);
        els.toast.hidden = true;
        undoHandler();
      };
    } else {
      els.toastUndoBtn.hidden = true;
      els.toastUndoBtn.onclick = null;
    }
    els.toast.hidden = false;
    state.toastTimer = window.setTimeout(
      () => {
        els.toast.hidden = true;
        els.toastUndoBtn.hidden = true;
        els.toastUndoBtn.onclick = null;
      },
      undoHandler ? 4000 : 2200,
    );
  }

  function updateStatusIndicators() {
    const queue = store.getQueue();
    const pendingRenamesCount = store.getPendingRenames().length;
    const pendingCount =
      queue.filter((i) => i.syncStatus === SYNC_STATUS.pending).length + pendingRenamesCount;
    const failedCount = queue.filter((i) => i.syncStatus === SYNC_STATUS.failed).length;
    const unsyncedCount = queue.length + pendingRenamesCount;

    els.navQueueBadge.hidden = unsyncedCount === 0;
    els.navQueueBadge.textContent = String(unsyncedCount);

    els.syncNowBtn.classList.remove('has-pending', 'is-failed', 'is-offline', 'is-syncing');
    if (state.isSyncing) {
      els.syncNowBtn.classList.add('is-syncing', 'has-pending');
      els.syncPillText.textContent = '同步中…';
    } else if (failedCount > 0) {
      els.syncNowBtn.classList.add('is-failed');
      els.syncPillText.textContent = `失敗 ${failedCount}`;
    } else if (!navigator.onLine) {
      els.syncNowBtn.classList.add('is-offline');
      els.syncPillText.textContent = pendingCount > 0 ? `離線 ${pendingCount}` : '離線';
    } else if (!store.hasValidConfig()) {
      els.syncNowBtn.classList.add('has-pending');
      els.syncPillText.textContent = pendingCount > 0 ? `未連線 ${pendingCount}` : '未設定';
    } else if (pendingCount > 0) {
      els.syncNowBtn.classList.add('has-pending');
      els.syncPillText.textContent = `待同步 ${pendingCount}`;
    } else {
      els.syncPillText.textContent = '已同步';
    }
  }

  function renderStatusBanner(view) {
    els.recordsStatusBanner.replaceChildren();
    els.recordsStatusBanner.classList.remove('is-danger-banner');

    if (view.failedDeletes.length > 0) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.classList.add('is-danger-banner');
      const reason = view.failedDeletes[0].lastError || '請檢查連線或試算表狀態';
      els.recordsStatusBanner.appendChild(
        createEl('span', '', `有 ${view.failedDeletes.length} 筆刪除同步失敗：${reason}`),
      );
      const actions = createEl('div', 'banner-actions');
      const retryBtn = createEl('button', 'banner-btn', '重試刪除');
      retryBtn.type = 'button';
      retryBtn.addEventListener('click', () => {
        for (const item of view.failedDeletes) store.retryQueueItem(item.id);
        renderAll();
        void runBackgroundSync();
      });
      const cancelBtn = createEl('button', 'banner-btn', '取消刪除');
      cancelBtn.type = 'button';
      cancelBtn.addEventListener('click', () => {
        for (const item of view.failedDeletes) store.discardQueueItem(item.id);
        renderAll();
        showToast('已取消刪除並恢復紀錄');
      });
      actions.append(retryBtn, cancelBtn);
      els.recordsStatusBanner.appendChild(actions);
      return;
    }

    const failedVisible = view.transactions.filter((t) => t.syncStatus === SYNC_STATUS.failed);
    if (failedVisible.length > 0) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.classList.add('is-danger-banner');
      els.recordsStatusBanner.appendChild(
        createEl(
          'span',
          '',
          `有 ${failedVisible.length} 筆紀錄同步失敗：${failedVisible[0].lastError || '請點明細重試'}`,
        ),
      );
      const actions = createEl('div', 'banner-actions');
      const retryAllBtn = createEl('button', 'banner-btn', '全部重試');
      retryAllBtn.type = 'button';
      retryAllBtn.addEventListener('click', () => {
        store.retryAllFailed();
        renderAll();
        void runBackgroundSync();
      });
      actions.appendChild(retryAllBtn);
      els.recordsStatusBanner.appendChild(actions);
      return;
    }

    if (!store.hasValidConfig()) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.textContent = '尚未設定 GAS 連線，目前僅暫存於本機；設定後將自動同步。';
    } else if (!navigator.onLine) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.textContent =
        view.pendingDeletesCount > 0
          ? `目前離線，另有 ${view.pendingDeletesCount} 筆刪除將於恢復連線後自動同步。`
          : '目前處於離線狀態，新增、編輯與刪除將於連線恢復後自動同步。';
    } else if (view.pendingDeletesCount > 0) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.textContent = `有 ${view.pendingDeletesCount} 筆刪除作業待同步至 Google Sheets。`;
    } else {
      els.recordsStatusBanner.hidden = true;
    }
  }

  function renderTxGroupList(
    container,
    transactions,
    emptyMessage,
    animateStagger = false,
    { showLedgerBadge = false, onJumpMonth = null, enableBatchSelect = false } = {},
  ) {
    container.replaceChildren();
    const groups = groupTransactionsByDate(transactions, formatLocalDate(new Date()));
    if (groups.length === 0) {
      const card = createEl('div', 'inset-card');
      card.appendChild(createEl('div', 'empty-state', emptyMessage));
      container.appendChild(card);
      return;
    }

    groups.forEach((group, groupIndex) => {
      const section = createEl('section', `day-group${animateStagger ? ' is-entering' : ''}`);
      if (animateStagger) {
        section.style.setProperty('--stagger', String(Math.min(groupIndex, 5)));
      }
      const header = createEl('div', 'day-header');
      if (typeof onJumpMonth === 'function' && /^\d{4}-\d{2}-\d{2}$/.test(group.date || '')) {
        const targetMonth = group.date.slice(0, 7);
        const monthNum = Number(targetMonth.slice(5, 7));
        const leftWrap = createEl('span', 'day-header-left');
        leftWrap.appendChild(createEl('span', 'day-header-date', group.label));
        const jumpBtn = createEl('button', 'day-jump-month-btn', `跳至 ${monthNum}月 ↗`);
        jumpBtn.type = 'button';
        jumpBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          onJumpMonth(targetMonth);
        });
        leftWrap.appendChild(jumpBtn);
        header.appendChild(leftWrap);
      } else {
        header.appendChild(createEl('span', '', group.label));
      }
      const hasExpense = group.items.some((tx) => tx.type !== TX_TYPE.income);
      const hasIncome = group.items.some((tx) => tx.type === TX_TYPE.income);
      const rightParts = [];
      if (group.dayExpense > 0 || (hasExpense && !hasIncome)) {
        rightParts.push(`支出 ${formatExpenseAmount(group.dayExpense)}`);
      }
      if (group.dayIncome > 0 || (hasIncome && !hasExpense)) {
        rightParts.push(`收入 ${formatIncomeAmount(group.dayIncome)}`);
      }
      if (rightParts.length === 0) {
        if (hasExpense) rightParts.push(`支出 ${formatExpenseAmount(0)}`);
        if (hasIncome) rightParts.push(`收入 ${formatIncomeAmount(0)}`);
      }
      header.appendChild(createEl('span', 'tabular', rightParts.join(' · ')));
      section.appendChild(header);

      const card = createEl('div', 'tx-card-stack');
      for (const tx of group.items) {
        const wrap = createEl('div', 'tx-swipe-wrap');
        const actions = createEl('div', 'tx-swipe-actions');

        const dupBtn = createEl('button', 'tx-swipe-btn is-duplicate');
        dupBtn.type = 'button';
        dupBtn.setAttribute(
          'aria-label',
          `複製 ${tx.merchant || tx.category} ${formatTxRawAmount(tx.type, tx.amount)}`,
        );
        dupBtn.innerHTML =
          '<span class="tx-swipe-circle" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></span><span class="tx-swipe-label">複製</span>';
        dupBtn.addEventListener('click', () => {
          closeAllOpenSwipeRows();
          openDuplicateSheet(tx);
        });

        const delBtn = createEl('button', 'tx-swipe-btn is-delete');
        delBtn.type = 'button';
        delBtn.setAttribute(
          'aria-label',
          `刪除 ${tx.merchant || tx.category} ${formatTxRawAmount(tx.type, tx.amount)}`,
        );
        delBtn.innerHTML =
          '<span class="tx-swipe-circle" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></span><span class="tx-swipe-label">刪除</span>';
        delBtn.addEventListener('click', () =>
          void confirmAndDeleteTransaction(tx, { fromSwipeRow: true }),
        );
        actions.append(dupBtn, delBtn);

        const isBatchRow = enableBatchSelect && state.batchMode;
        const isBatchSelected = isBatchRow && state.batchSelectedIds.has(tx.id);
        const fg = createEl('div', `tx-row-fg${isBatchSelected ? ' is-batch-selected' : ''}`);
        if (isBatchRow) {
          const check = createEl('span', `tx-batch-check${isBatchSelected ? ' is-checked' : ''}`);
          check.setAttribute('aria-hidden', 'true');
          fg.appendChild(check);
        }
        fg.appendChild(createCategoryBadgeEl(tx.category, 36, 10));

        const main = createEl('div', 'tx-main');
        const titleLine = createEl('div', 'tx-title-line');
        if (tx.merchant) {
          titleLine.appendChild(createEl('span', 'tx-merchant', tx.merchant));
          titleLine.appendChild(createEl('span', 'tx-cat-chip', tx.category));
        } else {
          titleLine.appendChild(createEl('span', 'tx-merchant', tx.category));
        }
        titleLine.appendChild(createEl('span', 'tx-pay-chip', tx.paymentMethod));
        if (
          (showLedgerBadge || state.activeLedger === MASTER_LEDGER_NAME) &&
          tx.ledger &&
          tx.ledger !== MASTER_LEDGER_NAME
        ) {
          titleLine.appendChild(createEl('span', 'tx-ledger-chip', tx.ledger));
        }
        main.appendChild(titleLine);
        if (tx.note) {
          const cleanNote = stripNoteTags(tx.note);
          const tags = extractNoteTags(tx.note);
          if (cleanNote) {
            main.appendChild(createEl('span', 'tx-note', cleanNote));
          }
          if (tags.length > 0) {
            const tagRow = createEl('div', 'tx-tag-row');
            for (const tag of tags.slice(0, 4)) {
              tagRow.appendChild(createEl('span', 'tx-tag-chip', tag));
            }
            main.appendChild(tagRow);
          }
        }
        fg.appendChild(main);

        const right = createEl('div', 'tx-right');
        const isInc = tx.type === TX_TYPE.income;
        const amt = createEl(
          'span',
          `tx-amt tabular${isInc ? ' is-income' : ''}`,
          formatTxSignedAmount(tx),
        );
        right.appendChild(amt);
        const tagMeta = getTransactionSyncBadge(tx.syncStatus);
        if (tagMeta) {
          const tag = createEl('span', `tx-sync-tag${tagMeta.cls}`);
          tag.appendChild(createEl('span', 'tx-sync-dot'));
          tag.appendChild(document.createTextNode(tagMeta.label));
          right.appendChild(tag);
        }
        fg.appendChild(right);

        fg.addEventListener('click', () => {
          if (fg.dataset.justLongPressed) {
            delete fg.dataset.justLongPressed;
            return;
          }
          if (isBatchRow) {
            triggerHaptic('selection');
            if (state.batchSelectedIds.has(tx.id)) {
              state.batchSelectedIds.delete(tx.id);
            } else {
              state.batchSelectedIds.add(tx.id);
            }
            const checked = state.batchSelectedIds.has(tx.id);
            fg.classList.toggle('is-batch-selected', checked);
            const checkEl = fg.querySelector('.tx-batch-check');
            if (checkEl) checkEl.classList.toggle('is-checked', checked);
            updateBatchActionBar();
            return;
          }
          if (fg.dataset.justSwiped) return;
          if (wrap.classList.contains('is-open')) {
            closeAllOpenSwipeRows();
            return;
          }
          openEditSheet(tx);
        });
        if (!isBatchRow) {
          bindSwipeRow(wrap, fg);
          if (enableBatchSelect) {
            let lpTimer = null;
            let lpStartX = 0;
            let lpStartY = 0;
            const cancelLp = () => {
              if (lpTimer) {
                window.clearTimeout(lpTimer);
                lpTimer = null;
              }
            };
            fg.addEventListener('pointerdown', (e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              lpStartX = e.clientX;
              lpStartY = e.clientY;
              cancelLp();
              lpTimer = window.setTimeout(() => {
                lpTimer = null;
                if (wrap.classList.contains('is-open')) return;
                fg.dataset.justLongPressed = '1';
                triggerHaptic('selection');
                enterBatchMode(tx.id);
              }, 450);
            });
            fg.addEventListener('pointermove', (e) => {
              if (!lpTimer) return;
              if (Math.hypot(e.clientX - lpStartX, e.clientY - lpStartY) > 10) {
                cancelLp();
              }
            });
            fg.addEventListener('pointerup', cancelLp);
            fg.addEventListener('pointercancel', cancelLp);
            fg.addEventListener('pointerleave', cancelLp);
          }
        }

        wrap.append(actions, fg);
        card.appendChild(wrap);
      }
      section.appendChild(card);
      container.appendChild(section);
    });
  }

  const ANALYTICS_DIM_SVGS = {
    payment:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2.5"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    ledger:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  };

  function getAnalyticsDimVisual(key, dimension, idx) {
    const activeTheme = getActiveTheme();
    if (dimension === 'category') return getCategoryVisualForUi(key);
    const useMuji = activeTheme === 'paper-light' || activeTheme === 'paper-dark';
    const lightDimPalette = ['#5A7388', '#5E8068', '#B86544', '#A66570', '#876E88', '#658684', '#B58545', '#847D74'];
    const darkDimPalette = ['#4E8DC4', '#4FB37C', '#D67248', '#D45D79', '#9E6EC9', '#4BA8A8', '#DBA044', '#848C99'];
    const palette = activeTheme === 'paper-dark' ? darkDimPalette : useMuji ? lightDimPalette : ANALYTICS_DIM_PALETTE;
    return {
      color: palette[idx % palette.length],
      svg: ANALYTICS_DIM_SVGS[dimension] || ANALYTICS_DIM_SVGS.payment,
    };
  }

  function createAnalyticsDimBadgeEl(key, dimension, idx) {
    if (dimension === 'category') return createCategoryBadgeEl(key, 30, 8);
    const vis = getAnalyticsDimVisual(key, dimension, idx);
    const badge = createEl('span', 'sf-badge');
    badge.style.backgroundColor = vis.color;
    badge.style.setProperty('--badge-color', vis.color);
    badge.style.width = '30px';
    badge.style.height = '30px';
    badge.style.borderRadius = '8px';
    badge.innerHTML = vis.svg;
    return badge;
  }

  function resetAnalyticsSelections({ keepShowAll = false } = {}) {
    state.analyticsSelectedDim = null;
    state.analyticsSelectedBucket = null;
    state.analyticsSelectedMerchant = null;
    state.analyticsSelectedTag = null;
    if (!keepShowAll) state.analyticsShowAll = false;
    state.analyticsLimit = 25;
  }

  function syncAnalyticsSegmentedUi() {
    if (els.analyticsScopeSeg) {
      const scopeIdx = Math.max(0, ANALYTICS_SCOPE_ORDER.indexOf(state.analyticsScope));
      els.analyticsScopeSeg.dataset.index = String(scopeIdx);
      for (const btn of els.analyticsScopeBtns) {
        const active = btn.dataset.analyticsScope === state.analyticsScope;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }
    }
    if (els.analyticsCustomBar) {
      const isCustom = state.analyticsScope === 'custom';
      els.analyticsCustomBar.hidden = !isCustom;
      if (isCustom) {
        const range = normalizeCustomDateRange(
          state.analyticsCustomStart,
          state.analyticsCustomEnd,
        );
        if (els.analyticsCustomStartBtn) {
          els.analyticsCustomStartBtn.textContent = range.startDate.replace(/-/g, '/');
        }
        if (els.analyticsCustomEndBtn) {
          els.analyticsCustomEndBtn.textContent = range.endDate.replace(/-/g, '/');
        }
        if (els.analyticsCustomDays) {
          els.analyticsCustomDays.textContent = `${range.dayCount} 天`;
        }
        for (const btn of els.analyticsPresetBtns) {
          const active = btn.dataset.analyticsPreset === state.analyticsCustomPreset;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        }
      }
    }
    if (els.analyticsTypeSeg) {
      els.analyticsTypeSeg.dataset.index = state.analyticsType === TX_TYPE.income ? '1' : '0';
      for (const btn of els.analyticsTypeBtns) {
        const active = btn.dataset.analyticsType === state.analyticsType;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }
    }
    if (els.analyticsDimSeg) {
      const dimOrder = ['category', 'payment', 'ledger'];
      els.analyticsDimSeg.dataset.index = String(Math.max(0, dimOrder.indexOf(state.analyticsDim)));
      for (const btn of els.analyticsDimBtns) {
        const active = btn.dataset.analyticsDim === state.analyticsDim;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }
    }
  }

  function getAnalyticsViewData() {
    const selectedYear = state.selectedMonth.slice(0, 4);
    const isYear = state.analyticsScope === 'year';
    const isCustom = state.analyticsScope === 'custom';
    if (isCustom) {
      const customRange = normalizeCustomDateRange(
        state.analyticsCustomStart,
        state.analyticsCustomEnd,
      );
      const currentView = store.getDateRangeView(
        customRange.startDate,
        customRange.endDate,
        state.activeLedger,
      );
      const prevView = store.getDateRangeView(
        customRange.prevStartDate,
        customRange.prevEndDate,
        state.activeLedger,
      );
      return { isYear: false, isCustom: true, customRange, selectedYear, currentView, prevView };
    }
    const currentView = isYear
      ? store.getYearView(selectedYear, state.activeLedger)
      : store.getMonthView(state.selectedMonth, state.activeLedger);
    const prevKey = isYear
      ? String(Number(selectedYear) - 1)
      : shiftYearMonth(state.selectedMonth, -1);
    const prevView = isYear
      ? store.getYearView(prevKey, state.activeLedger)
      : store.getMonthView(prevKey, state.activeLedger);
    return { isYear, isCustom: false, customRange: null, selectedYear, currentView, prevView };
  }

  function toggleAnalyticsFilter({ dim = null, bucket = null, merchant = null, tag = null }) {
    if (dim !== null) {
      state.analyticsSelectedDim = state.analyticsSelectedDim === dim ? null : dim;
      state.analyticsSelectedBucket = null;
      state.analyticsSelectedMerchant = null;
      state.analyticsSelectedTag = null;
    } else if (merchant !== null) {
      state.analyticsSelectedMerchant = state.analyticsSelectedMerchant === merchant ? null : merchant;
      state.analyticsSelectedBucket = null;
      state.analyticsSelectedTag = null;
    } else if (tag !== null) {
      state.analyticsSelectedTag = state.analyticsSelectedTag === tag ? null : tag;
      state.analyticsSelectedDim = null;
      state.analyticsSelectedBucket = null;
      state.analyticsSelectedMerchant = null;
    } else if (bucket !== null) {
      state.analyticsSelectedBucket = state.analyticsSelectedBucket === bucket ? null : bucket;
      state.analyticsSelectedDim = null;
      state.analyticsSelectedMerchant = null;
      state.analyticsSelectedTag = null;
    } else {
      resetAnalyticsSelections();
    }
    state.analyticsLimit = 25;
    refreshAnalyticsOnly({ animateCharts: false });
  }

  function refreshAnalyticsOnly({ revealDonut = false, animateCharts = true } = {}) {
    updateHeaderPeriodChrome();
    if (state.activeTab === 'analytics') {
      updateRecordsCountLabel();
    }
    renderAnalyticsView({ animateCharts });
    if (revealDonut) triggerTransientClass(els.donutSvg, 'is-revealing', 520);
  }

  async function ensureAnalyticsYearSynced(year) {
    if (!/^\d{4}$/.test(String(year || ''))) return;
    if (state.syncedYears.has(year) || state.inflightYears.has(year)) return;
    if (!store.hasValidConfig() || navigator.onLine === false) return;
    state.inflightYears.add(year);
    state.isSyncing = true;
    updateStatusIndicators();
    try {
      const res = await syncEngine.refreshYear(year);
      if (res.ok) {
        state.syncedYears.add(year);
      } else if (res.error === 'OUTDATED_GAS') {
        state.syncedYears.add(year);
        showToast(res.message);
      }
    } finally {
      state.inflightYears.delete(year);
      state.isSyncing = false;
      updateStatusIndicators();
      renderAll();
    }
  }

  async function ensureAnalyticsYearsSynced(years) {
    const list = Array.isArray(years) ? years : [];
    for (const y of list) {
      await ensureAnalyticsYearSynced(y);
    }
  }

  function collectCustomRangeSyncYears(range) {
    const prevRange = normalizeCustomDateRange(range.prevStartDate, range.prevEndDate);
    return Array.from(new Set([...range.years, ...prevRange.years]));
  }

  function formatCustomRangeLabel(range) {
    if (!range) return '';
    const multiYear = range.years.length > 1;
    const fmt = (iso) => (multiYear ? iso.replace(/-/g, '/') : iso.slice(5).replace('-', '/'));
    return `${fmt(range.startDate)} – ${fmt(range.endDate)}`;
  }

  function applyAnalyticsCustomRange(startDate, endDate, presetKey = '') {
    const range = normalizeCustomDateRange(startDate, endDate);
    state.analyticsCustomStart = range.startDate;
    state.analyticsCustomEnd = range.endDate;
    state.analyticsCustomPreset = presetKey;
    resetAnalyticsSelections();
    refreshAnalyticsOnly({ revealDonut: true });
    void ensureAnalyticsYearsSynced(collectCustomRangeSyncYears(range));
  }

  function setAnalyticsScope(nextScope) {
    const resolved = ANALYTICS_SCOPE_ORDER.includes(nextScope) ? nextScope : 'month';
    if (state.analyticsScope === resolved) return;
    state.analyticsScope = resolved;
    resetAnalyticsSelections();
    refreshAnalyticsOnly({ revealDonut: true });
    if (resolved === 'year') {
      void ensureAnalyticsYearSynced(state.selectedMonth.slice(0, 4));
    } else if (resolved === 'custom') {
      const range = normalizeCustomDateRange(
        state.analyticsCustomStart,
        state.analyticsCustomEnd,
      );
      void ensureAnalyticsYearsSynced(collectCustomRangeSyncYears(range));
    }
  }

  function setAnalyticsType(nextType) {
    const resolved = nextType === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    if (state.analyticsType === resolved) return;
    state.analyticsType = resolved;
    resetAnalyticsSelections();
    refreshAnalyticsOnly({ revealDonut: true });
  }

  function setAnalyticsDim(nextDim) {
    const resolved = ['category', 'payment', 'ledger'].includes(nextDim) ? nextDim : 'category';
    if (state.analyticsDim === resolved) return;
    state.analyticsDim = resolved;
    state.analyticsSelectedDim = null;
    state.analyticsLimit = 25;
    refreshAnalyticsOnly({ revealDonut: true });
  }

  let analyticsView = null;
  function getAnalyticsView() {
    if (!analyticsView) {
      analyticsView = createAnalyticsView({
        state,
        els,
        helpers: {
          createEl,
          createCategoryBadgeEl,
          createAnalyticsDimBadgeEl,
          getCategoryVisualForUi,
          getAnalyticsDimVisual,
          getAnalyticsViewData,
          getBillingStartDay: () => store.getBillingStartDay(),
          formatExpenseAmount,
          formatTxRawAmount,
          formatCustomRangeLabel,
          animateRollNumber,
          renderTxGroupList,
          syncAnalyticsSegmentedUi,
        },
        actions: { toggleAnalyticsFilter, refreshAnalyticsOnly, resetAnalyticsSelections },
      });
    }
    return analyticsView;
  }
  const renderAnalyticsView = (...args) => getAnalyticsView().render(...args);

  const rollRafMap = new Map();
  const rollLastMap = new Map();

  function animateRollNumber(
    el,
    { key, target, format, duration = 340, startFromZero = false, forceFromZero = false } = {},
  ) {
    if (!el || typeof format !== 'function') return;
    const prevRaf = rollRafMap.get(key);
    if (prevRaf) {
      window.cancelAnimationFrame(prevRaf);
      rollRafMap.delete(key);
    }
    const prev = forceFromZero
      ? 0
      : rollLastMap.has(key)
      ? rollLastMap.get(key)
      : startFromZero
      ? 0
      : null;
    rollLastMap.set(key, target);
    if (
      prev === null ||
      prev === target ||
      prefersReducedMotion() ||
      typeof window.requestAnimationFrame !== 'function'
    ) {
      el.textContent = format(target);
      return;
    }
    const startVal = prev;
    const startTime = performance.now();
    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + (target - startVal) * eased);
      el.textContent = format(val);
      if (t < 1) {
        rollRafMap.set(key, window.requestAnimationFrame(step));
      } else {
        rollRafMap.delete(key);
        el.textContent = format(target);
      }
    }
    rollRafMap.set(key, window.requestAnimationFrame(step));
  }

  function animateCurrencyRoll(el, key, targetValue, signed = false) {
    const prev = state.lastDisplayedAmounts[key];
    state.lastDisplayedAmounts[key] = targetValue;
    const formatFn = signed ? formatSignedCurrency : (n) => `NT$ ${formatCurrency(n)}`;
    if (
      prev === null ||
      prev === targetValue ||
      prefersReducedMotion() ||
      typeof window.requestAnimationFrame !== 'function'
    ) {
      el.textContent = formatFn(targetValue);
      return;
    }
    rollLastMap.set(`summary_${key}`, prev);
    animateRollNumber(el, {
      key: `summary_${key}`,
      target: targetValue,
      format: formatFn,
      duration: 320,
    });
  }

  function updateHeaderPeriodChrome() {
    if (!els.monthLabel) return;
    if (state.activeTab === 'analytics' && state.analyticsScope === 'year') {
      els.monthLabel.textContent = `${state.selectedMonth.slice(0, 4)}年 全年`;
    } else if (state.activeTab === 'analytics' && state.analyticsScope === 'custom') {
      const range = normalizeCustomDateRange(
        state.analyticsCustomStart,
        state.analyticsCustomEnd,
      );
      els.monthLabel.textContent = formatCustomRangeLabel(range);
    } else {
      els.monthLabel.textContent = formatMonthPillLabel(state.selectedMonth);
    }
  }

  function updateRecordsCountLabel(view) {
    els.recordsCount.textContent =
      state.activeTab === 'analytics'
        ? state.analyticsScope === 'year'
          ? '年度分析'
          : state.analyticsScope === 'custom'
          ? '區間分析'
          : '本月分析'
        : state.activeTab === 'budget'
        ? '預算管理'
        : `共 ${view.transactions.length} 筆`;
    if (els.billingCycleBadge) {
      const bDay = store.getBillingStartDay();
      const showCycleBadge =
        bDay > 1 &&
        (state.activeTab === 'ledger' ||
          state.activeTab === 'budget' ||
          (state.activeTab === 'analytics' && state.analyticsScope === 'month'));
      if (showCycleBadge) {
        const range = resolveBillingCycleRange(state.selectedMonth, bDay);
        els.billingCycleBadge.textContent = range.label;
        els.billingCycleBadge.hidden = false;
      } else {
        els.billingCycleBadge.hidden = true;
      }
    }
    if (els.ledgerBatchToggleBtn) {
      const showBtn = state.activeTab === 'ledger' && view.transactions.length > 0 && !state.batchMode;
      els.ledgerBatchToggleBtn.hidden = !showBtn;
      els.ledgerBatchToggleBtn.textContent = '多選';
    }
  }

  function updateBatchActionBar() {
    if (!els.batchActionBar) return;
    const view = store.getMonthView(state.selectedMonth, state.activeLedger);
    const totalIds = view.transactions.map((t) => t.id);
    const selectedCount = totalIds.filter((id) => state.batchSelectedIds.has(id)).length;
    if (els.batchCountLabel) {
      els.batchCountLabel.textContent = `已選 ${selectedCount} 筆`;
    }
    if (els.batchSelectAllBtn) {
      const allSelected = totalIds.length > 0 && selectedCount === totalIds.length;
      els.batchSelectAllBtn.textContent = allSelected ? '取消全選' : '全選';
    }
    if (els.billingCycleBadge) {
      const bDay = store.getBillingStartDay();
      const showCycleBadge =
        bDay > 1 &&
        (state.activeTab === 'ledger' ||
          state.activeTab === 'budget' ||
          (state.activeTab === 'analytics' && state.analyticsScope === 'month'));
      if (showCycleBadge) {
        const range = resolveBillingCycleRange(state.selectedMonth, bDay);
        els.billingCycleBadge.textContent = range.label;
        els.billingCycleBadge.hidden = false;
      } else {
        els.billingCycleBadge.hidden = true;
      }
    }
    if (els.ledgerBatchToggleBtn) {
      els.ledgerBatchToggleBtn.hidden =
        state.activeTab !== 'ledger' || totalIds.length === 0 || state.batchMode;
    }
  }

  function closeBatchPickerModal() {
    if (!els.batchPickerModal) return;
    els.batchPickerModal.hidden = true;
    state.batchPickerKind = null;
    state.batchPickerDraftValue = '';
    if (els.batchPickerApplyBtn) els.batchPickerApplyBtn.disabled = true;
  }

  function enterBatchMode(initialTxId = null) {
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    state.batchMode = true;
    state.batchSelectedIds = new Set(initialTxId ? [initialTxId] : []);
    if (els.bottomDock) els.bottomDock.classList.add('is-batch-mode');
    if (els.batchActionBar) els.batchActionBar.hidden = false;
    updateBatchActionBar();
    renderAll();
  }

  function exitBatchMode() {
    if (!state.batchMode && state.batchSelectedIds.size === 0) return;
    state.batchMode = false;
    state.batchSelectedIds.clear();
    closeBatchPickerModal();
    if (els.bottomDock) els.bottomDock.classList.remove('is-batch-mode');
    if (els.batchActionBar) els.batchActionBar.hidden = true;
    renderAll();
  }

  function setLedgerPopoverExpanded(expanded) {
    if (els.ledgerSwitcherBtn) els.ledgerSwitcherBtn.setAttribute('aria-expanded', String(expanded));
    if (els.compactLedgerBtn) els.compactLedgerBtn.setAttribute('aria-expanded', String(expanded));
  }

  function closeLedgerPopover() {
    if (!state.ledgerPopoverOpen) return;
    state.ledgerPopoverOpen = false;
    if (els.ledgerPopover) els.ledgerPopover.hidden = true;
    setLedgerPopoverExpanded(false);
  }

  function toggleLedgerPopover() {
    if (state.suppressHeaderClick) return;
    state.ledgerPopoverOpen = !state.ledgerPopoverOpen;
    if (els.ledgerPopover) {
      if (
        state.ledgerPopoverOpen &&
        els.topHeader?.classList.contains('is-collapsed') &&
        els.compactLedgerBtn
      ) {
        const headerRect = els.topHeader.getBoundingClientRect();
        const btnRect = els.compactLedgerBtn.getBoundingClientRect();
        let leftPx =
          headerRect.width > 0
            ? Math.round(btnRect.left - headerRect.left)
            : els.compactLedgerBtn.offsetLeft || 126;
        els.ledgerPopover.hidden = false;
        const popW = els.ledgerPopover.offsetWidth || 196;
        const maxLeft = Math.max(12, Math.round((headerRect.width || 393) - popW - 12));
        leftPx = Math.max(12, Math.min(leftPx, maxLeft));
        els.ledgerPopover.style.setProperty('--compact-popover-left', `${leftPx}px`);
      } else {
        els.ledgerPopover.hidden = !state.ledgerPopoverOpen;
      }
    }
    setLedgerPopoverExpanded(state.ledgerPopoverOpen);
  }

  let headerCollapseRaf = 0;

  function scheduleHeaderCollapse() {
    if (headerCollapseRaf) return;
    if (typeof window.requestAnimationFrame !== 'function') {
      syncHeaderCollapse();
      return;
    }
    headerCollapseRaf = window.requestAnimationFrame(() => {
      headerCollapseRaf = 0;
      syncHeaderCollapse();
    });
  }

  function syncHeaderCollapse() {
    if (!els.topHeader) return;
    const activeScroller =
      state.currentPage === 2
        ? els.viewBudget
        : state.currentPage === 1
        ? els.viewAnalytics
        : els.viewLedger;
    const scrollTop = activeScroller ? activeScroller.scrollTop : 0;
    const h = computeHeaderCollapseState(scrollTop, { reducedMotion: prefersReducedMotion() });
    els.topHeader.style.setProperty('--large-op', h.largeOpacity.toFixed(3));
    els.topHeader.style.setProperty('--large-ty', `${h.largeTranslateY}px`);
    els.topHeader.style.setProperty('--compact-op', String(h.compactOpacity));
    els.topHeader.style.setProperty('--compact-ty', `${h.compactTranslateY}px`);
    els.topHeader.style.setProperty('--compact-scale', String(h.compactScale));
    els.topHeader.classList.toggle('is-collapsed', h.collapsed);
    if (els.headerCurtain) {
      els.headerCurtain.style.setProperty('--curtain-opacity', String(h.curtainOpacity));
    }
  }

  function renderLedgerPopover() {
    if (!els.ledgerPopover) return;
    const catalogs = store.getCatalogs();
    els.ledgerPopover.replaceChildren();
    for (const ledgerName of catalogs.ledgers) {
      const active = ledgerName === state.activeLedger;
      const opt = createEl('button', `ledger-option-btn${active ? ' is-active' : ''}`);
      opt.type = 'button';
      opt.setAttribute('role', 'option');
      opt.setAttribute('aria-selected', String(active));
      opt.appendChild(createEl('span', '', ledgerName));
      if (active) {
        const check = createEl('span', '', '✓');
        check.setAttribute('aria-hidden', 'true');
        opt.appendChild(check);
      }
      opt.addEventListener('click', () => {
        closeLedgerPopover();
        if (ledgerName !== state.activeLedger) {
          state.activeLedger = store.setActiveLedger(ledgerName);
          state.ledgerBudgetExpanded = false;
          exitBatchMode();
          resetAnalyticsSelections();
          renderAll({ animateCurrency: true });
        }
      });
      els.ledgerPopover.appendChild(opt);
    }
    const manageBtn = createEl('button', 'ledger-option-btn is-manage', '管理帳本…');
    manageBtn.type = 'button';
    manageBtn.addEventListener('click', () => {
      closeLedgerPopover();
      state.catalogTab = 'ledgers';
      openSettingsSheet(1);
    });
    els.ledgerPopover.appendChild(manageBtn);
  }

  function flushDirtyPages(targets = MAIN_TABS, cachedView = null) {
    const list = Array.isArray(targets) ? targets : [targets];
    const needLedger = list.includes('ledger') && state.dirtyPages.ledger;
    const needAnalytics = list.includes('analytics') && state.dirtyPages.analytics;
    const needBudget = list.includes('budget') && state.dirtyPages.budget;
    if (!needLedger && !needAnalytics && !needBudget) return;
    const view = cachedView || store.getMonthView(state.selectedMonth, state.activeLedger);
    if (needLedger) {
      state.dirtyPages.ledger = false;
      renderTxGroupList(
        els.txGroups,
        view.transactions,
        '此月份尚無明細，點右下角「＋」開始記一筆',
        false,
        { enableBatchSelect: true },
      );
    }
    if (needAnalytics) {
      state.dirtyPages.analytics = false;
      renderAnalyticsView();
    }
    if (needBudget) {
      state.dirtyPages.budget = false;
      renderBudgetView(view);
    }
  }

  function renderAll({ animateDirection = 0, animateCurrency = false, revealDonut = false } = {}) {
    state.activeLedger = store.getActiveLedger();
    const view = store.getMonthView(state.selectedMonth, state.activeLedger);

    updateHeaderPeriodChrome();
    els.headerTitle.textContent = state.activeLedger;
    if (els.compactLedgerTitle) els.compactLedgerTitle.textContent = state.activeLedger;
    renderLedgerPopover();
    updateRecordsCountLabel(view);

    renderPrivacyButtons();
    const balanceHidden = state.privacy.hideExpense || state.privacy.hideIncome;
    if (animateCurrency) {
      if (state.privacy.hideExpense) {
        els.summaryExpense.textContent = formatExpenseAmount(view.totalExpense);
      } else {
        animateCurrencyRoll(els.summaryExpense, 'expense', view.totalExpense, false);
      }
      if (state.privacy.hideIncome) {
        els.summaryIncome.textContent = formatIncomeAmount(view.totalIncome);
      } else {
        animateCurrencyRoll(els.summaryIncome, 'income', view.totalIncome, false);
      }
      if (balanceHidden) {
        els.summaryBalance.textContent = formatBalanceAmount(view.balance);
      } else {
        animateCurrencyRoll(els.summaryBalance, 'balance', view.balance, true);
      }
    } else {
      state.lastDisplayedAmounts = {
        expense: view.totalExpense,
        income: view.totalIncome,
        balance: view.balance,
      };
      els.summaryExpense.textContent = formatExpenseAmount(view.totalExpense);
      els.summaryIncome.textContent = formatIncomeAmount(view.totalIncome);
      els.summaryBalance.textContent = formatBalanceAmount(view.balance);
    }
    els.summaryBalance.classList.toggle('is-negative', !balanceHidden && view.balance < 0);

    renderStatusBanner(view);
    updateStatusIndicators();

    renderLedgerBudgetStrip(view, { animate: animateCurrency || animateDirection !== 0 });
    // 僅立即重繪目前可見分頁，其餘分頁標記為 dirty，於切頁或滑動時按需更新
    if (state.activeTab === 'ledger') {
      state.dirtyPages.ledger = false;
      renderTxGroupList(
        els.txGroups,
        view.transactions,
        '此月份尚無明細，點右下角「＋」開始記一筆',
        animateDirection !== 0,
        { enableBatchSelect: true },
      );
      state.dirtyPages.analytics = true;
      state.dirtyPages.budget = true;
    } else if (state.activeTab === 'analytics') {
      state.dirtyPages.analytics = false;
      renderAnalyticsView({ forceFromZero: animateDirection !== 0 });
      state.dirtyPages.ledger = true;
      state.dirtyPages.budget = true;
    } else {
      state.dirtyPages.budget = false;
      renderBudgetView(view, { forceFromZero: animateDirection !== 0 });
      state.dirtyPages.ledger = true;
      state.dirtyPages.analytics = true;
    }
    if (els.searchModal && !els.searchModal.hidden) {
      renderSearchResults();
    }

    if (animateDirection !== 0) {
      const dirCls = animateDirection > 0 ? 'slide-from-right' : 'slide-from-left';
      triggerTransientClass(els.ledgerSummaryStrip, dirCls, 300);
      triggerTransientClass(els.txGroups, dirCls, 300);
      triggerTransientClass(els.analyticsKpiGrid, dirCls, 300);
      triggerTransientClass(els.analyticsCard, dirCls, 300);
      triggerTransientClass(els.analyticsTimeCard, dirCls, 300);
      triggerTransientClass(els.budgetHeroBody, dirCls, 300);
      triggerTransientClass(els.budgetCatList, dirCls, 300);
    }
    if (revealDonut) {
      triggerTransientClass(els.donutSvg, 'is-revealing', 520);
    }
  }

  const dropletPhys = {
    x: 0,
    vx: 0,
    targetX: 0,
    dragTargetX: 0,
    swell: 0,
    vSwell: 0,
    targetSwell: 0,
    deform: 0,
    vDeform: 0,
    dragging: false,
    lastNow: 0,
    raf: 0,
    pulseTimer: 0,
  };

  const lensRenderer = createDropletLensRenderer({
    glassTabsEl: els.glassTabs,
    lensCanvasEl: els.lensCanvas,
    tabBtns: els.tabBtns,
    tabInners: els.tabInners,
    badgeEl: els.navQueueBadge,
    getActiveTheme,
  });

  function paintDroplet() {
    if (!els.glassTabs || !els.glassTabLens) return;
    const trackW = els.glassTabs.clientWidth || 220;
    const trackH = Math.max(40, els.glassTabs.clientHeight || 58);
    const v = computeDropletVisualState({
      x: dropletPhys.x,
      swell: dropletPhys.swell,
      deform: dropletPhys.deform,
      trackW,
      trackH,
      tabCount: MAIN_TABS.length,
      reducedMotion: prefersReducedMotion(),
    });
    const pct = (v.x * 100).toFixed(3);

    if (getActiveTheme() !== 'glass-flat') {
      if (els.glassTabRest) {
        els.glassTabRest.style.transform = `translate3d(${pct}%, 0, 0)`;
        els.glassTabRest.style.opacity = '1';
      }
      els.glassTabLens.style.opacity = '0';
      els.glassTabLens.style.setProperty('--lens-swell', '0');
      els.glassTabLens.removeAttribute('data-deform');
      els.glassTabLens.removeAttribute('data-deform-state');
      if (els.glassTabsBaseItems) els.glassTabsBaseItems.classList.remove('has-lens-cutout');
      if (els.glassTabsTrack) els.glassTabsTrack.classList.remove('has-lens-cutout');
      for (const inner of els.tabInners) {
        inner.style.setProperty('--mag', '1');
        inner.style.setProperty('--lum', '1');
      }
      return;
    }

    if (els.glassTabRest) {
      els.glassTabRest.style.transform = `translate3d(${pct}%, 0, 0)`;
      els.glassTabRest.style.opacity = v.restOpacity.toFixed(3);
    }

    if (!v.active) {
      els.glassTabLens.style.opacity = '0';
      els.glassTabLens.style.setProperty('--lens-swell', '0');
      els.glassTabLens.removeAttribute('data-deform');
      els.glassTabLens.removeAttribute('data-deform-state');
      if (els.glassTabsBaseItems) els.glassTabsBaseItems.classList.remove('has-lens-cutout');
      if (els.glassTabsTrack) els.glassTabsTrack.classList.remove('has-lens-cutout');
      for (const inner of els.tabInners) {
        inner.style.setProperty('--mag', '1');
        inner.style.setProperty('--lum', '1');
      }
      return;
    }

    els.glassTabLens.dataset.deform = v.deform.toFixed(3);
    els.glassTabLens.dataset.deformState = v.deformState;
    els.glassTabLens.style.width = `${v.curW.toFixed(2)}px`;
    els.glassTabLens.style.height = `${v.curH.toFixed(2)}px`;
    els.glassTabLens.style.transform = `translate3d(${v.lensLeft.toFixed(2)}px, ${v.lensTop.toFixed(2)}px, 0)`;
    els.glassTabLens.style.opacity = String(v.lensOpacity);
    els.glassTabLens.style.setProperty('--lens-swell', v.rimOpacity.toFixed(3));

    for (const inner of els.tabInners) {
      inner.style.setProperty('--mag', '1');
      inner.style.setProperty('--lum', '1');
    }

    if (lensRenderer) {
      lensRenderer.render({ curW: v.curW, curH: v.curH, cx: v.cx, cy: v.cy, swell: v.swell });
    }

    const hw = Math.max(10, v.curW);
    const hh = Math.max(10, v.curH);
    for (const maskedEl of [els.glassTabsBaseItems, els.glassTabsTrack]) {
      if (!maskedEl) continue;
      maskedEl.classList.add('has-lens-cutout');
      maskedEl.style.setProperty('--hole-x', `${v.lensLeft.toFixed(2)}px`);
      maskedEl.style.setProperty('--hole-y', `${v.lensTop.toFixed(2)}px`);
      maskedEl.style.setProperty('--hole-w', `${hw.toFixed(2)}px`);
      maskedEl.style.setProperty('--hole-h', `${hh.toFixed(2)}px`);
    }
  }

  function stepDropletLoop(now) {
    dropletPhys.raf = 0;
    const dt = dropletPhys.lastNow
      ? Math.min(0.032, Math.max(0.004, (now - dropletPhys.lastNow) / 1000))
      : 1 / 60;
    dropletPhys.lastNow = now;
    const next = stepDropletSpring(dropletPhys, dt);
    dropletPhys.x = next.x;
    dropletPhys.vx = next.vx;
    dropletPhys.swell = next.swell;
    dropletPhys.vSwell = next.vSwell;
    dropletPhys.deform = next.deform;
    dropletPhys.vDeform = next.vDeform;
    paintDroplet();
    if (!next.settled) {
      dropletPhys.raf = window.requestAnimationFrame(stepDropletLoop);
    } else {
      dropletPhys.lastNow = 0;
    }
  }

  function resetDropletPhysics(xValue) {
    dropletPhys.x = xValue;
    dropletPhys.vx = 0;
    dropletPhys.swell = 0;
    dropletPhys.vSwell = 0;
    dropletPhys.deform = 0;
    dropletPhys.vDeform = 0;
    paintDroplet();
  }

  function kickDroplet(pulseSwell) {
    if (prefersReducedMotion()) {
      resetDropletPhysics(dropletPhys.dragging ? dropletPhys.dragTargetX : dropletPhys.targetX);
      return;
    }
    if (pulseSwell) {
      dropletPhys.targetSwell = 1;
      window.clearTimeout(dropletPhys.pulseTimer);
      dropletPhys.pulseTimer = window.setTimeout(() => {
        dropletPhys.targetSwell = 0;
        if (!dropletPhys.raf) {
          dropletPhys.lastNow = 0;
          dropletPhys.raf = window.requestAnimationFrame(stepDropletLoop);
        }
      }, 340);
    }
    if (!dropletPhys.raf) {
      dropletPhys.lastNow = 0;
      dropletPhys.raf = window.requestAnimationFrame(stepDropletLoop);
    }
  }

  function setPagerProgress(progress, dragging = false) {
    if (els.pagerViewport && els.pagerViewport.scrollLeft !== 0) {
      els.pagerViewport.scrollLeft = 0;
    }
    const maxPage = MAIN_TABS.length - 1;
    const clampedLens = Math.max(0, Math.min(maxPage, progress));
    const clampedTrack = Math.max(-0.18, Math.min(maxPage + 0.18, progress));
    if (els.pagerTrack) {
      els.pagerTrack.classList.toggle('is-dragging', dragging);
      els.pagerTrack.style.transform = `translate3d(${((-100 / MAIN_TABS.length) * clampedTrack).toFixed(3)}%, 0, 0)`;
    }
    if (dragging) {
      window.clearTimeout(dropletPhys.pulseTimer);
      dropletPhys.dragging = true;
      dropletPhys.dragTargetX = clampedLens;
      dropletPhys.targetSwell = 1;
      kickDroplet(false);
    }
  }

  function goToPage(pageIndex, { animate = true } = {}) {
    closeAllOpenSwipeRows();
    if (els.pagerViewport && els.pagerViewport.scrollLeft !== 0) {
      els.pagerViewport.scrollLeft = 0;
    }
    const maxPage = MAIN_TABS.length - 1;
    const target = Math.max(0, Math.min(maxPage, Math.round(Number(pageIndex) || 0)));
    const prevPage = state.currentPage;
    state.currentPage = target;
    state.activeTab = MAIN_TABS[target] || 'ledger';
    if (state.activeTab !== 'ledger' && state.batchMode) {
      exitBatchMode();
    }
    flushDirtyPages(state.activeTab);
    if (els.glassTabs) {
      els.glassTabs.dataset.active = String(target);
    }
    if (els.pagerTrack) {
      els.pagerTrack.dataset.page = String(target);
      if (!animate) {
        els.pagerTrack.classList.add('is-dragging');
      }
    }
    dropletPhys.dragging = false;
    dropletPhys.targetSwell = 0;
    dropletPhys.targetX = target;
    setPagerProgress(target, false);
    if (!animate || prefersReducedMotion()) {
      if (dropletPhys.raf) {
        window.cancelAnimationFrame(dropletPhys.raf);
        dropletPhys.raf = 0;
      }
      window.clearTimeout(dropletPhys.pulseTimer);
      dropletPhys.pulseTimer = 0;
      dropletPhys.lastNow = 0;
      resetDropletPhysics(target);
      if (els.pagerTrack) {
        void els.pagerTrack.offsetWidth;
        els.pagerTrack.classList.remove('is-dragging');
      }
    } else {
      kickDroplet(prevPage !== target);
    }
    for (const btn of els.tabBtns) {
      const active = btn.dataset.tab === state.activeTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }
    const view = store.getMonthView(state.selectedMonth, state.activeLedger);
    updateRecordsCountLabel(view);
    updateHeaderPeriodChrome();
    if (target === 0 && prevPage !== 0) {
      if (!state.privacy.hideExpense) {
        animateRollNumber(els.summaryExpense, {
          key: 'summary_expense',
          target: view.totalExpense,
          format: (n) => `NT$ ${formatCurrency(n)}`,
          duration: 360,
          forceFromZero: true,
        });
      }
      if (!state.privacy.hideIncome) {
        animateRollNumber(els.summaryIncome, {
          key: 'summary_income',
          target: view.totalIncome,
          format: (n) => `NT$ ${formatCurrency(n)}`,
          duration: 360,
          forceFromZero: true,
        });
      }
      if (!state.privacy.hideExpense && !state.privacy.hideIncome) {
        animateRollNumber(els.summaryBalance, {
          key: 'summary_balance',
          target: view.balance,
          format: formatSignedCurrency,
          duration: 360,
          forceFromZero: true,
        });
      }
      if (els.ledgerBudgetFill) {
        triggerTransientClass(els.ledgerBudgetFill, 'is-animated', 520);
      }
    } else if (target === 1 && prevPage !== 1) {
      renderAnalyticsView({ forceFromZero: true });
      triggerTransientClass(els.donutSvg, 'is-revealing', 520);
      if (state.analyticsScope === 'year') {
        void ensureAnalyticsYearSynced(state.selectedMonth.slice(0, 4));
      }
    } else if (target === 2 && prevPage !== 2) {
      renderBudgetView(view, { forceFromZero: true });
    }
    syncHeaderCollapse();
  }

  function switchTab(tab) {
    const idx = MAIN_TABS.indexOf(tab);
    goToPage(idx >= 0 ? idx : 0);
  }

  const budgetView = createBudgetView({
    store,
    state,
    els,
    helpers: {
      createEl,
      createCategoryBadgeEl,
      getActiveTheme,
      formatExpenseAmount,
      formatMonthPillLabel,
      formatLedgerPaceHint,
      animateRollNumber,
      triggerTransientClass,
      rollLastMap,
    },
    actions: { switchTab },
  });
  const renderLedgerBudgetStrip = (...args) => budgetView.renderStrip(...args);
  const renderBudgetView = (...args) => budgetView.renderView(...args);
  const readBudgetFormValues = () => budgetView.readFormValues();
  const openBudgetModal = () => budgetView.openModal();
  const closeBudgetModal = () => budgetView.closeModal();

  async function confirmAndDeleteTransaction(
    tx,
    { fromSwipeRow = false, closeEditorAfter = false } = {},
  ) {
    if (!tx) return;
    const label = tx.merchant ? `${tx.merchant} · ${tx.category}` : tx.category;
    const amtText = formatTxRawAmount(tx.type, tx.amount);
    const confirmed = await openConfirmDialog({
      title: '刪除此筆紀錄？',
      message: `確定要刪除「${label} · ${amtText}」嗎？`,
      confirmLabel: '刪除',
      danger: true,
    });
    if (!confirmed) {
      if (fromSwipeRow) closeAllOpenSwipeRows();
      return;
    }
    if (closeEditorAfter) closeEditSheet({ preserveDraft: false });
    handleDeleteWithUndo(tx);
  }

  function handleDeleteWithUndo(tx) {
    flushPendingDeleteNow();
    if (tx.syncStatus === SYNC_STATUS.synced) {
      store.ensureRemoteTransactionCached(tx);
    }
    const removedCloudRow = Array.isArray(state.searchCloudRows)
      ? state.searchCloudRows.find((r) => r.id === tx.id) || null
      : null;
    if (removedCloudRow) {
      state.searchCloudRows = state.searchCloudRows.filter((r) => r.id !== tx.id);
    }
    const prevQueueItem = store.getQueue().find((q) => q.id === tx.id) || null;
    const res = store.queueDeleteTransaction(tx.id);
    if (res.coalesced === 'noop') return;
    triggerHaptic('warning');

    renderAll();
    const shouldSync = res.coalesced !== 'discarded' || String(tx.id).startsWith('rec_');
    const flushTimer = window.setTimeout(() => {
      state.pendingDeleteFlush = null;
      if (shouldSync) void runBackgroundSync();
    }, 4000);
    state.pendingDeleteFlush = { timer: flushTimer, shouldSync };

    const label = tx.merchant ? `${tx.merchant} · ${tx.category}` : tx.category;
    showToast(`已刪除「${label} · ${formatTxRawAmount(tx.type, tx.amount)}」`, () => {
      window.clearTimeout(flushTimer);
      state.pendingDeleteFlush = null;
      if (removedCloudRow && Array.isArray(state.searchCloudRows)) {
        state.searchCloudRows = [...state.searchCloudRows, removedCloudRow];
      }
      if (prevQueueItem) {
        store.restoreQueueItem(prevQueueItem);
      } else {
        store.discardQueueItem(tx.id);
      }
      renderAll();
    });
  }

  /* ===== Create / Edit Non-Scrolling Bottom Sheet ===== */
  function renderMerchantChips() {
    if (!els.merchantChips) return;
    els.merchantChips.replaceChildren();
    const currentVal = String(els.editMerchant?.value || '').trim();
    const queryLower = currentVal.toLowerCase();
    const showCrossCategory = !state.editingTx && !state.sheetCategoryTouched;
    const scopedSuggestions = showCrossCategory
      ? store.getMerchantSuggestions({
          limit: 16,
          type: state.sheetType,
        })
      : store.getMerchantSuggestions({
          limit: 16,
          type: state.sheetType,
          category: state.sheetCategory,
          onlyUsedInCategory: true,
        });
    const allSuggestions = store.getMerchantSuggestions(Infinity);
    const displayList = queryLower
      ? allSuggestions.filter((name) => name.toLowerCase().includes(queryLower)).slice(0, 8)
      : scopedSuggestions.slice(0, 8);

    if (!queryLower && scopedSuggestions.length === 0) {
      els.merchantChips.appendChild(
        createEl('span', 'merchant-chip-hint', '此分類尚無歷史店家，可直接輸入或留白'),
      );
      return;
    }
    if (displayList.length === 0) {
      els.merchantChips.appendChild(
        createEl('span', 'merchant-chip-hint', `新增店家：「${currentVal}」`),
      );
      return;
    }
    for (const name of displayList) {
      const btn = createEl(
        'button',
        `merchant-chip${currentVal === name ? ' is-active' : ''}`,
        name,
      );
      btn.type = 'button';
      btn.addEventListener('click', () => {
        if (!els.editMerchant) return;
        const nextName = toggleMerchantChipValue(els.editMerchant.value, name);
        els.editMerchant.value = nextName;
        els.editError.hidden = true;
        if (!state.editingTx && nextName) {
          const defaults = store.getLatestMerchantDefaults(nextName, { type: state.sheetType });
          if (defaults) {
            const appliedParts = [];
            if (!state.sheetCategoryTouched && defaults.category && defaults.category !== state.sheetCategory) {
              state.sheetCategory = defaults.category;
              appliedParts.push(defaults.category);
            }
            if (!state.sheetPaymentTouched && defaults.paymentMethod && defaults.paymentMethod !== state.sheetPayment) {
              state.sheetPayment = defaults.paymentMethod;
              appliedParts.push(defaults.paymentMethod);
            }
            if (appliedParts.length > 0) {
              showToast(`已自動帶入「${appliedParts.join(' · ')}」`);
              renderEditorSheet();
              els.sheetCatGrid
                ?.querySelector('.sheet-cat-btn.is-active')
                ?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
              return;
            }
          }
        }
        renderMerchantChips();
        syncTemplateStarUi();
      });
      els.merchantChips.appendChild(btn);
    }
  }

  function setSheetLedgerMenuOpen(open) {
    state.sheetLedgerMenuOpen = Boolean(open);
    if (els.sheetLedgerMenu) els.sheetLedgerMenu.hidden = !state.sheetLedgerMenuOpen;
    if (els.sheetLedgerBtn) {
      els.sheetLedgerBtn.setAttribute('aria-expanded', String(state.sheetLedgerMenuOpen));
    }
  }

  function closeSheetLedgerMenu() {
    if (!state.sheetLedgerMenuOpen) return;
    setSheetLedgerMenuOpen(false);
  }

  function setEditorType(nextType) {
    const resolved = nextType === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    if (resolved !== state.sheetType) {
      state.sheetType = resolved;
      state.sheetCategory = store.getLastCategory(resolved);
      if (!state.editingTx) {
        state.sheetCategoryTouched = false;
      }
    }
    renderEditorSheet();
  }

  function renderEditorSheet() {
    const isEdit = Boolean(state.editingTx);
    els.editModalTitle.textContent = isEdit ? '編輯記帳紀錄' : '記一筆';
    if (els.editSaveMoreBtn) els.editSaveMoreBtn.hidden = isEdit;
    if (els.editDuplicateBtn) els.editDuplicateBtn.hidden = !isEdit;
    els.editDeleteBtn.hidden = !isEdit;
    els.editRevertBtn.hidden = !(isEdit && state.editingTx?.op === QUEUE_OP.update);

    els.editTypeSeg.dataset.index = state.sheetType === TX_TYPE.income ? '1' : '0';
    for (const btn of els.editSegmentBtns) {
      const active = btn.dataset.editType === state.sheetType;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }

    const catalogs = store.getCatalogs();
    const baseCategories =
      state.sheetType === TX_TYPE.income ? catalogs.incomeCategories : catalogs.expenseCategories;
    const categories = baseCategories.slice();
    if (state.editingTx && state.sheetCategory && !categories.includes(state.sheetCategory)) {
      categories.push(state.sheetCategory);
    } else if (!categories.includes(state.sheetCategory)) {
      state.sheetCategory = categories[0];
    }

    els.sheetCatGrid.replaceChildren();
    for (const cat of categories) {
      const isLegacy = !baseCategories.includes(cat);
      const btn = createEl(
        'button',
        `sheet-cat-btn${cat === state.sheetCategory ? ' is-active' : ''}`,
      );
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(cat === state.sheetCategory));
      btn.appendChild(createCssCategoryBadgeEl(cat));
      btn.appendChild(createEl('span', '', isLegacy ? `${cat} (舊)` : cat));
      btn.addEventListener('click', () => {
        state.sheetCategory = cat;
        state.sheetCategoryTouched = true;
        renderEditorSheet();
      });
      els.sheetCatGrid.appendChild(btn);
    }

    const basePayments = catalogs.paymentMethods;
    const payments = basePayments.slice();
    if (state.editingTx && state.sheetPayment && !payments.includes(state.sheetPayment)) {
      payments.push(state.sheetPayment);
    } else if (!payments.includes(state.sheetPayment)) {
      state.sheetPayment = payments[0];
    }

    els.sheetPaymentPills.replaceChildren();
    for (const method of payments) {
      const isLegacy = !basePayments.includes(method);
      const selected = method === state.sheetPayment;
      const btn = createEl(
        'button',
        `ios-pill${selected ? ' is-active' : ''}`,
        isLegacy ? `${method} (舊)` : method,
      );
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(selected));
      btn.addEventListener('click', () => {
        state.sheetPayment = method;
        state.sheetPaymentTouched = true;
        renderEditorSheet();
      });
      els.sheetPaymentPills.appendChild(btn);
    }

    if (els.sheetLedgerBtn && els.sheetLedgerMenu) {
      const baseLedgers = catalogs.ledgers;
      const ledgersList = baseLedgers.slice();
      if (state.sheetLedger && !ledgersList.includes(state.sheetLedger)) {
        ledgersList.push(state.sheetLedger);
      } else if (!ledgersList.includes(state.sheetLedger)) {
        state.sheetLedger = ledgersList[0] || MASTER_LEDGER_NAME;
      }
      if (els.sheetLedgerLabel) {
        els.sheetLedgerLabel.textContent = state.sheetLedger;
      }
      setSheetLedgerMenuOpen(state.sheetLedgerMenuOpen);
      els.sheetLedgerMenu.replaceChildren();
      for (const ledgerName of ledgersList) {
        const selected = ledgerName === state.sheetLedger;
        const opt = createEl('button', `ledger-option-btn${selected ? ' is-active' : ''}`);
        opt.type = 'button';
        opt.setAttribute('role', 'option');
        opt.setAttribute('aria-selected', String(selected));
        opt.appendChild(createEl('span', '', ledgerName));
        if (selected) {
          const check = createEl('span', '', '✓');
          check.setAttribute('aria-hidden', 'true');
          opt.appendChild(check);
        }
        opt.addEventListener('click', () => {
          state.sheetLedger = ledgerName;
          closeSheetLedgerMenu();
          renderEditorSheet();
        });
        els.sheetLedgerMenu.appendChild(opt);
      }
    }

    renderMerchantChips();
    if (els.editDateLabel) {
      els.editDateLabel.textContent = formatDateDisplayLabel(state.sheetDate);
    }
    if (els.editDateQuickBtn) {
      const todayIso = formatLocalDate(new Date());
      els.editDateQuickBtn.textContent = state.sheetDate === todayIso ? '昨天' : '今天';
    }
    if (els.editNoteTrigger && els.editNotePreview) {
      const tags = extractNoteTags(state.sheetNote);
      const cleanPreview = formatNotePreview(stripNoteTags(state.sheetNote));
      if (cleanPreview) {
        els.editNotePreview.hidden = false;
        els.editNotePreview.textContent = cleanPreview;
      } else if (tags.length > 0) {
        els.editNotePreview.hidden = true;
        els.editNotePreview.textContent = '';
      } else {
        els.editNotePreview.hidden = false;
        els.editNotePreview.textContent = '備註（選填，點此輸入多行說明）';
      }
      els.editNoteTrigger.classList.toggle('is-placeholder', !cleanPreview && tags.length === 0);
      if (els.editNoteTags) {
        els.editNoteTags.replaceChildren();
        if (tags.length === 0) {
          els.editNoteTags.hidden = true;
        } else {
          els.editNoteTags.hidden = false;
          for (const tag of tags.slice(0, 3)) {
            els.editNoteTags.appendChild(createEl('span', 'tx-tag-chip', tag));
          }
          if (tags.length > 3) {
            els.editNoteTags.appendChild(createEl('span', 'tx-tag-chip', `+${tags.length - 3}`));
          }
        }
      }
    }

    renderCalcAndBudgetHint();
  }

  function renderCalcAndBudgetHint() {
    const prevCalcText = els.calcValue.textContent;
    const nextCalcText = calc.formatDisplay();
    els.calcExpr.textContent = calc.getExpression();
    els.calcValue.textContent = nextCalcText;
    if (prevCalcText !== nextCalcText) {
      triggerTransientClass(els.calcValue, 'is-pop', 160);
    }

    if (els.editBudgetHint) {
      if (state.sheetType !== TX_TYPE.expense || !state.sheetCategory) {
        els.editBudgetHint.hidden = true;
      } else {
        const bDay = store.getBillingStartDay();
        const todayIso = formatLocalDate(new Date());
        const txDateStr = /^\d{4}-\d{2}-\d{2}$/.test(String(state.sheetDate || ''))
          ? String(state.sheetDate)
          : todayIso;
        const todayMonth = resolveBillingMonthForDate(todayIso, bDay);
        const txMonth = resolveBillingMonthForDate(txDateStr, bDay);
        const excludeTxId = state.editingTx ? state.editingTx.id : '';
        const cacheKey = `${state.sheetLedger}|${txMonth}|${state.sheetCategory}|${excludeTxId}`;

        if (!state.editorBudgetBase || state.editorBudgetBase.key !== cacheKey) {
          const cfg = store.getLedgerBudget(state.sheetLedger, txMonth);
          const catLimit = Number(cfg?.categories?.[state.sheetCategory]) || 0;
          let baseSpent = 0;
          if (catLimit > 0) {
            const mView = store.getMonthView(txMonth, state.sheetLedger);
            const baseInfo = computeCategoryBudgetRemaining({
              category: state.sheetCategory,
              limit: catLimit,
              transactions: mView.transactions,
              pendingAmount: 0,
              excludeTxId: excludeTxId || null,
            });
            baseSpent = baseInfo ? baseInfo.spent : 0;
          }
          state.editorBudgetBase = { key: cacheKey, limit: catLimit, baseSpent };
        }

        const { limit: catLimit, baseSpent } = state.editorBudgetBase;
        if (catLimit <= 0) {
          els.editBudgetHint.hidden = true;
        } else {
          const pendingAmt = Math.max(0, Math.round(Number(calc.getValue()) || 0));
          const totalSpent = baseSpent + pendingAmt;
          const remaining = catLimit - totalSpent;
          const severity =
            totalSpent >= catLimit ? 'over' : totalSpent / catLimit >= 0.8 ? 'warn' : 'ok';
          els.editBudgetHint.hidden = false;
          els.editBudgetHint.className = `edit-budget-hint tabular${
            severity === 'over' ? ' is-over' : severity === 'warn' ? ' is-warn' : ''
          }`;
          els.editBudgetHint.textContent = formatEditorBudgetHint({
            category: state.sheetCategory,
            txMonth,
            currentMonth: todayMonth,
            remaining,
            hideExpense: state.privacy.hideExpense,
          });
        }
      }
    }

    els.calcSubmitBtn.textContent = '✓';
    els.calcSubmitBtn.disabled = !calc.hasOperator() && calc.getValue() < 0;
    syncTemplateStarUi();
  }

  function getCurrentEditorTemplateDraft() {
    return {
      type: state.sheetType,
      ledger: state.sheetLedger,
      category: state.sheetCategory,
      paymentMethod: state.sheetPayment,
      merchant: String(els.editMerchant?.value || '').trim(),
      note: String(state.sheetNote || '').trim(),
      amount: calc.getValue(),
    };
  }

  function syncTemplateStarUi() {
    if (!els.editSaveTemplateBtn) return;
    const list = store.getCatalogs().quickTemplates;
    const matched = findMatchingQuickTemplate(list, getCurrentEditorTemplateDraft());
    const starred = Boolean(matched);
    els.editSaveTemplateBtn.classList.toggle('is-starred', starred);
    els.editSaveTemplateBtn.setAttribute('aria-pressed', String(starred));
    els.editSaveTemplateBtn.setAttribute('aria-label', starred ? '取消常用範本' : '存為常用範本');
    els.editSaveTemplateBtn.title = starred ? '取消常用範本' : '存為常用範本';
    const poly = els.editSaveTemplateBtn.querySelector('polygon');
    if (poly) {
      poly.setAttribute('fill', starred ? 'currentColor' : 'none');
    }
  }

  function setStageDepth(open) {
    if (!els.appStage) return;
    els.appStage.style.transform = '';
    els.appStage.style.borderRadius = '';
    els.appStage.classList.toggle('is-sheet-open', open);
    if (!open) {
      els.appStage.scrollLeft = 0;
      if (els.appStage.parentElement) els.appStage.parentElement.scrollLeft = 0;
      if (els.pagerViewport) els.pagerViewport.scrollLeft = 0;
      if (document.documentElement) document.documentElement.scrollLeft = 0;
      if (document.body) document.body.scrollLeft = 0;
    }
  }

  function interpolateStageDepth(dismissRatio) {
    if (!els.appStage || prefersReducedMotion()) return;
    if (dismissRatio === null) {
      els.appStage.style.transition = '';
      els.appStage.style.transform = '';
      els.appStage.style.borderRadius = '';
      return;
    }
    els.appStage.style.transition = 'none';
    const scale = 0.945 + 0.055 * dismissRatio;
    const ty = 8 * (1 - dismissRatio);
    const radius = 26 * (1 - dismissRatio);
    els.appStage.style.transform = `scale(${scale.toFixed(4)}) translate3d(0, ${ty.toFixed(2)}px, 0)`;
    els.appStage.style.borderRadius = `${radius.toFixed(1)}px`;
  }

  function updateNoteCharCount() {
    if (!els.noteCharCount || !els.editNote) return;
    const maxLen = els.editNote.maxLength > 0 ? els.editNote.maxLength : 200;
    els.noteCharCount.textContent = `${els.editNote.value.length} / ${maxLen}`;
  }

  function renderNoteTagChips() {
    if (!els.noteTagChips || !els.noteTagSection) return;
    els.noteTagChips.replaceChildren();
    const historyTags = store.getAllNoteTagsSummary().slice(0, 8).map((t) => t.tag);
    const mergedTags = Array.from(new Set([...historyTags, ...DEFAULT_QUICK_TAGS])).slice(0, 8);
    const currentTags = new Set(extractNoteTags(els.editNote?.value || ''));
    for (const tag of mergedTags) {
      const btn = createEl('button', `tag-quick-chip${currentTags.has(tag) ? ' is-active' : ''}`, tag);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        if (!els.editNote) return;
        const nextVal = toggleNoteTag(els.editNote.value, tag);
        els.editNote.value = nextVal;
        state.sheetNote = nextVal;
        updateNoteCharCount();
        renderNoteTagChips();
      });
      els.noteTagChips.appendChild(btn);
    }
  }

  function renderNoteHistoryChips() {
    renderNoteTagChips();
    if (!els.noteHistoryChips || !els.noteHistoryLabel) return;
    els.noteHistoryChips.replaceChildren();
    const merchant = String(els.editMerchant?.value || '').trim();
    if (!merchant) {
      els.noteHistoryLabel.textContent = '歷史備註';
      els.noteHistoryChips.appendChild(
        createEl('span', 'merchant-chip-hint', '選擇店家後會顯示該店家的歷史備註'),
      );
      return;
    }

    els.noteHistoryLabel.textContent = `「${merchant}」歷史備註`;
    const notes = store.getMerchantNoteSuggestions(merchant, 16);
    if (notes.length === 0) {
      els.noteHistoryChips.appendChild(
        createEl('span', 'merchant-chip-hint', '此店家尚無歷史備註，輸入後將自動記錄'),
      );
      return;
    }

    const currentTrimmed = String(els.editNote?.value || '').trim();
    for (const note of notes) {
      const btn = createEl(
        'button',
        `note-history-chip${currentTrimmed === note ? ' is-active' : ''}`,
        note,
      );
      btn.type = 'button';
      btn.title = note;
      btn.addEventListener('click', () => {
        if (!els.editNote) return;
        const nextVal = toggleMerchantChipValue(els.editNote.value, note);
        els.editNote.value = nextVal;
        state.sheetNote = nextVal;
        if (!state.editingTx) {
          if (nextVal) {
            const lastAmt = store.getLatestMerchantNoteAmount(merchant, nextVal);
            if (lastAmt !== null) {
              calc.setValue(lastAmt, { replaceOnDigit: true });
            }
          } else if (state.noteCalcSnapshot) {
            calc.restoreSnapshot(state.noteCalcSnapshot);
          }
        }
        updateNoteCharCount();
        renderEditorSheet();
        renderNoteHistoryChips();
        els.editNote.focus({ preventScroll: true });
        if (typeof els.editNote.setSelectionRange === 'function') {
          const end = els.editNote.value.length;
          els.editNote.setSelectionRange(end, end);
        }
      });
      els.noteHistoryChips.appendChild(btn);
    }
  }

  function openNoteModal() {
    if (!els.noteModal || !els.editNote) return;
    closeSheetLedgerMenu();
    state.noteDraftOriginal = state.sheetNote;
    state.noteCalcSnapshot = calc.getSnapshot();
    els.editNote.value = state.sheetNote;
    updateNoteCharCount();
    renderNoteHistoryChips();
    els.noteModal.hidden = false;
    // 須於使用者點擊同步堆疊內呼叫 focus()，iOS Safari 才會自動彈出虛擬鍵盤；
    // 並於下一幀重設游標至尾端，避免 iOS 初次對焦時游標錯位。
    els.editNote.focus({ preventScroll: true });
    const len = els.editNote.value.length;
    if (typeof els.editNote.setSelectionRange === 'function') {
      els.editNote.setSelectionRange(len, len);
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => {
          if (!els.noteModal.hidden && document.activeElement === els.editNote) {
            const end = els.editNote.value.length;
            els.editNote.setSelectionRange(end, end);
          }
        });
      }
    }
  }

  function closeNoteModal(save = true) {
    if (!els.noteModal || els.noteModal.hidden) return;
    if (save && els.editNote) {
      state.sheetNote = els.editNote.value;
    } else {
      state.sheetNote = state.noteDraftOriginal;
      if (els.editNote) els.editNote.value = state.sheetNote;
      if (!state.editingTx && state.noteCalcSnapshot) {
        calc.restoreSnapshot(state.noteCalcSnapshot);
      }
    }
    state.noteCalcSnapshot = null;
    renderEditorSheet();
    if (els.editNote && typeof els.editNote.blur === 'function') {
      els.editNote.blur();
    }
    els.noteModal.hidden = true;
  }

  function selectCalendarDate(isoDate) {
    if (state.calendarContext === 'analyticsStart' || state.calendarContext === 'analyticsEnd') {
      const nextStart =
        state.calendarContext === 'analyticsStart' ? isoDate : state.analyticsCustomStart;
      const nextEnd =
        state.calendarContext === 'analyticsEnd' ? isoDate : state.analyticsCustomEnd;
      closeDateModal();
      applyAnalyticsCustomRange(nextStart, nextEnd, '');
      return;
    }
    state.sheetDate = isoDate;
    state.calendarMonth = resolveYearMonth(isoDate);
    state.calendarViewMode = 'days';
    renderCalendarModal();
    renderEditorSheet();
  }

  function renderCalendarYearMonthPicker(
    curYear,
    curMonth,
    todayYear,
    todayMonth,
    { centerYear = false } = {},
  ) {
    if (!els.calYearList || !els.calMonthGrid) return;
    const years = buildCalendarYearRange(todayYear, { selectedYear: curYear });
    const prevScrollTop = els.calYearList.scrollTop;
    els.calYearList.replaceChildren();
    let selectedYearEl = null;

    for (const y of years) {
      const selected = y === curYear;
      const btn = createEl('button', `cal-year-btn${selected ? ' is-selected' : ''}`, `${y}`);
      btn.type = 'button';
      btn.dataset.calYear = String(y);
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(selected));
      btn.addEventListener('click', () => {
        state.calendarMonth = resolveCalendarYearMonthSelection(state.calendarMonth, { year: y });
        renderCalendarModal({ centerYear: false });
      });
      if (selected) selectedYearEl = btn;
      els.calYearList.appendChild(btn);
    }

    els.calMonthGrid.replaceChildren();
    for (let m = 1; m <= 12; m += 1) {
      const selected = m === curMonth;
      const isTodayMonth = curYear === todayYear && m === todayMonth;
      const cls = `cal-month-btn${selected ? ' is-selected' : ''}${isTodayMonth ? ' is-today' : ''}`;
      const btn = createEl('button', cls, `${m}月`);
      btn.type = 'button';
      btn.dataset.calMonth = String(m);
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(selected));
      btn.addEventListener('click', () => {
        state.calendarMonth = resolveCalendarYearMonthSelection(state.calendarMonth, { month: m });
        renderCalendarModal({ centerYear: false });
      });
      els.calMonthGrid.appendChild(btn);
    }

    els.calYearList.scrollTop = computeYearListScrollTop({
      centerYear,
      prevScrollTop,
      itemOffsetTop: selectedYearEl ? selectedYearEl.offsetTop : 0,
      itemHeight: selectedYearEl ? selectedYearEl.offsetHeight : 34,
      containerHeight: els.calYearList.clientHeight,
    });
  }

  function renderCalendarModal({ centerYear = false } = {}) {
    if (!els.calDaysGrid || !els.calMonthTitle) return;
    const grid = buildCalendarMonthGrid(state.calendarMonth);
    const today = formatLocalDate(new Date());
    const [todayYear, todayMonth] = today.split('-').map(Number);
    const isPeriodContext = state.calendarContext === 'period';
    const isAnnualPeriod =
      isPeriodContext && state.activeTab === 'analytics' && state.analyticsScope === 'year';
    const isYmMode = isPeriodContext || state.calendarViewMode === 'ym';

    els.calMonthTitle.textContent = isAnnualPeriod ? `${grid.year}年 全年` : grid.label;
    if (els.calMonthToggleBtn) {
      els.calMonthToggleBtn.disabled = isPeriodContext;
      els.calMonthToggleBtn.classList.toggle('is-open', !isPeriodContext && isYmMode);
      els.calMonthToggleBtn.setAttribute('aria-expanded', String(!isPeriodContext && isYmMode));
    }
    if (els.calPrevMonthBtn) {
      els.calPrevMonthBtn.setAttribute('aria-label', isYmMode ? '上一年' : '上個月');
    }
    if (els.calNextMonthBtn) {
      els.calNextMonthBtn.setAttribute('aria-label', isYmMode ? '下一年' : '下個月');
    }
    if (els.calTodayBtn) {
      els.calTodayBtn.textContent = isPeriodContext ? (isAnnualPeriod ? '今年' : '本月') : '今天';
    }
    if (els.calDoneBtn) {
      els.calDoneBtn.textContent = !isPeriodContext && isYmMode ? '確認年月' : '完成';
    }

    if (els.calWeekdays) els.calWeekdays.hidden = isYmMode;
    if (els.calDaysViewport) els.calDaysViewport.hidden = isYmMode;
    if (els.calYmPicker) els.calYmPicker.hidden = !isYmMode;

    if (isYmMode) {
      renderCalendarYearMonthPicker(grid.year, grid.month, todayYear, todayMonth, { centerYear });
      return;
    }

    const activeSelectedDate =
      state.calendarContext === 'analyticsStart'
        ? state.analyticsCustomStart
        : state.calendarContext === 'analyticsEnd'
        ? state.analyticsCustomEnd
        : state.sheetDate;

    const populateCalendarDaysGrid = (container, yearMonth, { interactive = false } = {}) => {
      if (!container) return;
      const g = buildCalendarMonthGrid(yearMonth);
      container.replaceChildren();
      for (const cell of g.cells) {
        const classes = ['cal-day-btn'];
        if (!cell.inCurrentMonth) classes.push('is-outside');
        if (cell.date === today) classes.push('is-today');
        if (cell.date === activeSelectedDate) classes.push('is-selected');
        const btn = createEl('button', classes.join(' '), String(cell.day));
        btn.type = 'button';
        btn.dataset.calDate = cell.date;
        if (interactive) {
          btn.setAttribute('aria-label', formatDateDisplayLabel(cell.date));
          btn.setAttribute('aria-pressed', String(cell.date === activeSelectedDate));
          btn.addEventListener('click', () => selectCalendarDate(cell.date));
        } else {
          btn.tabIndex = -1;
        }
        container.appendChild(btn);
      }
    };

    if (els.calDaysTrack) {
      els.calDaysTrack.style.transition = 'none';
      els.calDaysTrack.style.transform = 'translate3d(-33.333333%, 0, 0)';
    }
    populateCalendarDaysGrid(els.calDaysPrev, shiftYearMonth(state.calendarMonth, -1), {
      interactive: false,
    });
    populateCalendarDaysGrid(els.calDaysGrid, state.calendarMonth, { interactive: true });
    populateCalendarDaysGrid(els.calDaysNext, shiftYearMonth(state.calendarMonth, 1), {
      interactive: false,
    });
  }

  function openAnalyticsDateModal(bound) {
    if (!els.dateModal) return;
    const isStart = bound === 'start';
    state.calendarContext = isStart ? 'analyticsStart' : 'analyticsEnd';
    const currentIso = isStart ? state.analyticsCustomStart : state.analyticsCustomEnd;
    state.calendarMonth = resolveYearMonth(currentIso);
    state.calendarViewMode = 'days';
    if (els.analyticsCustomStartBtn) {
      els.analyticsCustomStartBtn.setAttribute('aria-expanded', String(isStart));
    }
    if (els.analyticsCustomEndBtn) {
      els.analyticsCustomEndBtn.setAttribute('aria-expanded', String(!isStart));
    }
    els.dateModal.hidden = false;
    renderCalendarModal();
  }

  function openDateModal() {
    if (!els.dateModal) return;
    closeSheetLedgerMenu();
    state.calendarContext = 'editor';
    state.calendarMonth = resolveYearMonth(state.sheetDate);
    state.calendarViewMode = 'days';
    if (els.editDateBtn) els.editDateBtn.setAttribute('aria-expanded', 'true');
    els.dateModal.hidden = false;
    renderCalendarModal();
  }

  function openPeriodModal() {
    if (!els.dateModal || state.suppressHeaderClick) return;
    closeLedgerPopover();
    state.calendarContext = 'period';
    state.calendarMonth = resolveYearMonth(state.selectedMonth);
    state.calendarViewMode = 'ym';
    if (els.monthPill) els.monthPill.setAttribute('aria-expanded', 'true');
    els.dateModal.hidden = false;
    renderCalendarModal({ centerYear: true });
  }

  function closeDateModal() {
    if (!els.dateModal || els.dateModal.hidden) return;
    els.dateModal.hidden = true;
    if (els.editDateBtn) els.editDateBtn.setAttribute('aria-expanded', 'false');
    if (els.monthPill) els.monthPill.setAttribute('aria-expanded', 'false');
    if (els.analyticsCustomStartBtn) {
      els.analyticsCustomStartBtn.setAttribute('aria-expanded', 'false');
    }
    if (els.analyticsCustomEndBtn) {
      els.analyticsCustomEndBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function presentEditorSheet(merchant, note) {
    state.calendarMonth = resolveYearMonth(state.sheetDate);
    state.sheetNote = note;
    if (els.editMerchant) els.editMerchant.value = merchant;
    if (els.editNote) els.editNote.value = note;
    els.editError.hidden = true;
    els.editSheetPanel.style.transform = '';
    els.editModal.hidden = false;
    setStageDepth(true);
    renderEditorSheet();
  }

  function openCreateSheet() {
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeSheetLedgerMenu();
    const catalogs = store.getCatalogs();
    const lastPay = store.getLastPaymentMethod();
    state.editingTx = null;
    state.sheetLedger = state.activeLedger;
    state.sheetType = TX_TYPE.expense;
    state.sheetCategory = store.getLastCategory(TX_TYPE.expense);
    state.sheetPayment = catalogs.paymentMethods.includes(lastPay)
      ? lastPay
      : catalogs.paymentMethods[0] || PAYMENT_METHODS[0];
    state.sheetCategoryTouched = false;
    state.sheetPaymentTouched = false;
    state.editorBudgetBase = null;
    state.sheetDate = resolveDefaultCreateDate(
      state.selectedMonth,
      formatLocalDate(new Date()),
      store.getBillingStartDay(),
    );
    calc.clear();
    presentEditorSheet('', '');
  }

  function openDuplicateSheet(tx) {
    const draft = buildDuplicateDraft(tx);
    if (!draft) return;
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeSheetLedgerMenu();
    state.editingTx = null;
    state.sheetLedger = draft.ledger;
    state.sheetType = draft.type;
    state.sheetCategory = draft.category;
    state.sheetPayment = draft.paymentMethod;
    state.sheetDate = draft.date;
    calc.setValue(draft.amount, { replaceOnDigit: true });
    presentEditorSheet(draft.merchant, draft.note);
    showToast('已複製為今日新紀錄');
  }

  function openEditSheet(tx) {
    closeLedgerPopover();
    closeSheetLedgerMenu();
    if (tx.syncStatus === SYNC_STATUS.synced) {
      store.ensureRemoteTransactionCached(tx);
    }
    state.editingTx = tx;
    state.sheetLedger = tx.ledger ? normalizeLedgerName(tx.ledger) : state.activeLedger;
    state.sheetType = tx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    state.sheetCategory = tx.category;
    state.sheetPayment = tx.paymentMethod;
    state.sheetCategoryTouched = true;
    state.sheetPaymentTouched = true;
    state.editorBudgetBase = null;
    state.sheetDate = tx.date || formatLocalDate(new Date());
    calc.setValue(tx.amount);
    presentEditorSheet(tx.merchant || '', tx.note || '');
  }

  function openRestoredDraftSheet(draft) {
    if (!draft) return;
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeSheetLedgerMenu();
    state.editingTx = null;
    state.sheetLedger = draft.ledger;
    state.sheetType = draft.type;
    state.sheetCategory = draft.category;
    state.sheetPayment = draft.paymentMethod;
    state.sheetCategoryTouched = Boolean(draft.categoryTouched);
    state.sheetPaymentTouched = Boolean(draft.paymentTouched);
    state.editorBudgetBase = null;
    state.sheetDate = draft.date;
    calc.restoreSnapshot(draft.calcSnapshot);
    presentEditorSheet(draft.merchant, draft.note);
  }

  function closeEditSheet(opts = {}) {
    const preserveDraft = opts?.preserveDraft !== false;
    const wasCreate = !state.editingTx && !els.editModal.hidden;
    const currentMerchant = String(els.editMerchant?.value || '');
    const currentNote = String(state.sheetNote || '');
    const currentExpr = calc.getExpression();
    const currentAmt = calc.getValue();
    const shouldOfferUndo =
      preserveDraft &&
      wasCreate &&
      hasUnsavedCreateDraft({
        amount: currentAmt,
        merchant: currentMerchant,
        note: currentNote,
        expression: currentExpr,
      });
    const draftSnapshot = shouldOfferUndo
      ? {
          ledger: state.sheetLedger,
          type: state.sheetType,
          category: state.sheetCategory,
          paymentMethod: state.sheetPayment,
          categoryTouched: state.sheetCategoryTouched,
          paymentTouched: state.sheetPaymentTouched,
          date: state.sheetDate,
          merchant: currentMerchant,
          note: currentNote,
          calcSnapshot: calc.getSnapshot(),
        }
      : null;

    closeNoteModal(false);
    closeDateModal();
    closeSheetLedgerMenu();
    state.editingTx = null;
    els.editModal.hidden = true;
    els.editError.hidden = true;
    if (els.settingsModal.hidden && (!els.searchModal || els.searchModal.hidden) && (!els.queueModal || els.queueModal.hidden)) {
      setStageDepth(false);
    }
    if (draftSnapshot) {
      showToast('已關閉未儲存的草稿', () => openRestoredDraftSheet(draftSnapshot));
    }
  }

  function renderMerchantNotesSubView(merchant) {
    if (els.catalogAddInput) {
      els.catalogAddInput.maxLength = 200;
      els.catalogAddInput.placeholder = `新增「${merchant}」歷史備註…`;
    }
    const notes = store.getMerchantNoteSuggestions(merchant, Infinity);
    const header = createEl('div', 'catalog-subview-header');
    const backBtn = createEl('button', 'catalog-back-btn', '‹ 返回店家');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => {
      state.selectedMerchantForNotes = null;
      state.editingMerchantNote = null;
      renderCatalogManager();
    });
    const title = createEl('span', 'catalog-subview-title', `「${merchant}」歷史備註`);
    const countBadge = createEl('span', 'catalog-note-count', `${notes.length} 筆`);
    header.append(backBtn, title, countBadge);
    els.catalogItemsList.appendChild(header);

    if (notes.length === 0) {
      els.catalogItemsList.appendChild(
        createEl('div', 'catalog-empty-hint', '此店家尚無歷史備註，可在上方新增'),
      );
      return;
    }

    for (const note of notes) {
      const row = createEl('div', 'catalog-item-row');
      if (state.editingMerchantNote === note) {
        const editForm = createEl('form', 'catalog-item-left');
        const input = createEl('textarea', 'catalog-rename-textarea');
        input.rows = 2;
        input.value = note;
        input.maxLength = 200;
        input.setAttribute('aria-label', `編輯備註 ${note}`);
        const saveBtn = createEl('button', 'catalog-mini-btn', '儲存');
        saveBtn.type = 'submit';
        const cancelBtn = createEl('button', 'catalog-mini-btn', '取消');
        cancelBtn.type = 'button';
        cancelBtn.addEventListener('click', () => {
          state.editingMerchantNote = null;
          renderCatalogManager();
        });
        editForm.addEventListener('submit', (e) => {
          e.preventDefault();
          try {
            const nextVal = input.value.trim().slice(0, 200);
            store.renameMerchantNoteHistory(merchant, note, input.value);
            if (state.sheetNote.trim() === note && els.editMerchant?.value.trim() === merchant) {
              state.sheetNote = nextVal;
              if (els.editNote) els.editNote.value = nextVal;
            }
            state.editingMerchantNote = null;
            renderCatalogManager();
            if (els.noteModal && !els.noteModal.hidden) renderNoteHistoryChips();
            if (!els.editModal.hidden) renderEditorSheet();
            showToast('已更新歷史備註');
            void runBackgroundSync();
          } catch (err) {
            showToast(err.message || '無法修改備註');
          }
        });
        editForm.append(input, saveBtn, cancelBtn);
        row.appendChild(editForm);
      } else {
        const left = createEl('div', 'catalog-item-left');
        left.appendChild(createEl('span', 'catalog-note-text', note));
        const actions = createEl('div', 'catalog-item-actions');
        const editBtn = createEl('button', 'catalog-mini-btn', '編輯');
        editBtn.type = 'button';
        editBtn.addEventListener('click', () => {
          state.editingMerchantNote = note;
          renderCatalogManager();
        });
        const delBtn = createEl('button', 'catalog-mini-btn is-danger', '刪除');
        delBtn.type = 'button';
        delBtn.addEventListener('click', async () => {
          const confirmed = await openConfirmDialog({
            title: '刪除歷史備註？',
            message: `確定要從「${merchant}」移除歷史備註「${note}」嗎？`,
            confirmLabel: '刪除',
            danger: true,
          });
          if (!confirmed) return;
          try {
            store.deleteMerchantNoteHistory(merchant, note);
            renderCatalogManager();
            if (els.noteModal && !els.noteModal.hidden) renderNoteHistoryChips();
            showToast(`已移除備註「${note}」`);
            void runBackgroundSync();
          } catch (err) {
            showToast(err.message || '無法刪除備註');
          }
        });
        actions.append(editBtn, delBtn);
        row.append(left, actions);
      }
      els.catalogItemsList.appendChild(row);
    }
  }

  function renderCatalogAddVisualPreview() {
    if (!els.catalogAddVisualBtn) return;
    const isCatTab =
      state.catalogTab === 'expenseCategories' || state.catalogTab === 'incomeCategories';
    els.catalogAddVisualBtn.hidden = !isCatTab;
    if (!isCatTab) return;
    const previewName = (els.catalogAddInput?.value || '').trim() || '新分類';
    const pending = state.pendingNewCategoryVisual || { icon: '', color: '' };
    const tempVisuals =
      pending.icon || pending.color
        ? {
            [previewName]: {
              ...(pending.icon ? { icon: pending.icon } : {}),
              ...(pending.color ? { color: pending.color } : {}),
            },
          }
        : null;
    const vis = getCategoryVisual(previewName, getActiveTheme(), tempVisuals);
    els.catalogAddVisualBtn.style.backgroundColor = vis.color;
    els.catalogAddVisualBtn.style.setProperty('--badge-color', vis.color);
    els.catalogAddVisualBtn.innerHTML = vis.svg;
  }

  /* ===== Settings Sheet & Custom Catalog Manager ===== */
  function renderCatalogManager() {
    if (!els.catalogSeg || !els.catalogItemsList) return;
    const catalogs = store.getCatalogs();
    const idx = Math.max(0, CATALOG_TAB_ORDER.indexOf(state.catalogTab));
    els.catalogSeg.dataset.index = String(idx);
    for (const btn of els.catalogSegBtns) {
      const active = btn.dataset.catalogKind === state.catalogTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }

    const isMerchantsTab = state.catalogTab === 'merchants';
    const isLedgersTab = state.catalogTab === 'ledgers';
    renderCatalogAddVisualPreview();
    els.catalogItemsList.replaceChildren();
    if (isMerchantsTab && state.selectedMerchantForNotes) {
      renderMerchantNotesSubView(state.selectedMerchantForNotes);
      return;
    }

    if (els.catalogAddInput) {
      els.catalogAddInput.maxLength = isMerchantsTab ? 60 : 20;
      els.catalogAddInput.placeholder = isLedgersTab
        ? '新增帳本名稱…'
        : isMerchantsTab
        ? '新增常用店家名稱…'
        : state.catalogTab === 'paymentMethods'
        ? '新增支付方式名稱…'
        : '新增分類名稱…';
    }

    const items = isMerchantsTab
      ? store.getMerchantSuggestions(Infinity)
      : catalogs[state.catalogTab] || [];
    if (items.length === 0) {
      els.catalogItemsList.appendChild(
        createEl('div', 'catalog-empty-hint', '目前尚無常用店家歷史紀錄'),
      );
      return;
    }

    const applyCatalogReorder = (fromIndex, toIndex) => {
      if (fromIndex === toIndex || isMerchantsTab) return;
      try {
        store.reorderCatalogItem(state.catalogTab, fromIndex, toIndex);
        renderCatalogManager();
        renderAll();
        if (!els.editModal.hidden) renderEditorSheet();
        void runBackgroundSync();
      } catch (err) {
        showToast(err.message || '無法調整排序');
      }
    };

    for (let i = 0; i < items.length; i += 1) {
      const name = items[i];
      const isPinnedMaster = isLedgersTab && name === MASTER_LEDGER_NAME;
      const row = createEl('div', 'catalog-item-row');
      if (!isMerchantsTab && !isPinnedMaster) row.dataset.catalogIdx = String(i);
      if (state.editingCatalogName === name) {
        const renameForm = createEl('form', 'catalog-item-left');
        const input = createEl('input', 'catalog-rename-input');
        input.type = 'text';
        input.value = name;
        input.maxLength = isMerchantsTab ? 60 : 20;
        input.setAttribute('aria-label', `重新命名 ${name}`);
        const saveBtn = createEl('button', 'catalog-mini-btn', '儲存');
        saveBtn.type = 'submit';
        const cancelBtn = createEl('button', 'catalog-mini-btn', '取消');
        cancelBtn.type = 'button';
        cancelBtn.addEventListener('click', () => {
          state.editingCatalogName = null;
          renderCatalogManager();
        });
        renameForm.addEventListener('submit', (e) => {
          e.preventDefault();
          try {
            const nextVal = input.value;
            const trimmedNext = nextVal.trim().slice(0, isMerchantsTab ? 60 : 30);
            if (isMerchantsTab) {
              store.renameMerchantHistory(name, nextVal);
            } else {
              store.renameCatalogItem(state.catalogTab, name, nextVal);
            }
            if (isLedgersTab) {
              if (state.activeLedger === name) state.activeLedger = trimmedNext;
              if (state.sheetLedger === name) state.sheetLedger = trimmedNext;
              if (state.analyticsDim === 'ledger' && state.analyticsSelectedDim === name) {
                state.analyticsSelectedDim = trimmedNext;
              }
            } else if (state.catalogTab === 'expenseCategories') {
              if (
                state.analyticsDim === 'category' &&
                state.analyticsType === TX_TYPE.expense &&
                state.analyticsSelectedDim === name
              ) {
                state.analyticsSelectedDim = trimmedNext;
              }
              if (state.sheetType === TX_TYPE.expense && state.sheetCategory === name) {
                state.sheetCategory = trimmedNext;
              }
            } else if (state.catalogTab === 'incomeCategories') {
              if (
                state.analyticsDim === 'category' &&
                state.analyticsType === TX_TYPE.income &&
                state.analyticsSelectedDim === name
              ) {
                state.analyticsSelectedDim = trimmedNext;
              }
              if (state.sheetType === TX_TYPE.income && state.sheetCategory === name) {
                state.sheetCategory = trimmedNext;
              }
            } else if (state.catalogTab === 'paymentMethods') {
              if (state.analyticsDim === 'payment' && state.analyticsSelectedDim === name) {
                state.analyticsSelectedDim = trimmedNext;
              }
              if (state.sheetPayment === name) state.sheetPayment = trimmedNext;
            } else if (isMerchantsTab) {
              if (state.analyticsSelectedMerchant === name) {
                state.analyticsSelectedMerchant = trimmedNext;
              }
              if (els.editMerchant && els.editMerchant.value.trim() === name) {
                els.editMerchant.value = trimmedNext;
              }
            }
            state.editingCatalogName = null;
            renderCatalogManager();
            renderAll();
            if (!els.editModal.hidden) renderEditorSheet();
            showToast('已更新名稱並套用至歷史明細');
            void runBackgroundSync();
          } catch (err) {
            showToast(err.message || '無法修改名稱');
          }
        });
        renameForm.append(input, saveBtn, cancelBtn);
        row.appendChild(renameForm);
      } else {
        const left = createEl('div', 'catalog-item-left');
        if (!isMerchantsTab && !isPinnedMaster) {
          const handle = createEl('button', 'catalog-drag-handle');
          handle.type = 'button';
          handle.setAttribute('aria-label', `拖曳排序 ${name}`);
          handle.innerHTML =
            '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="2" y="3.5" width="12" height="1.6" rx="0.8"/><rect x="2" y="7.2" width="12" height="1.6" rx="0.8"/><rect x="2" y="10.9" width="12" height="1.6" rx="0.8"/></svg>';
          handle.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            if (els.catalogItemsList.classList.contains('is-reordering')) return;
            e.preventDefault();
            e.stopPropagation();

            const allRows = Array.from(
              els.catalogItemsList.querySelectorAll('.catalog-item-row[data-catalog-idx]'),
            );
            const dragPos = allRows.indexOf(row);
            const fromCatalogIdx = i;
            if (dragPos === -1 || !allRows[dragPos]) return;

            const rowRects = allRows.map((el) => {
              const r = el.getBoundingClientRect();
              return { top: r.top, bottom: r.bottom, height: r.height, midY: r.top + r.height / 2 };
            });
            const fromRect = rowRects[dragPos];
            const draggedHeight = fromRect.height;
            const minDy = rowRects[0].top - fromRect.top - 10;
            const maxDy = rowRects[rowRects.length - 1].bottom - fromRect.bottom + 10;
            const startY = e.clientY;
            let targetPos = dragPos;

            els.catalogItemsList.classList.add('is-reordering');
            for (let k = 0; k < allRows.length; k += 1) {
              if (k === dragPos) allRows[k].classList.add('is-dragging-item');
              else allRows[k].classList.add('is-reorder-sibling');
            }
            row.style.transform = 'translate3d(0, 0, 0) scale(1.025)';

            const onMove = (ev) => {
              const dy = Math.max(minDy, Math.min(maxDy, ev.clientY - startY));
              row.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0) scale(1.025)`;
              targetPos = computeDragTargetIndex({
                fromIndex: dragPos,
                draggedCenterY: fromRect.midY + dy,
                rowRects,
              });
              for (let k = 0; k < allRows.length; k += 1) {
                if (k === dragPos) continue;
                let shiftY = 0;
                if (targetPos > dragPos && k > dragPos && k <= targetPos) {
                  shiftY = -draggedHeight;
                } else if (targetPos < dragPos && k >= targetPos && k < dragPos) {
                  shiftY = draggedHeight;
                }
                allRows[k].style.transform = `translate3d(0, ${shiftY}px, 0)`;
              }
            };

            const finishDrag = (cancelled) => {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', onUp);
              window.removeEventListener('pointercancel', onCancel);

              const finalPos = cancelled ? dragPos : targetPos;
              const finalCatalogIdx = Number(allRows[finalPos]?.dataset.catalogIdx ?? fromCatalogIdx);
              const settleDy =
                finalPos === dragPos
                  ? 0
                  : finalPos > dragPos
                  ? rowRects[finalPos].bottom - fromRect.bottom
                  : rowRects[finalPos].top - fromRect.top;

              row.classList.remove('is-dragging-item');
              row.classList.add('is-settling-item');
              row.style.transform = `translate3d(0, ${settleDy.toFixed(1)}px, 0) scale(1)`;

              if (cancelled) {
                for (let k = 0; k < allRows.length; k += 1) {
                  if (k !== dragPos) allRows[k].style.transform = 'translate3d(0, 0, 0)';
                }
              }

              const settleMs = prefersReducedMotion() ? 0 : 220;
              window.setTimeout(() => {
                els.catalogItemsList.classList.remove('is-reordering');
                for (const r of allRows) {
                  r.classList.remove('is-dragging-item', 'is-settling-item', 'is-reorder-sibling');
                  r.style.transform = '';
                }
                if (finalCatalogIdx !== fromCatalogIdx) {
                  applyCatalogReorder(fromCatalogIdx, finalCatalogIdx);
                }
              }, settleMs);
            };

            const onUp = () => finishDrag(false);
            const onCancel = () => finishDrag(true);

            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
            window.addEventListener('pointercancel', onCancel);
          });
          left.appendChild(handle);
        }
        if (isMerchantsTab) {
          const trigger = createEl('button', 'catalog-merchant-trigger');
          trigger.type = 'button';
          trigger.setAttribute('aria-label', `管理 ${name} 歷史備註`);
          trigger.appendChild(createEl('span', 'catalog-item-name', name));
          const noteCount = store.getMerchantNoteSuggestions(name, Infinity).length;
          trigger.appendChild(
            createEl('span', 'catalog-note-count', noteCount > 0 ? `備註 ${noteCount} ›` : '備註 ›'),
          );
          trigger.addEventListener('click', () => {
            state.selectedMerchantForNotes = name;
            state.editingCatalogName = null;
            state.editingMerchantNote = null;
            renderCatalogManager();
          });
          left.appendChild(trigger);
        } else {
          const isCategoryTab = !isLedgersTab && state.catalogTab !== 'paymentMethods';
          if (isCategoryTab) {
            const iconBtn = createEl('button', 'catalog-icon-trigger');
            iconBtn.type = 'button';
            iconBtn.setAttribute('aria-label', `自定義 ${name} 圖示與顏色`);
            iconBtn.title = '自定義圖示與顏色';
            iconBtn.appendChild(createCategoryBadgeEl(name, 26, 7));
            iconBtn.addEventListener('click', () => openCategoryVisualModal(name));
            left.appendChild(iconBtn);
          }
          left.appendChild(createEl('span', 'catalog-item-name', name));
        }
        const actions = createEl('div', 'catalog-item-actions');
        if (isPinnedMaster) {
          const badge = createEl('span', 'catalog-builtin-badge', '內建彙總');
          actions.appendChild(badge);
        } else {
          const isCategoryTab = !isMerchantsTab && !isLedgersTab && state.catalogTab !== 'paymentMethods';
          if (isCategoryTab) {
            const visBtn = createEl('button', 'catalog-mini-btn', '圖示');
            visBtn.type = 'button';
            visBtn.addEventListener('click', () => openCategoryVisualModal(name));
            actions.appendChild(visBtn);
          }
          const editBtn = createEl('button', 'catalog-mini-btn', '改名');
          editBtn.type = 'button';
          editBtn.addEventListener('click', () => {
            state.editingCatalogName = name;
            renderCatalogManager();
          });
          const delBtn = createEl('button', 'catalog-mini-btn is-danger', '刪除');
          delBtn.type = 'button';
          delBtn.disabled = !isMerchantsTab && items.length <= 1;
          if (!isMerchantsTab && items.length <= 1) {
            delBtn.title = '至少需保留 1 個項目';
          }
          delBtn.addEventListener('click', () => void deleteCatalogEntry(name));
          actions.append(editBtn, delBtn);
        }
        row.append(left, actions);
      }
      els.catalogItemsList.appendChild(row);
    }
  }

  async function deleteCatalogEntry(name) {
    const kind = state.catalogTab;
    const isMerchantsTab = kind === 'merchants';
    const isLedgersTab = kind === 'ledgers';
    const kindTitleMap = {
      expenseCategories: '支出分類',
      incomeCategories: '收入分類',
      paymentMethods: '支付方式',
    };
    try {
      let confirmSpec;
      if (isLedgersTab) {
        const hasLocalTxs = store.hasLedgerTransactions(name);
        confirmSpec = {
          title: `刪除帳本「${name}」？`,
          message: hasLocalTxs
            ? `刪除後，「${name}」原本的紀錄將一併搬移至「${MASTER_LEDGER_NAME}」，確定要刪除嗎？`
            : `確定要刪除帳本「${name}」嗎？若其他月份尚有紀錄，將一併搬移至「${MASTER_LEDGER_NAME}」。`,
          confirmLabel: '刪除並搬移',
          danger: true,
        };
      } else if (isMerchantsTab) {
        confirmSpec = {
          title: `刪除店家紀錄「${name}」？`,
          message: '刪除後將不再出現於常用店家建議（既有明細不會被刪除）。確定要刪除嗎？',
          confirmLabel: '刪除',
          danger: true,
        };
      } else {
        const kindLabel = kindTitleMap[kind] || '項目';
        confirmSpec = {
          title: `刪除${kindLabel}「${name}」？`,
          message: '刪除後將從選項清單移除（既有歷史紀錄仍會保留）。確定要刪除嗎？',
          confirmLabel: '刪除',
          danger: true,
        };
      }

      const confirmed = await openConfirmDialog(confirmSpec);
      if (!confirmed) return;

      if (isMerchantsTab) {
        store.deleteMerchantHistory(name);
        if (state.selectedMerchantForNotes === name) {
          state.selectedMerchantForNotes = null;
          state.editingMerchantNote = null;
        }
      } else {
        store.deleteCatalogItem(kind, name);
        if (isLedgersTab) {
          state.activeLedger = store.getActiveLedger();
          if (state.sheetLedger === name) state.sheetLedger = state.activeLedger;
        }
      }
      renderCatalogManager();
      renderAll();
      if (!els.editModal.hidden) renderEditorSheet();
      showToast(
        isLedgersTab
          ? `已刪除「${name}」，相關紀錄已搬移至「${MASTER_LEDGER_NAME}」`
          : `已刪除「${name}」`,
      );
      void runBackgroundSync();
    } catch (err) {
      showToast(err.message || '無法刪除項目');
    }
  }

  function setCatalogTabByIndex(index) {
    const idx = Math.max(0, Math.min(CATALOG_TAB_ORDER.length - 1, Math.round(Number(index) || 0)));
    const nextTab = CATALOG_TAB_ORDER[idx] || 'ledgers';
    if (state.catalogTab !== nextTab) {
      state.catalogTab = nextTab;
      state.pendingNewCategoryVisual = { icon: '', color: '' };
      state.editingCatalogName = null;
      state.selectedMerchantForNotes = null;
      state.editingMerchantNote = null;
    }
    renderCatalogManager();
  }

  function setSegmentedThumbPreview(segEl, progress, dragging = false) {
    if (!segEl) return;
    segEl.classList.toggle('is-dragging', Boolean(dragging));
    const thumb = segEl.querySelector('.segmented-thumb');
    if (!thumb) return;
    thumb.style.transform = dragging
      ? `translateX(${(Number(progress || 0) * 100).toFixed(2)}%)`
      : '';
  }

  function bindSegmentedDrag(segEl, { count, getIndex, onProgress = null, onSelect }) {
    if (!segEl) return;
    const thumb = segEl.querySelector('.segmented-thumb');
    if (!thumb) return;
    const safeCount = Math.max(2, Math.floor(Number(count) || 2));
    let startX = 0;
    let lastX = 0;
    let lastTime = 0;
    let startIndex = 0;
    let segW = 60;
    let innerLeft = 0;
    let pressedIndex = 0;
    let directSweep = false;
    let lastProgress = 0;
    let vx = 0;
    let active = false;
    let dragging = false;
    let suppressClick = false;
    let suppressTimer = null;

    segEl.addEventListener(
      'click',
      (e) => {
        if (!suppressClick) return;
        e.preventDefault();
        e.stopPropagation();
      },
      true,
    );

    segEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.stopPropagation();
      if (suppressTimer) {
        window.clearTimeout(suppressTimer);
        suppressTimer = null;
      }
      suppressClick = false;
      const rect = segEl.getBoundingClientRect();
      innerLeft = rect.left + 2;
      segW = Math.max(24, (rect.width - 4) / safeCount);
      startX = e.clientX;
      lastX = e.clientX;
      lastTime = performance.now();
      startIndex = Math.max(0, Math.min(safeCount - 1, Math.round(Number(getIndex()) || 0)));
      pressedIndex = Math.max(
        0,
        Math.min(safeCount - 1, Math.floor((startX - innerLeft) / segW)),
      );
      directSweep = pressedIndex !== startIndex;
      lastProgress = startIndex;
      vx = 0;
      active = true;
      dragging = false;
    });

    segEl.addEventListener('pointermove', (e) => {
      if (!active) return;
      const dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) < 6) return;
      if (!dragging) {
        dragging = true;
        suppressClick = true;
        segEl.classList.add('is-dragging');
        if (typeof segEl.setPointerCapture === 'function') {
          try {
            segEl.setPointerCapture(e.pointerId);
          } catch {
            // 安全忽略
          }
        }
      }
      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      vx = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastTime = now;

      const progress = directSweep
        ? Math.max(0, Math.min(safeCount - 1, (e.clientX - innerLeft) / segW - 0.5))
        : Math.max(0, Math.min(safeCount - 1, startIndex + dx / segW));
      lastProgress = progress;
      setSegmentedThumbPreview(segEl, progress, true);
      if (onProgress) onProgress(progress, true);
    });

    const finish = () => {
      if (!active && !dragging) return;
      active = false;
      if (!dragging) return;
      dragging = false;
      setSegmentedThumbPreview(segEl, 0, false);

      let target;
      if (directSweep) {
        const clamped = Math.max(0, Math.min(safeCount - 1, lastProgress));
        target = Math.round(clamped);
        if (target === pressedIndex && Math.abs(vx) >= 0.28) {
          target = Math.max(0, Math.min(safeCount - 1, target + (vx > 0 ? 1 : -1)));
        }
      } else {
        target = computeSegmentedDragTarget({
          startIndex,
          deltaX: lastX - startX,
          segmentWidth: segW,
          count: safeCount,
          velocityX: vx,
        });
      }

      if (onProgress) onProgress(target, false);
      onSelect(target);
      suppressTimer = window.setTimeout(() => {
        suppressClick = false;
        suppressTimer = null;
      }, 100);
    };

    segEl.addEventListener('pointerup', finish);
    segEl.addEventListener('pointercancel', finish);
  }

  function setSettingsPagerProgress(progress, dragging = false) {
    if (els.settingsPagerViewport && els.settingsPagerViewport.scrollLeft !== 0) {
      els.settingsPagerViewport.scrollLeft = 0;
    }
    const maxPage = SETTINGS_TAB_ORDER.length - 1;
    setSegmentedThumbPreview(
      els.settingsTabSeg,
      Math.max(0, Math.min(maxPage, progress)),
      dragging,
    );
    if (!els.settingsPagerTrack) return;
    const clamped = Math.max(-0.15, Math.min(maxPage + 0.15, progress));
    els.settingsPagerTrack.classList.toggle('is-dragging', dragging);
    els.settingsPagerTrack.style.transform = `translate3d(${((-100 / SETTINGS_TAB_ORDER.length) * clamped).toFixed(4)}%, 0, 0)`;
  }

  function setSettingsTab(index, { animate = true } = {}) {
    if (els.settingsPagerViewport && els.settingsPagerViewport.scrollLeft !== 0) {
      els.settingsPagerViewport.scrollLeft = 0;
    }
    const maxPage = SETTINGS_TAB_ORDER.length - 1;
    const target = Math.max(0, Math.min(maxPage, Math.round(Number(index) || 0)));
    state.settingsTabIndex = target;
    if (els.settingsTabSeg) {
      els.settingsTabSeg.dataset.index = String(target);
    }
    const activeKey = SETTINGS_TAB_ORDER[target];
    for (const btn of els.settingsTabBtns) {
      const active = btn.dataset.settingsTab === activeKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }
    if (els.settingsPagerTrack) {
      els.settingsPagerTrack.dataset.page = String(target);
      if (!animate) {
        els.settingsPagerTrack.classList.add('is-dragging');
      }
    }
    setSettingsPagerProgress(target, false);
    if (!animate && els.settingsPagerTrack) {
      void els.settingsPagerTrack.offsetWidth;
      els.settingsPagerTrack.classList.remove('is-dragging');
    }
  }

  function bindSettingsPagerSwipe() {
    if (!els.settingsPagerViewport) return;
    els.settingsPagerViewport.addEventListener('scroll', () => {
      if (els.settingsPagerViewport.scrollLeft !== 0) {
        els.settingsPagerViewport.scrollLeft = 0;
      }
    });
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTime = 0;
    let vx = 0;
    let active = false;
    let lockedHorizontal = false;
    let aborted = false;
    let inCatalogList = false;
    let mode = null; // 'catalog' | 'pager'

    els.settingsPagerViewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('button, input, a, .catalog-drag-handle, .segmented')) return;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastTime = performance.now();
      vx = 0;
      active = true;
      lockedHorizontal = false;
      aborted = false;
      inCatalogList = Boolean(e.target.closest('#catalog-items-list'));
      mode = null;
    });

    els.settingsPagerViewport.addEventListener('pointermove', (e) => {
      if (!active || aborted) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!lockedHorizontal) {
        if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx) * 1.05) {
          aborted = true;
          active = false;
          return;
        }
        if (Math.abs(dx) < 9) return;
        lockedHorizontal = true;
        if (typeof els.settingsPagerViewport.setPointerCapture === 'function') {
          try {
            els.settingsPagerViewport.setPointerCapture(e.pointerId);
          } catch {
            // 安全忽略
          }
        }
        if (inCatalogList && state.settingsTabIndex === 1) {
          const catIdx = Math.max(0, CATALOG_TAB_ORDER.indexOf(state.catalogTab));
          const maxCatIdx = CATALOG_TAB_ORDER.length - 1;
          const dir = dx < 0 ? 1 : -1;
          mode = (dir === 1 && catIdx < maxCatIdx) || (dir === -1 && catIdx > 0) ? 'catalog' : 'pager';
        } else {
          mode = 'pager';
        }
      }

      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      vx = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastTime = now;

      const width = Math.max(200, els.settingsPagerViewport.clientWidth || 390);
      if (mode === 'catalog' && els.catalogSeg) {
        const catIdx = Math.max(0, CATALOG_TAB_ORDER.indexOf(state.catalogTab));
        const maxCatIdx = CATALOG_TAB_ORDER.length - 1;
        const preview = Math.max(0, Math.min(maxCatIdx, catIdx - dx / width));
        setSegmentedThumbPreview(els.catalogSeg, preview, true);
        return;
      }
      setSettingsPagerProgress(state.settingsTabIndex - dx / width, true);
    });

    const finish = () => {
      if (!active) return;
      active = false;
      if (!lockedHorizontal) return;
      lockedHorizontal = false;
      const width = Math.max(200, els.settingsPagerViewport.clientWidth || 390);
      if (mode === 'catalog') {
        setSegmentedThumbPreview(els.catalogSeg, 0, false);
        const catIdx = Math.max(0, CATALOG_TAB_ORDER.indexOf(state.catalogTab));
        const maxCatIdx = CATALOG_TAB_ORDER.length - 1;
        const rawTarget = computeSegmentedDragTarget({
          startIndex: catIdx,
          deltaX: -(lastX - startX),
          segmentWidth: width * 0.4,
          count: CATALOG_TAB_ORDER.length,
          velocityX: -vx,
        });
        const clampedTarget = Math.max(Math.max(0, catIdx - 1), Math.min(maxCatIdx, Math.min(catIdx + 1, rawTarget)));
        setCatalogTabByIndex(clampedTarget);
        mode = null;
        return;
      }
      mode = null;
      const target = computeSettingsTabPage({
        currentPage: state.settingsTabIndex,
        deltaX: lastX - startX,
        viewportWidth: width,
        velocityX: vx,
        pageCount: SETTINGS_TAB_ORDER.length,
      });
      setSettingsTab(target);
    };

    els.settingsPagerViewport.addEventListener('pointerup', finish);
    els.settingsPagerViewport.addEventListener('pointercancel', finish);
  }

  function bindEditorTypeSwipe() {
    if (!els.sheetCatGrid) return;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTime = 0;
    let vx = 0;
    let active = false;
    let lockedHorizontal = false;
    let aborted = false;
    let suppressClick = false;
    let suppressTimer = null;

    els.sheetCatGrid.addEventListener(
      'click',
      (e) => {
        if (!suppressClick) return;
        e.preventDefault();
        e.stopPropagation();
      },
      true,
    );

    els.sheetCatGrid.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (suppressTimer) {
        window.clearTimeout(suppressTimer);
        suppressTimer = null;
      }
      suppressClick = false;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastTime = performance.now();
      vx = 0;
      active = true;
      lockedHorizontal = false;
      aborted = false;
    });

    els.sheetCatGrid.addEventListener('pointermove', (e) => {
      if (!active || aborted) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!lockedHorizontal) {
        if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx) * 1.05) {
          aborted = true;
          active = false;
          return;
        }
        if (Math.abs(dx) < 9) return;
        lockedHorizontal = true;
        suppressClick = true;
        if (typeof els.sheetCatGrid.setPointerCapture === 'function') {
          try {
            els.sheetCatGrid.setPointerCapture(e.pointerId);
          } catch {
            // 安全忽略
          }
        }
      }

      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      vx = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastTime = now;

      if (els.editTypeSeg) {
        const startIdx = state.sheetType === TX_TYPE.income ? 1 : 0;
        const width = Math.max(200, els.sheetCatGrid.clientWidth || 340);
        const preview = Math.max(0, Math.min(1, startIdx - dx / width));
        setSegmentedThumbPreview(els.editTypeSeg, preview, true);
      }
    });

    const finish = () => {
      if (!active) return;
      active = false;
      if (!lockedHorizontal) return;
      lockedHorizontal = false;
      setSegmentedThumbPreview(els.editTypeSeg, 0, false);
      const width = Math.max(200, els.sheetCatGrid.clientWidth || 340);
      const startIdx = state.sheetType === TX_TYPE.income ? 1 : 0;
      const target = computeSegmentedDragTarget({
        startIndex: startIdx,
        deltaX: -(lastX - startX),
        segmentWidth: width * 0.35,
        count: 2,
        velocityX: -vx,
      });
      setEditorType(target === 1 ? TX_TYPE.income : TX_TYPE.expense);
      suppressTimer = window.setTimeout(() => {
        suppressClick = false;
        suppressTimer = null;
      }, 100);
    };

    els.sheetCatGrid.addEventListener('pointerup', finish);
    els.sheetCatGrid.addEventListener('pointercancel', finish);
  }

  function formatRecurringScheduleLabel(rule) {
    if (rule.frequency === 'yearly') {
      return `每年 ${rule.monthOfYear}月${rule.dayOfMonth}日`;
    }
    return `每月 ${rule.dayOfMonth}日`;
  }

  function runRecurringCheck({ showNotification = false } = {}) {
    const today = formatLocalDate(new Date());
    const created = store.applyDueRecurringRules(today);
    if (created.length > 0 && showNotification) {
      showToast(`已自動補記 ${created.length} 筆固定收支`);
    }
    return created;
  }

  function renderRecurringManager() {
    if (!els.recurringRulesList) return;
    const rules = store.getRecurringRules();
    const activeCount = rules.filter((r) => r.enabled !== false).length;
    if (els.recurringSummaryText) {
      els.recurringSummaryText.textContent =
        rules.length === 0 ? '尚無固定規則' : `共 ${rules.length} 筆 · ${activeCount} 筆啟用`;
    }
    els.recurringRulesList.replaceChildren();
    if (rules.length === 0) {
      els.recurringRulesList.appendChild(
        createEl('div', 'empty-state', '尚未設定固定支出或收入，點右上「＋ 新增」建立規則'),
      );
      return;
    }

    const today = formatLocalDate(new Date());
    for (const rule of rules) {
      const row = createEl('div', `recurring-rule-row${rule.enabled === false ? ' is-paused' : ''}`);
      const trigger = createEl('button', 'recurring-rule-trigger');
      trigger.type = 'button';
      trigger.appendChild(createCategoryBadgeEl(rule.category, 32, 9));

      const main = createEl('div', 'recurring-rule-main');
      const titleRow = createEl('div', 'recurring-rule-title-row');
      titleRow.appendChild(createEl('span', 'recurring-rule-name', rule.merchant || rule.category));
      titleRow.appendChild(createEl('span', 'recurring-schedule-chip', formatRecurringScheduleLabel(rule)));

      const nextDate = computeNextRecurringOccurrenceDate(rule, today);
      const statusText = rule.enabled === false ? '已暫停' : `下次 ${nextDate.slice(5).replace('-', '/')}`;
      const metaParts = [rule.category, rule.paymentMethod];
      if (rule.ledger && rule.ledger !== MASTER_LEDGER_NAME) metaParts.push(rule.ledger);
      metaParts.push(statusText);
      main.append(titleRow, createEl('span', 'recurring-rule-meta tabular', metaParts.join(' · ')));

      const amt = createEl(
        'span',
        `recurring-rule-amt tabular${rule.type === TX_TYPE.income ? ' is-income' : ''}`,
        `${rule.type === TX_TYPE.income ? '+' : '-'}NT$ ${formatCurrency(rule.amount)}`,
      );
      trigger.append(main, amt);
      trigger.addEventListener('click', () => openRecurringModal(rule));

      const toggleBtn = createEl(
        'button',
        `recurring-switch${rule.enabled !== false ? ' is-on' : ''}`,
      );
      toggleBtn.type = 'button';
      toggleBtn.setAttribute('role', 'switch');
      toggleBtn.setAttribute('aria-checked', String(rule.enabled !== false));
      toggleBtn.setAttribute('aria-label', `${rule.merchant || rule.category} 啟用切換`);
      toggleBtn.addEventListener('click', () => {
        const nextEnabled = rule.enabled === false;
        store.toggleRecurringRule(rule.id, nextEnabled);
        if (nextEnabled) runRecurringCheck({ showNotification: true });
        renderRecurringManager();
        renderAll();
        void runBackgroundSync();
      });

      row.append(trigger, toggleBtn);
      els.recurringRulesList.appendChild(row);
    }
  }

  function renderRecurringFormPills() {
    const catalogs = store.getCatalogs();
    const catList =
      state.recurringFormType === TX_TYPE.income
        ? catalogs.incomeCategories
        : catalogs.expenseCategories;
    if (!catList.includes(state.recurringFormCategory)) {
      state.recurringFormCategory = catList[0] || (state.recurringFormType === TX_TYPE.income ? '薪資' : '固定與其他');
    }
    if (!catalogs.paymentMethods.includes(state.recurringFormPayment)) {
      state.recurringFormPayment = catalogs.paymentMethods[0] || '現金';
    }
    if (!catalogs.ledgers.includes(state.recurringFormLedger)) {
      state.recurringFormLedger = MASTER_LEDGER_NAME;
    }

    const renderGroup = (container, items, activeVal, onPick) => {
      if (!container) return;
      container.replaceChildren();
      for (const item of items) {
        const btn = createEl('button', `recurring-pill${item === activeVal ? ' is-active' : ''}`, item);
        btn.type = 'button';
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(item === activeVal));
        btn.addEventListener('click', () => {
          onPick(item);
          renderRecurringFormPills();
        });
        container.appendChild(btn);
      }
    };

    renderGroup(els.recurringCategoryPills, catList, state.recurringFormCategory, (v) => {
      state.recurringFormCategory = v;
    });
    renderGroup(els.recurringPaymentPills, catalogs.paymentMethods, state.recurringFormPayment, (v) => {
      state.recurringFormPayment = v;
    });
    renderGroup(els.recurringLedgerPills, catalogs.ledgers, state.recurringFormLedger, (v) => {
      state.recurringFormLedger = v;
    });
  }

  function updateRecurringFormHints() {
    const isYearly = state.recurringFormFreq === 'yearly';
    if (els.recurringTypeSeg) {
      els.recurringTypeSeg.dataset.index = state.recurringFormType === TX_TYPE.income ? '1' : '0';
      for (const btn of els.recurringTypeBtns) {
        const active = btn.dataset.recurringType === state.recurringFormType;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }
    }
    if (els.recurringFreqSeg) {
      els.recurringFreqSeg.dataset.index = isYearly ? '1' : '0';
      for (const btn of els.recurringFreqBtns) {
        const active = btn.dataset.recurringFreq === state.recurringFormFreq;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }
    }
    if (els.recurringMonthWrap) els.recurringMonthWrap.hidden = !isYearly;
    if (els.recurringDayPrefix) els.recurringDayPrefix.textContent = isYearly ? '' : '每月';

    const today = formatLocalDate(new Date());
    const [todayY, todayM] = today.split('-').map(Number);
    const rawMonthStr = els.recurringMonthInput ? els.recurringMonthInput.value.trim() : '';
    const parsedMonth = rawMonthStr !== '' ? Math.trunc(Number(rawMonthStr)) : NaN;
    const monthVal = Math.max(1, Math.min(12, Number.isFinite(parsedMonth) ? parsedMonth : todayM));
    if (
      isYearly &&
      els.recurringMonthInput &&
      rawMonthStr !== '' &&
      Number.isFinite(parsedMonth) &&
      parsedMonth > 12
    ) {
      els.recurringMonthInput.value = '12';
    }
    const maxDay = isYearly ? getMaxDayForRecurringMonth(monthVal) : 31;
    if (els.recurringDayInput) {
      els.recurringDayInput.max = String(maxDay);
    }
    const rawDayStr = els.recurringDayInput ? els.recurringDayInput.value.trim() : '';
    const parsedDay = rawDayStr !== '' ? Math.trunc(Number(rawDayStr)) : NaN;
    if (
      els.recurringDayInput &&
      rawDayStr !== '' &&
      Number.isFinite(parsedDay) &&
      parsedDay > maxDay
    ) {
      els.recurringDayInput.value = String(maxDay);
    }
    const dayVal = Math.max(1, Math.min(maxDay, Number.isFinite(parsedDay) ? parsedDay : 1));

    const currentPeriodDate = isYearly
      ? resolveMonthlyOccurrenceDate(todayY, monthVal, dayVal)
      : resolveMonthlyOccurrenceDate(todayY, todayM, dayVal);
    const passedCurrent = !state.editingRecurringRule && currentPeriodDate < today;
    if (els.recurringIncludeCurrentWrap) {
      els.recurringIncludeCurrentWrap.hidden = !passedCurrent;
    }
    if (els.recurringIncludeCurrentLabel && passedCurrent) {
      els.recurringIncludeCurrentLabel.textContent = isYearly
        ? `今年 ${currentPeriodDate} 已過，立即補記今年一筆`
        : `本月 ${currentPeriodDate} 已過，立即補記本月一筆`;
    }

    const previewStart =
      passedCurrent && els.recurringIncludeCurrent?.checked
        ? currentPeriodDate
        : state.editingRecurringRule
        ? state.editingRecurringRule.startDate
        : today;
    const nextDate = computeNextRecurringOccurrenceDate(
      {
        frequency: state.recurringFormFreq,
        monthOfYear: monthVal,
        dayOfMonth: dayVal,
        startDate: previewStart,
      },
      today,
    );
    if (els.recurringNextHint) {
      const clampNote = isYearly
        ? monthVal === 2 && dayVal === 29
          ? '（平年自動對齊 2月28日）'
          : ''
        : dayVal >= 29
        ? '（遇小月自動對齊月底）'
        : '';
      els.recurringNextHint.textContent = `預計下次入帳：${formatDateDisplayLabel(nextDate)}${clampNote}`;
    }
  }

  function openRecurringModal(rule = null) {
    if (!els.recurringModal) return;
    const catalogs = store.getCatalogs();
    const today = formatLocalDate(new Date());
    const [, todayM, todayD] = today.split('-').map(Number);
    state.editingRecurringRule = rule;
    state.recurringFormType = rule ? rule.type : TX_TYPE.expense;
    state.recurringFormFreq = rule ? rule.frequency : 'monthly';
    state.recurringFormCategory = rule
      ? rule.category
      : catalogs.expenseCategories[0] || EXPENSE_CATEGORIES[0];
    state.recurringFormPayment = rule
      ? rule.paymentMethod
      : store.getLastPaymentMethod() || catalogs.paymentMethods[0] || PAYMENT_METHODS[0];
    state.recurringFormLedger = rule ? rule.ledger : state.activeLedger;

    if (els.recurringModalTitle) {
      els.recurringModalTitle.textContent = rule ? '編輯固定收支' : '新增固定收支';
    }
    if (els.recurringAmountInput) els.recurringAmountInput.value = rule ? String(rule.amount) : '';
    if (els.recurringMonthInput) els.recurringMonthInput.value = String(rule ? rule.monthOfYear : todayM);
    if (els.recurringDayInput) els.recurringDayInput.value = String(rule ? rule.dayOfMonth : todayD);
    if (els.recurringMerchantInput) els.recurringMerchantInput.value = rule ? rule.merchant || '' : '';
    if (els.recurringNoteInput) els.recurringNoteInput.value = rule ? rule.note || '' : '';
    if (els.recurringIncludeCurrent) els.recurringIncludeCurrent.checked = false;
    if (els.recurringFormError) els.recurringFormError.hidden = true;
    if (els.recurringDeleteBtn) els.recurringDeleteBtn.hidden = !rule;
    if (els.recurringSheetPanel) els.recurringSheetPanel.style.transform = '';

    renderRecurringFormPills();
    updateRecurringFormHints();
    els.recurringModal.hidden = false;
  }

  function closeRecurringModal() {
    if (!els.recurringModal || els.recurringModal.hidden) return;
    state.editingRecurringRule = null;
    els.recurringModal.hidden = true;
  }

  function syncBillingCycleSettingsUi() {
    const day = store.getBillingStartDay();
    if (els.billingStartDayLabel) {
      els.billingStartDayLabel.textContent = day === 1 ? '1 日（自然月）' : `每月 ${day} 日`;
    }
    if (els.billingDayDecBtn) els.billingDayDecBtn.disabled = day <= 1;
    if (els.billingDayIncBtn) els.billingDayIncBtn.disabled = day >= 28;
    for (const btn of els.billingDayPresetBtns || []) {
      const btnDay = Number(btn.dataset.billingDay);
      btn.classList.toggle('is-active', btnDay === day);
    }
    if (els.billingCyclePreview) {
      if (day === 1) {
        els.billingCyclePreview.textContent = '目前使用自然月（1 日至月底）；變更後將自動同步至雲端。';
      } else {
        const range = resolveBillingCycleRange(state.selectedMonth, day);
        els.billingCyclePreview.textContent = `例如：${formatMonthPillLabel(state.selectedMonth)} 代表 ${range.label}（自動合併跨月明細）。`;
      }
    }
  }

  function renderSettingsSheet() {
    const cfg = store.getConfig();
    els.gasUrlInput.value = cfg.gasUrl;
    els.gasTokenInput.value = cfg.token;
    els.onboardingBanner.hidden = store.hasValidConfig();
    syncBillingCycleSettingsUi();
    renderCatalogManager();
    renderRecurringManager();
  }

  function openSettingsSheet(forcedTabIndex = null) {
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    state.editingCatalogName = null;
    state.selectedMerchantForNotes = null;
    state.editingMerchantNote = null;
    renderSettingsSheet();
    const targetTab =
      typeof forcedTabIndex === 'number'
        ? forcedTabIndex
        : store.hasValidConfig()
        ? 1
        : 0;
    setSettingsTab(targetTab, { animate: false });
    els.connectionResult.hidden = true;
    els.settingsSheetPanel.style.transform = '';
    els.settingsModal.hidden = false;
    setStageDepth(true);
  }

  function closeSettingsSheet() {
    closeRecurringModal();
    state.editingCatalogName = null;
    state.selectedMerchantForNotes = null;
    state.editingMerchantNote = null;
    els.settingsModal.hidden = true;
    if (els.editModal.hidden && (!els.searchModal || els.searchModal.hidden)) {
      setStageDepth(false);
    }
  }

  /* ===== Global Search Sheet (Hybrid Local Instant + Cloud Merge) ===== */
  function syncSearchUi() {
    if (els.searchTypeSeg) {
      const idx = Math.max(0, ['all', TX_TYPE.expense, TX_TYPE.income].indexOf(state.searchType));
      els.searchTypeSeg.dataset.index = String(idx);
      for (const btn of els.searchTypeBtns) {
        const active = btn.dataset.searchType === state.searchType;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }
    }
    if (els.searchLedgerToggleBtn) {
      const isAll = state.searchLedgerScope === 'all' || state.activeLedger === MASTER_LEDGER_NAME;
      const lockedMaster = state.activeLedger === MASTER_LEDGER_NAME;
      els.searchLedgerToggleBtn.disabled = lockedMaster;
      els.searchLedgerToggleBtn.classList.toggle('is-all-ledgers', !lockedMaster && state.searchLedgerScope === 'all');
      els.searchLedgerToggleBtn.setAttribute('aria-pressed', String(!lockedMaster && state.searchLedgerScope === 'all'));
      els.searchLedgerToggleBtn.textContent = lockedMaster
        ? `帳本：${MASTER_LEDGER_NAME}`
        : state.searchLedgerScope === 'all'
        ? '範圍：全部帳本'
        : `帳本：${state.activeLedger}`;
      if (!isAll) {
        els.searchLedgerToggleBtn.title = '點擊切換至全部帳本';
      }
    }
    if (els.searchClearBtn) {
      els.searchClearBtn.hidden = !String(state.searchQuery || '').trim();
    }
  }

  function renderSearchQuickChips() {
    if (els.searchTagSection && els.searchTagChips) {
      els.searchTagChips.replaceChildren();
      const tagSummary = store.getAllNoteTagsSummary().slice(0, 10);
      if (tagSummary.length === 0) {
        els.searchTagSection.hidden = true;
      } else {
        els.searchTagSection.hidden = false;
        for (const item of tagSummary) {
          const btn = createEl('button', 'tag-quick-chip', `${item.tag} (${item.count})`);
          btn.type = 'button';
          btn.addEventListener('click', () => {
            setSearchQuery(item.tag, { focus: true });
          });
          els.searchTagChips.appendChild(btn);
        }
      }
    }
    if (!els.searchQuickChips) return;
    els.searchQuickChips.replaceChildren();
    const suggestions = store.getMerchantSuggestions(12);
    if (suggestions.length === 0) {
      els.searchQuickChips.appendChild(
        createEl('span', 'merchant-chip-hint', '目前尚無常用店家紀錄，可直接輸入關鍵字搜尋'),
      );
      return;
    }
    for (const name of suggestions) {
      const btn = createEl('button', 'merchant-chip', name);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        setSearchQuery(name, { focus: true });
      });
      els.searchQuickChips.appendChild(btn);
    }
  }

  function updateSearchCloudBadge(hasCloudRows) {
    if (!els.searchCloudStatus) return;
    els.searchCloudStatus.classList.remove('is-loading', 'is-cloud', 'is-warn');
    els.searchCloudStatus.hidden = false;
    switch (state.searchCloudStatus) {
      case 'loading':
        els.searchCloudStatus.classList.add('is-loading');
        els.searchCloudStatus.textContent = '搜尋雲端中…';
        break;
      case 'cloud':
        els.searchCloudStatus.classList.add('is-cloud');
        els.searchCloudStatus.textContent = state.searchCloudTruncated ? '雲端前 200 筆＋本機' : '已合併雲端';
        break;
      case 'offline':
        els.searchCloudStatus.textContent = '離線 · 僅本機';
        break;
      case 'unconfigured':
        els.searchCloudStatus.textContent = '未連線 · 僅本機';
        break;
      case 'outdated':
        els.searchCloudStatus.classList.add('is-warn');
        els.searchCloudStatus.textContent = 'GAS 需更新 · 僅本機';
        break;
      case 'error':
        els.searchCloudStatus.classList.add('is-warn');
        els.searchCloudStatus.textContent = hasCloudRows ? '雲端部分完成' : '雲端失敗 · 僅本機';
        break;
      default:
        els.searchCloudStatus.hidden = true;
        break;
    }
  }

  function renderSearchResults() {
    if (!els.searchResultsList) return;
    syncSearchUi();
    const trimmed = String(state.searchQuery || '').trim();
    if (!trimmed) {
      if (els.searchQuickSection) els.searchQuickSection.hidden = false;
      if (els.searchSummaryBar) els.searchSummaryBar.hidden = true;
      renderSearchQuickChips();
      els.searchResultsList.replaceChildren();
      const emptyCard = createEl('div', 'inset-card');
      emptyCard.appendChild(
        createEl('div', 'empty-state', '輸入店家、備註、分類、帳本或金額，即時搜尋本機與雲端紀錄'),
      );
      els.searchResultsList.appendChild(emptyCard);
      return;
    }

    if (els.searchQuickSection) els.searchQuickSection.hidden = true;
    const ledgerTarget =
      state.searchLedgerScope === 'all' || state.activeLedger === MASTER_LEDGER_NAME
        ? MASTER_LEDGER_NAME
        : state.activeLedger;
    const hasMatchingCloud = Boolean(
      state.searchCloudRows && state.searchCloudQuery === trimmed,
    );
    const result = hasMatchingCloud
      ? store.mergeCloudSearchResults(state.searchCloudRows, {
          query: trimmed,
          txType: state.searchType,
          ledger: ledgerTarget,
        })
      : store.searchLocalTransactions({
          query: trimmed,
          txType: state.searchType,
          ledger: ledgerTarget,
        });

    if (els.searchSummaryBar && els.searchSummaryText) {
      els.searchSummaryBar.hidden = false;
      const parts = [`符合 ${result.count} 筆`];
      if (result.totalExpense > 0 || state.searchType === TX_TYPE.expense) {
        parts.push(`支出 ${formatExpenseAmount(result.totalExpense)}`);
      }
      if (result.totalIncome > 0 || state.searchType === TX_TYPE.income) {
        parts.push(`收入 ${formatIncomeAmount(result.totalIncome)}`);
      }
      els.searchSummaryText.textContent = parts.join(' · ');
      updateSearchCloudBadge(hasMatchingCloud);
    }

    renderTxGroupList(
      els.searchResultsList,
      result.transactions,
      `找不到符合「${trimmed}」的紀錄`,
      false,
      {
        showLedgerBadge: ledgerTarget === MASTER_LEDGER_NAME,
        onJumpMonth(targetMonth) {
          closeSearchSheet();
          goToPage(0, { animate: false });
          if (state.selectedMonth !== targetMonth) {
            changeMonth(targetMonth);
          } else {
            renderAll();
          }
        },
      },
    );
  }

  function setSearchQuery(nextQuery, { focus = false } = {}) {
    state.searchQuery = String(nextQuery || '');
    if (els.searchInput && els.searchInput.value !== state.searchQuery) {
      els.searchInput.value = state.searchQuery;
    }
    const trimmed = state.searchQuery.trim();
    if (!trimmed) {
      window.clearTimeout(state.searchDebounceTimer);
      state.searchRequestSeq += 1;
      state.searchCloudRows = null;
      state.searchCloudQuery = '';
      state.searchCloudStatus = 'idle';
      state.searchCloudTruncated = false;
      renderSearchResults();
      if (focus && els.searchInput) els.searchInput.focus({ preventScroll: true });
      return;
    }

    if (state.searchCloudQuery !== trimmed) {
      state.searchCloudRows = null;
      state.searchCloudTruncated = false;
    }
    renderSearchResults();
    scheduleCloudSearch(trimmed);
    if (focus && els.searchInput) els.searchInput.focus({ preventScroll: true });
  }

  function scheduleCloudSearch(trimmedQuery) {
    window.clearTimeout(state.searchDebounceTimer);
    if (!trimmedQuery) return;
    if (!navigator.onLine) {
      state.searchCloudStatus = 'offline';
      renderSearchResults();
      return;
    }
    if (!store.hasValidConfig()) {
      state.searchCloudStatus = 'unconfigured';
      renderSearchResults();
      return;
    }

    const reqSeq = ++state.searchRequestSeq;
    state.searchCloudStatus = 'loading';
    renderSearchResults();

    state.searchDebounceTimer = window.setTimeout(async () => {
      const res = await syncEngine.searchCloud({ query: trimmedQuery, limit: 200 });
      if (reqSeq !== state.searchRequestSeq) return;
      if (!els.searchModal || els.searchModal.hidden) return;
      if (String(state.searchQuery || '').trim() !== trimmedQuery) return;

      if (res.ok) {
        state.searchCloudRows = res.transactions;
        state.searchCloudQuery = trimmedQuery;
        state.searchCloudTruncated = Boolean(res.truncated);
        state.searchCloudStatus = 'cloud';
      } else if (res.offline) {
        state.searchCloudStatus = 'offline';
      } else if (res.unconfigured) {
        state.searchCloudStatus = 'unconfigured';
      } else if (res.error === 'OUTDATED_GAS') {
        state.searchCloudStatus = 'outdated';
      } else {
        state.searchCloudStatus = 'error';
      }
      renderSearchResults();
    }, 320);
  }

  function openSearchSheet() {
    if (!els.searchModal) return;
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    state.searchLedgerScope = state.activeLedger === MASTER_LEDGER_NAME ? 'all' : 'current';
    els.searchSheetPanel.style.transform = '';
    els.searchModal.hidden = false;
    setStageDepth(true);
    renderSearchResults();
    if (els.searchInput) {
      els.searchInput.value = state.searchQuery;
      els.searchInput.focus({ preventScroll: true });
    }
    const trimmed = String(state.searchQuery || '').trim();
    if (trimmed && state.searchCloudQuery !== trimmed) {
      scheduleCloudSearch(trimmed);
    }
  }

  function closeSearchSheet() {
    if (!els.searchModal || els.searchModal.hidden) return;
    window.clearTimeout(state.searchDebounceTimer);
    state.searchRequestSeq += 1;
    els.searchModal.hidden = true;
    if (els.searchInput && typeof els.searchInput.blur === 'function') {
      els.searchInput.blur();
    }
    if (els.editModal.hidden && els.settingsModal.hidden) {
      setStageDepth(false);
    }
  }

  /* ===== Dual-Track Pager, Draggable Lens & Month Swipe ===== */
  function bindGlassTabDrag() {
    if (!els.glassTabs) return;
    let startX = 0;
    let anchorPage = 0;
    let lastX = 0;
    let lastTime = 0;
    let vx = 0;
    let active = false;
    let dragging = false;

    const calcTabProgress = (clientX) => {
      const maxPage = MAIN_TABS.length - 1;
      const slotW = Math.max(40, els.glassTabs.clientWidth / MAIN_TABS.length);
      return Math.max(0, Math.min(maxPage, anchorPage + (clientX - startX) / slotW));
    };

    const detachWindowListeners = () => {
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
    };

    const finish = () => {
      detachWindowListeners();
      els.glassTabs.classList.remove('is-pressed');
      if (!active && !dragging) return;
      active = false;
      if (!dragging) {
        dropletPhys.dragging = false;
        dropletPhys.targetSwell = 0;
        kickDroplet(false);
        return;
      }
      dragging = false;
      const maxPage = MAIN_TABS.length - 1;
      const progress = calcTabProgress(lastX);
      let target = Math.max(0, Math.min(maxPage, Math.round(progress)));
      if (vx >= 0.3) target = Math.min(maxPage, anchorPage + 1);
      else if (vx <= -0.3) target = Math.max(0, anchorPage - 1);
      goToPage(target);
      window.setTimeout(() => {
        state.suppressTabClick = false;
      }, 90);
    };

    els.glassTabs.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const pressedBtn = e.target.closest('.glass-tab-btn');
      const rect = els.glassTabs.getBoundingClientRect();
      const maxPage = MAIN_TABS.length - 1;
      const pressedTab = pressedBtn
        ? Math.max(0, MAIN_TABS.indexOf(pressedBtn.dataset.tab))
        : Math.max(
            0,
            Math.min(
              maxPage,
              Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * MAIN_TABS.length),
            ),
          );
      startX = e.clientX;
      lastX = e.clientX;
      lastTime = performance.now();
      anchorPage = pressedTab;
      vx = 0;
      active = true;
      dragging = false;
      els.glassTabs.classList.add('is-pressed');
      window.clearTimeout(dropletPhys.pulseTimer);
      dropletPhys.dragging = true;
      dropletPhys.dragTargetX = pressedTab;
      dropletPhys.targetSwell = 1;
      kickDroplet(false);
      detachWindowListeners();
      window.addEventListener('pointerup', finish);
      window.addEventListener('pointercancel', finish);
    });

    els.glassTabs.addEventListener('pointermove', (e) => {
      if (!active) return;
      const dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) < 7) return;
      if (!dragging) {
        dragging = true;
        state.suppressTabClick = true;
        flushDirtyPages(MAIN_TABS);
        if (typeof els.glassTabs.setPointerCapture === 'function') {
          try {
            els.glassTabs.setPointerCapture(e.pointerId);
          } catch {
            // 安全忽略
          }
        }
      }
      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      vx = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastTime = now;

      setPagerProgress(calcTabProgress(e.clientX), true);
    });
  }

  function bindPagerSwipe() {
    if (!els.pagerViewport) return;
    els.pagerViewport.addEventListener('scroll', () => {
      if (els.pagerViewport.scrollLeft !== 0) {
        els.pagerViewport.scrollLeft = 0;
      }
    });
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTime = 0;
    let vx = 0;
    let active = false;
    let lockedHorizontal = false;
    let aborted = false;
    let rowFg = null;

    els.pagerViewport.addEventListener('pointerdown', (e) => {
      if (state.batchMode) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (
        e.target.closest(
          'button, input, a, .donut-seg, .segmented, .analytics-seg-row, .analytics-time-bars',
        )
      ) {
        return;
      }
      if (state.currentPage === 0 && e.target.closest('.tx-row-fg')) {
        return;
      }
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastTime = performance.now();
      vx = 0;
      active = true;
      lockedHorizontal = false;
      aborted = false;
      rowFg = e.target.closest('.tx-row-fg');
    });

    els.pagerViewport.addEventListener('pointermove', (e) => {
      if (!active || aborted) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!lockedHorizontal) {
        if (Math.abs(dy) > 9 && Math.abs(dy) > Math.abs(dx) * 1.05) {
          aborted = true;
          active = false;
          return;
        }
        if (Math.abs(dx) < 9) return;
        if (rowFg) {
          const rowOpen = rowFg.style.transform.includes('-92');
          if (state.currentPage === 0 || dx < 0 || rowOpen) {
            aborted = true;
            active = false;
            return;
          }
        }
        lockedHorizontal = true;
        flushDirtyPages(MAIN_TABS);
        if (typeof els.pagerViewport.setPointerCapture === 'function') {
          try {
            els.pagerViewport.setPointerCapture(e.pointerId);
          } catch {
            // 安全忽略
          }
        }
      }

      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      vx = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastTime = now;

      const maxPage = MAIN_TABS.length - 1;
      const width = Math.max(200, els.pagerViewport.clientWidth || 390);
      let progress = state.currentPage - dx / width;
      if (progress < 0) progress *= 0.25;
      else if (progress > maxPage) progress = maxPage + (progress - maxPage) * 0.25;
      setPagerProgress(progress, true);
    });

    const finish = () => {
      if (!active) return;
      active = false;
      if (!lockedHorizontal) return;
      lockedHorizontal = false;
      const width = Math.max(200, els.pagerViewport.clientWidth || 390);
      const target = computeSwipeTargetPage({
        currentPage: state.currentPage,
        deltaX: lastX - startX,
        viewportWidth: width,
        velocityX: vx,
        pageCount: MAIN_TABS.length,
      });
      goToPage(target);
    };

    els.pagerViewport.addEventListener('pointerup', finish);
    els.pagerViewport.addEventListener('pointercancel', finish);
  }

  function changeMonth(nextMonth) {
    const dir = computeMonthSlideDirection(state.selectedMonth, nextMonth);
    if (dir === 0) return;
    const prevYear = state.selectedMonth.slice(0, 4);
    const nextYear = String(nextMonth).slice(0, 4);
    state.selectedMonth = nextMonth;
    state.ledgerBudgetExpanded = false;
    exitBatchMode();
    resetAnalyticsSelections();
    renderAll({
      animateDirection: dir,
      animateCurrency: true,
      revealDonut: state.activeTab === 'analytics',
    });
    if (
      state.activeTab === 'analytics' &&
      state.analyticsScope === 'year' &&
      prevYear !== nextYear
    ) {
      void ensureAnalyticsYearSynced(nextYear);
    }
  }

  function bindTopHeaderSwipe() {
    if (!els.topHeader) return;
    let startX = 0;
    let startY = 0;
    let active = false;
    let lockedHorizontal = false;
    let aborted = false;

    const resetVisualDrag = () => {
      els.topHeader.classList.remove('is-swiping');
      if (els.headerLeft) els.headerLeft.style.transform = '';
      else if (els.monthPill) els.monthPill.style.transform = '';
      if (els.ledgerSwitcherBtn) els.ledgerSwitcherBtn.style.transform = '';
    };

    els.topHeader.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('#sync-now-btn, #open-settings-btn, #ledger-popover')) return;
      startX = e.clientX;
      startY = e.clientY;
      active = true;
      lockedHorizontal = false;
      aborted = false;
    });

    els.topHeader.addEventListener('pointermove', (e) => {
      if (!active || aborted) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!lockedHorizontal) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.05) {
          aborted = true;
          active = false;
          return;
        }
        if (Math.abs(dx) < 10) return;
        lockedHorizontal = true;
        closeLedgerPopover();
        state.suppressHeaderClick = true;
        els.topHeader.classList.add('is-swiping');
        if (typeof els.topHeader.setPointerCapture === 'function') {
          try {
            els.topHeader.setPointerCapture(e.pointerId);
          } catch {
            // 安全忽略
          }
        }
      }
      const offset = Math.max(-24, Math.min(24, dx * 0.25));
      if (els.headerLeft) els.headerLeft.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
      else if (els.monthPill) els.monthPill.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
      if (els.ledgerSwitcherBtn) {
        els.ledgerSwitcherBtn.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
      }
    });

    const finish = (e, cancelled = false) => {
      if (!active) return;
      active = false;
      resetVisualDrag();
      if (!lockedHorizontal) return;
      lockedHorizontal = false;
      if (!cancelled) {
        const dx = (e.clientX ?? startX) - startX;
        const dir = resolveHeaderMonthSwipe(dx, 36);
        if (dir !== 0) {
          const stepMonths =
            state.activeTab === 'analytics' && state.analyticsScope === 'year' ? dir * 12 : dir;
          changeMonth(shiftYearMonth(state.selectedMonth, stepMonths));
        }
      }
      window.setTimeout(() => {
        state.suppressHeaderClick = false;
      }, 120);
    };

    els.topHeader.addEventListener('pointerup', (e) => finish(e, false));
    els.topHeader.addEventListener('pointercancel', (e) => finish(e, true));
    els.topHeader.addEventListener(
      'click',
      (e) => {
        if (state.suppressHeaderClick) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
  }

  let calTrackTimer = null;
  let calPendingDelta = 0;

  function flushCalendarTrackStep() {
    if (calTrackTimer !== null) {
      window.clearTimeout(calTrackTimer);
      calTrackTimer = null;
    }
    if (calPendingDelta !== 0) {
      const d = calPendingDelta;
      calPendingDelta = 0;
      state.calendarMonth = shiftYearMonth(state.calendarMonth, d);
      renderCalendarModal({ centerYear: false });
    } else if (els.calDaysTrack) {
      els.calDaysTrack.style.transition = 'none';
      els.calDaysTrack.style.transform = 'translate3d(-33.333333%, 0, 0)';
    }
  }

  function animateCalendarTrackStep(delta) {
    const d = delta > 0 ? 1 : delta < 0 ? -1 : 0;
    if (!els.calDaysTrack || prefersReducedMotion()) {
      calPendingDelta = 0;
      if (d !== 0) {
        state.calendarMonth = shiftYearMonth(state.calendarMonth, d);
      }
      renderCalendarModal({ centerYear: false });
      return;
    }
    if (calTrackTimer !== null) {
      window.clearTimeout(calTrackTimer);
      calTrackTimer = null;
    }
    calPendingDelta = d;
    const targetPct = d === -1 ? '0%' : d === 1 ? '-66.666667%' : '-33.333333%';
    if (els.calMonthTitle && d !== 0) {
      const previewYm = shiftYearMonth(state.calendarMonth, d);
      const [py, pm] = previewYm.split('-').map(Number);
      els.calMonthTitle.textContent = `${py}年 ${pm}月`;
    }
    els.calDaysTrack.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
    els.calDaysTrack.style.transform = `translate3d(${targetPct}, 0, 0)`;
    calTrackTimer = window.setTimeout(() => {
      calTrackTimer = null;
      const committed = calPendingDelta;
      calPendingDelta = 0;
      if (committed !== 0) {
        state.calendarMonth = shiftYearMonth(state.calendarMonth, committed);
      }
      renderCalendarModal({ centerYear: false });
    }, 230);
  }

  function shiftCalendarModal(dir, { animate = false } = {}) {
    const isYm = state.calendarContext === 'period' || state.calendarViewMode === 'ym';
    if (!isYm && animate && els.calDaysTrack) {
      flushCalendarTrackStep();
      animateCalendarTrackStep(dir);
      return;
    }
    const step = (isYm ? 12 : 1) * dir;
    state.calendarMonth = shiftYearMonth(state.calendarMonth, step);
    renderCalendarModal({ centerYear: isYm });
  }

  function bindCalendarSwipe() {
    if (!els.calCard || !els.calDaysTrack || !els.calDaysViewport) return;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTime = 0;
    let prevX = 0;
    let prevTime = 0;
    let active = false;
    let lockedHorizontal = false;
    let aborted = false;
    let suppressCalClick = false;
    let suppressTimer = null;

    els.calCard.addEventListener('pointerdown', (e) => {
      if (state.calendarContext === 'period' || state.calendarViewMode !== 'days') return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('.cal-header, .cal-footer')) return;
      flushCalendarTrackStep();
      startX = e.clientX;
      startY = e.clientY;
      lastX = startX;
      prevX = startX;
      lastTime = performance.now();
      prevTime = lastTime;
      active = true;
      lockedHorizontal = false;
      aborted = false;
    });

    els.calCard.addEventListener('pointermove', (e) => {
      if (!active || aborted) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const now = performance.now();
      prevX = lastX;
      prevTime = lastTime;
      lastX = e.clientX;
      lastTime = now;
      if (!lockedHorizontal) {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) * 1.15) {
          aborted = true;
          active = false;
          return;
        }
        if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy) * 1.15) return;
        lockedHorizontal = true;
        suppressCalClick = true;
        window.clearTimeout(suppressTimer);
        if (typeof els.calCard.setPointerCapture === 'function') {
          try {
            els.calCard.setPointerCapture(e.pointerId);
          } catch {
            // 安全忽略
          }
        }
      }
      const vw = els.calDaysViewport.clientWidth || 300;
      const clampedDx = Math.max(-vw * 0.95, Math.min(vw * 0.95, dx));
      els.calDaysTrack.style.transition = 'none';
      els.calDaysTrack.style.transform = `translate3d(calc(-33.333333% + ${clampedDx.toFixed(1)}px), 0, 0)`;
    });

    const finish = (e, cancelled = false) => {
      if (!active) return;
      active = false;
      if (!lockedHorizontal) return;
      lockedHorizontal = false;
      const dx = (e.clientX ?? lastX) - startX;
      const dt = Math.max(1, lastTime - prevTime);
      const velocityX = (lastX - prevX) / dt;
      const vw = els.calDaysViewport.clientWidth || 300;
      const step = cancelled
        ? 0
        : resolveCalendarSwipeStep({ deltaX: dx, viewportWidth: vw, velocityX });
      animateCalendarTrackStep(step);
      window.clearTimeout(suppressTimer);
      suppressTimer = window.setTimeout(() => {
        suppressCalClick = false;
      }, 120);
    };

    els.calCard.addEventListener('pointerup', (e) => finish(e, false));
    els.calCard.addEventListener('pointercancel', (e) => finish(e, true));
    els.calCard.addEventListener(
      'click',
      (e) => {
        if (suppressCalClick) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
  }

  /* ===== Sync ===== */
  let bgRetryAttempt = 0;
  let bgRetryTimer = 0;

  function cancelBgRetry() {
    if (bgRetryTimer) {
      window.clearTimeout(bgRetryTimer);
      bgRetryTimer = 0;
    }
  }

  async function runBackgroundSync({ isAutoRetry = false } = {}) {
    if (!isAutoRetry) {
      cancelBgRetry();
    }
    const result = await syncEngine.syncPending();
    if (result.ok) {
      bgRetryAttempt = 0;
      cancelBgRetry();
    } else if (
      result.offline &&
      !['UNAUTHORIZED', 'OUTDATED_GAS'].includes(result.error) &&
      navigator.onLine !== false
    ) {
      const hasWork =
        store.getQueue().some((item) => item.syncStatus === SYNC_STATUS.pending) ||
        store.getPendingRenames().length > 0 ||
        store.getCatalogs().dirty;
      if (hasWork) {
        const delay = computeBackoffDelayMs(bgRetryAttempt);
        if (delay !== null) {
          bgRetryAttempt += 1;
          cancelBgRetry();
          bgRetryTimer = window.setTimeout(() => {
            bgRetryTimer = 0;
            void runBackgroundSync({ isAutoRetry: true });
          }, delay);
        }
      }
    }
    renderAll();
    return result;
  }

  async function triggerFullSync() {
    if (state.isSyncing) return;
    flushPendingDeleteNow();
    state.isSyncing = true;
    updateStatusIndicators();
    try {
      const isCustomScope = state.activeTab === 'analytics' && state.analyticsScope === 'custom';
      const isYearScope = state.activeTab === 'analytics' && state.analyticsScope === 'year';
      const targetYear = state.selectedMonth.slice(0, 4);
      let res;
      if (isCustomScope) {
        const range = normalizeCustomDateRange(
          state.analyticsCustomStart,
          state.analyticsCustomEnd,
        );
        const years = collectCustomRangeSyncYears(range);
        res = { ok: true };
        for (const y of years) {
          const yrRes = await syncEngine.refreshYear(y);
          if (yrRes.ok) state.syncedYears.add(y);
          else res = yrRes;
        }
      } else if (isYearScope) {
        res = await syncEngine.refreshYear(targetYear);
        if (res.ok) {
          state.syncedYears.add(targetYear);
        }
      } else {
        const range = resolveBillingCycleRange(state.selectedMonth, store.getBillingStartDay());
        const results = await Promise.all(
          range.naturalMonths.map((mKey) => syncEngine.refreshMonth(mKey)),
        );
        res = results.find((r) => !r.ok) || results[0] || { ok: true };
      }
      const created = runRecurringCheck({ showNotification: false });
      if (!els.settingsModal.hidden) renderRecurringManager();
      renderAll();
      if (res.ok && created.length > 0) {
        showToast(`已同步最新帳本，並補記 ${created.length} 筆固定收支`);
      } else {
        showToast(res.ok ? '已同步最新帳本' : res.message || '同步未完成');
      }
    } finally {
      state.isSyncing = false;
      updateStatusIndicators();
    }
  }

  function closeQueueSheet() {
    if (!els.queueModal) return;
    els.queueModal.hidden = true;
    if (els.queueSheetPanel) els.queueSheetPanel.style.transform = '';
    if (els.settingsModal.hidden && els.editModal.hidden && (!els.searchModal || els.searchModal.hidden)) {
      setStageDepth(false);
    }
  }

  function renderQueueSheet() {
    if (!els.queueList || !els.queueSummaryText) return;
    const queue = sortSyncQueueForDisplay(store.getQueue());
    const pendingRenames = store.getPendingRenames();
    const failedCount = queue.filter((i) => i.syncStatus === SYNC_STATUS.failed).length;
    const pendingCount = queue.filter((i) => i.syncStatus === SYNC_STATUS.pending).length;

    const parts = [];
    if (failedCount > 0) parts.push(`失敗 ${failedCount} 筆`);
    if (pendingCount > 0) parts.push(`待同步 ${pendingCount} 筆`);
    if (pendingRenames.length > 0) parts.push(`更名 ${pendingRenames.length} 筆`);
    els.queueSummaryText.textContent = parts.length > 0 ? parts.join(' · ') : '目前沒有待同步項目';

    if (els.queueRetryFailedBtn) {
      els.queueRetryFailedBtn.hidden = failedCount === 0;
    }
    if (els.queueSyncAllBtn) {
      els.queueSyncAllBtn.disabled = state.isSyncing || (queue.length === 0 && pendingRenames.length === 0);
      els.queueSyncAllBtn.textContent = state.isSyncing ? '同步中…' : '立即同步';
    }

    els.queueList.replaceChildren();
    if (queue.length === 0 && pendingRenames.length === 0) {
      els.queueList.appendChild(createEl('div', 'empty-state', '所有資料皆已與雲端同步'));
      return;
    }

    const opLabelMap = {
      [QUEUE_OP.create]: '新增',
      [QUEUE_OP.update]: '修改',
      [QUEUE_OP.delete]: '刪除',
    };

    for (const item of queue) {
      const isFailed = item.syncStatus === SYNC_STATUS.failed;
      const card = createEl('div', `queue-item-card${isFailed ? ' is-failed' : ''}`);
      const top = createEl('div', 'queue-item-top');
      const badges = createEl('div', 'queue-item-badges');
      badges.appendChild(createEl('span', `queue-op-badge is-${item.op}`, opLabelMap[item.op] || '變更'));
      badges.appendChild(
        createEl(
          'span',
          `queue-status-badge ${isFailed ? 'is-failed' : 'is-pending'}`,
          isFailed ? '失敗' : '待同步',
        ),
      );
      top.append(badges, createEl('span', 'queue-item-date tabular', item.date || ''));
      card.appendChild(top);

      const main = createEl('div', 'queue-item-main');
      const titleText = item.merchant ? `${item.merchant} · ${item.category}` : item.category;
      main.append(
        createEl('span', 'queue-item-title', titleText || '記帳紀錄'),
        createEl('span', 'queue-item-amt tabular', formatTxRawAmount(item.type, item.amount)),
      );
      card.appendChild(main);

      if (isFailed && item.lastError) {
        card.appendChild(createEl('div', 'queue-error-box', item.lastError));
      }

      const actions = createEl('div', 'queue-item-actions');
      if (isFailed) {
        const retryBtn = createEl('button', 'queue-action-btn is-primary', '重試');
        retryBtn.type = 'button';
        retryBtn.addEventListener('click', () => {
          store.retryQueueItem(item.id);
          renderAll();
          renderQueueSheet();
          void runBackgroundSync().then(() => {
            if (els.queueModal && !els.queueModal.hidden) renderQueueSheet();
          });
        });
        actions.appendChild(retryBtn);
      }
      if (item.op !== QUEUE_OP.delete) {
        const editBtn = createEl('button', 'queue-action-btn', '編輯');
        editBtn.type = 'button';
        editBtn.addEventListener('click', () => {
          closeQueueSheet();
          openEditSheet(item);
        });
        actions.appendChild(editBtn);
      }
      const discardBtn = createEl('button', 'queue-action-btn is-danger', '丟棄');
      discardBtn.type = 'button';
      discardBtn.addEventListener('click', async () => {
        const label = item.merchant || item.category || '此筆紀錄';
        const ok = await openConfirmDialog({
          title: `丟棄「${label}」的同步變更？`,
          message:
            item.op === QUEUE_OP.create
              ? '丟棄後這筆尚未上傳的新紀錄將會被刪除。'
              : '丟棄後將還原為雲端原本的紀錄狀態。',
          confirmLabel: '丟棄',
          danger: true,
        });
        if (!ok) return;
        store.discardQueueItem(item.id);
        renderAll();
        renderQueueSheet();
      });
      actions.appendChild(discardBtn);
      card.appendChild(actions);
      els.queueList.appendChild(card);
    }

    for (const rn of pendingRenames) {
      const card = createEl('div', 'queue-item-card');
      const top = createEl('div', 'queue-item-top');
      top.appendChild(createEl('span', 'queue-op-badge is-update', '更名'));
      top.appendChild(createEl('span', 'queue-status-badge is-pending', '待同步'));
      card.appendChild(top);
      card.appendChild(createEl('div', 'queue-item-title', `${rn.oldName} → ${rn.newName}`));
      els.queueList.appendChild(card);
    }
  }

  function openQueueSheet() {
    if (!els.queueModal) return;
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeQuickTemplatesPopover();
    renderQueueSheet();
    els.queueModal.hidden = false;
    setStageDepth(true);
  }

  function closeQuickTemplatesPopover() {
    if (els.quickTemplatesBackdrop) els.quickTemplatesBackdrop.hidden = true;
    els.openCreateBtn?.classList.remove('is-long-press');
  }

  function openTemplateInEditor(tpl) {
    if (!tpl) return;
    closeQuickTemplatesPopover();
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeSheetLedgerMenu();
    state.editingTx = null;
    state.sheetLedger = tpl.ledger ? normalizeLedgerName(tpl.ledger) : state.activeLedger;
    state.sheetType = tpl.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    state.sheetCategory = tpl.category;
    state.sheetPayment = tpl.paymentMethod;
    state.sheetCategoryTouched = true;
    state.sheetPaymentTouched = true;
    state.editorBudgetBase = null;
    state.sheetDate = formatLocalDate(new Date());
    calc.setValue(tpl.amount, { replaceOnDigit: true });
    presentEditorSheet(tpl.merchant || '', tpl.note || '');
  }

  function renderQuickTemplatesPopover() {
    if (!els.quickTemplatesList) return;
    const list = store.getCatalogs().quickTemplates;
    if (els.quickTemplatesCount) {
      els.quickTemplatesCount.textContent = `${list.length} / ${MAX_QUICK_TEMPLATES}`;
    }
    els.quickTemplatesList.replaceChildren();
    if (list.length === 0) {
      const empty = createEl('div', 'quick-tpl-empty');
      empty.appendChild(createEl('strong', '', '尚未建立常用範本'));
      empty.appendChild(createEl('span', '', '打開「記一筆」填好內容後，點備註旁的「☆」即可儲存'));
      els.quickTemplatesList.appendChild(empty);
      return;
    }

    for (const tpl of list) {
      const row = createEl('div', 'quick-tpl-row');
      const mainBtn = createEl('button', 'quick-tpl-main');
      mainBtn.type = 'button';
      mainBtn.appendChild(createCategoryBadgeEl(tpl.category, 32, 9));
      const meta = createEl('div', 'quick-tpl-meta');
      meta.appendChild(createEl('span', 'quick-tpl-name', tpl.name));
      const subParts = [tpl.category, tpl.paymentMethod];
      if (tpl.ledger && tpl.ledger !== MASTER_LEDGER_NAME) subParts.push(tpl.ledger);
      meta.appendChild(createEl('span', 'quick-tpl-sub', subParts.join(' · ')));
      const noteTags = extractNoteTags(tpl.note);
      const cleanNote = formatNotePreview(stripNoteTags(tpl.note));
      if (cleanNote || noteTags.length > 0) {
        const noteRow = createEl('div', 'quick-tpl-note-row');
        if (cleanNote) {
          noteRow.appendChild(createEl('span', 'quick-tpl-note', cleanNote));
        }
        if (noteTags.length > 0) {
          const tagsWrap = createEl('span', 'quick-tpl-tags');
          for (const tag of noteTags.slice(0, 3)) {
            tagsWrap.appendChild(createEl('span', 'tx-tag-chip', tag));
          }
          if (noteTags.length > 3) {
            tagsWrap.appendChild(createEl('span', 'tx-tag-chip', `+${noteTags.length - 3}`));
          }
          noteRow.appendChild(tagsWrap);
        }
        meta.appendChild(noteRow);
      }
      mainBtn.appendChild(meta);
      const amtText =
        tpl.amount > 0
          ? tpl.type === TX_TYPE.income
            ? `+${formatIncomeAmount(tpl.amount)}`
            : `-${formatExpenseAmount(tpl.amount)}`
          : '填金額';
      mainBtn.appendChild(
        createEl(
          'span',
          `quick-tpl-amt tabular${tpl.type === TX_TYPE.income ? ' is-income' : ''}`,
          amtText,
        ),
      );
      mainBtn.addEventListener('click', () => {
        if (tpl.amount <= 0) {
          openTemplateInEditor(tpl);
          return;
        }
        closeQuickTemplatesPopover();
        const created = store.addTransaction({
          date: formatLocalDate(new Date()),
          type: tpl.type,
          ledger: tpl.ledger,
          category: tpl.category,
          paymentMethod: tpl.paymentMethod,
          merchant: tpl.merchant,
          note: tpl.note,
          amount: tpl.amount,
        });
        store.setLastPaymentMethod(tpl.paymentMethod);
        renderAll();
        void runBackgroundSync();
        showToast(
          `已快速記帳「${tpl.name} · ${formatTxRawAmount(tpl.type, tpl.amount)}」`,
          () => {
            store.discardQueueItem(created.id);
            renderAll();
          },
        );
      });

      const actions = createEl('div', 'quick-tpl-actions');
      const editBtn = createEl('button', 'quick-tpl-icon-btn');
      editBtn.type = 'button';
      editBtn.setAttribute('aria-label', `帶入編輯 ${tpl.name}`);
      editBtn.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openTemplateInEditor(tpl);
      });

      const delBtn = createEl('button', 'quick-tpl-icon-btn is-danger');
      delBtn.type = 'button';
      delBtn.setAttribute('aria-label', `刪除範本 ${tpl.name}`);
      delBtn.innerHTML =
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const ok = await openConfirmDialog({
          title: `刪除範本「${tpl.name}」？`,
          message: '刪除後將不會影響已記下的交易紀錄。',
          confirmLabel: '刪除',
          danger: true,
        });
        if (!ok) return;
        store.deleteQuickTemplate(tpl.id);
        renderQuickTemplatesPopover();
        void syncEngine.syncSettings();
      });
      actions.append(editBtn, delBtn);

      row.append(mainBtn, actions);
      els.quickTemplatesList.appendChild(row);
    }
  }

  function openQuickTemplatesPopover() {
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    renderQuickTemplatesPopover();
    if (els.quickTemplatesBackdrop) els.quickTemplatesBackdrop.hidden = false;
  }

  /* ===== Event Wiring ===== */
  for (const btn of els.tabBtns) {
    btn.addEventListener('click', () => {
      if (state.suppressTabClick) return;
      switchTab(btn.dataset.tab);
    });
  }
  {
    let fabLongPressTimer = null;
    let fabStartX = 0;
    let fabStartY = 0;
    let suppressNextCreateClick = false;
    const clearFabPress = () => {
      if (fabLongPressTimer) {
        window.clearTimeout(fabLongPressTimer);
        fabLongPressTimer = null;
      }
      els.openCreateBtn.classList.remove('is-long-press');
    };
    els.openCreateBtn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      suppressNextCreateClick = false;
      fabStartX = e.clientX;
      fabStartY = e.clientY;
      clearFabPress();
      fabLongPressTimer = window.setTimeout(() => {
        fabLongPressTimer = null;
        suppressNextCreateClick = true;
        els.openCreateBtn.classList.add('is-long-press');
        openQuickTemplatesPopover();
      }, 380);
    });
    els.openCreateBtn.addEventListener('pointermove', (e) => {
      if (!fabLongPressTimer) return;
      if (Math.hypot(e.clientX - fabStartX, e.clientY - fabStartY) > 10) {
        clearFabPress();
      }
    });
    els.openCreateBtn.addEventListener('pointerup', clearFabPress);
    els.openCreateBtn.addEventListener('pointercancel', clearFabPress);
    els.openCreateBtn.addEventListener('pointerleave', clearFabPress);
    els.openCreateBtn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      clearFabPress();
      suppressNextCreateClick = true;
      openQuickTemplatesPopover();
    });
    els.openCreateBtn.addEventListener('click', () => {
      if (suppressNextCreateClick) {
        suppressNextCreateClick = false;
        return;
      }
      openCreateSheet();
    });
  }
  if (els.quickTemplatesCloseBtn) {
    els.quickTemplatesCloseBtn.addEventListener('click', closeQuickTemplatesPopover);
  }
  if (els.quickTemplatesBackdrop) {
    els.quickTemplatesBackdrop.addEventListener('click', (e) => {
      if (e.target === els.quickTemplatesBackdrop) closeQuickTemplatesPopover();
    });
  }
  if (els.editSaveTemplateBtn) {
    els.editSaveTemplateBtn.addEventListener('click', () => {
      const draft = getCurrentEditorTemplateDraft();
      const existing = findMatchingQuickTemplate(store.getCatalogs().quickTemplates, draft);
      if (existing) {
        const removed = { ...existing };
        store.deleteQuickTemplate(existing.id);
        syncTemplateStarUi();
        void syncEngine.syncSettings();
        showToast(`已移除常用範本「${removed.name}」`, () => {
          store.saveQuickTemplate(removed);
          syncTemplateStarUi();
          void syncEngine.syncSettings();
        });
        return;
      }
      const tpl = store.saveQuickTemplate(draft);
      if (tpl) {
        syncTemplateStarUi();
        triggerTransientClass(els.editSaveTemplateBtn, 'is-pop', 220);
        showToast(`已存為常用範本「${tpl.name}」（長按 ＋ 快速呼叫）`);
        void syncEngine.syncSettings();
      }
    });
  }
  if (els.openSearchBtn) {
    els.openSearchBtn.addEventListener('click', openSearchSheet);
  }
  if (els.searchDoneBtn) {
    els.searchDoneBtn.addEventListener('click', closeSearchSheet);
  }
  if (els.searchModal) {
    els.searchModal.addEventListener('click', (e) => {
      if (e.target === els.searchModal) closeSearchSheet();
    });
  }
  if (els.searchInput) {
    els.searchInput.addEventListener('input', () => {
      setSearchQuery(els.searchInput.value);
    });
    els.searchInput.addEventListener('search', () => {
      setSearchQuery(els.searchInput.value);
    });
  }
  if (els.searchClearBtn) {
    els.searchClearBtn.addEventListener('click', () => {
      setSearchQuery('', { focus: true });
    });
  }
  for (const btn of els.searchTypeBtns) {
    btn.addEventListener('click', () => {
      const next = btn.dataset.searchType || 'all';
      if (state.searchType === next) return;
      state.searchType = next;
      renderSearchResults();
    });
  }
  if (els.searchLedgerToggleBtn) {
    els.searchLedgerToggleBtn.addEventListener('click', () => {
      if (state.activeLedger === MASTER_LEDGER_NAME) return;
      state.searchLedgerScope = state.searchLedgerScope === 'all' ? 'current' : 'all';
      renderSearchResults();
    });
  }
  els.openSettingsBtn.addEventListener('click', () => openSettingsSheet());
  els.settingsDoneBtn.addEventListener('click', closeSettingsSheet);
  els.settingsModal.addEventListener('click', (e) => {
    if (e.target === els.settingsModal) closeSettingsSheet();
  });

  if (els.ledgerSwitcherBtn) {
    els.ledgerSwitcherBtn.addEventListener('click', toggleLedgerPopover);
  }
  if (els.compactLedgerBtn) {
    els.compactLedgerBtn.addEventListener('click', toggleLedgerPopover);
  }

  if (els.monthPill) {
    els.monthPill.addEventListener('click', openPeriodModal);
  }
  els.syncNowBtn.addEventListener('click', () => {
    const unsyncedCount = store.getQueue().length + store.getPendingRenames().length;
    if (unsyncedCount > 0) {
      openQueueSheet();
      return;
    }
    void triggerFullSync();
  });
  if (els.queueDoneBtn) {
    els.queueDoneBtn.addEventListener('click', closeQueueSheet);
  }
  if (els.queueModal) {
    els.queueModal.addEventListener('click', (e) => {
      if (e.target === els.queueModal) closeQueueSheet();
    });
  }
  if (els.queueSyncAllBtn) {
    els.queueSyncAllBtn.addEventListener('click', async () => {
      await triggerFullSync();
      if (els.queueModal && !els.queueModal.hidden) renderQueueSheet();
    });
  }
  if (els.queueRetryFailedBtn) {
    els.queueRetryFailedBtn.addEventListener('click', async () => {
      store.retryAllFailed();
      renderAll();
      renderQueueSheet();
      await triggerFullSync();
      if (els.queueModal && !els.queueModal.hidden) renderQueueSheet();
    });
  }

  for (const eyeBtn of [els.toggleHideExpense, els.toggleHideIncome, els.toggleHideAll]) {
    if (!eyeBtn) continue;
    eyeBtn.addEventListener('click', () => {
      const target = eyeBtn.dataset.privacyToggle || 'all';
      state.privacy = store.setPrivacyPrefs(toggleAmountPrivacy(state.privacy, target));
      renderAll();
    });
  }

  for (const btn of els.editSegmentBtns) {
    btn.addEventListener('click', () => {
      setEditorType(btn.dataset.editType);
    });
  }

  if (els.editMerchant) {
    els.editMerchant.addEventListener('input', () => {
      els.editError.hidden = true;
      renderMerchantChips();
      syncTemplateStarUi();
    });
  }

  if (els.editDateBtn) {
    els.editDateBtn.addEventListener('click', openDateModal);
  }
  if (els.editDateQuickBtn) {
    els.editDateQuickBtn.addEventListener('click', () => {
      const todayIso = formatLocalDate(new Date());
      const yesterdayIso = shiftIsoDays(todayIso, -1);
      state.sheetDate = state.sheetDate === todayIso ? yesterdayIso : todayIso;
      state.editorBudgetBase = null;
      triggerHaptic('selection');
      renderEditorSheet();
    });
  }
  if (els.calMonthToggleBtn) {
    els.calMonthToggleBtn.addEventListener('click', () => {
      if (state.calendarContext === 'period') return;
      state.calendarViewMode = state.calendarViewMode === 'ym' ? 'days' : 'ym';
      renderCalendarModal({ centerYear: state.calendarViewMode === 'ym' });
    });
  }
  if (els.calPrevMonthBtn) {
    els.calPrevMonthBtn.addEventListener('click', () => shiftCalendarModal(-1, { animate: true }));
  }
  if (els.calNextMonthBtn) {
    els.calNextMonthBtn.addEventListener('click', () => shiftCalendarModal(1, { animate: true }));
  }
  if (els.calTodayBtn) {
    els.calTodayBtn.addEventListener('click', () => {
      const today = formatLocalDate(new Date());
      if (state.calendarContext === 'period') {
        changeMonth(today.slice(0, 7));
        closeDateModal();
        return;
      }
      selectCalendarDate(today);
    });
  }
  if (els.calDoneBtn) {
    els.calDoneBtn.addEventListener('click', () => {
      if (state.calendarContext === 'period') {
        changeMonth(state.calendarMonth);
        closeDateModal();
        return;
      }
      if (state.calendarViewMode === 'ym') {
        state.calendarViewMode = 'days';
        renderCalendarModal();
        return;
      }
      closeDateModal();
    });
  }
  if (els.dateModal) {
    els.dateModal.addEventListener('click', (e) => {
      if (e.target === els.dateModal) closeDateModal();
    });
  }

  if (els.editNoteTrigger) {
    els.editNoteTrigger.addEventListener('click', openNoteModal);
  }
  if (els.editNote) {
    els.editNote.addEventListener('input', () => {
      state.sheetNote = els.editNote.value;
      updateNoteCharCount();
      renderNoteHistoryChips();
      renderEditorSheet();
    });
  }
  if (els.noteClearBtn && els.editNote) {
    els.noteClearBtn.addEventListener('click', () => {
      els.editNote.value = '';
      state.sheetNote = '';
      updateNoteCharCount();
      renderNoteHistoryChips();
      renderEditorSheet();
      els.editNote.focus({ preventScroll: true });
    });
  }
  if (els.noteCancelBtn) {
    els.noteCancelBtn.addEventListener('click', () => closeNoteModal(false));
  }
  if (els.noteDoneBtn) {
    els.noteDoneBtn.addEventListener('click', () => closeNoteModal(true));
  }
  if (els.noteModal) {
    els.noteModal.addEventListener('click', (e) => {
      if (e.target === els.noteModal) closeNoteModal(true);
    });
  }

  els.calcKeypad.addEventListener('click', (e) => {
    const btn = e.target.closest('.k-btn');
    if (!btn || btn.type === 'submit') return;
    if (btn.dataset.k !== undefined) {
      calc.pressDigit(btn.dataset.k);
    } else if (btn.dataset.op) {
      calc.pressOperator(btn.dataset.op);
    } else if (btn.dataset.action === 'evaluate') {
      calc.evaluate();
    } else if (btn.dataset.action === 'backspace') {
      calc.backspace();
    } else if (btn.dataset.action === 'clear') {
      calc.clear();
    }
    els.editError.hidden = true;
    renderCalcAndBudgetHint();
  });

  function submitEditorTransaction({ keepOpen = false } = {}) {
    if (calc.hasOperator()) {
      calc.evaluate();
      renderEditorSheet();
      return;
    }

    const canKeepOpen = Boolean(keepOpen && !state.editingTx);
    const amount = calc.getValue();
    const payload = {
      date: state.sheetDate,
      type: state.sheetType,
      merchant: els.editMerchant ? els.editMerchant.value : '',
      category: state.sheetCategory,
      amount,
      paymentMethod: state.sheetPayment,
      note: state.sheetNote,
      ledger: state.sheetLedger,
    };

    try {
      const displayLabel = payload.merchant.trim() || payload.category;
      const amtText = formatTxRawAmount(payload.type, amount);
      if (state.editingTx) {
        store.queueEditTransaction(state.editingTx.id, payload);
        triggerHaptic('success');
        showToast(`已更新「${displayLabel} · ${amtText}」`);
      } else {
        store.addTransaction(payload);
        store.setLastPaymentMethod(state.sheetPayment);
        state.selectedMonth = resolveBillingMonthForDate(
          payload.date,
          store.getBillingStartDay(),
        );
        const targetPrefix =
          payload.ledger && payload.ledger !== state.activeLedger ? `至「${payload.ledger}」` : '';
        triggerHaptic('success');
        showToast(`已記一筆${targetPrefix}「${displayLabel} · ${amtText}」`);
      }
    } catch (err) {
      els.editError.hidden = false;
      els.editError.textContent = err.message || '儲存失敗';
      return;
    }

    if (canKeepOpen) {
      calc.clear();
      if (els.editMerchant) els.editMerchant.value = '';
      state.sheetNote = '';
      if (els.editNote) els.editNote.value = '';
      state.editorBudgetBase = null;
      els.editError.hidden = true;
      renderAll();
      renderEditorSheet();
      void runBackgroundSync();
      return;
    }

    closeEditSheet({ preserveDraft: false });
    renderAll();
    void runBackgroundSync();
  }

  els.editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    submitEditorTransaction({ keepOpen: false });
  });

  if (els.editSaveMoreBtn) {
    els.editSaveMoreBtn.addEventListener('click', () => {
      submitEditorTransaction({ keepOpen: true });
    });
  }

  if (els.calcSubmitBtn) {
    let longPressTimer = null;
    let suppressNextSubmitClick = false;
    const clearLongPress = () => {
      if (longPressTimer !== null) {
        window.clearTimeout(longPressTimer);
        longPressTimer = null;
      }
      els.calcSubmitBtn.classList.remove('is-long-press');
    };
    els.calcSubmitBtn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (state.editingTx || els.calcSubmitBtn.disabled) return;
      suppressNextSubmitClick = false;
      clearLongPress();
      longPressTimer = window.setTimeout(() => {
        longPressTimer = null;
        suppressNextSubmitClick = true;
        els.calcSubmitBtn.classList.add('is-long-press');
        triggerHaptic('medium');
        submitEditorTransaction({ keepOpen: true });
        window.setTimeout(() => {
          els.calcSubmitBtn.classList.remove('is-long-press');
        }, 160);
      }, 420);
    });
    els.calcSubmitBtn.addEventListener('pointerup', clearLongPress);
    els.calcSubmitBtn.addEventListener('pointercancel', clearLongPress);
    els.calcSubmitBtn.addEventListener('pointerleave', clearLongPress);
    els.calcSubmitBtn.addEventListener(
      'click',
      (e) => {
        if (suppressNextSubmitClick) {
          suppressNextSubmitClick = false;
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
  }

  if (els.sheetLedgerBtn) {
    els.sheetLedgerBtn.addEventListener('click', () => {
      setSheetLedgerMenuOpen(!state.sheetLedgerMenuOpen);
    });
  }

  els.editCancelBtn.addEventListener('click', () => closeEditSheet());
  if (els.editDuplicateBtn) {
    els.editDuplicateBtn.addEventListener('click', () => {
      if (!state.editingTx) return;
      openDuplicateSheet(state.editingTx);
    });
  }
  els.editDeleteBtn.addEventListener('click', () => {
    if (!state.editingTx) return;
    void confirmAndDeleteTransaction(state.editingTx, { closeEditorAfter: true });
  });
  els.editRevertBtn.addEventListener('click', () => {
    if (!state.editingTx) return;
    store.discardQueueItem(state.editingTx.id);
    closeEditSheet({ preserveDraft: false });
    renderAll();
    showToast('已還原為雲端紀錄');
  });
  els.editModal.addEventListener('click', (e) => {
    if (e.target === els.editModal) closeEditSheet();
  });

  /* ===== Category Visual Customizer Modal ===== */
  const catVisModal = document.getElementById('category-visual-modal');
  const catVisTitle = document.getElementById('cat-vis-title');
  const catVisPreviewBadge = document.getElementById('cat-vis-preview-badge');
  const catVisColorGrid = document.getElementById('cat-vis-color-grid');
  const catVisIconGrid = document.getElementById('cat-vis-icon-grid');
  const catVisCancelBtn = document.getElementById('cat-vis-cancel-btn');
  const catVisResetBtn = document.getElementById('cat-vis-reset-btn');
  const catVisSaveBtn = document.getElementById('cat-vis-save-btn');
  let catVisTargetName = '';
  let catVisDraftIcon = '';
  let catVisDraftColor = '';
  let catVisMode = 'edit'; // 'edit' | 'create'

  function updateCatVisPreview() {
    if (!catVisPreviewBadge || !catVisTargetName) return;
    const tempVisuals =
      catVisDraftIcon || catVisDraftColor
        ? {
            [catVisTargetName]: {
              ...(catVisDraftIcon ? { icon: catVisDraftIcon } : {}),
              ...(catVisDraftColor ? { color: catVisDraftColor } : {}),
            },
          }
        : null;
    const vis = getCategoryVisual(catVisTargetName, getActiveTheme(), tempVisuals);
    catVisPreviewBadge.style.backgroundColor = vis.color;
    catVisPreviewBadge.style.setProperty('--badge-color', vis.color);
    catVisPreviewBadge.innerHTML = vis.svg;
  }

  function renderCategoryVisualModal() {
    if (!catVisColorGrid || !catVisIconGrid || !catVisTargetName) return;
    if (catVisTitle) catVisTitle.textContent = `自定義「${catVisTargetName}」`;
    updateCatVisPreview();

    const activeTheme = getActiveTheme();
    const currentVis = getCategoryVisual(
      catVisTargetName,
      activeTheme,
      catVisDraftIcon || catVisDraftColor
        ? {
            [catVisTargetName]: {
              ...(catVisDraftIcon ? { icon: catVisDraftIcon } : {}),
              ...(catVisDraftColor ? { color: catVisDraftColor } : {}),
            },
          }
        : null,
    );
    const effectiveIcon =
      catVisDraftIcon ||
      Object.values(CATEGORY_ICON_LIBRARY).find((it) => it.svg === currentVis.svg)?.id ||
      '';
    const currentHexUpper = String(currentVis.color || '').toUpperCase();
    const effectiveColor =
      catVisDraftColor ||
      CATEGORY_COLOR_PRESETS.find(
        (p) => String(resolveCategoryColor(p.id, activeTheme) || '').toUpperCase() === currentHexUpper,
      )?.id ||
      '';

    catVisColorGrid.replaceChildren();
    for (const preset of CATEGORY_COLOR_PRESETS) {
      const hex = resolveCategoryColor(preset.id, activeTheme);
      const selected = effectiveColor === preset.id;
      const btn = createEl('button', `cat-vis-swatch${selected ? ' is-selected' : ''}`);
      btn.type = 'button';
      btn.style.backgroundColor = hex;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(selected));
      btn.setAttribute('aria-label', preset.label);
      btn.title = preset.label;
      btn.addEventListener('click', () => {
        catVisDraftColor = preset.id;
        renderCategoryVisualModal();
      });
      catVisColorGrid.appendChild(btn);
    }

    const isCustomHex = /^#[0-9a-fA-F]{6}$/.test(catVisDraftColor);
    const customWrap = createEl(
      'label',
      `cat-vis-swatch is-custom${isCustomHex ? ' is-selected' : ''}`,
    );
    customWrap.title = '自訂顏色';
    if (isCustomHex) customWrap.style.backgroundColor = catVisDraftColor;
    const colorInput = document.createElement('input');
    colorInput.id = 'cat-vis-custom-color';
    colorInput.type = 'color';
    colorInput.setAttribute('aria-label', '自訂顏色');
    const previewHex = getCategoryVisual(
      catVisTargetName,
      activeTheme,
      catVisDraftColor ? { [catVisTargetName]: { color: catVisDraftColor } } : null,
    ).color;
    colorInput.value = /^#[0-9a-fA-F]{6}$/.test(previewHex) ? previewHex : '#5A7388';
    colorInput.addEventListener('input', () => {
      catVisDraftColor = colorInput.value.toUpperCase();
      customWrap.style.backgroundColor = catVisDraftColor;
      customWrap.classList.add('is-selected');
      for (const s of catVisColorGrid.querySelectorAll('.cat-vis-swatch:not(.is-custom)')) {
        s.classList.remove('is-selected');
        s.setAttribute('aria-checked', 'false');
      }
      updateCatVisPreview();
    });
    customWrap.appendChild(colorInput);
    const plusMark = createEl('span', 'cat-vis-custom-plus', '+');
    plusMark.setAttribute('aria-hidden', 'true');
    customWrap.appendChild(plusMark);
    catVisColorGrid.appendChild(customWrap);

    catVisIconGrid.replaceChildren();
    for (const item of Object.values(CATEGORY_ICON_LIBRARY)) {
      const selected = effectiveIcon === item.id;
      const btn = createEl('button', `cat-vis-icon-btn${selected ? ' is-selected' : ''}`);
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(selected));
      btn.setAttribute('aria-label', item.label);
      btn.title = item.label;
      btn.innerHTML = item.svg;
      btn.addEventListener('click', () => {
        catVisDraftIcon = item.id;
        renderCategoryVisualModal();
      });
      catVisIconGrid.appendChild(btn);
    }
  }

  function openCategoryVisualModal(categoryName, mode = 'edit') {
    if (!catVisModal || !categoryName) return;
    catVisMode = mode === 'create' ? 'create' : 'edit';
    catVisTargetName = categoryName;
    const existing =
      catVisMode === 'create'
        ? state.pendingNewCategoryVisual || {}
        : store.getCatalogs().categoryVisuals?.[categoryName] || {};
    catVisDraftIcon = existing.icon || '';
    catVisDraftColor = existing.color || '';
    renderCategoryVisualModal();
    catVisModal.hidden = false;
  }

  function closeCategoryVisualModal() {
    if (!catVisModal) return;
    catVisModal.hidden = true;
    catVisTargetName = '';
    catVisMode = 'edit';
  }

  if (catVisCancelBtn) catVisCancelBtn.addEventListener('click', closeCategoryVisualModal);
  if (catVisModal) {
    catVisModal.addEventListener('click', (e) => {
      if (e.target === catVisModal) closeCategoryVisualModal();
    });
  }
  if (catVisResetBtn) {
    catVisResetBtn.addEventListener('click', () => {
      if (!catVisTargetName) return;
      catVisDraftIcon = '';
      catVisDraftColor = '';
      renderCategoryVisualModal();
    });
  }
  if (catVisSaveBtn) {
    catVisSaveBtn.addEventListener('click', () => {
      if (!catVisTargetName) return;
      const isDefaultDraft = !catVisDraftIcon && !catVisDraftColor;
      if (catVisMode === 'create') {
        state.pendingNewCategoryVisual = {
          icon: catVisDraftIcon,
          color: catVisDraftColor,
        };
        closeCategoryVisualModal();
        renderCatalogAddVisualPreview();
        showToast(
          isDefaultDraft
            ? '已選用預設圖示與顏色'
            : '已套用新分類圖示與顏色，按「新增」儲存',
        );
        return;
      }
      const savedName = catVisTargetName;
      if (isDefaultDraft) {
        store.resetCategoryVisual(savedName);
      } else {
        store.setCategoryVisual(savedName, {
          icon: catVisDraftIcon,
          color: catVisDraftColor,
        });
      }
      closeCategoryVisualModal();
      renderCatalogManager();
      renderAll();
      if (!els.editModal.hidden) renderEditorSheet();
      showToast(
        isDefaultDraft
          ? `已還原「${savedName}」預設圖示與顏色`
          : `已更新「${savedName}」圖示與顏色`,
      );
      void runBackgroundSync();
    });
  }

  if (els.confirmCancelBtn && els.confirmOkBtn && els.confirmModal) {
    els.confirmCancelBtn.addEventListener('click', () => resolveConfirmDialog(false));
    els.confirmOkBtn.addEventListener('click', () => resolveConfirmDialog(true));
    els.confirmModal.addEventListener('click', (e) => {
      if (e.target === els.confirmModal) resolveConfirmDialog(false);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (els.confirmModal && !els.confirmModal.hidden) resolveConfirmDialog(false);
    else if (catVisModal && !catVisModal.hidden) closeCategoryVisualModal();
    else if (els.recurringModal && !els.recurringModal.hidden) closeRecurringModal();
    else if (els.noteModal && !els.noteModal.hidden) closeNoteModal(true);
    else if (els.dateModal && !els.dateModal.hidden) closeDateModal();
    else if (state.sheetLedgerMenuOpen) closeSheetLedgerMenu();
    else if (state.ledgerPopoverOpen) closeLedgerPopover();
    else if (!els.editModal.hidden) closeEditSheet();
    else if (els.queueModal && !els.queueModal.hidden) closeQueueSheet();
    else if (!els.settingsModal.hidden) closeSettingsSheet();
    else if (els.budgetModal && !els.budgetModal.hidden) closeBudgetModal();
    else if (els.searchModal && !els.searchModal.hidden) closeSearchSheet();
  });

  els.toggleTokenBtn.addEventListener('click', () => {
    const isPwd = els.gasTokenInput.type === 'password';
    els.gasTokenInput.type = isPwd ? 'text' : 'password';
    els.toggleTokenBtn.textContent = isPwd ? '隱藏' : '顯示';
  });

  els.settingsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    els.connectionResult.hidden = true;
    try {
      store.saveConfig({ gasUrl: els.gasUrlInput.value, token: els.gasTokenInput.value });
    } catch (err) {
      els.connectionResult.hidden = false;
      els.connectionResult.className = 'connection-result is-error';
      els.connectionResult.textContent = err.message;
      return;
    }
    renderSettingsSheet();
    renderAll();
    showToast('設定已儲存');
    const syncRes = await runBackgroundSync();
    if (syncRes.ok && syncRes.syncedCount > 0) {
      showToast(`設定已儲存並補傳 ${syncRes.syncedCount} 筆紀錄`);
    }
  });

  els.testConnectionBtn.addEventListener('click', async () => {
    els.testConnectionBtn.disabled = true;
    els.testConnectionBtn.textContent = '測試中…';
    els.connectionResult.hidden = true;
    try {
      const res = await syncEngine.testConnection({
        gasUrl: els.gasUrlInput.value,
        token: els.gasTokenInput.value,
      });
      els.connectionResult.hidden = false;
      if (res.ok) {
        store.saveConfig({ gasUrl: els.gasUrlInput.value, token: els.gasTokenInput.value });
        renderSettingsSheet();
        renderAll();
        els.connectionResult.className = 'connection-result is-ok';
        els.connectionResult.textContent = `連線成功並已儲存設定（工作表：${res.sheetName}）`;
        const syncRes = await runBackgroundSync();
        if (syncRes.ok && syncRes.syncedCount > 0) {
          showToast(`連線成功，已補傳 ${syncRes.syncedCount} 筆待同步紀錄`);
        }
      } else {
        els.connectionResult.className = 'connection-result is-error';
        els.connectionResult.textContent = res.message || '連線驗證失敗';
      }
    } finally {
      els.testConnectionBtn.disabled = false;
      els.testConnectionBtn.textContent = '測試連線';
    }
  });

  els.clearConfigBtn.addEventListener('click', async () => {
    const confirmed = await openConfirmDialog({
      title: '清除本機連線設定？',
      message: '確定要清除此裝置的 GAS 網址與密鑰嗎？（本機待同步佇列將會保留）',
      confirmLabel: '清除',
      danger: true,
    });
    if (!confirmed) return;
    store.clearConfig();
    els.connectionResult.hidden = true;
    renderSettingsSheet();
    renderAll();
    showToast('已清除本機連線設定');
  });

  for (const btn of els.settingsTabBtns) {
    btn.addEventListener('click', () => {
      const idx = SETTINGS_TAB_ORDER.indexOf(btn.dataset.settingsTab);
      if (idx >= 0) setSettingsTab(idx);
    });
  }

  if (els.recurringAddBtn) {
    els.recurringAddBtn.addEventListener('click', () => openRecurringModal(null));
  }
  if (els.recurringCancelBtn) {
    els.recurringCancelBtn.addEventListener('click', closeRecurringModal);
  }
  if (els.recurringModal) {
    els.recurringModal.addEventListener('click', (e) => {
      if (e.target === els.recurringModal) closeRecurringModal();
    });
  }
  if (els.recurringSaveBtn) {
    els.recurringSaveBtn.addEventListener('click', () => {
      if (els.recurringForm) {
        if (typeof els.recurringForm.requestSubmit === 'function') {
          els.recurringForm.requestSubmit();
        } else {
          els.recurringForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        }
      }
    });
  }
  for (const btn of els.recurringTypeBtns) {
    btn.addEventListener('click', () => {
      state.recurringFormType =
        btn.dataset.recurringType === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
      renderRecurringFormPills();
      updateRecurringFormHints();
    });
  }
  for (const btn of els.recurringFreqBtns) {
    btn.addEventListener('click', () => {
      state.recurringFormFreq = btn.dataset.recurringFreq === 'yearly' ? 'yearly' : 'monthly';
      updateRecurringFormHints();
    });
  }
  if (els.recurringMonthInput) {
    els.recurringMonthInput.addEventListener('input', updateRecurringFormHints);
  }
  if (els.recurringDayInput) {
    els.recurringDayInput.addEventListener('input', updateRecurringFormHints);
  }
  if (els.recurringIncludeCurrent) {
    els.recurringIncludeCurrent.addEventListener('change', updateRecurringFormHints);
  }
  if (els.recurringForm) {
    els.recurringForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (els.recurringFormError) els.recurringFormError.hidden = true;
      const today = formatLocalDate(new Date());
      const [todayY, todayM] = today.split('-').map(Number);
      const isYearly = state.recurringFormFreq === 'yearly';
      const monthVal = Math.max(
        1,
        Math.min(12, Math.trunc(Number(els.recurringMonthInput?.value) || todayM)),
      );
      const maxDay = isYearly ? getMaxDayForRecurringMonth(monthVal) : 31;
      const dayVal = Math.max(
        1,
        Math.min(maxDay, Math.trunc(Number(els.recurringDayInput?.value) || 1)),
      );
      const rawAmount = Number(els.recurringAmountInput?.value);
      const payload = {
        type: state.recurringFormType,
        amount: rawAmount,
        category: state.recurringFormCategory,
        paymentMethod: state.recurringFormPayment,
        ledger: state.recurringFormLedger,
        merchant: els.recurringMerchantInput ? els.recurringMerchantInput.value : '',
        note: els.recurringNoteInput ? els.recurringNoteInput.value : '',
        frequency: state.recurringFormFreq,
        monthOfYear: monthVal,
        dayOfMonth: dayVal,
      };
      try {
        let isEdit = false;
        if (state.editingRecurringRule) {
          isEdit = true;
          const prev = state.editingRecurringRule;
          const scheduleChanged =
            prev.frequency !== payload.frequency ||
            prev.monthOfYear !== payload.monthOfYear ||
            prev.dayOfMonth !== payload.dayOfMonth;
          store.updateRecurringRule(
            prev.id,
            scheduleChanged ? { ...payload, startDate: today } : payload,
          );
        } else {
          const includeCurrent = Boolean(
            els.recurringIncludeCurrent &&
              !els.recurringIncludeCurrentWrap?.hidden &&
              els.recurringIncludeCurrent.checked,
          );
          const startDate = includeCurrent
            ? resolveMonthlyOccurrenceDate(todayY, isYearly ? monthVal : todayM, dayVal)
            : today;
          store.addRecurringRule({ ...payload, startDate, enabled: true });
        }
        const created = runRecurringCheck({ showNotification: false });
        closeRecurringModal();
        renderRecurringManager();
        renderAll();
        if (created.length > 0) {
          showToast(
            isEdit
              ? `已更新規則並補記 ${created.length} 筆固定收支`
              : `已新增規則並自動補記 ${created.length} 筆`,
          );
        } else {
          showToast(isEdit ? '已更新固定收支規則' : '已新增固定收支規則');
        }
        void runBackgroundSync();
      } catch (err) {
        if (els.recurringFormError) {
          els.recurringFormError.textContent = err.message || '無法儲存固定收支規則';
          els.recurringFormError.hidden = false;
        }
      }
    });
  }
  if (els.recurringDeleteBtn) {
    els.recurringDeleteBtn.addEventListener('click', async () => {
      const rule = state.editingRecurringRule;
      if (!rule) return;
      const label = rule.merchant || rule.category;
      const confirmed = await openConfirmDialog({
        title: `刪除固定規則「${label}」？`,
        message: '刪除後未來將不再自動產生此筆收支，已產生的歷史紀錄會保留不受影響。',
        confirmLabel: '刪除',
        danger: true,
      });
      if (!confirmed) return;
      try {
        store.deleteRecurringRule(rule.id);
        closeRecurringModal();
        renderRecurringManager();
        renderAll();
        showToast(`已刪除固定規則「${label}」`);
        void runBackgroundSync();
      } catch (err) {
        showToast(err.message || '無法刪除固定收支規則');
      }
    });
  }

  for (const btn of els.catalogSegBtns) {
    btn.addEventListener('click', () => {
      const idx = CATALOG_TAB_ORDER.indexOf(btn.dataset.catalogKind);
      setCatalogTabByIndex(idx >= 0 ? idx : 0);
    });
  }

  if (els.catalogAddVisualBtn) {
    els.catalogAddVisualBtn.addEventListener('click', () => {
      const previewName = (els.catalogAddInput?.value || '').trim() || '新分類';
      openCategoryVisualModal(previewName, 'create');
    });
  }

  if (els.catalogAddInput) {
    els.catalogAddInput.addEventListener('input', () => {
      renderCatalogAddVisualPreview();
    });
  }

  if (els.catalogAddForm) {
    els.catalogAddForm.addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        const val = els.catalogAddInput ? els.catalogAddInput.value : '';
        if (state.catalogTab === 'merchants' && state.selectedMerchantForNotes) {
          store.addMerchantNoteHistory(state.selectedMerchantForNotes, val);
          if (els.catalogAddInput) els.catalogAddInput.value = '';
          renderCatalogManager();
          if (els.noteModal && !els.noteModal.hidden) renderNoteHistoryChips();
          showToast(`已新增備註「${val.trim()}」`);
          void runBackgroundSync();
          return;
        }
        if (state.catalogTab === 'merchants') {
          store.addMerchantHistory(val);
        } else {
          const trimmed = val.trim();
          store.addCatalogItem(state.catalogTab, trimmed);
          if (
            (state.catalogTab === 'expenseCategories' || state.catalogTab === 'incomeCategories') &&
            (state.pendingNewCategoryVisual.icon || state.pendingNewCategoryVisual.color)
          ) {
            store.setCategoryVisual(trimmed, state.pendingNewCategoryVisual);
          }
          state.pendingNewCategoryVisual = { icon: '', color: '' };
        }
        if (els.catalogAddInput) els.catalogAddInput.value = '';
        renderCatalogManager();
        renderAll();
        if (!els.editModal.hidden) renderEditorSheet();
        showToast(`已新增「${val.trim()}」`);
        void runBackgroundSync();
      } catch (err) {
        showToast(err.message || '無法新增項目');
      }
    });
  }

  attachSheetDrag(
    els.editSheetGrab,
    els.editSheetPanel,
    closeEditSheet,
    interpolateStageDepth,
    { fullPanel: true, ignoreSelector: '#sheet-ledger-menu' },
  );
  attachSheetDrag(
    els.settingsSheetGrab,
    els.settingsSheetPanel,
    closeSettingsSheet,
    interpolateStageDepth,
    { fullPanel: true, ignoreSelector: '.catalog-drag-handle' },
  );
  if (els.queueSheetGrab && els.queueSheetPanel) {
    attachSheetDrag(
      els.queueSheetGrab,
      els.queueSheetPanel,
      closeQueueSheet,
      interpolateStageDepth,
      { fullPanel: true },
    );
  }
  if (els.searchSheetGrab && els.searchSheetPanel) {
    attachSheetDrag(
      els.searchSheetGrab,
      els.searchSheetPanel,
      closeSearchSheet,
      interpolateStageDepth,
      { fullPanel: true },
    );
  }
  if (els.recurringSheetGrab && els.recurringSheetPanel) {
    attachSheetDrag(
      els.recurringSheetGrab,
      els.recurringSheetPanel,
      closeRecurringModal,
      null,
      { fullPanel: true },
    );
  }
  if (els.searchTypeSeg) {
    bindSegmentedDrag(els.searchTypeSeg, {
      count: 3,
      getIndex: () => Math.max(0, ['all', TX_TYPE.expense, TX_TYPE.income].indexOf(state.searchType)),
      onSelect: (idx) => {
        state.searchType = ['all', TX_TYPE.expense, TX_TYPE.income][idx] || 'all';
        renderSearchResults();
      },
    });
  }
  bindGlassTabDrag();
  bindPagerSwipe();
  bindTopHeaderSwipe();
  bindCalendarSwipe();
  bindSettingsPagerSwipe();
  bindEditorTypeSwipe();
  for (const btn of els.analyticsScopeBtns) {
    btn.addEventListener('click', () => setAnalyticsScope(btn.dataset.analyticsScope));
  }
  if (els.analyticsCustomStartBtn) {
    els.analyticsCustomStartBtn.addEventListener('click', () => openAnalyticsDateModal('start'));
  }
  if (els.analyticsCustomEndBtn) {
    els.analyticsCustomEndBtn.addEventListener('click', () => openAnalyticsDateModal('end'));
  }
  for (const btn of els.analyticsPresetBtns) {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.analyticsPreset || '30d';
      const { startDate, endDate } = resolveCustomRangePreset(
        preset,
        formatLocalDate(new Date()),
      );
      applyAnalyticsCustomRange(startDate, endDate, preset);
    });
  }
  for (const btn of els.analyticsTypeBtns) {
    btn.addEventListener('click', () => setAnalyticsType(btn.dataset.analyticsType));
  }
  for (const btn of els.analyticsDimBtns) {
    btn.addEventListener('click', () => setAnalyticsDim(btn.dataset.analyticsDim));
  }
  if (els.analyticsShowAllBtn) {
    els.analyticsShowAllBtn.addEventListener('click', () => {
      state.analyticsShowAll = true;
      state.analyticsLimit = 25;
      refreshAnalyticsOnly();
    });
  }
  if (els.analyticsExpandMoreBtn) {
    els.analyticsExpandMoreBtn.addEventListener('click', () => {
      state.analyticsLimit = Number.MAX_SAFE_INTEGER;
      renderAnalyticsView();
    });
  }

  bindSegmentedDrag(els.editTypeSeg, {
    count: 2,
    getIndex: () => (state.sheetType === TX_TYPE.income ? 1 : 0),
    onSelect: (idx) => setEditorType(idx === 1 ? TX_TYPE.income : TX_TYPE.expense),
  });
  bindSegmentedDrag(els.analyticsScopeSeg, {
    count: ANALYTICS_SCOPE_ORDER.length,
    getIndex: () => Math.max(0, ANALYTICS_SCOPE_ORDER.indexOf(state.analyticsScope)),
    onSelect: (idx) => setAnalyticsScope(ANALYTICS_SCOPE_ORDER[idx] || 'month'),
  });
  bindSegmentedDrag(els.analyticsTypeSeg, {
    count: 2,
    getIndex: () => (state.analyticsType === TX_TYPE.income ? 1 : 0),
    onSelect: (idx) => setAnalyticsType(idx === 1 ? TX_TYPE.income : TX_TYPE.expense),
  });
  bindSegmentedDrag(els.analyticsDimSeg, {
    count: 3,
    getIndex: () => Math.max(0, ['category', 'payment', 'ledger'].indexOf(state.analyticsDim)),
    onSelect: (idx) => setAnalyticsDim(['category', 'payment', 'ledger'][idx] || 'category'),
  });
  bindSegmentedDrag(els.settingsTabSeg, {
    count: SETTINGS_TAB_ORDER.length,
    getIndex: () => state.settingsTabIndex,
    onProgress: (progress, dragging) => {
      if (dragging) setSettingsPagerProgress(progress, true);
    },
    onSelect: (idx) => setSettingsTab(idx),
  });
  if (els.recurringTypeSeg) {
    bindSegmentedDrag(els.recurringTypeSeg, {
      count: 2,
      getIndex: () => (state.recurringFormType === TX_TYPE.income ? 1 : 0),
      onSelect: (idx) => {
        state.recurringFormType = idx === 1 ? TX_TYPE.income : TX_TYPE.expense;
        renderRecurringFormPills();
        updateRecurringFormHints();
      },
    });
  }
  if (els.recurringFreqSeg) {
    bindSegmentedDrag(els.recurringFreqSeg, {
      count: 2,
      getIndex: () => (state.recurringFormFreq === 'yearly' ? 1 : 0),
      onSelect: (idx) => {
        state.recurringFormFreq = idx === 1 ? 'yearly' : 'monthly';
        updateRecurringFormHints();
      },
    });
  }
  bindSegmentedDrag(els.catalogSeg, {
    count: CATALOG_TAB_ORDER.length,
    getIndex: () => Math.max(0, CATALOG_TAB_ORDER.indexOf(state.catalogTab)),
    onSelect: (idx) => setCatalogTabByIndex(idx),
  });

  let swallowNextOutsideClick = false;
  let swallowResetTimer = 0;

  function armOutsideClickSwallow() {
    swallowNextOutsideClick = true;
    window.clearTimeout(swallowResetTimer);
    swallowResetTimer = window.setTimeout(() => {
      swallowNextOutsideClick = false;
    }, 400);
  }

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (
        state.sheetLedgerMenuOpen &&
        !e.target.closest('#sheet-ledger-dropdown')
      ) {
        closeSheetLedgerMenu();
        e.preventDefault();
        e.stopPropagation();
        armOutsideClickSwallow();
        return;
      }
      if (
        state.ledgerPopoverOpen &&
        !e.target.closest('.ledger-switcher-wrap, #compact-ledger-btn, #ledger-popover')
      ) {
        closeLedgerPopover();
        e.preventDefault();
        e.stopPropagation();
        armOutsideClickSwallow();
        return;
      }
      if (!document.querySelector('.tx-swipe-wrap.is-open')) return;
      if (e.target.closest('.tx-delete-underlay') || e.target.closest('.tx-swipe-wrap.is-open')) {
        return;
      }
      closeAllOpenSwipeRows();
    },
    true,
  );
  document.addEventListener(
    'click',
    (e) => {
      if (!swallowNextOutsideClick) return;
      swallowNextOutsideClick = false;
      window.clearTimeout(swallowResetTimer);
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
  if (els.viewLedger) {
    els.viewLedger.addEventListener(
      'scroll',
      () => {
        if (document.querySelector('.tx-swipe-wrap.is-open')) closeAllOpenSwipeRows();
        scheduleHeaderCollapse();
      },
      { passive: true },
    );
  }
  if (els.ledgerBudgetStrip) {
    els.ledgerBudgetStrip.addEventListener('click', () => {
      if (state.ledgerBudgetHasAlerts) {
        triggerHaptic('selection');
        state.ledgerBudgetExpanded = !state.ledgerBudgetExpanded;
        renderLedgerBudgetStrip(store.getMonthView(state.selectedMonth, state.activeLedger));
        return;
      }
      switchTab('budget');
    });
  }

  function triggerFileDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (els.exportCsvMonthBtn) {
    els.exportCsvMonthBtn.addEventListener('click', () => {
      const view = store.getMonthView(state.selectedMonth, state.activeLedger);
      const txs = view.transactions || [];
      if (txs.length === 0) {
        showToast('本月尚無紀錄可匯出');
        return;
      }
      const csv = formatTransactionsToCsv(txs);
      triggerFileDownload(`SheetFlow-${state.selectedMonth}.csv`, csv, 'text/csv;charset=utf-8;');
      triggerHaptic('success');
      showToast(`已匯出本月 ${txs.length} 筆 CSV`);
    });
  }

  if (els.exportCsvYearBtn) {
    els.exportCsvYearBtn.addEventListener('click', async () => {
      const year = state.selectedMonth.slice(0, 4);
      const btn = els.exportCsvYearBtn;
      const prevText = btn.textContent;
      if (store.hasValidConfig() && !state.syncedYears.has(year)) {
        btn.disabled = true;
        btn.textContent = '載入年度中…';
        try {
          const yrRes = await syncEngine.refreshYear(year);
          if (yrRes.ok) state.syncedYears.add(year);
        } catch {
          // 離線或失敗時仍以本機快取匯出
        } finally {
          btn.disabled = false;
          btn.textContent = prevText;
        }
      }
      const view = store.getYearView(year, state.activeLedger);
      const txs = view.transactions || [];
      if (txs.length === 0) {
        showToast(`${year} 年尚無紀錄可匯出`);
        return;
      }
      const csv = formatTransactionsToCsv(txs);
      triggerFileDownload(`SheetFlow-${year}.csv`, csv, 'text/csv;charset=utf-8;');
      triggerHaptic('success');
      showToast(`已匯出 ${year} 年 ${txs.length} 筆 CSV`);
    });
  }

  /* ===== F7: Batch Action Bar & Picker Modal ===== */
  if (els.ledgerBatchToggleBtn) {
    els.ledgerBatchToggleBtn.addEventListener('click', () => {
      triggerHaptic('selection');
      if (state.batchMode) {
        exitBatchMode();
      } else {
        enterBatchMode();
      }
    });
  }

  if (els.batchDoneBtn) {
    els.batchDoneBtn.addEventListener('click', () => {
      triggerHaptic('selection');
      exitBatchMode();
    });
  }

  if (els.batchSelectAllBtn) {
    els.batchSelectAllBtn.addEventListener('click', () => {
      const view = store.getMonthView(state.selectedMonth, state.activeLedger);
      const ids = view.transactions.map((t) => t.id);
      const allSelected = ids.length > 0 && ids.every((id) => state.batchSelectedIds.has(id));
      state.batchSelectedIds = allSelected ? new Set() : new Set(ids);
      triggerHaptic('selection');
      updateBatchActionBar();
      renderAll();
    });
  }

  function openBatchPickerModal(kind, uniformType = TX_TYPE.expense) {
    if (!els.batchPickerModal || !els.batchPickerList) return;
    state.batchPickerKind = kind;
    state.batchPickerDraftValue = '';
    if (els.batchPickerApplyBtn) els.batchPickerApplyBtn.disabled = true;
    const catalogs = store.getCatalogs();
    els.batchPickerList.replaceChildren();
    const selectDraft = (val, btnEl) => {
      state.batchPickerDraftValue = val;
      for (const el of els.batchPickerList.querySelectorAll('.batch-picker-item')) {
        el.classList.toggle('is-selected', el === btnEl);
      }
      if (els.batchPickerApplyBtn) els.batchPickerApplyBtn.disabled = false;
      triggerHaptic('selection');
    };
    if (kind === 'category') {
      if (els.batchPickerTitle) {
        els.batchPickerTitle.textContent =
          uniformType === TX_TYPE.income ? '批次變更收入分類' : '批次變更支出分類';
      }
      const list =
        uniformType === TX_TYPE.income ? catalogs.incomeCategories : catalogs.expenseCategories;
      for (const cat of list) {
        const btn = createEl('button', 'batch-picker-item');
        btn.type = 'button';
        btn.appendChild(createCategoryBadgeEl(cat, 26, 7));
        btn.appendChild(createEl('span', '', cat));
        btn.addEventListener('click', () => selectDraft(cat, btn));
        els.batchPickerList.appendChild(btn);
      }
    } else if (kind === 'ledger') {
      if (els.batchPickerTitle) els.batchPickerTitle.textContent = '批次移動至帳本';
      for (const ledgerName of catalogs.ledgers) {
        const btn = createEl('button', 'batch-picker-item');
        btn.type = 'button';
        btn.appendChild(createEl('span', '', ledgerName));
        btn.addEventListener('click', () => selectDraft(ledgerName, btn));
        els.batchPickerList.appendChild(btn);
      }
    }
    els.batchPickerModal.hidden = false;
  }

  if (els.batchPickerApplyBtn) {
    els.batchPickerApplyBtn.addEventListener('click', () => {
      const kind = state.batchPickerKind;
      const targetVal = state.batchPickerDraftValue;
      if (!kind || !targetVal) return;
      const view = store.getMonthView(state.selectedMonth, state.activeLedger);
      const meta = resolveBatchSelectionMeta(view.transactions, state.batchSelectedIds);
      if (meta.count === 0) {
        closeBatchPickerModal();
        return;
      }
      for (const tx of meta.items) {
        if (tx.syncStatus === SYNC_STATUS.synced) {
          store.ensureRemoteTransactionCached(tx);
        }
        store.queueEditTransaction(tx.id, {
          date: tx.date,
          type: tx.type,
          merchant: tx.merchant || '',
          category: kind === 'category' ? targetVal : tx.category,
          amount: tx.amount,
          paymentMethod: tx.paymentMethod,
          note: tx.note || '',
          ledger:
            kind === 'ledger'
              ? targetVal
              : tx.ledger
              ? normalizeLedgerName(tx.ledger)
              : state.activeLedger,
        });
      }
      closeBatchPickerModal();
      const refreshed = store.getMonthView(state.selectedMonth, state.activeLedger);
      const remainingIds = new Set(refreshed.transactions.map((t) => t.id));
      state.batchSelectedIds = new Set(
        Array.from(state.batchSelectedIds).filter((id) => remainingIds.has(id)),
      );
      if (refreshed.transactions.length === 0) {
        exitBatchMode();
      } else {
        updateBatchActionBar();
        renderAll();
      }
      triggerHaptic('success');
      showToast(
        kind === 'category'
          ? `已將 ${meta.count} 筆分類改為「${targetVal}」`
          : `已將 ${meta.count} 筆移至「${targetVal}」`,
      );
      void runBackgroundSync();
    });
  }

  if (els.batchPickerCancelBtn) {
    els.batchPickerCancelBtn.addEventListener('click', closeBatchPickerModal);
  }
  if (els.batchPickerModal) {
    els.batchPickerModal.addEventListener('click', (e) => {
      if (e.target === els.batchPickerModal) closeBatchPickerModal();
    });
  }

  if (els.batchCategoryBtn) {
    els.batchCategoryBtn.addEventListener('click', () => {
      const view = store.getMonthView(state.selectedMonth, state.activeLedger);
      const meta = resolveBatchSelectionMeta(view.transactions, state.batchSelectedIds);
      if (meta.count === 0) {
        showToast('請先勾選紀錄');
        return;
      }
      if (!meta.canChangeCategory) {
        showToast('請僅勾選同類型（全支出或全收入）再批次改分類');
        return;
      }
      openBatchPickerModal('category', meta.uniformType);
    });
  }

  if (els.batchLedgerBtn) {
    els.batchLedgerBtn.addEventListener('click', () => {
      const view = store.getMonthView(state.selectedMonth, state.activeLedger);
      const meta = resolveBatchSelectionMeta(view.transactions, state.batchSelectedIds);
      if (meta.count === 0) {
        showToast('請先勾選紀錄');
        return;
      }
      openBatchPickerModal('ledger');
    });
  }

  if (els.batchDeleteBtn) {
    els.batchDeleteBtn.addEventListener('click', async () => {
      const view = store.getMonthView(state.selectedMonth, state.activeLedger);
      const meta = resolveBatchSelectionMeta(view.transactions, state.batchSelectedIds);
      if (meta.count === 0) {
        showToast('請先勾選紀錄');
        return;
      }
      const confirmed = await openConfirmDialog({
        title: '批次刪除紀錄？',
        message: `確定刪除已選的 ${meta.count} 筆紀錄嗎？`,
        confirmLabel: '刪除',
        danger: true,
      });
      if (!confirmed) return;
      for (const tx of meta.items) {
        if (tx.syncStatus === SYNC_STATUS.synced) {
          store.ensureRemoteTransactionCached(tx);
        }
        store.queueDeleteTransaction(tx.id);
      }
      state.batchSelectedIds.clear();
      const refreshed = store.getMonthView(state.selectedMonth, state.activeLedger);
      if (refreshed.transactions.length === 0) {
        exitBatchMode();
      } else {
        updateBatchActionBar();
        renderAll();
      }
      triggerHaptic('success');
      showToast(`已刪除 ${meta.count} 筆紀錄`);
      void runBackgroundSync();
    });
  }
  if (els.budgetEditBtn) {
    els.budgetEditBtn.addEventListener('click', openBudgetModal);
  }
  if (els.budgetCancelBtn) {
    els.budgetCancelBtn.addEventListener('click', closeBudgetModal);
  }
  if (els.budgetModal) {
    els.budgetModal.addEventListener('click', (e) => {
      if (e.target === els.budgetModal) closeBudgetModal();
    });
  }
  if (els.budgetSaveBtn) {
    els.budgetSaveBtn.addEventListener('click', () => {
      if (els.budgetForm) {
        if (typeof els.budgetForm.requestSubmit === 'function') {
          els.budgetForm.requestSubmit();
        } else {
          els.budgetForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        }
      }
    });
  }
  if (els.budgetForm) {
    els.budgetForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const { monthlyTotal, categories } = readBudgetFormValues();
      store.saveLedgerBudget(state.activeLedger, { monthlyTotal, categories }, state.selectedMonth);
      closeBudgetModal();
      renderAll();
      showToast(`已儲存「${state.activeLedger}」${formatMonthPillLabel(state.selectedMonth)}預算`);
      void runBackgroundSync();
    });
  }
  if (els.budgetSyncFutureBtn) {
    els.budgetSyncFutureBtn.addEventListener('click', async () => {
      const today = formatLocalDate(new Date());
      const nextMonth = shiftYearMonth(today.slice(0, 7), 1);
      const confirmed = await openConfirmDialog({
        title: `同步至 ${formatMonthPillLabel(nextMonth)} 起的所有月份？`,
        message: `將會把目前輸入的「${state.activeLedger}」預算套用到尚未到來的月份（${formatMonthPillLabel(nextMonth)}起），不會修改以往或當前月份的預算。`,
        confirmLabel: '同步',
      });
      if (!confirmed) return;
      const { monthlyTotal, categories } = readBudgetFormValues();
      store.syncLedgerBudgetToFutureMonths(
        state.activeLedger,
        { monthlyTotal, categories },
        today,
      );
      closeBudgetModal();
      renderAll();
      showToast(`已同步至 ${formatMonthPillLabel(nextMonth)} 起尚未到來的月份`);
      void runBackgroundSync();
    });
  }
  if (els.budgetClearBtn) {
    els.budgetClearBtn.addEventListener('click', async () => {
      const confirmed = await openConfirmDialog({
        title: `清除 ${formatMonthPillLabel(state.selectedMonth)} 的預算？`,
        message: `清除後將移除「${state.activeLedger}」在 ${formatMonthPillLabel(state.selectedMonth)} 的預算上限（其他月份與歷史交易紀錄不受影響）。`,
        confirmLabel: '清除',
        danger: true,
      });
      if (!confirmed) return;
      store.clearLedgerBudget(state.activeLedger, state.selectedMonth);
      closeBudgetModal();
      renderAll();
      showToast(`已清除 ${formatMonthPillLabel(state.selectedMonth)} 預算`);
      void runBackgroundSync();
    });
  }
  if (els.budgetSheetGrab && els.budgetSheetPanel) {
    attachSheetDrag(
      els.budgetSheetGrab,
      els.budgetSheetPanel,
      closeBudgetModal,
      null,
      { fullPanel: true },
    );
  }
  if (els.viewAnalytics) {
    els.viewAnalytics.addEventListener(
      'scroll',
      () => {
        if (document.querySelector('.tx-swipe-wrap.is-open')) closeAllOpenSwipeRows();
        scheduleHeaderCollapse();
      },
      { passive: true },
    );
  }
  if (els.viewBudget) {
    els.viewBudget.addEventListener(
      'scroll',
      () => {
        if (document.querySelector('.tx-swipe-wrap.is-open')) closeAllOpenSwipeRows();
        scheduleHeaderCollapse();
      },
      { passive: true },
    );
  }

  const swUpdater = initServiceWorker();

  window.addEventListener('online', () => {
    bgRetryAttempt = 0;
    cancelBgRetry();
    renderAll();
    void swUpdater.checkForUpdate({ applyImmediately: false });
    void runBackgroundSync();
  });
  window.addEventListener('offline', renderAll);
  window.addEventListener('pagehide', flushPendingDeleteNow);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void swUpdater.checkForUpdate({ applyImmediately: false });
      void runBackgroundSync();
    }
  });
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

  if (els.checkUpdateBtn) {
    els.checkUpdateBtn.addEventListener('click', async () => {
      els.checkUpdateBtn.disabled = true;
      els.checkUpdateBtn.textContent = '檢查中…';
      try {
        const res = await swUpdater.checkForUpdate({ applyImmediately: true });
        if (res.offline) {
          showToast('目前離線或無法檢查更新');
        } else if (res.updated) {
          showToast('發現新版本，正在套用更新…');
        } else {
          showToast(`已是最新版本（v${APP_VERSION}）`);
        }
      } finally {
        els.checkUpdateBtn.disabled = false;
        els.checkUpdateBtn.textContent = '檢查更新';
      }
    });
  }

  window.addEventListener('resize', () => {
    if (lensRenderer) {
      lensRenderer.invalidate();
      lensRenderer.warmup();
    }
    paintDroplet();
  });
  if (typeof window.matchMedia === 'function') {
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    const onThemeChange = () => {
      if (lensRenderer) {
        lensRenderer.invalidate();
        lensRenderer.warmup();
      }
      paintDroplet();
    };
    if (typeof darkMq.addEventListener === 'function') {
      darkMq.addEventListener('change', onThemeChange);
    }
  }

  const themePickerEl = document.getElementById('theme-picker');
  const themeOptionBtns = themePickerEl
    ? Array.from(themePickerEl.querySelectorAll('[data-theme-value]'))
    : [];

  function syncThemePickerUi(theme) {
    function applyBillingStartDayChange(rawDay) {
    const nextDay = sanitizeBillingStartDay(rawDay);
    store.setBillingStartDay(nextDay);
    state.selectedMonth = resolveBillingMonthForDate(formatLocalDate(new Date()), nextDay);
    syncBillingCycleSettingsUi();
    renderAll();
    triggerHaptic('selection');
    showToast(
      nextDay === 1 ? '已切換回自然月（1 日起算）' : `已設定每月 ${nextDay} 日為帳單起始日`,
    );
    void runBackgroundSync();
  }

  if (els.billingDayDecBtn) {
    els.billingDayDecBtn.addEventListener('click', () => {
      applyBillingStartDayChange(store.getBillingStartDay() - 1);
    });
  }
  if (els.billingDayIncBtn) {
    els.billingDayIncBtn.addEventListener('click', () => {
      applyBillingStartDayChange(store.getBillingStartDay() + 1);
    });
  }
  for (const btn of els.billingDayPresetBtns || []) {
    btn.addEventListener('click', () => {
      applyBillingStartDayChange(Number(btn.dataset.billingDay));
    });
  }

  for (const btn of themeOptionBtns) {
      const active = btn.dataset.themeValue === theme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    }
  }

  function applyTheme(theme, { persist = true, rerender = true } = {}) {
    const resolved = normalizeThemeId(theme);
    const root = document.documentElement;
    root.dataset.theme = resolved;
    root.dataset.splashTheme = resolved === 'paper-light' ? 'light' : 'dark';
    const bgHex = THEME_META_BG[resolved] || THEME_META_BG['paper-light'];
    root.style.backgroundColor = bgHex;
    window.__sfActiveTheme = resolved;
    const splashLogo = document.getElementById('sf-splash-logo');
    if (splashLogo) {
      splashLogo.src = `./icons/logo-${resolved}.png`;
    }
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.setAttribute('content', bgHex);
    }
    const statusBarMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (statusBarMeta) {
      statusBarMeta.setAttribute(
        'content',
        resolved === 'paper-light' ? 'default' : 'black-translucent',
      );
    }
    if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
      try {
        window.parent.postMessage({ type: 'sheetflow-theme', theme: resolved }, '*');
      } catch {}
    }
    syncThemePickerUi(resolved);
    if (persist) {
      store.setTheme(resolved);
    }
    if (lensRenderer) {
      lensRenderer.invalidate();
      if (resolved === 'glass-flat') lensRenderer.warmup();
    }
    if (rerender) {
      renderAll();
      renderCatalogAddVisualPreview();
      paintDroplet();
    }
  }

  function applyBillingStartDayChange(rawDay) {
    const nextDay = sanitizeBillingStartDay(rawDay);
    store.setBillingStartDay(nextDay);
    state.selectedMonth = resolveBillingMonthForDate(formatLocalDate(new Date()), nextDay);
    syncBillingCycleSettingsUi();
    renderAll();
    triggerHaptic('selection');
    showToast(
      nextDay === 1 ? '已切換回自然月（1 日起算）' : `已設定每月 ${nextDay} 日為帳單起始日`,
    );
    void runBackgroundSync();
  }

  if (els.billingDayDecBtn) {
    els.billingDayDecBtn.addEventListener('click', () => {
      applyBillingStartDayChange(store.getBillingStartDay() - 1);
    });
  }
  if (els.billingDayIncBtn) {
    els.billingDayIncBtn.addEventListener('click', () => {
      applyBillingStartDayChange(store.getBillingStartDay() + 1);
    });
  }
  for (const btn of els.billingDayPresetBtns || []) {
    btn.addEventListener('click', () => {
      applyBillingStartDayChange(Number(btn.dataset.billingDay));
    });
  }

  for (const btn of themeOptionBtns) {
    btn.addEventListener('click', () => {
      triggerHaptic('selection');
      applyTheme(btn.dataset.themeValue, { persist: true, rerender: true });
    });
  }

  els.appVersion.textContent = `SheetFlow v${APP_VERSION}`;
  applyTheme(store.getTheme(), { persist: false, rerender: false });
  runRecurringCheck({ showNotification: true });
  renderAll();
  goToPage(0, { animate: false });
  dismissSplashScreen();
  const upgradeInfo = detectAppVersionUpgrade(window.localStorage, APP_VERSION);
  if (upgradeInfo.upgraded) {
    window.setTimeout(() => {
      showToast(`已更新至 v${APP_VERSION}`, { duration: 3000 });
    }, 650);
  }
  if (lensRenderer && typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => lensRenderer.warmup());
  }

  if (!store.hasValidConfig()) {
    openSettingsSheet();
  } else if (navigator.onLine !== false) {
    void runBackgroundSync();
  }
}

/**
 * 判斷冷啟動是否應顯示啟動畫面並解析目前主題（純函式，便於單元測試）。
 */
export function resolveSplashDecision({
  sessionStorage: sStorage = null,
  localStorage: lStorage = null,
  prefersDark = false,
  search = '',
} = {}) {
  let theme = '';
  try {
    theme = lStorage?.getItem?.('sheetflow_theme') || '';
    if (!theme) {
      const rawPrefs = lStorage?.getItem?.(STORAGE_KEYS.prefs) || lStorage?.getItem?.('sheetflow_prefs_v1');
      if (rawPrefs) {
        const parsed = JSON.parse(rawPrefs);
        if (parsed && typeof parsed.theme === 'string') theme = parsed.theme;
      }
    }
  } catch {
    theme = '';
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = prefersDark ? 'dark' : 'light';
  }
  const forceSplash = /(?:^|[?&])splash=1(?:&|$)/.test(String(search || ''));
  let alreadyShown = false;
  try {
    alreadyShown = sStorage?.getItem?.('sheetflow_splash_shown') === '1';
  } catch {
    alreadyShown = false;
  }
  return {
    show: forceSplash || !alreadyShown,
    theme,
  };
}

/**
 * 計算啟動畫面最短停留補時（避免 SW 快取瞬開時僅閃一幀）。
 */
export function computeSplashDismissDelay(elapsedMs = 0, minDwellMs = 240) {
  const elapsed = Math.max(0, Number(elapsedMs) || 0);
  const dwell = Math.max(0, Number(minDwellMs) || 0);
  return Math.max(0, Math.round(dwell - elapsed));
}

function dismissSplashScreen() {
  if (typeof window !== 'undefined' && window.__sfSplashTimer) {
    window.clearTimeout(window.__sfSplashTimer);
    window.__sfSplashTimer = 0;
  }
  const root = typeof document !== 'undefined' ? document.documentElement : null;
  const el = typeof document !== 'undefined' ? document.getElementById('sf-splash') : null;
  if (!el || !root) {
    if (root) {
      root.classList.remove('sf-splash-active', 'sf-splash-revealing');
    }
    return;
  }
  if (root.classList.contains('sf-splash-skip')) {
    root.classList.remove('sf-splash-active', 'sf-splash-revealing');
    el.remove();
    return;
  }
  let removed = false;
  const cleanup = () => {
    if (removed) return;
    removed = true;
    el.remove();
    window.setTimeout(() => {
      root.classList.remove('sf-splash-active', 'sf-splash-revealing');
    }, 80);
  };
  el.addEventListener('transitionend', (e) => {
    if (e.target === el && e.propertyName === 'opacity') cleanup();
  });
  const startLeave = () => {
    el.classList.add('is-leaving');
    root.classList.remove('sf-splash-active');
    root.classList.add('sf-splash-revealing');
    window.setTimeout(cleanup, 480);
  };
  const now = (window.performance && typeof window.performance.now === 'function')
    ? window.performance.now()
    : Date.now();
  const startedAt = typeof window.__sfSplashStart === 'number' ? window.__sfSplashStart : now;
  const delay = computeSplashDismissDelay(now - startedAt, 240);
  const schedule = () => {
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => window.requestAnimationFrame(startLeave));
    } else {
      startLeave();
    }
  };
  if (delay > 0) {
    window.setTimeout(schedule, delay);
  } else {
    schedule();
  }
}

/**
 * 計算明細頁本月預算條的「每日可花額度」／消費節奏提示（僅本月顯示，純函式）。
 */
export function formatLedgerPaceHint({
  hasBudget = false,
  remaining = 0,
  totalExpense = 0,
  selectedMonth = '',
  todayIso = '',
  hideExpense = false,
  billingStartDay = 1,
} = {}) {
  const safeToday = String(todayIso || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(safeToday) || !/^\d{4}-\d{2}$/.test(String(selectedMonth || ''))) {
    return '';
  }
  const range = resolveBillingCycleRange(selectedMonth, billingStartDay);
  if (safeToday < range.startDate || safeToday > range.endDate) {
    return '';
  }
  const [sy, sm, sd] = range.startDate.split('-').map(Number);
  const [ty, tm, td] = safeToday.split('-').map(Number);
  const daysInMonth = range.totalDays;
  const elapsedDays = Math.max(
    1,
    Math.min(daysInMonth, Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(sy, sm - 1, sd)) / 86400000) + 1),
  );
  const remainingDays = Math.max(1, daysInMonth - elapsedDays + 1);
  if (hasBudget) {
    if (remaining > 0) {
      const perDay = hideExpense ? MASKED_AMOUNT : `$${formatCurrency(Math.floor(remaining / remainingDays))}`;
      return `每日可花 ${perDay}`;
    }
    return `剩 ${remainingDays} 天`;
  }
  if (totalExpense > 0) {
    const avg = hideExpense ? MASKED_AMOUNT : `$${formatCurrency(Math.round(totalExpense / elapsedDays))}`;
    return `日均 ${avg}`;
  }
  return '';
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  initBrowserApp();
}
