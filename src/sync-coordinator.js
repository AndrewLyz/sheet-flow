/**
 * SheetFlow — 同步協調器（重試退避、跨分頁互斥鎖、月份／年度按需同步與喚醒同步）
 */

import { SYNC_STATUS } from './domain.js';
import { normalizeCustomDateRange } from './analytics.js';

export function createSyncCoordinator({ store, syncEngine, auth = null, state, els, helpers, actions }) {
  const { computeBackoffDelayMs } = helpers;
  const {
    showToast,
    renderAll,
    flushPendingDeleteNow,
    flushPendingTemplateNow,
    runRecurringCheck,
    renderRecurringManager,
    checkForAppUpdate,
  } = actions;

  let bgRetryAttempt = 0;
  let bgRetryTimer = 0;
  let lastAutoWakeSyncAt = 0;
  let lastPullCheckAt = 0;
  let lastSeenTxVer =
    typeof store.getLastSeenTxVer === 'function' ? store.getLastSeenTxVer() : '';
  let versionActionSupported = true;
  let swrPullInFlight = false;
  let wasOfflineEvent = false;

  function readLastSeenTxVer() {
    if (typeof store.getLastSeenTxVer === 'function') {
      lastSeenTxVer = store.getLastSeenTxVer();
    }
    return lastSeenTxVer;
  }

  function persistLastSeenTxVer(ver) {
    const clean = String(ver || '').trim();
    if (!clean) return;
    lastSeenTxVer = clean;
    if (typeof store.setLastSeenTxVer === 'function') {
      store.setLastSeenTxVer(clean);
    }
  }

  function cancelBgRetry() {
    if (bgRetryTimer) {
      window.clearTimeout(bgRetryTimer);
      bgRetryTimer = 0;
    }
  }

  function resetRetryState() {
    bgRetryAttempt = 0;
    cancelBgRetry();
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

  function hasValidAuthToken() {
    if (!auth) return true;
    if (typeof auth.hasUsableSession === 'function') return auth.hasUsableSession();
    if (typeof auth.hasValidToken === 'function') return auth.hasValidToken();
    return true;
  }

  function applyAuthAndSheetFlags(res) {
    if (!res) return;
    if (res.needsReauth) state.needsReauth = true;
    if (res.sheetMissing) state.sheetMissing = true;
    if (res.ok) {
      state.needsReauth = false;
      state.sheetMissing = false;
    }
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

    if (els.navQueueBadge) {
      els.navQueueBadge.hidden = unsyncedCount === 0;
      els.navQueueBadge.textContent = String(unsyncedCount);
    }

    if (!els.syncNowBtn || !els.syncPillText) return;
    els.syncNowBtn.classList.remove(
      'has-pending',
      'is-failed',
      'is-offline',
      'is-syncing',
      'is-synced',
      'is-reauth',
    );
    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    const configured = store.hasValidConfig();
    const tokenOk = hasValidAuthToken();
    let pillText = '已同步';
    if (state.isSyncing) {
      els.syncNowBtn.classList.add('is-syncing', 'has-pending');
      pillText = '同步中…';
    } else if (state.sheetMissing) {
      els.syncNowBtn.classList.add('is-failed');
      pillText = '試算表遺失';
    } else if (failedCount > 0) {
      els.syncNowBtn.classList.add('is-failed');
      pillText = `失敗 ${failedCount}`;
    } else if (!isOnline) {
      els.syncNowBtn.classList.add('is-offline');
      pillText = pendingCount > 0 ? `離線 ${pendingCount}` : '離線快取';
    } else if (!configured) {
      els.syncNowBtn.classList.add('has-pending');
      pillText = pendingCount > 0 ? `未連結 ${pendingCount}` : '未連結';
    } else if (state.needsReauth || !tokenOk) {
      els.syncNowBtn.classList.add('is-reauth');
      pillText = '需重新授權';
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
    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    if (
      !targetMonth ||
      state.syncedMonths.has(targetMonth) ||
      hasMonthCached ||
      !store.hasValidConfig() ||
      !hasValidAuthToken() ||
      !isOnline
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
        if (res.txVer) persistLastSeenTxVer(res.txVer);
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
    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    if (!store.hasValidConfig() || !hasValidAuthToken() || !isOnline) return;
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

  async function runBackgroundSync({ isAutoRetry = false } = {}) {
    if (!isAutoRetry) {
      resetRetryState();
    }
    if (!hasValidAuthToken() && store.hasValidConfig()) {
      state.needsReauth = true;
      updateStatusIndicators();
      return { ok: false, error: 'UNAUTHORIZED', needsReauth: true, skipped: true };
    }
    const result = await syncEngine.syncPending();
    applyAuthAndSheetFlags(result);
    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    if (result.lockedByOtherTab) {
      if (isOnline && store.hasValidConfig()) {
        const now = Date.now();
        const hasWork =
          store.getQueue().some(
            (item) => item.syncStatus === SYNC_STATUS.pending && !(Number(item.holdUntil) > now),
          ) ||
          store.getPendingRenames().some((r) => r.status !== 'failed') ||
          store.getCatalogs().dirty;
        if (hasWork && !bgRetryTimer) {
          bgRetryTimer = window.setTimeout(() => {
            bgRetryTimer = 0;
            void runBackgroundSync({ isAutoRetry: true });
          }, 2000);
        }
      }
      updateStatusIndicators();
      return result;
    }
    if (result.ok) {
      resetRetryState();
    } else if (
      (result.offline || result.retryable) &&
      !['UNAUTHORIZED', 'FORBIDDEN', 'SPREADSHEET_NOT_FOUND', 'OUTDATED_GAS'].includes(result.error) &&
      isOnline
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
        applyAuthAndSheetFlags(res);
        if (res.ok && res.txVer) {
          persistLastSeenTxVer(res.txVer);
        }
        if (isYearScope && res.ok) {
          state.syncedYears.add(targetYear);
        } else if (!isYearScope && res.ok) {
          state.syncedMonths.add(state.selectedMonth);
        }
      }
      const created = runRecurringCheck({ showNotification: false });
      if (els.settingsModal && !els.settingsModal.hidden) renderRecurringManager();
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

  async function maybePullLatestMonth({ force = false, minIntervalMs = 30000 } = {}) {
    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    const targetMonth = state.selectedMonth;
    if (
      !targetMonth ||
      !store.hasValidConfig() ||
      !isOnline ||
      state.fullSyncInFlight ||
      swrPullInFlight
    ) {
      return { ok: true, skipped: true };
    }
    if (!hasValidAuthToken()) {
      state.needsReauth = true;
      updateStatusIndicators();
      return { ok: false, error: 'UNAUTHORIZED', needsReauth: true, skipped: true };
    }
    const now = Date.now();
    const effectiveInterval = versionActionSupported ? minIntervalMs : Math.max(minIntervalMs, 60000);
    if (!force && lastPullCheckAt > 0 && now - lastPullCheckAt < effectiveInterval) {
      return { ok: true, skipped: true };
    }
    lastPullCheckAt = now;
    swrPullInFlight = true;
    try {
      let shouldPull = !versionActionSupported;
      let checkedVer = '';
      const hasTargetCached =
        typeof store.hasEffectiveCachedMonth === 'function'
          ? store.hasEffectiveCachedMonth(targetMonth)
          : typeof store.hasCachedMonth === 'function'
          ? store.hasCachedMonth(targetMonth)
          : true;
      const persistedVer = readLastSeenTxVer();
      if (versionActionSupported && typeof syncEngine.fetchRemoteVersion === 'function') {
        const verRes = await syncEngine.fetchRemoteVersion();
        applyAuthAndSheetFlags(verRes);
        if (verRes && verRes.needsReauth) {
          updateStatusIndicators();
          return { ok: false, error: 'UNAUTHORIZED', needsReauth: true, skipped: true };
        }
        if (verRes && verRes.fallbackPull) {
          shouldPull = true;
        } else if (verRes && verRes.ok && verRes.txVer) {
          checkedVer = verRes.txVer;
          if (persistedVer && verRes.txVer === persistedVer && hasTargetCached) {
            return { ok: true, unchanged: true, txVer: verRes.txVer };
          }
          shouldPull = true;
        } else if (verRes && verRes.error === 'OUTDATED_GAS') {
          versionActionSupported = false;
          shouldPull = true;
        } else if (verRes && verRes.ok) {
          shouldPull = true;
        } else {
          return { ok: false, skipped: true };
        }
      }
      if (!shouldPull) return { ok: true, unchanged: true };
      const res = await syncEngine.refreshMonth(targetMonth);
      applyAuthAndSheetFlags(res);
      if (res && res.ok) {
        state.syncedMonths.add(targetMonth);
        if (res.txVer || checkedVer) {
          persistLastSeenTxVer(res.txVer || checkedVer);
        }
        renderAll();
      }
      return res || { ok: false };
    } finally {
      swrPullInFlight = false;
    }
  }

  function maybeRunAutoWakeSync({ force = false } = {}) {
    const now = Date.now();
    if (!force && now - lastAutoWakeSyncAt < 15000) return;
    lastAutoWakeSyncAt = now;
    if (typeof checkForAppUpdate === 'function') void checkForAppUpdate();
    void runBackgroundSync().then(() => maybePullLatestMonth({ force }));
  }

  function handleOnline() {
    resetRetryState();
    const force = wasOfflineEvent;
    wasOfflineEvent = false;
    renderAll();
    maybeRunAutoWakeSync({ force });
  }

  function handleOffline() {
    wasOfflineEvent = true;
    renderAll();
  }

  return {
    cancelBgRetry,
    resetRetryState,
    beginSyncActivity,
    endSyncActivity,
    updateStatusIndicators,
    pruneSyncedYearsFromCache,
    scheduleMonthAutoFetch,
    ensureAnalyticsYearSynced,
    ensureAnalyticsYearsSynced,
    collectCustomRangeSyncYears,
    runBackgroundSync,
    triggerFullSync,
    maybePullLatestMonth,
    maybeRunAutoWakeSync,
    handleOnline,
    handleOffline,
  };
}
