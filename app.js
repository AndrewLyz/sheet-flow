import { createSearchView } from './src/views/search-view.js';
import { createSettingsView } from './src/views/settings-view.js';
import { createEditorView } from './src/views/editor-view.js';

import {
  attachSheetDrag,
  closeAllOpenSwipeRows,
  renderDonutSvg,
  createDropletLensRenderer,
} from './src/views/optics-and-gestures.js';
import { createAnalyticsView } from './src/views/analytics-view.js';
import { createBudgetView } from './src/views/budget-view.js';
import { createSyncCoordinator } from './src/sync-coordinator.js';
import { createQueueView } from './src/views/queue-view.js';
import { createTemplatesView } from './src/views/templates-view.js';
import { createModalsView } from './src/views/modals-view.js';
import { createLedgerView } from './src/views/ledger-view.js';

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
  replaceNoteTag,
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

export const APP_VERSION = '0.18.0.1';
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
  getCategoryVisual,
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
  STORAGE_KEYS,
  matchesTransactionSearch,
  filterAndSummarizeSearchTransactions,
  normalizeLedgerName,
  normalizeTagName,
  parseTagsField,
  MAX_REMOTE_CACHE_MONTHS,
  pruneRemoteCache,
} from './src/domain.js';

import { createLedgerStore } from './src/store.js';
import { createSyncEngine } from './src/sync.js';
import { createGoogleAuth } from './src/google-auth.js';
import { buildSpreadsheetUrl } from './src/config/sheetSchema.js';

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
  matchesTransactionSearch,
  filterAndSummarizeSearchTransactions,
  normalizeLedgerName,
  normalizeTagName,
  parseTagsField,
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
  const googleAuth = createGoogleAuth({ store });
  const syncEngine = createSyncEngine({ store, auth: googleAuth });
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
    ledgerQuickFilter: null,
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
    sheetSubcategory: '',
    sheetTags: [],
    editorKeypadOpen: true,
    editorExpandedRow: null,
    lastAddedTxId: null,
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
    analyticsTagsCard: document.getElementById('analytics-tags-card'),
    analyticsTagsList: document.getElementById('analytics-tags-list'),
    searchResultsScroll: document.getElementById('search-results-scroll'),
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
    ledgerQuickFilterBar: document.getElementById('ledger-quick-filter-bar'),
    ledgerQuickFilterStatus: document.getElementById('ledger-quick-filter-status'),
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
    analyticsTopTxCard: document.getElementById('analytics-top-tx-card'),
    analyticsTopTxTitle: document.getElementById('analytics-top-tx-title'),
    analyticsTopTxList: document.getElementById('analytics-top-tx-list'),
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
    editSaveBtnTop: document.getElementById('edit-save-btn-top'),
    editDuplicateBtn: document.getElementById('edit-duplicate-btn'),
    editRevertBtn: document.getElementById('edit-revert-btn'),
    editDeleteBtn: document.getElementById('edit-delete-btn'),
    editForm: document.getElementById('edit-form'),
    calcDisplay: document.getElementById('calc-display'),
    calcExpandHint: document.getElementById('calc-expand-hint'),
    calcExpr: document.getElementById('calc-expr'),
    calcValue: document.getElementById('calc-value'),
    sheetCatGrid: document.getElementById('sheet-cat-grid'),
    sheetTagSection: document.getElementById('sheet-tag-section'),
    sheetTagChips: document.getElementById('sheet-tag-chips'),
    sheetTagAddRow: document.getElementById('sheet-tag-add-row'),
    sheetTagAddInput: document.getElementById('sheet-tag-add-input'),
    sheetTagAddConfirm: document.getElementById('sheet-tag-add-confirm'),
    sheetTagAddCancel: document.getElementById('sheet-tag-add-cancel'),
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
    editorBottomBar: document.getElementById('editor-bottom-bar'),
    editReopenKeypadBtn: document.getElementById('edit-reopen-keypad-btn'),
    editSaveBtnBottom: document.getElementById('edit-save-btn-bottom'),
    editSaveMoreBtnBottom: document.getElementById('edit-save-more-btn-bottom'),
    settingsModal: document.getElementById('settings-modal'),
    settingsSheetPanel: document.getElementById('settings-sheet-panel'),
    settingsSheetGrab: document.getElementById('settings-sheet-grab'),
    settingsDoneBtn: document.getElementById('settings-done-btn'),
    settingsTabSeg: document.getElementById('settings-tab-seg'),
    settingsTabBtns: Array.from(document.querySelectorAll('.settings-tab-btn')),
    settingsPagerViewport: document.getElementById('settings-pager-viewport'),
    settingsPagerTrack: document.getElementById('settings-pager-track'),
    onboardingBanner: document.getElementById('onboarding-banner'),
    googleAuthDot: document.getElementById('google-auth-dot'),
    googleAuthStatusTitle: document.getElementById('google-auth-status-title'),
    googleAuthAccountMeta: document.getElementById('google-auth-account-meta'),
    googleConnectBtn: document.getElementById('google-connect-btn'),
    recreateSheetBtn: document.getElementById('recreate-sheet-btn'),
    googleSheetActions: document.getElementById('google-sheet-actions'),
    syncSchemaBtn: document.getElementById('sync-schema-btn'),
    openSheetLink: document.getElementById('open-sheet-link'),
    googleClientIdInput: document.getElementById('google-client-id-input'),
    googleAuthProxyInput: document.getElementById('google-auth-proxy-input'),
    googleSpreadsheetIdInput: document.getElementById('google-spreadsheet-id-input'),
    saveAdvancedConfigBtn: document.getElementById('save-advanced-config-btn'),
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
    editSplitBtn: document.getElementById('edit-split-btn'),
    splitModal: document.getElementById('split-modal'),
    splitCancelBtn: document.getElementById('split-cancel-btn'),
    splitApplyBtn: document.getElementById('split-apply-btn'),
    splitModeBtns: document.getElementById('split-mode-btns'),
    splitTotalInput: document.getElementById('split-total-input'),
    splitPeopleChips: document.getElementById('split-people-chips'),
    splitPeopleInput: document.getElementById('split-people-input'),
    splitPreview: document.getElementById('split-preview'),
    splitError: document.getElementById('split-error'),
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
    catVisModal: document.getElementById('category-visual-modal'),
    catVisTitle: document.getElementById('cat-vis-title'),
    catVisPreviewBadge: document.getElementById('cat-vis-preview-badge'),
    catVisColorGrid: document.getElementById('cat-vis-color-grid'),
    catVisIconGrid: document.getElementById('cat-vis-icon-grid'),
    catVisCancelBtn: document.getElementById('cat-vis-cancel-btn'),
    catVisResetBtn: document.getElementById('cat-vis-reset-btn'),
    catVisSaveBtn: document.getElementById('cat-vis-save-btn'),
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
    if (tx.type === TX_TYPE.topup) {
      const isMasked = state.privacy.hideExpense && state.privacy.hideIncome;
      return `+NT$ ${isMasked ? MASKED_AMOUNT : formatCurrency(tx.amount)}`;
    }
    const isInc = tx.type === TX_TYPE.income;
    const isMasked = isInc ? state.privacy.hideIncome : state.privacy.hideExpense;
    return `${isInc ? '+' : '-'}NT$ ${isMasked ? MASKED_AMOUNT : formatCurrency(tx.amount)}`;
  }

  function formatTxRawAmount(type, amount) {
    return type === TX_TYPE.income ? formatIncomeAmount(amount) : formatExpenseAmount(amount);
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
    state.analyticsSelectedSubcategory = null;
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
          openEditSheet: (tx) => openEditSheet(tx),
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
  let lastHeaderCollapseKey = '';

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
    const key = `${h.largeOpacity.toFixed(3)}|${h.largeTranslateY}|${h.compactOpacity}|${h.compactTranslateY}|${h.compactScale}|${h.collapsed ? 1 : 0}|${h.curtainOpacity}`;
    if (key === lastHeaderCollapseKey) return;
    lastHeaderCollapseKey = key;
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
      const filteredTxs = ledgerView.renderQuickFilterBar(view);
      renderTxGroupList(
        els.txGroups,
        filteredTxs,
        state.ledgerQuickFilter && view.transactions.length > 0
          ? '此篩選條件目前沒有符合的明細'
          : '此月份尚無明細，點右下角「＋」開始記一筆',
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
      const filteredTxs = ledgerView.renderQuickFilterBar(view);
      updateRecordsCountLabel(view, filteredTxs);
      const ledgerEmptyText =
        state.loadingMonth === state.selectedMonth
          ? '正在載入雲端明細…'
          : state.ledgerQuickFilter && view.transactions.length > 0
          ? '此篩選條件目前沒有符合的明細'
          : store.hasValidConfig() &&
            navigator.onLine === false &&
            !(typeof store.hasCachedMonth === 'function' && store.hasCachedMonth(state.selectedMonth)) &&
            !state.syncedMonths.has(state.selectedMonth)
          ? '離線中，此月份尚未快取雲端資料'
          : '此月份尚無明細，點右下角「＋」開始記一筆';
      renderTxGroupList(
        els.txGroups,
        filteredTxs,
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
  const setEditorKeypadOpen = (...args) => editorView.setEditorKeypadOpen(...args);
  const renderSheetTagPicker = () => editorView.renderSheetTagPicker();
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
    auth: googleAuth,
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

  const syncCoordinator = createSyncCoordinator({
    store,
    syncEngine,
    auth: googleAuth,
    state,
    els,
    helpers: { computeBackoffDelayMs },
    actions: {
      showToast,
      renderAll: (...args) => renderAll(...args),
      flushPendingDeleteNow,
      flushPendingTemplateNow,
      runRecurringCheck: (...args) => runRecurringCheck(...args),
      renderRecurringManager: () => renderRecurringManager(),
      checkForAppUpdate: () => swUpdater.checkForUpdate({ applyImmediately: false }),
    },
  });
  const beginSyncActivity = () => syncCoordinator.beginSyncActivity();
  const endSyncActivity = () => syncCoordinator.endSyncActivity();
  const updateStatusIndicators = () => syncCoordinator.updateStatusIndicators();
  const pruneSyncedYearsFromCache = () => syncCoordinator.pruneSyncedYearsFromCache();
  const scheduleMonthAutoFetch = (...args) => syncCoordinator.scheduleMonthAutoFetch(...args);
  const ensureAnalyticsYearSynced = (...args) => syncCoordinator.ensureAnalyticsYearSynced(...args);
  const ensureAnalyticsYearsSynced = (...args) => syncCoordinator.ensureAnalyticsYearsSynced(...args);
  const collectCustomRangeSyncYears = (...args) => syncCoordinator.collectCustomRangeSyncYears(...args);
  const runBackgroundSync = (...args) => syncCoordinator.runBackgroundSync(...args);
  const triggerFullSync = (...args) => syncCoordinator.triggerFullSync(...args);

  const ledgerView = createLedgerView({
    store,
    auth: googleAuth,
    state,
    els,
    helpers: {
      createEl,
      createCategoryBadgeEl,
      formatExpenseAmount,
      formatIncomeAmount,
      formatTxSignedAmount,
      formatTxRawAmount,
    },
    actions: {
      closeLedgerPopover,
      openSettingsSheet,
      resetAnalyticsSelections,
      renderAll: (...args) => renderAll(...args),
      runBackgroundSync,
      openDuplicateSheet,
      openTopUpSheet: (...args) => editorView.openTopUpSheet(...args),
      confirmAndDeleteTransaction,
      openEditSheet,
      openConfirmDialog,
      flushPendingDeleteNow,
      openUntaggedTriage: () => {
        state.ledgerQuickFilter = { kind: 'tag', value: '#待分類' };
        renderAll();
      },
      onExportFilteredCsv: (opts) => handleExportFilteredCsv(opts),
      reconnectGoogle: () => {
        void handleConnectGoogle({ prompt: '' });
      },
      recreateSpreadsheet: () => {
        void handleConnectGoogle({ prompt: '', forceCreate: true });
      },
      showToast,
    },
  });
  const renderPrivacyButtons = () => ledgerView.renderPrivacyButtons();
  const renderStatusBanner = (...args) => ledgerView.renderStatusBanner(...args);
  const renderTxGroupList = (...args) => ledgerView.renderTxGroupList(...args);
  const updateRecordsCountLabel = (...args) => ledgerView.updateRecordsCountLabel(...args);
  const renderLedgerPopover = () => ledgerView.renderLedgerPopover();
  const renderLedgerPaceBadge = (...args) => ledgerView.renderLedgerPaceBadge(...args);
  const updateBatchActionBar = () => ledgerView.updateBatchActionBar();
  const closeBatchPickerModal = () => ledgerView.closeBatchPickerModal();
  const enterBatchMode = (...args) => ledgerView.enterBatchMode(...args);
  const exitBatchMode = () => ledgerView.exitBatchMode();
  const openBatchPickerModal = (...args) => ledgerView.openBatchPickerModal(...args);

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

  const queueView = createQueueView({
    store,
    state,
    els,
    helpers: { createEl, formatTxRawAmount },
    actions: {
      setStageDepth,
      closeLedgerPopover,
      closeQuickTemplatesPopover: () => closeQuickTemplatesPopover(),
      renderAll: (...args) => renderAll(...args),
      runBackgroundSync,
      triggerFullSync,
      openEditSheet,
      openConfirmDialog,
    },
  });
  const closeQueueSheet = () => queueView.closeQueueSheet();
  const renderQueueSheet = () => queueView.renderQueueSheet();
  const openQueueSheet = () => queueView.openQueueSheet();

  const templatesView = createTemplatesView({
    store,
    calc,
    state,
    els,
    helpers: {
      createEl,
      createCategoryBadgeEl,
      formatExpenseAmount,
      formatIncomeAmount,
      formatTxRawAmount,
      triggerTransientClass,
    },
    actions: {
      closeLedgerPopover,
      closeSheetLedgerMenu,
      presentEditorSheet,
      flushPendingTemplateNow,
      renderAll: (...args) => renderAll(...args),
      runBackgroundSync,
      openConfirmDialog,
      showToast,
      openCreateSheet,
      getCurrentEditorTemplateDraft,
      syncTemplateStarUi,
    },
  });
  const cancelActiveQuickTplDrag = () => templatesView.cancelActiveQuickTplDrag();
  const closeQuickTemplatesPopover = () => templatesView.closeQuickTemplatesPopover();
  const openTemplateInEditor = (...args) => templatesView.openTemplateInEditor(...args);
  const renderQuickTemplatesPopover = () => templatesView.renderQuickTemplatesPopover();
  const openQuickTemplatesPopover = () => templatesView.openQuickTemplatesPopover();

  const modalsView = createModalsView({
    store,
    syncEngine,
    calc,
    state,
    els,
    helpers: {
      createEl,
      getActiveTheme,
      formatExpenseAmount,
      formatIncomeAmount,
    },
    actions: {
      showToast,
      openConfirmDialog,
      renderCatalogAddVisualPreview,
      renderCatalogManager,
      renderAll: (...args) => renderAll(...args),
      renderEditorSheet,
      renderCalcAndBudgetHint,
      closeEditSheet,
      openRecurringModal,
      renderSearchResults,
      setStageDepth,
      runBackgroundSync,
    },
  });
  const openCategoryVisualModal = (...args) => modalsView.openCategoryVisualModal(...args);
  const closeCategoryVisualModal = () => modalsView.closeCategoryVisualModal();
  const closeInstallmentModal = () => modalsView.closeInstallmentModal();
  const openInstallmentModal = () => modalsView.openInstallmentModal();
  const handleCopyFilteredList = (...args) => modalsView.handleCopyFilteredList(...args);
  const handleExportFilteredCsv = (...args) => modalsView.handleExportFilteredCsv(...args);
  const openTagSettleModal = (...args) => modalsView.openTagSettleModal(...args);
  const closeTagSettleModal = () => modalsView.closeTagSettleModal();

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
          'button, input, a, .donut-seg, .segmented, .analytics-seg-row, .analytics-time-bars, .ledger-quick-filter-bar, .analytics-preset-row, .pill-row, .stored-value-strip',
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
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);
        if (absDy >= 8 && absDy >= absDx * 0.65) {
          aborted = true;
          active = false;
          return;
        }
        if (absDx < 22 || absDx <= absDy * 1.8) return;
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
      const dt = now - lastTime;
      if (dt >= 4) {
        const instantVx = (e.clientX - lastX) / dt;
        vx = vx * 0.6 + instantVx * 0.4;
        lastX = e.clientX;
        lastTime = now;
      }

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
    state.ledgerQuickFilter = null;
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

  /* ===== Event Wiring ===== */
  for (const btn of els.tabBtns) {
    btn.addEventListener('click', () => {
      if (state.suppressTabClick) return;
      switchTab(btn.dataset.tab);
    });
  }
  templatesView.bindEvents();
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
    if (!store.hasValidConfig()) {
      openSettingsSheet(0);
      return;
    }
    if (state.sheetMissing) {
      openSettingsSheet(0);
      return;
    }
    if (state.needsReauth || !googleAuth.hasUsableSession()) {
      void handleConnectGoogle({ prompt: 'consent', forceAuth: true });
      return;
    }
    const unsyncedCount = store.getQueue().length + store.getPendingRenames().length;
    if (unsyncedCount > 0) {
      openQueueSheet();
      return;
    }
    void triggerFullSync();
  });
  queueView.bindEvents();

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
      editorView.renderEditorRowSummaries();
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
    if (!btn) return;
    if (btn.dataset.action === 'confirm-amount') {
      if (calc.getValue() < 0) {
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
      els.editError.hidden = true;
      setEditorKeypadOpen(false);
      triggerHaptic('selection');
      return;
    }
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

  editorView.bindEditorTagAndKeypadEvents({
    onQuickSubmit: () => void submitEditorTransaction({ keepOpen: false }),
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
      subcategory: state.sheetType === TX_TYPE.topup ? '' : state.sheetSubcategory || '',
      amount,
      paymentMethod: state.sheetPayment,
      note: state.sheetNote,
      tags: parseTagsField(state.sheetTags),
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
        let removedUntagged = false;
        if (state.editCategoryExplicitlySelected) {
          if (Array.isArray(payload.tags) && payload.tags.includes('待分類')) {
            payload.tags = payload.tags.filter((t) => t !== '待分類');
            removedUntagged = true;
          }
          if (extractNoteTags(payload.note).includes('#待分類')) {
            payload.note = replaceNoteTag(payload.note, '#待分類', '');
            removedUntagged = true;
          }
        }
        store.queueEditTransaction(state.editingTx.id, payload);
        triggerHaptic('success');
        const nextMonth = String(payload.date || '').slice(0, 7);
        const untaggedSuffix = removedUntagged ? '並移除「待分類」' : '';
        if (nextMonth && nextMonth !== state.selectedMonth) {
          showToast(
            `已更新「${displayLabel} · ${amtText}」${untaggedSuffix}，並移至 ${formatMonthPillLabel(nextMonth)}`,
          );
        } else {
          showToast(`已更新「${displayLabel} · ${amtText}」${untaggedSuffix}`);
        }
      } else {
        const created = store.addTransaction(payload);
        state.lastAddedTxId = created.id;
        if (payload.type !== TX_TYPE.topup) {
          store.setLastPaymentMethod(state.sheetPayment);
        }
        state.selectedMonth = payload.date.slice(0, 7);
        const targetPrefix =
          payload.ledger && payload.ledger !== state.activeLedger ? `至「${payload.ledger}」` : '';
        triggerHaptic('success');
        showToast(
          payload.type === TX_TYPE.topup
            ? `已儲值至「${payload.paymentMethod}」+${amtText}（不計入支出）`
            : `已記一筆${targetPrefix}「${displayLabel} · ${amtText}」`,
        );
      }
    } catch (err) {
      els.editError.hidden = false;
      els.editError.textContent = err.message || '儲存失敗';
      return;
    } finally {
      isSubmittingEditor = false;
    }

    if (canKeepOpen) {
      const savedAmtLabel = formatTxRawAmount(payload.type, amount);
      calc.clear();
      if (els.editMerchant) els.editMerchant.value = '';
      state.sheetNote = '';
      state.sheetSubcategory = '';
      state.sheetTags = [];
      state.sheetTagsTouched = false;
      state.editorKeypadOpen = true;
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
      if (els.calcExpr) {
        els.calcExpr.textContent = `✓ 已存 ${savedAmtLabel}`;
        triggerTransientClass(els.calcExpr, 'is-saved-flash', 1400);
      }
      void runBackgroundSync();
      return;
    }

    const saveBtn = els.editSaveBtnBottom;
    if (saveBtn && !state.editorKeypadOpen && !prefersReducedMotion()) {
      const prevText = saveBtn.textContent;
      saveBtn.textContent = state.editingTx ? '✓ 已更新' : '✓ 已記帳';
      saveBtn.classList.add('is-saved');
      window.setTimeout(() => {
        saveBtn.classList.remove('is-saved');
        saveBtn.textContent = prevText;
      }, 220);
    }
    closeEditSheet({ preserveDraft: false, animate: true });
    renderAll();
    void runBackgroundSync();
  }

  els.editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    void submitEditorTransaction({ keepOpen: false });
  });

  els.editSaveBtnTop?.addEventListener('click', () => void submitEditorTransaction({ keepOpen: false }));
  els.editSaveBtnBottom?.addEventListener('click', () => void submitEditorTransaction({ keepOpen: false }));
  els.editSaveMoreBtn?.addEventListener('click', () => void submitEditorTransaction({ keepOpen: true }));
  els.editSaveMoreBtnBottom?.addEventListener('click', () => void submitEditorTransaction({ keepOpen: true }));

  if (els.sheetLedgerBtn) {
    els.sheetLedgerBtn.addEventListener('click', () => {
      setSheetLedgerMenuOpen(!state.sheetLedgerMenuOpen);
    });
  }

  els.editCancelBtn.addEventListener('click', () => closeEditSheet({ animate: true }));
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

  /* ===== Category Visual Customizer, Installment & Tag-Settle Modals ===== */
  if (els.confirmCancelBtn && els.confirmOkBtn && els.confirmModal) {
    els.confirmCancelBtn.addEventListener('click', () => resolveConfirmDialog(false));
    els.confirmOkBtn.addEventListener('click', () => resolveConfirmDialog(true));
    els.confirmModal.addEventListener('click', (e) => {
      if (e.target === els.confirmModal) resolveConfirmDialog(false);
    });
  }
  modalsView.bindEvents();

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (els.confirmModal && !els.confirmModal.hidden) resolveConfirmDialog(false);
      else if (els.splitModal && !els.splitModal.hidden) modalsView.closeSplitModal();
      else if (els.installmentModal && !els.installmentModal.hidden) closeInstallmentModal();
      else if (modalsView.isCategoryVisualOpen()) closeCategoryVisualModal();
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
      (els.splitModal && !els.splitModal.hidden) ||
      (els.installmentModal && !els.installmentModal.hidden) ||
      modalsView.isCategoryVisualOpen() ||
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

  async function handleConnectGoogle({
    prompt = '',
    forceCreate = false,
    forceAuth = false,
  } = {}) {
    if (els.googleConnectBtn) {
      els.googleConnectBtn.disabled = true;
      els.googleConnectBtn.textContent = '連結中…';
    }
    if (els.recreateSheetBtn) els.recreateSheetBtn.disabled = true;
    if (els.connectionResult) els.connectionResult.hidden = true;
    try {
      const res = await syncEngine.connectAndInit({ prompt, forceCreate, forceAuth });
      if (els.connectionResult) els.connectionResult.hidden = false;
      if (res.ok) {
        state.needsReauth = false;
        state.sheetMissing = false;
        if (els.connectionResult) {
          els.connectionResult.className = 'connection-result is-ok';
          els.connectionResult.textContent = res.created
            ? `已自動建立試算表「${res.title}」並完成欄位初始化`
            : `已連結「${res.title}」並完成欄位結構確認`;
        }
        renderSettingsSheet();
        renderAll();
        showToast(res.created ? '已自動建立專屬 Google Sheet' : '已連結 Google 帳號');
        await triggerFullSync();
      } else {
        if (res.sheetMissing) state.sheetMissing = true;
        if (res.needsReauth) state.needsReauth = true;
        if (els.connectionResult) {
          els.connectionResult.className = 'connection-result is-error';
          els.connectionResult.textContent = res.message || 'Google 授權或建表失敗';
        }
        renderSettingsSheet();
        renderAll();
      }
    } finally {
      if (els.googleConnectBtn) els.googleConnectBtn.disabled = false;
      if (els.recreateSheetBtn) els.recreateSheetBtn.disabled = false;
      renderSettingsSheet();
    }
  }

  if (els.googleConnectBtn) {
    els.googleConnectBtn.addEventListener('click', () => {
      const isAlreadyConnected =
        store.hasValidConfig() && googleAuth.hasUsableSession() && !state.needsReauth;
      const prompt =
        isAlreadyConnected || !store.getConfig().accountEmail ? 'select_account' : 'consent';
      void handleConnectGoogle({ prompt, forceAuth: true });
    });
  }

  if (els.recreateSheetBtn) {
    els.recreateSheetBtn.addEventListener('click', async () => {
      const confirmed = await openConfirmDialog({
        title: '重新建立新試算表？',
        message: '系統將在你的 Google Drive 建立一份新的「SheetFlow 記帳本」，並將目前本機快取與佇列同步上去。',
        confirmLabel: '建立新試算表',
        danger: false,
      });
      if (!confirmed) return;
      void handleConnectGoogle({ prompt: '', forceCreate: true });
    });
  }

  if (els.syncSchemaBtn) {
    els.syncSchemaBtn.addEventListener('click', async () => {
      els.syncSchemaBtn.disabled = true;
      els.syncSchemaBtn.textContent = '檢查中…';
      if (els.connectionResult) els.connectionResult.hidden = true;
      try {
        if (state.needsReauth || !googleAuth.hasUsableSession()) {
          await handleConnectGoogle({ prompt: 'consent', forceAuth: true });
          return;
        }
        const res = await syncEngine.syncSchema();
        if (els.connectionResult) els.connectionResult.hidden = false;
        if (res.ok) {
          state.sheetMissing = false;
          state.needsReauth = false;
          const addedCols = [
            ...(res.addedColumns?.Transactions || []),
            ...(res.addedColumns?.Settings || []),
          ];
          const addedSheets = res.addedSheets || [];
          if (els.connectionResult) {
            els.connectionResult.className = 'connection-result is-ok';
            els.connectionResult.textContent =
              addedCols.length > 0 || addedSheets.length > 0
                ? `已補齊結構（新增分頁：${addedSheets.join('、') || '無'}；新增欄位：${addedCols.join('、') || '無'}）`
                : '欄位結構已是最新狀態';
          }
          showToast('欄位結構已同步');
        } else {
          if (res.needsReauth) state.needsReauth = true;
          if (res.sheetMissing) state.sheetMissing = true;
          if (els.connectionResult) {
            els.connectionResult.className = 'connection-result is-error';
            els.connectionResult.textContent = res.message || '同步欄位結構失敗';
          }
        }
        renderSettingsSheet();
        renderAll();
      } finally {
        els.syncSchemaBtn.disabled = false;
        els.syncSchemaBtn.textContent = '一鍵同步欄位結構';
      }
    });
  }

  if (els.saveAdvancedConfigBtn) {
    els.saveAdvancedConfigBtn.addEventListener('click', () => {
      if (els.connectionResult) els.connectionResult.hidden = true;
      try {
        const nextCfg = store.saveConfig({
          clientIdOverride: els.googleClientIdInput ? els.googleClientIdInput.value : '',
          authProxyUrlOverride: els.googleAuthProxyInput ? els.googleAuthProxyInput.value : '',
          spreadsheetId: els.googleSpreadsheetIdInput ? els.googleSpreadsheetIdInput.value : '',
        });
        state.sheetMissing = false;
        if (els.connectionResult) {
          els.connectionResult.hidden = false;
          els.connectionResult.className = 'connection-result is-ok';
          els.connectionResult.textContent = nextCfg.spreadsheetId
            ? '已套用進階設定，請點擊「連結 Google 帳號」驗證與同步欄位結構'
            : '已套用進階設定';
        }
        renderSettingsSheet();
        renderAll();
        showToast('已更新進階設定');
      } catch (err) {
        if (els.connectionResult) {
          els.connectionResult.hidden = false;
          els.connectionResult.className = 'connection-result is-error';
          els.connectionResult.textContent = err.message || '進階設定格式錯誤';
        }
      }
    });
  }

  if (els.clearConfigBtn) {
    els.clearConfigBtn.addEventListener('click', async () => {
      const confirmed = await openConfirmDialog({
        title: '登出並清除本機連線設定？',
        message: '確定要登出 Google 帳號並清除此裝置的試算表連結嗎？（本機待同步佇列將會保留）',
        confirmLabel: '登出並清除',
        danger: true,
      });
      if (!confirmed) return;
      googleAuth.signOut();
      store.clearConfig();
      state.needsReauth = false;
      state.sheetMissing = false;
      if (els.connectionResult) els.connectionResult.hidden = true;
      renderSettingsSheet();
      renderAll();
      showToast('已登出並清除本機連線設定');
    });
  }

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
        subcategory: state.recurringFormSubcategory || '',
        tags: Array.isArray(state.recurringFormTags) ? [...state.recurringFormTags] : [],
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
        if (
          (state.catalogTab === 'expenseCategories' || state.catalogTab === 'incomeCategories') &&
          state.selectedCategoryForTags
        ) {
          const clean = normalizeTagName(val);
          const isCommon = state.selectedCategoryForTags === '__common__';
          if (isCommon) store.addTag('__common__', clean);
          else store.addSubcategory(state.selectedCategoryForTags, clean);
          if (els.catalogAddInput) els.catalogAddInput.value = '';
          renderCatalogManager();
          if (!els.editModal.hidden) renderEditorSheet();
          showToast(isCommon ? `已新增標籤「${clean}」` : `已新增小分類「${clean}」`);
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
      getAnalyticsView().renderDrilldownOnly();
    });
  }
  if (els.analyticsExpandMoreBtn) {
    els.analyticsExpandMoreBtn.addEventListener('click', () => {
      state.analyticsLimit = (Number(state.analyticsLimit) || 25) + 50;
      getAnalyticsView().renderDrilldownOnly();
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

  /* ===== F7: Batch Action Bar & Picker Modal ===== */
  ledgerView.bindBatchEvents();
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
    return `${base}?action=add&amount=[數量]&merchant=[商家]&payment=信用卡`;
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

  const maybeRunAutoWakeSync = (...args) => syncCoordinator.maybeRunAutoWakeSync(...args);

  window.addEventListener('online', () => syncCoordinator.handleOnline());
  window.addEventListener('offline', () => syncCoordinator.handleOffline());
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
    if (typeof store.invalidateMemoryCache === 'function') {
      store.invalidateMemoryCache();
    }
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
    void runBackgroundSync().then(() => syncCoordinator.maybePullLatestMonth({ force: true }));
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
