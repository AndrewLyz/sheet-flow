import { createSearchView } from './src/views/search-view.js';
import { createSettingsView } from './src/views/settings-view.js';
import { createEditorView } from './src/views/editor-view.js';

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
  resolveDefaultSettleTargetTag,
  extractSingleFilterTag,
  replaceNoteTag,
  formatFilteredTransactionsForShare,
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

export const APP_VERSION = '0.16.0.0';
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
  computeLedgerPeriodComparison,
  resolveDefaultCreateDate,
  selectTopBudgetAlertCategories,
  formatTransactionsToCsv,
  resolveBatchSelectionMeta,
  parseDeepLinkParams,
  buildInstallmentPayloads,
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
  computeLedgerPeriodComparison,
  resolveDefaultCreateDate,
  selectTopBudgetAlertCategories,
  formatTransactionsToCsv,
  resolveBatchSelectionMeta,
  parseDeepLinkParams,
  buildInstallmentPayloads,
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

function getCategoryVisualForUi(category, preloadedVisuals = null) {
  return getCategoryVisual(
    category,
    getActiveTheme(),
    preloadedVisuals ?? storeRefForUi?.getCatalogs?.().categoryVisuals ?? null,
  );
}

function createCssCategoryBadgeEl(category, preloadedVisuals = null) {
  const vis = getCategoryVisualForUi(category, preloadedVisuals);
  const badge = createEl('span', 'sf-badge');
  badge.style.backgroundColor = vis.color;
  badge.style.setProperty('--badge-color', vis.color);
  badge.innerHTML = vis.svg;
  return badge;
}

function createCategoryBadgeEl(category, sizePx = 36, radiusPx = 10, preloadedVisuals = null) {
  const badge = createCssCategoryBadgeEl(category, preloadedVisuals);
  badge.style.width = `${sizePx}px`;
  badge.style.height = `${sizePx}px`;
  badge.style.borderRadius = `${radiusPx}px`;
  return badge;
}

function formatMonthPillLabel(monthKey) {
  const [y, m] = String(monthKey).split('-').map(Number);
  return `${y}年 ${m}月`;
}



const transientClassTimers = new WeakMap();

function scheduleTransientRemoval(el, className, durationMs) {
  let map = transientClassTimers.get(el);
  if (!map) {
    map = new Map();
    transientClassTimers.set(el, map);
  }
  const prev = map.get(className);
  if (prev) window.clearTimeout(prev);
  const tid = window.setTimeout(() => {
    el.classList.remove(className);
    map.delete(className);
  }, durationMs);
  map.set(className, tid);
}

function triggerTransientClass(el, className, durationMs = 340) {
  if (!el || prefersReducedMotion()) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  scheduleTransientRemoval(el, className, durationMs);
}

function triggerTransientClasses(elements, className, durationMs = 340) {
  if (prefersReducedMotion()) return;
  const list = (Array.isArray(elements) ? elements : []).filter(Boolean);
  if (list.length === 0) return;
  for (const el of list) el.classList.remove(className);
  void list[0].offsetWidth;
  for (const el of list) {
    el.classList.add(className);
    scheduleTransientRemoval(el, className, durationMs);
  }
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

function initServiceWorker({ onUpdateAvailable } = {}) {
  const notifyUpdate = (ready) => {
    if (typeof onUpdateAvailable === 'function') onUpdateAvailable(Boolean(ready));
  };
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

  function watchRegistrationForWaiting(reg) {
    if (!reg) return;
    if (reg.waiting && navigator.serviceWorker.controller) {
      notifyUpdate(true);
    }
    reg.addEventListener('updatefound', () => {
      const installing = reg.installing;
      if (!installing) return;
      const onFoundState = () => {
        if (installing.state === 'installed' && navigator.serviceWorker.controller) {
          notifyUpdate(true);
        }
        if (installing.state === 'installed' || installing.state === 'redundant' || installing.state === 'activated') {
          installing.removeEventListener('statechange', onFoundState);
        }
      };
      installing.addEventListener('statechange', onFoundState);
    });
  }

  let regPromise = null;
  function ensureRegistered() {
    if (!regPromise) {
      regPromise = navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          watchRegistrationForWaiting(reg);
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
      let timer = 0;
      let onStateChange = null;
      const finish = (val) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (onStateChange && typeof installingWorker.removeEventListener === 'function') {
          installingWorker.removeEventListener('statechange', onStateChange);
        }
        resolve(val);
      };
      onStateChange = () => {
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
      timer = window.setTimeout(() => finish(false), 12000);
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
        } else {
          notifyUpdate(true);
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
            await reg.update().catch(() => {});
            if (reg.waiting) {
              activateWaiting(reg, { forceReload: true });
              return { updated: true };
            }
            if (reg.installing) {
              const installed = await waitForInstallingAndActivate(
                reg.installing,
                reg,
                true,
              );
              if (installed) return { updated: true };
            }
            return { updated: false, pendingRetry: true, remoteVersion: remoteVer };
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
    budgetExpandedShowAllCat: null,
    ledgerBudgetExpanded: false,
    ledgerBudgetHasAlerts: false,
    batchMode: false,
    batchSelectedIds: new Set(),
    batchPickerKind: null,
    batchPickerDraftValue: '',
    selectedMonth: formatLocalDate(new Date()).slice(0, 7),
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
    syncedMonths: new Set(store.getCachedMonths()),
    loadingMonth: '',
    monthAutoSyncTimer: 0,
    monthAutoSyncSeq: 0,
    catalogTab: 'ledgers',
    pendingNewCategoryVisual: { icon: '', color: '' },
    editingCatalogName: null,
    selectedMerchantForNotes: null,
    editingMerchantNote: null,
    editingRecurringRule: null,
    recurringPrefillStartDate: null,
    recurringFormType: TX_TYPE.expense,
    recurringFormFreq: 'monthly',
    recurringFormCategory: EXPENSE_CATEGORIES[0],
    recurringFormPayment: PAYMENT_METHODS[0],
    recurringFormLedger: MASTER_LEDGER_NAME,
    settingsTabIndex: 0,
    privacy: store.getPrivacyPrefs(),
    isSyncing: false,
    syncInFlightCount: 0,
    fullSyncInFlight: false,
    editingTx: null,
    editingTemplateId: null,
    sheetType: TX_TYPE.expense,
    sheetLedger: store.getActiveLedger(),
    sheetLedgerMenuOpen: false,
    sheetCategory: EXPENSE_CATEGORIES[0],
    sheetCategoryByType: {
      [TX_TYPE.expense]: EXPENSE_CATEGORIES[0],
      [TX_TYPE.income]: INCOME_CATEGORIES[0],
    },
    sheetCategoryTouchedByType: {
      [TX_TYPE.expense]: false,
      [TX_TYPE.income]: false,
    },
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
    searchLedgerTarget: '',
    searchLimit: 40,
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
    pendingTemplateFlush: null,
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
    searchSummaryActions: document.getElementById('search-summary-actions'),
    tagSettleModal: document.getElementById('tag-settle-modal'),
    tagSettlePanel: document.getElementById('tag-settle-panel'),
    tagSettleGrab: document.getElementById('tag-settle-grab'),
    tagSettleTitle: document.getElementById('tag-settle-title'),
    tagSettleCancelBtn: document.getElementById('tag-settle-cancel-btn'),
    tagSettleApplyBtn: document.getElementById('tag-settle-apply-btn'),
    tagSettleSummary: document.getElementById('tag-settle-summary'),
    tagSettleTruncatedWarn: document.getElementById('tag-settle-truncated-warn'),
    tagSettleTargetInput: document.getElementById('tag-settle-target-input'),
    tagSettleQuickChips: document.getElementById('tag-settle-quick-chips'),
    tagSettleIncomeToggle: document.getElementById('tag-settle-income-toggle'),
    tagSettleIncomeFields: document.getElementById('tag-settle-income-fields'),
    tagSettleIncomeDate: document.getElementById('tag-settle-income-date'),
    tagSettleIncomeAmount: document.getElementById('tag-settle-income-amount'),
    tagSettleIncomeCats: document.getElementById('tag-settle-income-cats'),
    tagSettleIncomePayments: document.getElementById('tag-settle-income-payments'),
    tagSettleIncomeLedgerWrap: document.getElementById('tag-settle-income-ledger-wrap'),
    tagSettleIncomeLedgers: document.getElementById('tag-settle-income-ledgers'),
    tagSettleIncomeNote: document.getElementById('tag-settle-income-note'),
    tagSettleError: document.getElementById('tag-settle-error'),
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
    ledgerPaceBadge: document.getElementById('ledger-pace-badge'),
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
    sheetQuickDateBtn: document.getElementById('sheet-quick-date-btn'),
    editMerchant: document.getElementById('edit-merchant'),
    merchantChips: document.getElementById('merchant-chips'),
    editDateBtn: document.getElementById('edit-date-btn'),
    editDateLabel: document.getElementById('edit-date-label'),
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
    calYesterdayBtn: document.getElementById('cal-yesterday-btn'),
    calDoneBtn: document.getElementById('cal-done-btn'),
    editError: document.getElementById('edit-error'),
    calcKeypad: document.getElementById('calc-keypad'),
    calcTripleZeroBtn: document.getElementById('calc-triple-zero-btn'),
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
    settingsUpdateDot: document.getElementById('settings-update-dot'),
    editInstallmentBtn: document.getElementById('edit-installment-btn'),
    editToRecurringBtn: document.getElementById('edit-to-recurring-btn'),
    installmentModal: document.getElementById('installment-modal'),
    installmentTotalLabel: document.getElementById('installment-total-label'),
    installmentChips: document.getElementById('installment-chips'),
    installmentPeriodsInput: document.getElementById('installment-periods-input'),
    installmentPreview: document.getElementById('installment-preview'),
    installmentError: document.getElementById('installment-error'),
    installmentCancelBtn: document.getElementById('installment-cancel-btn'),
    installmentApplyBtn: document.getElementById('installment-apply-btn'),
    shortcutUrlPreview: document.getElementById('shortcut-url-preview'),
    copyShortcutUrlBtn: document.getElementById('copy-shortcut-url-btn'),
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
    batchPickerPanel: document.getElementById('batch-picker-panel'),
    batchPickerGrab: document.getElementById('batch-picker-grab'),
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
    const { id, ids: rawIds, shouldSync } = state.pendingDeleteFlush;
    state.pendingDeleteFlush = null;
    const ids = Array.isArray(rawIds) ? rawIds : id ? [id] : [];
    if (ids.length > 0 && typeof store.releaseQueueHold === 'function') {
      store.releaseQueueHold(ids);
    }
    if (shouldSync) void runBackgroundSync();
  }

  function flushPendingTemplateNow() {
    if (!state.pendingTemplateFlush) return;
    window.clearTimeout(state.pendingTemplateFlush.timer);
    const { id } = state.pendingTemplateFlush;
    state.pendingTemplateFlush = null;
    if (id && typeof store.releaseQueueHold === 'function') {
      store.releaseQueueHold([id]);
    }
    void runBackgroundSync();
  }

  function showToast(message, undoHandlerOrOpts = null, maybeOpts = null) {
    const undoHandler = typeof undoHandlerOrOpts === 'function' ? undoHandlerOrOpts : null;
    const opts =
      undoHandlerOrOpts && typeof undoHandlerOrOpts === 'object'
        ? undoHandlerOrOpts
        : maybeOpts && typeof maybeOpts === 'object'
        ? maybeOpts
        : {};
    const duration =
      Number.isFinite(Number(opts.duration)) && Number(opts.duration) > 0
        ? Math.trunc(Number(opts.duration))
        : undoHandler
        ? 4000
        : 2200;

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
    state.toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
      els.toastUndoBtn.hidden = true;
      els.toastUndoBtn.onclick = null;
    }, duration);
  }

  function beginSyncActivity() {
    state.syncInFlightCount = (Number(state.syncInFlightCount) || 0) + 1;
    state.isSyncing = state.syncInFlightCount > 0;
    updateStatusIndicators();
  }

  function endSyncActivity() {
    state.syncInFlightCount = Math.max(0, (Number(state.syncInFlightCount) || 0) - 1);
    state.isSyncing = state.syncInFlightCount > 0;
    updateStatusIndicators();
  }

  function updateStatusIndicators() {
    const queue = store.getQueue();
    const pendingRenames = store.getPendingRenames();
    const failedRenamesCount = pendingRenames.filter((r) => r.status === 'failed').length;
    const pendingRenamesCount = pendingRenames.length - failedRenamesCount;
    const pendingCount =
      queue.filter((i) => i.syncStatus === SYNC_STATUS.pending).length + pendingRenamesCount;
    const failedCount =
      queue.filter((i) => i.syncStatus === SYNC_STATUS.failed).length + failedRenamesCount;
    const unsyncedCount = queue.length + pendingRenames.length;

    els.navQueueBadge.hidden = unsyncedCount === 0;
    els.navQueueBadge.textContent = String(unsyncedCount);

    els.syncNowBtn.classList.remove('has-pending', 'is-failed', 'is-offline', 'is-syncing', 'is-synced');
    let pillText = '已同步';
    if (state.isSyncing) {
      els.syncNowBtn.classList.add('is-syncing', 'has-pending');
      pillText = '同步中…';
    } else if (failedCount > 0) {
      els.syncNowBtn.classList.add('is-failed');
      pillText = `失敗 ${failedCount}`;
    } else if (!navigator.onLine) {
      els.syncNowBtn.classList.add('is-offline');
      pillText = pendingCount > 0 ? `離線 ${pendingCount}` : '離線';
    } else if (!store.hasValidConfig()) {
      els.syncNowBtn.classList.add('has-pending');
      pillText = pendingCount > 0 ? `未連線 ${pendingCount}` : '未設定';
    } else if (pendingCount > 0) {
      els.syncNowBtn.classList.add('has-pending');
      pillText = `待同步 ${pendingCount}`;
    } else {
      els.syncNowBtn.classList.add('is-synced');
      pillText = '已同步';
    }
    els.syncPillText.textContent = pillText;
    els.syncNowBtn.setAttribute('aria-label', pillText);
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

    const categoryVisuals = store.getCatalogs().categoryVisuals;
    const frag = typeof document.createDocumentFragment === 'function' ? document.createDocumentFragment() : null;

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
        fg.appendChild(createCategoryBadgeEl(tx.category, 36, 10, categoryVisuals));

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
      if (frag) frag.appendChild(section);
      else container.appendChild(section);
    });
    if (frag) container.replaceChildren(frag);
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
    const hasActiveFilter = Boolean(
      state.analyticsSelectedDim ||
        state.analyticsSelectedMerchant ||
        state.analyticsSelectedTag ||
        state.analyticsSelectedBucket,
    );
    if (hasActiveFilter && els.analyticsDrilldownActive && !els.analyticsDrilldownActive.hidden) {
      els.analyticsDrilldownActive.scrollIntoView?.({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  }

  function refreshAnalyticsOnly({ revealDonut = false, animateCharts = true } = {}) {
    updateHeaderPeriodChrome();
    if (state.activeTab === 'analytics') {
      updateRecordsCountLabel();
    }
    renderAnalyticsView({ animateCharts });
    if (revealDonut) triggerTransientClass(els.donutSvg, 'is-revealing', 520);
  }

  function pruneSyncedYearsFromCache() {
    const effectiveList =
      typeof store.getEffectiveCachedMonths === 'function'
        ? store.getEffectiveCachedMonths()
        : typeof store.getCachedMonths === 'function'
        ? store.getCachedMonths()
        : [];
    const effectiveMonths = new Set(effectiveList);
    const effectiveYears = new Set(effectiveList.map((mk) => mk.slice(0, 4)));
    if (typeof store.consumeEvictedYears === 'function') {
      for (const y of store.consumeEvictedYears()) {
        if (!effectiveYears.has(y)) state.syncedYears.delete(y);
      }
    }
    if (typeof store.consumeEvictedMonths === 'function') {
      for (const m of store.consumeEvictedMonths()) {
        if (!effectiveMonths.has(m)) state.syncedMonths.delete(m);
      }
    }
    if (effectiveList.length > 0 || typeof store.getCachedMonths === 'function') {
      for (const y of Array.from(state.syncedYears)) {
        if (!effectiveYears.has(y)) state.syncedYears.delete(y);
      }
    }
  }

  function scheduleMonthAutoFetch(targetMonth) {
    if (state.monthAutoSyncTimer) {
      window.clearTimeout(state.monthAutoSyncTimer);
      state.monthAutoSyncTimer = 0;
    }
    pruneSyncedYearsFromCache();
    const hasMonthCached =
      typeof store.hasEffectiveCachedMonth === 'function'
        ? store.hasEffectiveCachedMonth(targetMonth)
        : typeof store.hasCachedMonth === 'function' && store.hasCachedMonth(targetMonth);
    if (
      !targetMonth ||
      state.syncedMonths.has(targetMonth) ||
      hasMonthCached ||
      !store.hasValidConfig() ||
      navigator.onLine === false
    ) {
      if (state.loadingMonth) state.loadingMonth = '';
      return;
    }
    state.loadingMonth = targetMonth;
    if (state.activeTab === 'ledger') {
      renderAll();
    }
    const reqSeq = ++state.monthAutoSyncSeq;
    state.monthAutoSyncTimer = window.setTimeout(async () => {
      state.monthAutoSyncTimer = 0;
      if (reqSeq !== state.monthAutoSyncSeq || state.selectedMonth !== targetMonth) return;
      const res = await syncEngine.refreshMonth(targetMonth);
      if (res.ok) {
        state.syncedMonths.add(targetMonth);
      }
      if (reqSeq === state.monthAutoSyncSeq && state.loadingMonth === targetMonth) {
        state.loadingMonth = '';
      }
      if (state.selectedMonth === targetMonth) {
        renderAll();
      }
    }, 350);
  }

  async function ensureAnalyticsYearSynced(year) {
    pruneSyncedYearsFromCache();
    if (!/^\d{4}$/.test(String(year || ''))) return;
    if (state.syncedYears.has(year) || state.inflightYears.has(year)) return;
    if (!store.hasValidConfig() || navigator.onLine === false) return;
    state.inflightYears.add(year);
    beginSyncActivity();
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
      endSyncActivity();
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
    return Array.from(new Set([...prevRange.years, ...range.years]));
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
          getCategoryVisuals: () => store.getCatalogs().categoryVisuals,
          getAnalyticsDimVisual,
          getAnalyticsViewData,
          formatExpenseAmount,
          formatTxRawAmount,
          formatCustomRangeLabel,
          animateRollNumber,
          renderTxGroupList,
          syncAnalyticsSegmentedUi,
        },
        actions: {
          toggleAnalyticsFilter,
          refreshAnalyticsOnly,
          resetAnalyticsSelections,
          onCopyFilteredList: (opts) => handleCopyFilteredList(opts),
          onExportFilteredCsv: (opts) => handleExportFilteredCsv(opts),
          onOpenTagSettle: (opts) => openTagSettleModal(opts),
        },
      });
    }
    return analyticsView;
  }
  const renderAnalyticsView = (...args) => getAnalyticsView().render(...args);

  const rollRafMap = new Map();
  const rollLastMap = new Map();

  function cancelRollAnimations(keys = null) {
    if (Array.isArray(keys)) {
      for (const k of keys) {
        const rafId = rollRafMap.get(k);
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rollRafMap.delete(k);
        }
      }
      return;
    }
    for (const rafId of rollRafMap.values()) {
      window.cancelAnimationFrame(rafId);
    }
    rollRafMap.clear();
  }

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
    const meta = resolveBatchSelectionMeta(view.transactions, state.batchSelectedIds);
    if (els.batchCategoryBtn) {
      els.batchCategoryBtn.disabled = meta.count === 0 || !meta.canChangeCategory;
    }
    if (els.batchLedgerBtn) {
      els.batchLedgerBtn.disabled = meta.count === 0;
    }
    if (els.batchDeleteBtn) {
      els.batchDeleteBtn.disabled = meta.count === 0;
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
    syncOutsideLedgerShield();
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
    syncOutsideLedgerShield();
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

  function renderLedgerPaceBadge(view) {
    if (!els.ledgerPaceBadge) return;
    if (state.privacy.hideExpense) {
      els.ledgerPaceBadge.hidden = true;
      return;
    }
    const prevMonth = shiftYearMonth(state.selectedMonth, -1);
    const prevView = store.getMonthView(prevMonth, state.activeLedger);
    const cmp = computeLedgerPeriodComparison({
      selectedMonth: state.selectedMonth,
      currentTransactions: view.transactions,
      prevTransactions: prevView.transactions,
      todayIso: formatLocalDate(new Date()),
    });
    if (cmp.hasComparison) {
      els.ledgerPaceBadge.hidden = false;
      els.ledgerPaceBadge.textContent = cmp.label;
      els.ledgerPaceBadge.className = `ledger-pace-badge tabular is-${cmp.trend}`;
    } else {
      els.ledgerPaceBadge.hidden = true;
    }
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
      renderLedgerPaceBadge(view);
      renderLedgerBudgetStrip(view, { animate: false });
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

    function refreshVisibleLedgerExtras(currentView, animateStrip) {
      renderLedgerPaceBadge(currentView);
      renderLedgerBudgetStrip(currentView, { animate: animateStrip });
    }

    renderStatusBanner(view);
    updateStatusIndicators();

    // 僅立即重繪目前可見分頁，其餘分頁標記為 dirty，於切頁或滑動時按需更新
    if (state.activeTab === 'ledger') {
      state.dirtyPages.ledger = false;
      refreshVisibleLedgerExtras(view, animateCurrency || animateDirection !== 0);
      const ledgerEmptyText =
        state.loadingMonth === state.selectedMonth
          ? '正在載入雲端明細…'
          : store.hasValidConfig() &&
            navigator.onLine === false &&
            !(typeof store.hasCachedMonth === 'function' && store.hasCachedMonth(state.selectedMonth)) &&
            !state.syncedMonths.has(state.selectedMonth)
          ? '離線中，此月份尚未快取雲端資料'
          : '此月份尚無明細，點右下角「＋」開始記一筆';
      renderTxGroupList(
        els.txGroups,
        view.transactions,
        ledgerEmptyText,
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
      const targets =
        state.activeTab === 'ledger'
          ? [els.ledgerSummaryStrip, els.txGroups]
          : state.activeTab === 'analytics'
          ? [els.analyticsKpiGrid, els.analyticsCard, els.analyticsTimeCard]
          : [els.budgetHeroBody, els.budgetCatList];
      triggerTransientClasses(targets, dirCls, 300);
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

  let cachedDropletTrackW = 0;
  let cachedDropletTrackH = 0;

  function refreshDropletTrackMetrics() {
    if (!els.glassTabs) return;
    cachedDropletTrackW = els.glassTabs.clientWidth || 220;
    cachedDropletTrackH = Math.max(40, els.glassTabs.clientHeight || 58);
  }

  function paintDroplet() {
    if (!els.glassTabs || !els.glassTabLens) return;
    if (!cachedDropletTrackW || !cachedDropletTrackH) refreshDropletTrackMetrics();
    const trackW = cachedDropletTrackW || 220;
    const trackH = cachedDropletTrackH || 58;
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
    const willForceTabRender =
      (target === 1 && prevPage !== 1) || (target === 2 && prevPage !== 2);
    if (willForceTabRender) {
      state.dirtyPages[state.activeTab] = false;
    } else {
      flushDirtyPages(state.activeTab);
    }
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
    actions: {
      switchTab,
      openEditSheet: (...args) => openEditSheet(...args),
    },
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
    const res = store.queueDeleteTransaction(tx.id, { holdUntil: Date.now() + 4500 });
    if (res.coalesced === 'noop') return;
    triggerHaptic('warning');

    renderAll();
    const shouldSync = res.coalesced !== 'discarded' || String(tx.id).startsWith('rec_');
    const flushTimer = window.setTimeout(() => {
      state.pendingDeleteFlush = null;
      if (typeof store.releaseQueueHold === 'function') {
        store.releaseQueueHold([tx.id]);
      }
      if (shouldSync) void runBackgroundSync();
    }, 4000);
    state.pendingDeleteFlush = { ids: [tx.id], timer: flushTimer, shouldSync };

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
  const editorView = createEditorView({
    store,
    calc,
    state,
    els,
    helpers: { createEl, createCssCategoryBadgeEl, triggerTransientClass },
    actions: {
      closeLedgerPopover,
      syncOutsideLedgerShield,
      showToast,
      openConfirmDialog,
      renderCatalogManager: () => renderCatalogManager(),
      runBackgroundSync: (...args) => runBackgroundSync(...args),
      applyAnalyticsCustomRange: (...args) => applyAnalyticsCustomRange(...args),
    },
  });
  const renderMerchantChips = () => editorView.renderMerchantChips();
  const setSheetLedgerMenuOpen = (...args) => editorView.setSheetLedgerMenuOpen(...args);
  const closeSheetLedgerMenu = () => editorView.closeSheetLedgerMenu();
  const setEditorType = (...args) => editorView.setEditorType(...args);
  const renderEditorSheet = () => editorView.renderEditorSheet();
  const renderCalcAndBudgetHint = () => editorView.renderCalcAndBudgetHint();
  const getCurrentEditorTemplateDraft = () => editorView.getCurrentEditorTemplateDraft();
  const syncTemplateStarUi = () => editorView.syncTemplateStarUi();
  const setStageDepth = (...args) => editorView.setStageDepth(...args);
  const interpolateStageDepth = (...args) => editorView.interpolateStageDepth(...args);
  const updateNoteCharCount = () => editorView.updateNoteCharCount();
  const renderNoteTagChips = () => editorView.renderNoteTagChips();
  const syncNoteChipActiveStates = () => editorView.syncNoteChipActiveStates();
  const renderNoteHistoryChips = () => editorView.renderNoteHistoryChips();
  const openNoteModal = () => editorView.openNoteModal();
  const closeNoteModal = (...args) => editorView.closeNoteModal(...args);
  const selectCalendarDate = (...args) => editorView.selectCalendarDate(...args);
  const renderCalendarModal = (...args) => editorView.renderCalendarModal(...args);
  const openAnalyticsDateModal = (...args) => editorView.openAnalyticsDateModal(...args);
  const openDateModal = () => editorView.openDateModal();
  const openPeriodModal = () => editorView.openPeriodModal();
  const closeDateModal = () => editorView.closeDateModal();
  const presentEditorSheet = (...args) => editorView.presentEditorSheet(...args);
  const openCreateSheet = () => editorView.openCreateSheet();
  const openQuickAddFromParams = (...args) => editorView.openQuickAddFromParams(...args);
  const openDuplicateSheet = (...args) => editorView.openDuplicateSheet(...args);
  const openEditSheet = (...args) => editorView.openEditSheet(...args);
  const openRestoredDraftSheet = (...args) => editorView.openRestoredDraftSheet(...args);
  const closeEditSheet = (...args) => editorView.closeEditSheet(...args);

  const settingsView = createSettingsView({
    store,
    state,
    els,
    constants: { CATALOG_TAB_ORDER, SETTINGS_TAB_ORDER },
    helpers: { createEl, createCategoryBadgeEl, getActiveTheme, getCategoryVisual },
    actions: {
      closeLedgerPopover,
      setStageDepth,
      showToast,
      openConfirmDialog,
      openCategoryVisualModal: (...args) => openCategoryVisualModal(...args),
      runBackgroundSync: (...args) => runBackgroundSync(...args),
      renderAll: (...args) => renderAll(...args),
      renderEditorSheet: (...args) => renderEditorSheet(...args),
      renderNoteHistoryChips: (...args) => renderNoteHistoryChips(...args),
      setEditorType: (...args) => setEditorType(...args),
    },
  });
  const renderCatalogAddVisualPreview = () => settingsView.renderCatalogAddVisualPreview();
  const renderCatalogManager = () => settingsView.renderCatalogManager();
  const setCatalogTabByIndex = (...args) => settingsView.setCatalogTabByIndex(...args);
  const setSegmentedThumbPreview = (...args) => settingsView.setSegmentedThumbPreview(...args);
  const bindSegmentedDrag = (...args) => settingsView.bindSegmentedDrag(...args);
  const setSettingsPagerProgress = (...args) => settingsView.setSettingsPagerProgress(...args);
  const setSettingsTab = (...args) => settingsView.setSettingsTab(...args);
  const bindSettingsPagerSwipe = () => settingsView.bindSettingsPagerSwipe();
  const bindEditorTypeSwipe = () => settingsView.bindEditorTypeSwipe();
  const runRecurringCheck = (...args) => settingsView.runRecurringCheck(...args);
  const renderRecurringManager = () => settingsView.renderRecurringManager();
  const renderRecurringFormPills = () => settingsView.renderRecurringFormPills();
  const updateRecurringFormHints = () => settingsView.updateRecurringFormHints();
  const openRecurringModal = (...args) => settingsView.openRecurringModal(...args);
  const closeRecurringModal = () => settingsView.closeRecurringModal();
  const renderSettingsSheet = () => settingsView.renderSettingsSheet();
  const openSettingsSheet = (...args) => settingsView.openSettingsSheet(...args);
  const closeSettingsSheet = () => settingsView.closeSettingsSheet();

  /* ===== Global Search Sheet (Hybrid Local Instant + Cloud Merge) ===== */
  const searchView = createSearchView({
    store,
    syncEngine,
    state,
    els,
    helpers: { createEl, formatExpenseAmount, formatIncomeAmount, renderTxGroupList },
    actions: {
      closeAllOpenSwipeRows,
      closeLedgerPopover,
      setStageDepth,
      changeMonth,
      goToPage,
      renderAll,
      onCopyFilteredList: (opts) => handleCopyFilteredList(opts),
      onExportFilteredCsv: (opts) => handleExportFilteredCsv(opts),
      onOpenTagSettle: (opts) => openTagSettleModal(opts),
    },
  });
  const syncSearchUi = () => searchView.syncUi();
  const renderSearchQuickChips = () => searchView.renderQuickChips();
  const renderSearchResults = () => searchView.renderResults();
  const setSearchQuery = (...args) => searchView.setQuery(...args);
  const openSearchSheet = () => searchView.open();
  const closeSearchSheet = () => searchView.close();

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
          const rowOpen =
            Boolean(rowFg.closest('.tx-swipe-wrap.is-open')) ||
            rowFg.style.transform.includes('-102');
          if (state.currentPage === 0 || dx < 0 || rowOpen) {
            aborted = true;
            active = false;
            return;
          }
        }
        lockedHorizontal = true;
        const adjIdx = dx < 0 ? state.currentPage + 1 : state.currentPage - 1;
        const adjTab = MAIN_TABS[adjIdx];
        if (adjTab) flushDirtyPages(adjTab);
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
    scheduleMonthAutoFetch(nextMonth);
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
      if (
        e.target.closest(
          '#sync-now-btn, #open-settings-btn, #open-search-btn, #ledger-batch-toggle-btn, #ledger-popover',
        )
      ) {
        return;
      }
      if (state.activeTab === 'analytics' && state.analyticsScope === 'custom') return;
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

  async function withCrossTabSyncLock(fn) {
    if (
      typeof navigator !== 'undefined' &&
      navigator.locks &&
      typeof navigator.locks.request === 'function'
    ) {
      return navigator.locks.request(
        'sheetflow-sync-lock',
        { ifAvailable: true },
        async (lock) => {
          if (!lock) return { ok: true, skipped: true };
          return fn();
        },
      );
    }
    return fn();
  }

  async function runBackgroundSync({ isAutoRetry = false } = {}) {
    if (!isAutoRetry) {
      bgRetryAttempt = 0;
      cancelBgRetry();
    }
    const result = await withCrossTabSyncLock(() => syncEngine.syncPending());
    if (result.ok) {
      bgRetryAttempt = 0;
      cancelBgRetry();
    } else if (
      (result.offline || result.retryable) &&
      !['UNAUTHORIZED', 'OUTDATED_GAS'].includes(result.error) &&
      navigator.onLine !== false
    ) {
      const now = Date.now();
      const hasWork =
        store.getQueue().some(
          (item) => item.syncStatus === SYNC_STATUS.pending && !(Number(item.holdUntil) > now),
        ) ||
        store.getPendingRenames().some((r) => r.status !== 'failed') ||
        store.getCatalogs().dirty;
      if (hasWork) {
        const baseDelay = computeBackoffDelayMs(bgRetryAttempt);
        if (baseDelay !== null) {
          const delay = Math.round(baseDelay * (1 + Math.random() * 0.15));
          bgRetryAttempt += 1;
          cancelBgRetry();
          bgRetryTimer = window.setTimeout(() => {
            bgRetryTimer = 0;
            void runBackgroundSync({ isAutoRetry: true });
          }, delay);
        }
      }
    }
    if (result.conflictResolved && result.message) {
      showToast(result.message);
    }
    if (result.ok && result.skipped) {
      updateStatusIndicators();
      return result;
    }
    renderAll();
    return result;
  }

  async function triggerFullSync() {
    if (state.fullSyncInFlight) return;
    flushPendingDeleteNow();
    flushPendingTemplateNow();
    state.fullSyncInFlight = true;
    beginSyncActivity();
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
      } else {
        res = isYearScope
          ? await syncEngine.refreshYear(targetYear)
          : await syncEngine.refreshMonth(state.selectedMonth);
        if (isYearScope && res.ok) {
          state.syncedYears.add(targetYear);
        } else if (!isYearScope && res.ok) {
          state.syncedMonths.add(state.selectedMonth);
        }
      }
      const created = runRecurringCheck({ showNotification: false });
      if (!els.settingsModal.hidden) renderRecurringManager();
      renderAll();
      if (res.conflictResolved && res.message) {
        showToast(res.message);
      } else if (res.ok && created.length > 0) {
        showToast(`已同步最新帳本，並補記 ${created.length} 筆固定收支`);
      } else {
        showToast(res.ok ? '已同步最新帳本' : res.message || '同步未完成');
      }
    } finally {
      state.fullSyncInFlight = false;
      endSyncActivity();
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
    const failedRenamesCount = pendingRenames.filter((r) => r.status === 'failed').length;
    const failedCount =
      queue.filter((i) => i.syncStatus === SYNC_STATUS.failed).length + failedRenamesCount;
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
      const isFailed = rn.status === 'failed';
      const card = createEl('div', `queue-item-card${isFailed ? ' is-failed' : ''}`);
      const top = createEl('div', 'queue-item-top');
      top.appendChild(createEl('span', 'queue-op-badge is-update', '更名'));
      top.appendChild(
        createEl(
          'span',
          `queue-status-badge ${isFailed ? 'is-failed' : 'is-pending'}`,
          isFailed ? '失敗' : '待同步',
        ),
      );
      card.appendChild(top);
      card.appendChild(createEl('div', 'queue-item-title', `${rn.oldName} → ${rn.newName}`));
      if (isFailed && rn.lastError) {
        card.appendChild(createEl('div', 'queue-error-box', rn.lastError));
      }
      const actions = createEl('div', 'queue-item-actions');
      if (isFailed) {
        const retryBtn = createEl('button', 'queue-action-btn is-primary', '重試');
        retryBtn.type = 'button';
        retryBtn.addEventListener('click', () => {
          store.retryPendingRename?.(rn.id);
          renderAll();
          renderQueueSheet();
          void runBackgroundSync().then(() => {
            if (els.queueModal && !els.queueModal.hidden) renderQueueSheet();
          });
        });
        actions.appendChild(retryBtn);
      }
      const discardBtn = createEl('button', 'queue-action-btn is-danger', '放棄');
      discardBtn.type = 'button';
      discardBtn.addEventListener('click', async () => {
        const ok = await openConfirmDialog({
          title: `放棄更名「${rn.oldName} → ${rn.newName}」？`,
          message: '放棄後將移除此待同步更名任務，並解除對設定同步的阻擋（試算表既有歷史列不受影響）。',
          confirmLabel: '放棄',
          danger: true,
        });
        if (!ok) return;
        store.removePendingRename(rn.id);
        renderAll();
        renderQueueSheet();
        void runBackgroundSync();
      });
      actions.appendChild(discardBtn);
      card.appendChild(actions);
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

  let cancelActiveQuickTplDrag = null;

  function closeQuickTemplatesPopover() {
    cancelActiveQuickTplDrag?.();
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
    state.editingTemplateId = tpl.id;
    state.sheetLedger = tpl.ledger ? normalizeLedgerName(tpl.ledger) : state.activeLedger;
    state.sheetType = tpl.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    state.sheetCategory = tpl.category;
    state.sheetCategoryByType = {
      [TX_TYPE.expense]:
        state.sheetType === TX_TYPE.expense ? tpl.category : store.getLastCategory(TX_TYPE.expense),
      [TX_TYPE.income]:
        state.sheetType === TX_TYPE.income ? tpl.category : store.getLastCategory(TX_TYPE.income),
    };
    state.sheetCategoryTouchedByType = {
      [TX_TYPE.expense]: true,
      [TX_TYPE.income]: true,
    };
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
    cancelActiveQuickTplDrag?.();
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

    const categoryVisuals = store.getCatalogs().categoryVisuals;
    const canReorder = list.length >= 2;
    for (let tplIdx = 0; tplIdx < list.length; tplIdx += 1) {
      const tpl = list[tplIdx];
      const row = createEl('div', 'quick-tpl-row');
      row.dataset.tplIdx = String(tplIdx);
      const mainBtn = createEl('button', 'quick-tpl-main');
      mainBtn.type = 'button';
      mainBtn.appendChild(createCategoryBadgeEl(tpl.category, 32, 9, categoryVisuals));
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
        if (els.quickTemplatesList?.classList.contains('is-reordering')) return;
        if (tpl.amount <= 0) {
          openTemplateInEditor(tpl);
          return;
        }
        closeQuickTemplatesPopover();
        flushPendingTemplateNow();
        const created = store.addTransaction(
          {
            date: formatLocalDate(new Date()),
            type: tpl.type,
            ledger: tpl.ledger,
            category: tpl.category,
            paymentMethod: tpl.paymentMethod,
            merchant: tpl.merchant,
            note: tpl.note,
            amount: tpl.amount,
          },
          { holdUntil: Date.now() + 4500 },
        );
        state.selectedMonth = created.date.slice(0, 7);
        const targetPrefix =
          created.ledger && created.ledger !== state.activeLedger ? `至「${created.ledger}」` : '';
        renderAll();
        const flushTimer = window.setTimeout(() => {
          state.pendingTemplateFlush = null;
          if (typeof store.releaseQueueHold === 'function') {
            store.releaseQueueHold([created.id]);
          }
          void runBackgroundSync();
        }, 4000);
        state.pendingTemplateFlush = { timer: flushTimer, id: created.id };
        showToast(
          `已快速記帳${targetPrefix}「${tpl.name} · ${formatTxRawAmount(tpl.type, tpl.amount)}」`,
          () => {
            window.clearTimeout(flushTimer);
            state.pendingTemplateFlush = null;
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
        void runBackgroundSync();
      });
      actions.append(editBtn, delBtn);

      if (canReorder) {
        const handle = createEl('button', 'quick-tpl-drag-handle');
        handle.type = 'button';
        handle.setAttribute('aria-label', `拖曳排序範本 ${tpl.name}`);
        handle.innerHTML =
          '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="2" y="3.5" width="12" height="1.6" rx="0.8"/><rect x="2" y="7.2" width="12" height="1.6" rx="0.8"/><rect x="2" y="10.9" width="12" height="1.6" rx="0.8"/></svg>';
        handle.addEventListener('pointerdown', (e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          const listEl = els.quickTemplatesList;
          if (!listEl || listEl.classList.contains('is-reordering')) return;
          e.preventDefault();
          e.stopPropagation();

          const allRows = Array.from(listEl.querySelectorAll('.quick-tpl-row[data-tpl-idx]'));
          const dragPos = allRows.indexOf(row);
          const fromTplIdx = tplIdx;
          if (dragPos === -1 || allRows.length < 2) return;

          const listRect = listEl.getBoundingClientRect();
          const initialScrollTop = listEl.scrollTop;
          const rowRects = allRows.map((el) => {
            const r = el.getBoundingClientRect();
            const top = r.top - listRect.top + initialScrollTop;
            const bottom = r.bottom - listRect.top + initialScrollTop;
            return { top, bottom, height: r.height, midY: (top + bottom) / 2 };
          });
          const fromRect = rowRects[dragPos];
          const rowGap = rowRects.length >= 2 ? Math.max(0, rowRects[1].top - rowRects[0].bottom) : 6;
          const dragStep = fromRect.height + rowGap;
          const minDy = rowRects[0].top - fromRect.top - 10;
          const maxDy = rowRects[rowRects.length - 1].bottom - fromRect.bottom + 10;
          const startY = e.clientY;
          const pointerId = e.pointerId;
          let lastClientY = e.clientY;
          let targetPos = dragPos;
          let dragging = true;
          let autoScrollRaf = 0;
          let settleTimerId = 0;

          try {
            handle.setPointerCapture?.(pointerId);
          } catch {}
          triggerHaptic('selection');

          listEl.classList.add('is-reordering');
          for (let k = 0; k < allRows.length; k += 1) {
            if (k === dragPos) allRows[k].classList.add('is-dragging-item');
            else allRows[k].classList.add('is-reorder-sibling');
          }
          row.style.transform = 'translate3d(0, 0, 0) scale(1.025)';

          const updateDragLayout = () => {
            const scrollDelta = listEl.scrollTop - initialScrollTop;
            const dy = Math.max(minDy, Math.min(maxDy, lastClientY - startY + scrollDelta));
            row.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0) scale(1.025)`;
            const nextTarget = computeDragTargetIndex({
              fromIndex: dragPos,
              draggedCenterY: fromRect.midY + dy,
              rowRects,
            });
            if (nextTarget !== targetPos) {
              targetPos = nextTarget;
              triggerHaptic('selection');
            }
            for (let k = 0; k < allRows.length; k += 1) {
              if (k === dragPos) continue;
              let shiftY = 0;
              if (targetPos > dragPos && k > dragPos && k <= targetPos) {
                shiftY = -dragStep;
              } else if (targetPos < dragPos && k >= targetPos && k < dragPos) {
                shiftY = dragStep;
              }
              allRows[k].style.transform = `translate3d(0, ${shiftY}px, 0)`;
            }
          };

          const EDGE_ZONE = 36;
          const MAX_SCROLL_SPEED = 8;
          const stepAutoScroll = () => {
            if (!dragging) return;
            if (listEl.scrollHeight > listEl.clientHeight + 2) {
              let delta = 0;
              if (lastClientY < listRect.top + EDGE_ZONE) {
                delta = -Math.ceil(((listRect.top + EDGE_ZONE - lastClientY) / EDGE_ZONE) * MAX_SCROLL_SPEED);
              } else if (lastClientY > listRect.bottom - EDGE_ZONE) {
                delta = Math.ceil(((lastClientY - (listRect.bottom - EDGE_ZONE)) / EDGE_ZONE) * MAX_SCROLL_SPEED);
              }
              if (delta !== 0) {
                const prevScrollTop = listEl.scrollTop;
                listEl.scrollTop = prevScrollTop + delta;
                if (listEl.scrollTop !== prevScrollTop) {
                  updateDragLayout();
                }
              }
            }
            autoScrollRaf = window.requestAnimationFrame(stepAutoScroll);
          };
          autoScrollRaf = window.requestAnimationFrame(stepAutoScroll);

          const cleanupVisuals = () => {
            listEl.classList.remove('is-reordering');
            for (const r of allRows) {
              r.classList.remove('is-dragging-item', 'is-settling-item', 'is-reorder-sibling');
              r.style.transform = '';
            }
          };

          const onMove = (ev) => {
            if (ev.pointerId !== pointerId) return;
            lastClientY = ev.clientY;
            updateDragLayout();
          };

          const finishDrag = (cancelled, immediate = false) => {
            if (!dragging && !immediate) return;
            dragging = false;
            if (autoScrollRaf) {
              window.cancelAnimationFrame(autoScrollRaf);
              autoScrollRaf = 0;
            }
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onCancel);
            try {
              handle.releasePointerCapture?.(pointerId);
            } catch {}

            if (immediate) {
              if (settleTimerId) {
                window.clearTimeout(settleTimerId);
                settleTimerId = 0;
              }
              cancelActiveQuickTplDrag = null;
              cleanupVisuals();
              return;
            }

            const finalPos = cancelled ? dragPos : targetPos;
            const finalTplIdx = Number(allRows[finalPos]?.dataset.tplIdx ?? fromTplIdx);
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
            settleTimerId = window.setTimeout(() => {
              settleTimerId = 0;
              cancelActiveQuickTplDrag = null;
              cleanupVisuals();
              if (!cancelled && finalTplIdx !== fromTplIdx) {
                const savedScrollTop = listEl.scrollTop;
                if (store.reorderQuickTemplate(fromTplIdx, finalTplIdx)) {
                  renderQuickTemplatesPopover();
                  if (els.quickTemplatesList) els.quickTemplatesList.scrollTop = savedScrollTop;
                  void runBackgroundSync();
                }
              }
            }, settleMs);
          };

          const onUp = (ev) => {
            if (ev.pointerId !== pointerId) return;
            finishDrag(false);
          };
          const onCancel = (ev) => {
            if (ev.pointerId !== pointerId) return;
            finishDrag(true);
          };

          cancelActiveQuickTplDrag = () => {
            finishDrag(true, true);
          };

          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
          window.addEventListener('pointercancel', onCancel);
        });
        row.append(handle, mainBtn, actions);
      } else {
        row.append(mainBtn, actions);
      }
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
      if (els.quickTemplatesList?.classList.contains('is-reordering')) return;
      if (e.target === els.quickTemplatesBackdrop) closeQuickTemplatesPopover();
    });
  }
  if (els.editSaveTemplateBtn) {
    els.editSaveTemplateBtn.addEventListener('click', () => {
      const draft = getCurrentEditorTemplateDraft();
      const allTemplates = store.getCatalogs().quickTemplates;
      const existing = findMatchingQuickTemplate(allTemplates, draft);
      if (existing) {
        const removed = { ...existing };
        store.deleteQuickTemplate(existing.id);
        if (state.editingTemplateId === removed.id) state.editingTemplateId = null;
        syncTemplateStarUi();
        void runBackgroundSync();
        showToast(`已移除常用範本「${removed.name}」`, () => {
          try {
            store.saveQuickTemplate(removed);
            syncTemplateStarUi();
            void runBackgroundSync();
          } catch (err) {
            showToast(err.message || '無法復原常用範本');
          }
        });
        return;
      }
      if (state.editingTemplateId) {
        const editingTpl = allTemplates.find((t) => t.id === state.editingTemplateId);
        if (editingTpl) {
          const updated = store.saveQuickTemplate({ ...draft, id: editingTpl.id });
          if (updated) {
            syncTemplateStarUi();
            triggerTransientClass(els.editSaveTemplateBtn, 'is-pop', 220);
            showToast(`已更新常用範本「${updated.name}」`);
            void runBackgroundSync();
          }
          return;
        }
      }
      try {
        const tpl = store.saveQuickTemplate(draft);
        if (tpl) {
          syncTemplateStarUi();
          triggerTransientClass(els.editSaveTemplateBtn, 'is-pop', 220);
          showToast(`已存為常用範本「${tpl.name}」（長按 ＋ 快速呼叫）`);
          void runBackgroundSync();
        }
      } catch (err) {
        showToast(err.message || '無法儲存常用範本');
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
      state.searchLimit = 40;
      renderSearchResults();
    });
  }
  if (els.searchLedgerToggleBtn) {
    els.searchLedgerToggleBtn.addEventListener('click', () => {
      searchView.cycleLedger();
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
      for (const rn of store.getPendingRenames()) {
        if (rn.status === 'failed') store.retryPendingRename?.(rn.id);
      }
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
      cancelRollAnimations();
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
  if (els.sheetQuickDateBtn) {
    els.sheetQuickDateBtn.addEventListener('click', () => {
      const today = formatLocalDate(new Date());
      const yDate = new Date();
      yDate.setDate(yDate.getDate() - 1);
      const yesterday = formatLocalDate(yDate);
      state.sheetDate = state.sheetDate === today ? yesterday : today;
      state.calendarMonth = state.sheetDate.slice(0, 7);
      state.editorBudgetBase = null;
      renderEditorSheet();
      triggerHaptic('selection');
    });
  }
  if (els.ledgerPaceBadge) {
    els.ledgerPaceBadge.addEventListener('click', () => {
      triggerHaptic('selection');
      switchTab('analytics');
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
  if (els.calYesterdayBtn) {
    els.calYesterdayBtn.addEventListener('click', () => {
      if (state.calendarContext === 'period') return;
      const yesterday = shiftIsoDate(formatLocalDate(new Date()), -1);
      selectCalendarDate(yesterday);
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
      syncNoteChipActiveStates();
    });
  }
  if (els.noteClearBtn && els.editNote) {
    els.noteClearBtn.addEventListener('click', () => {
      els.editNote.value = '';
      state.sheetNote = '';
      if (!state.editingTx && state.noteCalcSnapshot) {
        calc.restoreSnapshot(state.noteCalcSnapshot);
        renderCalcAndBudgetHint();
      }
      updateNoteCharCount();
      syncNoteChipActiveStates();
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
    if (btn.dataset.adaptiveMode === 'decimal') {
      calc.pressDecimal();
    } else if (btn.dataset.k !== undefined) {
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

  let isSubmittingEditor = false;
  async function submitEditorTransaction({ keepOpen = false } = {}) {
    if (isSubmittingEditor) return;
    const rawVal = calc.getValue();
    if (rawVal < 0) {
      els.editError.hidden = false;
      els.editError.textContent = '金額不可為負數，請檢查算式';
      triggerHaptic('warning');
      triggerTransientClass(els.calcValue, 'is-pop', 180);
      return;
    }
    if (calc.hasOperator()) {
      calc.evaluate();
      renderCalcAndBudgetHint();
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

    const trimmedMerchant = String(payload.merchant || '').trim();
    const trimmedNote = String(payload.note || '').trim();
    if (amount === 0 && !trimmedMerchant && !trimmedNote) {
      els.editError.hidden = false;
      els.editError.textContent = '請輸入金額，若為 NT$ 0 紀錄請填寫店家或備註';
      triggerHaptic('warning');
      triggerTransientClass(els.calcValue, 'is-pop', 180);
      return;
    }

    isSubmittingEditor = true;
    try {
      if (
        amount === 0 &&
        (!state.editingTx || Math.round(Number(state.editingTx.amount) || 0) > 0)
      ) {
        const confirmedZero = await openConfirmDialog({
          title: '儲存為 NT$ 0 紀錄？',
          message: '目前金額為 NT$ 0，確定要儲存這筆紀錄嗎？',
          confirmLabel: '確定儲存',
        });
        if (!confirmedZero) return;
      }
      if (!state.editingTx && amount > 0) {
        const monthKey = String(payload.date || '').slice(0, 7);
        const existingRows = store.getMonthView(monthKey, payload.ledger).transactions;
        const dup = existingRows.find(
          (tx) =>
            tx.date === payload.date &&
            tx.type === payload.type &&
            Math.round(Number(tx.amount) || 0) === amount &&
            tx.category === payload.category &&
            String(tx.merchant || '').trim() === trimmedMerchant,
        );
        if (dup) {
          const dupLabel = trimmedMerchant || payload.category;
          const confirmed = await openConfirmDialog({
            title: '偵測到重複紀錄',
            message: `${payload.date} 已有「${dupLabel} · ${formatTxRawAmount(payload.type, amount)}」，確定再記一筆？`,
            confirmLabel: '仍要記一筆',
          });
          if (!confirmed) return;
        }
      }

      const displayLabel = trimmedMerchant || payload.category;
      const amtText = formatTxRawAmount(payload.type, amount);
      if (state.editingTx) {
        store.queueEditTransaction(state.editingTx.id, payload);
        triggerHaptic('success');
        const nextMonth = String(payload.date || '').slice(0, 7);
        if (nextMonth && nextMonth !== state.selectedMonth) {
          showToast(`已更新「${displayLabel} · ${amtText}」，並移至 ${formatMonthPillLabel(nextMonth)}`);
        } else {
          showToast(`已更新「${displayLabel} · ${amtText}」`);
        }
      } else {
        store.addTransaction(payload);
        store.setLastPaymentMethod(state.sheetPayment);
        state.selectedMonth = payload.date.slice(0, 7);
        const targetPrefix =
          payload.ledger && payload.ledger !== state.activeLedger ? `至「${payload.ledger}」` : '';
        triggerHaptic('success');
        showToast(`已記一筆${targetPrefix}「${displayLabel} · ${amtText}」`);
      }
    } catch (err) {
      els.editError.hidden = false;
      els.editError.textContent = err.message || '儲存失敗';
      return;
    } finally {
      isSubmittingEditor = false;
    }

    if (canKeepOpen) {
      calc.clear();
      if (els.editMerchant) els.editMerchant.value = '';
      state.sheetNote = '';
      if (els.editNote) els.editNote.value = '';
      state.sheetCategoryTouched = false;
      state.sheetPaymentTouched = false;
      state.sheetCategoryByType = {
        [TX_TYPE.expense]: store.getLastCategory(TX_TYPE.expense),
        [TX_TYPE.income]: store.getLastCategory(TX_TYPE.income),
      };
      state.sheetCategoryTouchedByType = {
        [TX_TYPE.expense]: false,
        [TX_TYPE.income]: false,
      };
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
    void submitEditorTransaction({ keepOpen: false });
  });

  if (els.editSaveMoreBtn) {
    els.editSaveMoreBtn.addEventListener('click', () => {
      void submitEditorTransaction({ keepOpen: true });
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
        void submitEditorTransaction({ keepOpen: true });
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
  els.editRevertBtn.addEventListener('click', async () => {
    if (!state.editingTx) return;
    const confirmed = await openConfirmDialog({
      title: '還原這筆修改？',
      message: '將捨棄尚未同步的本機修改，還原為雲端紀錄。確定要還原嗎？',
      confirmLabel: '還原',
      danger: true,
    });
    if (!confirmed || !state.editingTx) return;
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

  function closeInstallmentModal() {
    if (!els.installmentModal) return;
    els.installmentModal.hidden = true;
    if (els.installmentError) els.installmentError.hidden = true;
  }

  function renderInstallmentPreview() {
    if (!els.installmentModal || !els.installmentPreview) return;
    const totalAmt = Math.max(0, calc.getValue());
    if (els.installmentTotalLabel) {
      els.installmentTotalLabel.textContent = `NT$ ${formatCurrency(totalAmt)}`;
    }
    const rawPeriods = Math.trunc(Number(els.installmentPeriodsInput?.value) || 0);
    if (els.installmentChips) {
      for (const chip of els.installmentChips.querySelectorAll('[data-inst-periods]')) {
        chip.classList.toggle('is-active', Number(chip.dataset.instPeriods) === rawPeriods);
      }
    }
    if (els.installmentError) els.installmentError.hidden = true;
    try {
      const payloads = buildInstallmentPayloads(
        {
          date: state.sheetDate,
          type: state.sheetType,
          merchant: els.editMerchant ? els.editMerchant.value : '',
          category: state.sheetCategory,
          amount: totalAmt,
          paymentMethod: state.sheetPayment,
          note: state.sheetNote,
          ledger: state.sheetLedger,
        },
        { periods: rawPeriods, startDate: state.sheetDate },
      );
      const first = payloads[0];
      const rest = payloads[1] || first;
      const last = payloads[payloads.length - 1];
      const amtDesc =
        first.amount === rest.amount
          ? `每期 <strong>NT$ ${formatCurrency(first.amount)}</strong>`
          : `首期 <strong>NT$ ${formatCurrency(first.amount)}</strong>，第 2–${payloads.length} 期每期 <strong>NT$ ${formatCurrency(rest.amount)}</strong>`;
      els.installmentPreview.replaceChildren();
      const line1 = createEl('div', '');
      line1.innerHTML = `將展開 <strong>${payloads.length} 筆</strong>獨立支出：${amtDesc}`;
      const line2 = createEl(
        'div',
        '',
        `期間：${first.date} ～ ${last.date}（自動標記「分期 1/${payloads.length}」…）`,
      );
      els.installmentPreview.append(line1, line2);
      if (els.installmentApplyBtn) els.installmentApplyBtn.disabled = false;
    } catch (err) {
      els.installmentPreview.textContent = err.message || '請確認總金額與分期期數';
      if (els.installmentApplyBtn) els.installmentApplyBtn.disabled = true;
    }
  }

  function openInstallmentModal() {
    if (!els.installmentModal || state.editingTx || state.sheetType !== TX_TYPE.expense) return;
    if (calc.hasOperator()) {
      calc.evaluate();
      renderCalcAndBudgetHint();
    }
    const amt = calc.getValue();
    if (amt < 2) {
      els.editError.hidden = false;
      els.editError.textContent = '請先輸入大於或等於 2 的消費總額再使用分期展開';
      triggerHaptic('warning');
      return;
    }
    els.editError.hidden = true;
    if (els.installmentPeriodsInput) els.installmentPeriodsInput.value = '3';
    els.installmentModal.hidden = false;
    renderInstallmentPreview();
  }

  if (els.editInstallmentBtn) {
    els.editInstallmentBtn.addEventListener('click', openInstallmentModal);
  }
  if (els.installmentCancelBtn) {
    els.installmentCancelBtn.addEventListener('click', closeInstallmentModal);
  }
  if (els.installmentModal) {
    els.installmentModal.addEventListener('click', (e) => {
      if (e.target === els.installmentModal) closeInstallmentModal();
    });
  }
  if (els.installmentChips && els.installmentPeriodsInput) {
    els.installmentChips.addEventListener('click', (e) => {
      const chip = e.target?.closest?.('[data-inst-periods]');
      if (!chip) return;
      els.installmentPeriodsInput.value = chip.dataset.instPeriods || '3';
      triggerHaptic('selection');
      renderInstallmentPreview();
    });
  }
  if (els.installmentPeriodsInput) {
    els.installmentPeriodsInput.addEventListener('input', renderInstallmentPreview);
  }
  if (els.installmentApplyBtn) {
    els.installmentApplyBtn.addEventListener('click', () => {
      if (els.installmentError) els.installmentError.hidden = true;
      const rawPeriods = Math.trunc(Number(els.installmentPeriodsInput?.value) || 0);
      try {
        const payloads = buildInstallmentPayloads(
          {
            date: state.sheetDate,
            type: TX_TYPE.expense,
            merchant: els.editMerchant ? els.editMerchant.value : '',
            category: state.sheetCategory,
            amount: calc.getValue(),
            paymentMethod: state.sheetPayment,
            note: state.sheetNote,
            ledger: state.sheetLedger,
          },
          { periods: rawPeriods, startDate: state.sheetDate },
        );
        store.addTransactionsBatch(payloads);
        closeInstallmentModal();
        closeEditSheet({ skipDraftUndo: true });
        renderAll();
        triggerHaptic('success');
        showToast(`已展開建立 ${payloads.length} 期分期支出（首期 NT$ ${formatCurrency(payloads[0].amount)}）`);
        void runBackgroundSync();
      } catch (err) {
        if (els.installmentError) {
          els.installmentError.textContent = err.message || '無法展開分期支出';
          els.installmentError.hidden = false;
        }
      }
    });
  }

  if (els.editToRecurringBtn) {
    els.editToRecurringBtn.addEventListener('click', () => {
      if (!state.editingTx) return;
      if (calc.hasOperator()) {
        calc.evaluate();
        renderCalcAndBudgetHint();
      }
      const prefillFromTx = {
        date: state.sheetDate || state.editingTx.date || formatLocalDate(new Date()),
        type: state.sheetType,
        category: state.sheetCategory,
        amount: calc.getValue() > 0 ? calc.getValue() : Number(state.editingTx.amount) || 0,
        paymentMethod: state.sheetPayment,
        ledger: state.sheetLedger,
        merchant: els.editMerchant ? els.editMerchant.value : state.editingTx.merchant || '',
        note: state.sheetNote,
      };
      closeEditSheet({ skipDraftUndo: true });
      openRecurringModal(null, { prefillFromTx });
      triggerHaptic('selection');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (els.confirmModal && !els.confirmModal.hidden) resolveConfirmDialog(false);
      else if (els.installmentModal && !els.installmentModal.hidden) closeInstallmentModal();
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
      return;
    }

    if (!els.editModal || els.editModal.hidden) return;
    if (
      (els.confirmModal && !els.confirmModal.hidden) ||
      (els.installmentModal && !els.installmentModal.hidden) ||
      (catVisModal && !catVisModal.hidden) ||
      (els.noteModal && !els.noteModal.hidden) ||
      (els.dateModal && !els.dateModal.hidden) ||
      (els.quickTemplatesBackdrop && !els.quickTemplatesBackdrop.hidden) ||
      state.sheetLedgerMenuOpen
    ) {
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const targetTag = String(e.target?.tagName || '').toUpperCase();
    if (
      targetTag === 'INPUT' ||
      targetTag === 'TEXTAREA' ||
      targetTag === 'SELECT' ||
      Boolean(e.target?.isContentEditable)
    ) {
      return;
    }

    let handled = false;
    if (/^[0-9]$/.test(e.key)) {
      calc.pressDigit(e.key);
      handled = true;
    } else if (e.key === '.') {
      calc.pressDecimal();
      handled = true;
    } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
      calc.pressOperator(e.key);
      handled = true;
    } else if (e.key === '=') {
      calc.evaluate();
      handled = true;
    } else if (e.key === 'Backspace') {
      calc.backspace();
      handled = true;
    } else if (e.key === 'Delete') {
      calc.clear();
      handled = true;
    } else if (e.key === 'Enter') {
      if (calc.hasOperator()) {
        calc.evaluate();
      } else {
        void submitEditorTransaction({ keepOpen: false });
      }
      handled = true;
    }
    if (handled) {
      e.preventDefault();
      els.editError.hidden = true;
      renderCalcAndBudgetHint();
    }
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
          const startDate = state.recurringPrefillStartDate
            ? state.recurringPrefillStartDate
            : includeCurrent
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

  function makeStageDepthInterpolator(modalEl) {
    return (dismissRatio) => {
      const otherOpen = [els.editModal, els.settingsModal, els.queueModal, els.searchModal].some(
        (m) => m && m !== modalEl && !m.hidden,
      );
      if (otherOpen) return;
      interpolateStageDepth(dismissRatio);
    };
  }

  attachSheetDrag(
    els.editSheetGrab,
    els.editSheetPanel,
    closeEditSheet,
    makeStageDepthInterpolator(els.editModal),
    {
      fullPanel: true,
      ignoreSelector: '#sheet-ledger-menu, #calc-keypad, .merchant-chips, .pill-row, .sheet-cat-grid',
    },
  );
  attachSheetDrag(
    els.settingsSheetGrab,
    els.settingsSheetPanel,
    closeSettingsSheet,
    makeStageDepthInterpolator(els.settingsModal),
    { fullPanel: true, ignoreSelector: '.catalog-drag-handle' },
  );
  if (els.queueSheetGrab && els.queueSheetPanel) {
    attachSheetDrag(
      els.queueSheetGrab,
      els.queueSheetPanel,
      closeQueueSheet,
      makeStageDepthInterpolator(els.queueModal),
      { fullPanel: true },
    );
  }
  if (els.searchSheetGrab && els.searchSheetPanel) {
    attachSheetDrag(
      els.searchSheetGrab,
      els.searchSheetPanel,
      closeSearchSheet,
      makeStageDepthInterpolator(els.searchModal),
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
        state.searchLimit = 40;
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
      state.analyticsLimit = (Number(state.analyticsLimit) || 25) + 50;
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

  let swallowOutsideGesture = false;
  let swallowResetTimer = 0;
  let outsideLedgerShieldAttached = false;

  function armOutsideGestureShield() {
    swallowOutsideGesture = true;
    syncOutsideLedgerShield();
    window.clearTimeout(swallowResetTimer);
    swallowResetTimer = window.setTimeout(() => {
      disarmOutsideGestureShield();
    }, 450);
  }

  function disarmOutsideGestureShield() {
    swallowOutsideGesture = false;
    window.clearTimeout(swallowResetTimer);
    swallowResetTimer = 0;
    syncOutsideLedgerShield();
  }

  function isOutsideOpenLedgerMenu(target) {
    if (
      state.sheetLedgerMenuOpen &&
      !target?.closest?.('#sheet-ledger-dropdown')
    ) {
      return 'sheet';
    }
    if (
      state.ledgerPopoverOpen &&
      !target?.closest?.('.ledger-switcher-wrap, #compact-ledger-btn, #ledger-popover')
    ) {
      return 'header';
    }
    return null;
  }

  function consumeEvent(e) {
    e.preventDefault();
    if (typeof e.stopImmediatePropagation === 'function') {
      e.stopImmediatePropagation();
    }
    e.stopPropagation();
  }

  function handleOutsideLedgerStart(e) {
    if (swallowOutsideGesture) {
      consumeEvent(e);
      return;
    }
    const outsideKind = isOutsideOpenLedgerMenu(e.target);
    if (outsideKind === 'sheet') {
      closeSheetLedgerMenu();
      consumeEvent(e);
      armOutsideGestureShield();
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      return;
    }
    if (outsideKind === 'header') {
      closeLedgerPopover();
      consumeEvent(e);
      armOutsideGestureShield();
    }
  }

  function handleOutsideLedgerEnd(e) {
    if (!swallowOutsideGesture) return;
    consumeEvent(e);
    if (e.type !== 'contextmenu') {
      window.clearTimeout(swallowResetTimer);
      swallowResetTimer = window.setTimeout(disarmOutsideGestureShield, 80);
    }
  }

  function handleOutsideLedgerFocusIn(e) {
    if (!swallowOutsideGesture) return;
    consumeEvent(e);
    if (e.target && typeof e.target.blur === 'function') {
      e.target.blur();
    }
  }

  function handleOutsideLedgerClick(e) {
    if (swallowOutsideGesture) {
      disarmOutsideGestureShield();
      consumeEvent(e);
      return;
    }
    const outsideKind = isOutsideOpenLedgerMenu(e.target);
    if (outsideKind === 'sheet') {
      closeSheetLedgerMenu();
      consumeEvent(e);
    } else if (outsideKind === 'header') {
      closeLedgerPopover();
      consumeEvent(e);
    }
  }

  function syncOutsideLedgerShield() {
    const needShield = Boolean(
      state.ledgerPopoverOpen || state.sheetLedgerMenuOpen || swallowOutsideGesture,
    );
    if (needShield === outsideLedgerShieldAttached) return;
    outsideLedgerShieldAttached = needShield;
    const method = needShield ? 'addEventListener' : 'removeEventListener';
    for (const evtName of ['touchstart', 'pointerdown', 'mousedown']) {
      document[method](evtName, handleOutsideLedgerStart, { capture: true, passive: false });
    }
    for (const evtName of ['touchend', 'pointerup', 'mouseup', 'contextmenu']) {
      document[method](evtName, handleOutsideLedgerEnd, { capture: true, passive: false });
    }
    document[method]('focusin', handleOutsideLedgerFocusIn, true);
    document[method]('click', handleOutsideLedgerClick, true);
  }

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (state.sheetLedgerMenuOpen || state.ledgerPopoverOpen || swallowOutsideGesture) return;
      if (!document.querySelector('.tx-swipe-wrap.is-open')) return;
      if (e.target?.closest?.('.tx-swipe-wrap.is-open')) return;
      closeAllOpenSwipeRows();
    },
    { passive: true },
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

  /* ===== F2: Filtered List Copy / CSV & #Tag Settle / Replace ===== */
  async function copyTextToClipboard(text) {
    const content = String(text || '');
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(content);
        return true;
      } catch {
        // Fallback to textarea copy below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = content;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  async function confirmPrivacyMaskExportIfNeeded(transactions, actionLabel) {
    const rows = Array.isArray(transactions) ? transactions : [];
    const hasExpense = rows.some((tx) => tx && tx.type !== TX_TYPE.income);
    const hasIncome = rows.some((tx) => tx && tx.type === TX_TYPE.income);
    const maskedAffected =
      (hasExpense && state.privacy.hideExpense) || (hasIncome && state.privacy.hideIncome);
    if (!maskedAffected) return true;
    return openConfirmDialog({
      title: `目前為金額隱藏模式`,
      message: `確定要${actionLabel}實際金額嗎？（不會輸出 **** 遮罩）`,
      confirmLabel: actionLabel,
      danger: false,
    });
  }

  function sanitizeExportFilenamePart(raw) {
    return (
      String(raw || 'filtered')
        .replace(/[\\/:*?"<>|#\s]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'filtered'
    );
  }

  async function handleCopyFilteredList({ title = '', transactions = [], truncated = false } = {}) {
    const rows = Array.isArray(transactions) ? transactions.filter(Boolean) : [];
    if (rows.length === 0) {
      showToast('目前沒有可複製的紀錄');
      return;
    }
    const ok = await confirmPrivacyMaskExportIfNeeded(rows, '複製');
    if (!ok) return;
    const text = formatFilteredTransactionsForShare(rows, { title, truncated });
    const copied = await copyTextToClipboard(text);
    if (!copied) {
      showToast('複製失敗，請改用匯出 CSV');
      return;
    }
    triggerHaptic('success');
    const note = truncated ? '（僅含目前已載入）' : '';
    showToast(`已複製 ${rows.length} 筆清單${note}`);
  }

  async function handleExportFilteredCsv({ filenameBase = 'filtered', transactions = [], truncated = false } = {}) {
    const rows = Array.isArray(transactions) ? transactions.filter(Boolean) : [];
    if (rows.length === 0) {
      showToast('目前沒有可匯出的紀錄');
      return;
    }
    const ok = await confirmPrivacyMaskExportIfNeeded(rows, '匯出');
    if (!ok) return;
    const csv = formatTransactionsToCsv(rows);
    const safePart = sanitizeExportFilenamePart(filenameBase);
    triggerFileDownload(`SheetFlow-${safePart}.csv`, csv, 'text/csv;charset=utf-8;');
    triggerHaptic('success');
    const note = truncated ? '（僅含目前已載入）' : '';
    showToast(`已匯出 ${rows.length} 筆 CSV${note}`);
  }

  let activeTagSettleCtx = null;

  function renderTagSettlePillGroup(container, items, selectedValue, onSelect) {
    if (!container) return;
    container.replaceChildren();
    for (const item of items) {
      const btn = createEl('button', `ios-pill${item === selectedValue ? ' is-active' : ''}`, item);
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(item === selectedValue));
      btn.addEventListener('click', () => onSelect(item));
      container.appendChild(btn);
    }
  }

  function renderTagSettleIncomeOptions() {
    if (!activeTagSettleCtx) return;
    const catalogs = store.getCatalogs();
    const incCats = catalogs.incomeCategories.length > 0 ? catalogs.incomeCategories : INCOME_CATEGORIES;
    if (!incCats.includes(activeTagSettleCtx.incomeCategory)) {
      activeTagSettleCtx.incomeCategory = incCats.includes('其他') ? '其他' : incCats[0];
    }
    const pays = catalogs.paymentMethods.length > 0 ? catalogs.paymentMethods : PAYMENT_METHODS;
    if (!pays.includes(activeTagSettleCtx.incomePayment)) {
      activeTagSettleCtx.incomePayment = pays[0];
    }
    const ledgers = catalogs.ledgers.length > 0 ? catalogs.ledgers : [MASTER_LEDGER_NAME];
    if (!ledgers.includes(activeTagSettleCtx.incomeLedger)) {
      activeTagSettleCtx.incomeLedger = MASTER_LEDGER_NAME;
    }
    renderTagSettlePillGroup(
      els.tagSettleIncomeCats,
      incCats,
      activeTagSettleCtx.incomeCategory,
      (val) => {
        if (!activeTagSettleCtx) return;
        activeTagSettleCtx.incomeCategory = val;
        renderTagSettleIncomeOptions();
      },
    );
    renderTagSettlePillGroup(
      els.tagSettleIncomePayments,
      pays,
      activeTagSettleCtx.incomePayment,
      (val) => {
        if (!activeTagSettleCtx) return;
        activeTagSettleCtx.incomePayment = val;
        renderTagSettleIncomeOptions();
      },
    );
    if (els.tagSettleIncomeLedgerWrap) {
      els.tagSettleIncomeLedgerWrap.hidden = ledgers.length <= 1;
    }
    renderTagSettlePillGroup(
      els.tagSettleIncomeLedgers,
      ledgers,
      activeTagSettleCtx.incomeLedger,
      (val) => {
        if (!activeTagSettleCtx) return;
        activeTagSettleCtx.incomeLedger = val;
        renderTagSettleIncomeOptions();
      },
    );
  }

  function closeTagSettleModal() {
    if (!els.tagSettleModal || els.tagSettleModal.hidden) return;
    els.tagSettleModal.hidden = true;
    if (els.tagSettlePanel) els.tagSettlePanel.style.transform = '';
    activeTagSettleCtx = null;
    if (
      els.settingsModal.hidden &&
      els.editModal.hidden &&
      (!els.searchModal || els.searchModal.hidden) &&
      (!els.queueModal || els.queueModal.hidden)
    ) {
      setStageDepth(false);
    }
  }

  function openTagSettleModal({ sourceTag, transactions = [], source = 'analytics', truncated = false } = {}) {
    if (!els.tagSettleModal) return;
    const cleanSource = extractSingleFilterTag(sourceTag);
    const rows = Array.isArray(transactions) ? transactions.filter(Boolean) : [];
    if (!cleanSource || rows.length === 0) return;

    let totalExpense = 0;
    let totalIncome = 0;
    for (const tx of rows) {
      const amt = Math.max(0, Math.round(Number(tx.amount) || 0));
      if (tx.type === TX_TYPE.income) totalIncome += amt;
      else totalExpense += amt;
    }
    const defaultTarget = resolveDefaultSettleTargetTag(cleanSource);
    const catalogs = store.getCatalogs();
    const defaultCat = catalogs.incomeCategories.includes('其他')
      ? '其他'
      : catalogs.incomeCategories[0] || INCOME_CATEGORIES[0];
    const lastPay = store.getLastPaymentMethod();
    const defaultPay = catalogs.paymentMethods.includes(lastPay)
      ? lastPay
      : catalogs.paymentMethods[0] || PAYMENT_METHODS[0];

    activeTagSettleCtx = {
      sourceTag: cleanSource,
      transactions: rows.slice(),
      source,
      truncated: Boolean(truncated),
      incomeCategory: defaultCat,
      incomePayment: defaultPay,
      incomeLedger: state.activeLedger,
    };

    if (els.tagSettleTitle) {
      els.tagSettleTitle.textContent = `${cleanSource} 結清／換標籤`;
    }
    if (els.tagSettleSummary) {
      const parts = [`共 ${rows.length} 筆`];
      if (totalExpense > 0) parts.push(`支出 ${formatExpenseAmount(totalExpense)}`);
      if (totalIncome > 0) parts.push(`收入 ${formatIncomeAmount(totalIncome)}`);
      els.tagSettleSummary.textContent = `${cleanSource} · ${parts.join(' · ')}`;
    }
    if (els.tagSettleTruncatedWarn) {
      els.tagSettleTruncatedWarn.hidden = !truncated;
    }
    if (els.tagSettleTargetInput) {
      els.tagSettleTargetInput.value = defaultTarget;
    }
    if (els.tagSettleIncomeToggle) {
      els.tagSettleIncomeToggle.checked = false;
    }
    if (els.tagSettleIncomeFields) {
      els.tagSettleIncomeFields.hidden = true;
    }
    if (els.tagSettleIncomeDate) {
      els.tagSettleIncomeDate.value = formatLocalDate(new Date());
    }
    if (els.tagSettleIncomeAmount) {
      els.tagSettleIncomeAmount.value = totalExpense > 0 ? String(totalExpense) : '';
    }
    if (els.tagSettleIncomeNote) {
      const baseNoteTag = defaultTarget || '';
      els.tagSettleIncomeNote.value = `${cleanSource.slice(1)}結清（${rows.length} 筆）${baseNoteTag ? ` ${baseNoteTag}` : ''}`;
    }
    if (els.tagSettleError) {
      els.tagSettleError.hidden = true;
      els.tagSettleError.textContent = '';
    }
    if (els.tagSettleQuickChips) {
      for (const btn of els.tagSettleQuickChips.querySelectorAll('[data-settle-chip]')) {
        btn.classList.toggle('is-active', btn.dataset.settleChip === defaultTarget);
      }
    }
    renderTagSettleIncomeOptions();
    if (els.tagSettlePanel) els.tagSettlePanel.style.transform = '';
    els.tagSettleModal.hidden = false;
    setStageDepth(true);
  }

  function bindTagSettleModal() {
    if (!els.tagSettleModal) return;
    const syncQuickChipActive = () => {
      if (!els.tagSettleQuickChips || !els.tagSettleTargetInput) return;
      const val = els.tagSettleTargetInput.value.trim();
      const normalized = val ? `#${val.replace(/^#*/, '')}` : '';
      for (const btn of els.tagSettleQuickChips.querySelectorAll('[data-settle-chip]')) {
        btn.classList.toggle('is-active', btn.dataset.settleChip === normalized);
      }
    };
    const showSettleError = (msg) => {
      if (!els.tagSettleError) return;
      els.tagSettleError.hidden = !msg;
      els.tagSettleError.textContent = msg || '';
    };

    els.tagSettleCancelBtn?.addEventListener('click', () => closeTagSettleModal());
    els.tagSettleModal.addEventListener('click', (e) => {
      if (e.target === els.tagSettleModal) closeTagSettleModal();
    });
    if (els.tagSettleQuickChips && els.tagSettleTargetInput) {
      els.tagSettleQuickChips.addEventListener('click', (e) => {
        const chip = e.target?.closest?.('[data-settle-chip]');
        if (!chip) return;
        els.tagSettleTargetInput.value = chip.dataset.settleChip || '';
        syncQuickChipActive();
        showSettleError('');
        if (activeTagSettleCtx && els.tagSettleIncomeNote) {
          const tVal = els.tagSettleTargetInput.value.trim();
          const tNorm = tVal ? `#${tVal.replace(/^#*/, '')}` : '';
          els.tagSettleIncomeNote.value = `${activeTagSettleCtx.sourceTag.slice(1)}結清（${activeTagSettleCtx.transactions.length} 筆）${tNorm ? ` ${tNorm}` : ''}`;
        }
      });
    }
    els.tagSettleTargetInput?.addEventListener('input', () => {
      syncQuickChipActive();
      showSettleError('');
    });
    els.tagSettleIncomeToggle?.addEventListener('change', () => {
      if (els.tagSettleIncomeFields) {
        els.tagSettleIncomeFields.hidden = !els.tagSettleIncomeToggle.checked;
      }
      showSettleError('');
    });
    els.tagSettleApplyBtn?.addEventListener('click', () => {
      if (!activeTagSettleCtx) return;
      const { sourceTag, transactions, source, incomeCategory, incomePayment, incomeLedger } =
        activeTagSettleCtx;
      const rawTarget = String(els.tagSettleTargetInput?.value || '').trim();
      let normalizedTarget = '';
      if (rawTarget) {
        const stripped = rawTarget.replace(/^#*/, '');
        normalizedTarget = extractSingleFilterTag(`#${stripped}`);
        if (!normalizedTarget) {
          showSettleError('目標標籤不可包含空白或標點符號');
          return;
        }
        if (normalizedTarget === sourceTag) {
          showSettleError('目標標籤不可與原標籤相同');
          return;
        }
      }

      const shouldAddIncome = Boolean(els.tagSettleIncomeToggle?.checked);
      let incomePayload = null;
      if (shouldAddIncome) {
        const amt = Math.round(Number(els.tagSettleIncomeAmount?.value) || 0);
        const dateStr = String(els.tagSettleIncomeDate?.value || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          showSettleError('請選擇有效的入帳日期');
          return;
        }
        if (!Number.isFinite(amt) || amt <= 0) {
          showSettleError('請輸入大於 0 的入帳金額');
          return;
        }
        incomePayload = {
          date: dateStr,
          type: TX_TYPE.income,
          category: incomeCategory,
          amount: amt,
          paymentMethod: incomePayment,
          merchant: '',
          note: String(els.tagSettleIncomeNote?.value || '').trim().slice(0, 200),
          ledger: incomeLedger || state.activeLedger,
        };
      }

      const editEntries = [];
      for (const tx of transactions) {
        const nextNote = replaceNoteTag(tx.note, sourceTag, normalizedTarget);
        if (nextNote === String(tx.note || '')) continue;
        editEntries.push({
          id: tx.id,
          remoteTx: tx.syncStatus === SYNC_STATUS.synced ? tx : null,
          fields: {
            date: tx.date,
            type: tx.type,
            category: tx.category,
            amount: tx.amount,
            paymentMethod: tx.paymentMethod,
            merchant: tx.merchant || '',
            note: nextNote,
            ledger: tx.ledger || MASTER_LEDGER_NAME,
          },
        });
      }
      const batchRes = store.queueBatchEdits(editEntries);
      const updatedCount = batchRes.updated;
      const skippedCount = batchRes.skipped.length;

      if (incomePayload) {
        try {
          store.addTransaction(incomePayload);
        } catch (err) {
          showSettleError(err.message || '新增對應收入失敗');
          return;
        }
      }

      closeTagSettleModal();
      if (source === 'analytics') {
        state.analyticsSelectedTag = null;
      }
      renderAll();
      if (els.searchModal && !els.searchModal.hidden) {
        renderSearchResults();
      }
      triggerHaptic('success');
      const actionDesc = normalizedTarget
        ? `${sourceTag} → ${normalizedTarget}`
        : `移除 ${sourceTag}`;
      const incomeSuffix = incomePayload ? '，並已新增對應收入' : '';
      const skipSuffix = skippedCount > 0 ? `（略過 ${skippedCount} 筆）` : '';
      showToast(`已更新 ${updatedCount} 筆（${actionDesc}）${incomeSuffix}${skipSuffix}`);
      void runBackgroundSync();
    });
  }
  bindTagSettleModal();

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
        btn.appendChild(createCategoryBadgeEl(cat, 26, 7, catalogs.categoryVisuals));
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
      const editEntries = meta.items.map((tx) => ({
        id: tx.id,
        remoteTx: tx.syncStatus === SYNC_STATUS.synced ? tx : null,
        fields: {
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
        },
      }));
      store.queueBatchEdits(editEntries);
      closeBatchPickerModal();
      exitBatchMode();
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
      flushPendingDeleteNow();
      const holdUntil = Date.now() + 4500;
      const cloudRowsById = new Map();
      if (Array.isArray(state.searchCloudRows)) {
        for (const r of state.searchCloudRows) {
          if (r && r.id) cloudRowsById.set(r.id, r);
        }
      }
      const deleteEntries = meta.items.map((tx) => ({
        id: tx.id,
        remoteTx: tx.syncStatus === SYNC_STATUS.synced ? tx : null,
      }));
      const batchRes = store.queueBatchDeletes(deleteEntries, { holdUntil });
      const undoRecords = [];
      const removedCloudIds = new Set();
      let shouldSync = false;
      for (const res of batchRes.results) {
        if (res.coalesced === 'noop') continue;
        if (res.coalesced !== 'discarded' || String(res.id).startsWith('rec_')) {
          shouldSync = true;
        }
        const removedCloudRow = cloudRowsById.get(res.id) || null;
        if (removedCloudRow) removedCloudIds.add(res.id);
        undoRecords.push({
          id: res.id,
          prevQueueItem: res.prevQueueItem || null,
          removedCloudRow,
        });
      }
      if (removedCloudIds.size > 0 && Array.isArray(state.searchCloudRows)) {
        state.searchCloudRows = state.searchCloudRows.filter((r) => !removedCloudIds.has(r.id));
      }
      if (undoRecords.length === 0) return;
      exitBatchMode();
      triggerHaptic('warning');
      const queuedIds = undoRecords.map((rec) => rec.id);
      const flushTimer = window.setTimeout(() => {
        state.pendingDeleteFlush = null;
        if (typeof store.releaseQueueHold === 'function') {
          store.releaseQueueHold(queuedIds);
        }
        if (shouldSync) void runBackgroundSync();
      }, 4000);
      state.pendingDeleteFlush = { ids: queuedIds, timer: flushTimer, shouldSync };
      showToast(`已刪除 ${undoRecords.length} 筆紀錄`, () => {
        window.clearTimeout(flushTimer);
        state.pendingDeleteFlush = null;
        const restoredCloudRows = [];
        for (const rec of undoRecords) {
          if (rec.removedCloudRow) restoredCloudRows.push(rec.removedCloudRow);
          if (rec.prevQueueItem) {
            store.restoreQueueItem(rec.prevQueueItem);
          } else {
            store.discardQueueItem(rec.id);
          }
        }
        if (restoredCloudRows.length > 0 && Array.isArray(state.searchCloudRows)) {
          state.searchCloudRows = [...state.searchCloudRows, ...restoredCloudRows];
        }
        renderAll();
      });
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
      renderAll();
      showToast(`已同步至 ${formatMonthPillLabel(nextMonth)} 起；若本月也要套用請按右上角儲存`);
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
  if (els.batchPickerGrab && els.batchPickerPanel) {
    attachSheetDrag(
      els.batchPickerGrab,
      els.batchPickerPanel,
      closeBatchPickerModal,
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

  let swUpdateReady = false;
  function syncSwUpdateIndicator(ready) {
    swUpdateReady = Boolean(ready);
    if (els.settingsUpdateDot) els.settingsUpdateDot.hidden = !swUpdateReady;
    if (els.checkUpdateBtn && !els.checkUpdateBtn.disabled) {
      els.checkUpdateBtn.classList.toggle('is-update-ready', swUpdateReady);
      els.checkUpdateBtn.textContent = swUpdateReady ? '套用新版並重新載入' : '檢查更新';
    }
  }

  const swUpdater = initServiceWorker({ onUpdateAvailable: syncSwUpdateIndicator });

  function buildShortcutTemplateUrl() {
    if (typeof window === 'undefined' || !window.location) {
      return './?action=add&amount=120&merchant=星巴克&payment=信用卡';
    }
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?action=add&amount=[金額]&merchant=[店家]&payment=信用卡`;
  }

  if (els.shortcutUrlPreview) {
    els.shortcutUrlPreview.textContent = buildShortcutTemplateUrl();
  }
  if (els.copyShortcutUrlBtn) {
    els.copyShortcutUrlBtn.addEventListener('click', async () => {
      const tplUrl = buildShortcutTemplateUrl();
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(tplUrl);
        } else {
          throw new Error('no clipboard');
        }
        triggerHaptic('success');
        showToast('已複製 Apple Pay 捷徑範本網址');
      } catch {
        showToast('請長按上方範本網址手動複製');
      }
    });
  }

  let lastAutoWakeSyncAt = 0;
  let wasOfflineEvent = false;
  function maybeRunAutoWakeSync({ force = false } = {}) {
    const now = Date.now();
    if (!force && now - lastAutoWakeSyncAt < 15000) return;
    lastAutoWakeSyncAt = now;
    void swUpdater.checkForUpdate({ applyImmediately: false });
    void runBackgroundSync();
  }

  window.addEventListener('online', () => {
    bgRetryAttempt = 0;
    cancelBgRetry();
    const force = wasOfflineEvent;
    wasOfflineEvent = false;
    renderAll();
    maybeRunAutoWakeSync({ force });
  });
  window.addEventListener('offline', () => {
    wasOfflineEvent = true;
    renderAll();
  });
  window.addEventListener('pagehide', () => {
    flushPendingDeleteNow();
    flushPendingTemplateNow();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      maybeRunAutoWakeSync();
    }
  });
  window.addEventListener('storage', (e) => {
    const watched = [
      STORAGE_KEYS.queue,
      STORAGE_KEYS.remoteCache,
      STORAGE_KEYS.catalogs,
      STORAGE_KEYS.prefs,
      STORAGE_KEYS.renames,
    ];
    if (e.key && !watched.includes(e.key)) return;
    pruneSyncedYearsFromCache();
    if (!e.key || e.key === STORAGE_KEYS.prefs) {
      applyTheme(store.getTheme(), { persist: false, rerender: false });
      state.privacy = store.getPrivacyPrefs();
    }
    renderAll();
    if (!els.editModal.hidden) renderEditorSheet();
    if (!els.settingsModal.hidden) renderCatalogManager();
  });
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

  if (els.checkUpdateBtn) {
    els.checkUpdateBtn.addEventListener('click', async () => {
      els.checkUpdateBtn.disabled = true;
      els.checkUpdateBtn.textContent = swUpdateReady ? '套用更新中…' : '檢查中…';
      try {
        const res = await swUpdater.checkForUpdate({ applyImmediately: true });
        if (res.offline) {
          showToast('目前離線或無法檢查更新');
        } else if (res.updated) {
          showToast('發現新版本，正在套用更新…');
        } else if (res.pendingRetry) {
          showToast(`發現新版本 v${res.remoteVersion || ''}，請稍後再點一次或重新開啟 App 套用`);
        } else {
          syncSwUpdateIndicator(false);
          showToast(`已是最新版本（v${APP_VERSION}）`);
        }
      } finally {
        els.checkUpdateBtn.disabled = false;
        els.checkUpdateBtn.classList.toggle('is-update-ready', swUpdateReady);
        els.checkUpdateBtn.textContent = swUpdateReady ? '套用新版並重新載入' : '檢查更新';
      }
    });
  }

  let resizeRaf = 0;
  window.addEventListener('resize', () => {
    if (resizeRaf) return;
    const runResize = () => {
      resizeRaf = 0;
      refreshDropletTrackMetrics();
      if (lensRenderer) {
        lensRenderer.invalidate();
        if (getActiveTheme() === 'glass-flat') lensRenderer.warmup();
      }
      paintDroplet();
    };
    if (typeof window.requestAnimationFrame === 'function') {
      resizeRaf = window.requestAnimationFrame(runResize);
    } else {
      runResize();
    }
  });
  if (typeof window.matchMedia === 'function') {
    const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
    const onThemeChange = () => {
      if (lensRenderer) {
        lensRenderer.invalidate();
        if (getActiveTheme() === 'glass-flat') lensRenderer.warmup();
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
  if (
    lensRenderer &&
    getActiveTheme() === 'glass-flat' &&
    typeof window.requestAnimationFrame === 'function'
  ) {
    window.requestAnimationFrame(() => lensRenderer.warmup());
  }

  const deepLink = parseDeepLinkParams(window.location?.search || '');
  if (deepLink && typeof window.history?.replaceState === 'function') {
    const kept = new URLSearchParams();
    try {
      const curParams = new URLSearchParams(window.location.search || '');
      if (curParams.has('safeArea')) kept.set('safeArea', curParams.get('safeArea'));
    } catch {}
    const cleanSearch = kept.toString() ? `?${kept.toString()}` : '';
    const cleanUrl = `${window.location.pathname || ''}${cleanSearch}${window.location.hash || ''}`;
    window.history.replaceState(null, '', cleanUrl);
  }

  if (deepLink) {
    if (deepLink.action === 'add') {
      openQuickAddFromParams(deepLink);
    } else if (deepLink.action === 'templates') {
      openQuickTemplatesPopover();
    } else if (deepLink.action === 'search') {
      openSearchSheet();
      if (deepLink.query) {
        setSearchQuery(deepLink.query, { focus: true });
      }
    }
  }

  if (!deepLink && !store.hasValidConfig()) {
    openSettingsSheet();
  } else if (store.hasValidConfig() && navigator.onLine !== false) {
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
    const rawPrefs = lStorage?.getItem?.(STORAGE_KEYS.prefs) || lStorage?.getItem?.('sheetflow_prefs_v1');
    if (rawPrefs) {
      const parsed = JSON.parse(rawPrefs);
      if (parsed && typeof parsed.theme === 'string') theme = parsed.theme;
    }
    if (!theme) {
      theme = lStorage?.getItem?.('sheetflow_theme') || '';
    }
  } catch {
    theme = '';
  }
  if (theme === 'paper-light' || theme === 'light') {
    theme = 'light';
  } else if (theme === 'paper-dark' || theme === 'glass-flat' || theme === 'dark') {
    theme = 'dark';
  } else {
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
} = {}) {
  const safeToday = String(todayIso || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(safeToday) || selectedMonth !== safeToday.slice(0, 7)) {
    return '';
  }
  const [y, m, d] = safeToday.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const elapsedDays = Math.max(1, Math.min(daysInMonth, d));
  const remainingDays = Math.max(1, daysInMonth - d + 1);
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
