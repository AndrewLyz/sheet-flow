/**
 * SheetFlow — Google Apps Script 同步引擎（批次新增、批次修改刪除、設定同步與雲端查詢）
 */

import {
  SYNC_STATUS,
  QUEUE_OP,
  validateConfigInput,
  isPlainObject,
} from './domain.js';

import {
  MAX_CREATE_BATCH_SIZE,
  MAX_MUTATION_BATCH_SIZE,
} from './tags-and-templates.js';

const NON_RETRYABLE_ERRORS = new Set([
  'UNAUTHORIZED',
  'SERVER_TOKEN_UNCONFIGURED',
  'INVALID_JSON',
]);

/**
 * 同步引擎：負責 GAS 連線測試、背景佇列補傳與月度帳本拉取。
 */
export function createSyncEngine({
  store,
  fetchImpl = (...args) => globalThis.fetch(...args),
  isOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false),
  timeoutMs = 15000,
}) {
  let inflightSync = null;
  let followUpRequested = false;
  const MAX_FOLLOWUP_PASSES = 4;
  const MAX_DELETE_BATCH_SIZE = 20;
  const effectiveWriteTimeoutMs = timeoutMs === 15000 ? 25000 : timeoutMs;

  function toCleanTxPayload(item, { includeCreatedAt = false } = {}) {
    const payload = {
      id: item.id,
      date: item.date,
      type: item.type,
      merchant: item.merchant || '',
      category: item.category,
      amount: item.amount,
      paymentMethod: item.paymentMethod,
      note: item.note,
      ledger: item.ledger || '',
    };
    if (includeCreatedAt && item.createdAt !== undefined) {
      payload.createdAt = item.createdAt;
    }
    return payload;
  }

  function isReadyPending(item) {
    return item.syncStatus === SYNC_STATUS.pending && !(Number(item.holdUntil) > Date.now());
  }

  function isRetryableServerError(errorCode, status) {
    return errorCode === 'LOCK_TIMEOUT' || status === 429 || (Number(status) >= 500 && Number(status) < 600);
  }

  async function fetchJsonWithTimeout(
    url,
    options,
    { timeoutMs: reqTimeoutMs = timeoutMs, signal: externalSignal = null } = {},
  ) {
    if (externalSignal?.aborted) {
      return { ok: false, aborted: true };
    }
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timedOut = false;
    let abortedByCaller = false;
    let timer = null;

    const onExternalAbort = () => {
      abortedByCaller = true;
      if (controller) controller.abort();
    };
    if (externalSignal && controller) {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
    if (controller && reqTimeoutMs && reqTimeoutMs > 0) {
      timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, reqTimeoutMs);
    }

    try {
      const fetchOpts = controller ? { ...options, signal: controller.signal } : options;
      const res = await fetchImpl(url, fetchOpts);
      if (!res || !res.ok) {
        const status = Number(res?.status) || 0;
        return {
          ok: false,
          error: 'HTTP_ERROR',
          status,
          retryable: isRetryableServerError('HTTP_ERROR', status),
          message: `伺服器回應異常 (${status || '未知'})`,
        };
      }
      const rawText = typeof res.text === 'function' ? await res.text() : null;
      let data;
      if (rawText !== null) {
        try {
          data = JSON.parse(rawText);
        } catch {
          return { ok: false, error: 'INVALID_JSON', message: '伺服器回傳格式錯誤' };
        }
      } else {
        try {
          data = await res.json();
        } catch {
          return { ok: false, error: 'INVALID_JSON', message: '伺服器回傳格式錯誤' };
        }
      }
      if (!isPlainObject(data)) {
        return { ok: false, error: 'INVALID_JSON', message: '伺服器回傳格式錯誤' };
      }
      return data;
    } catch (err) {
      if (abortedByCaller || (externalSignal?.aborted && !timedOut)) {
        return { ok: false, aborted: true };
      }
      if (timedOut || err?.name === 'AbortError') {
        return {
          ok: false,
          offline: true,
          retryable: true,
          timedOut: true,
          message: '連線逾時，將於連線恢復後自動補傳',
        };
      }
      return {
        ok: false,
        offline: true,
        retryable: true,
        message: '目前離線或網路不穩，將於連線恢復後自動補傳',
      };
    } finally {
      if (timer !== null) clearTimeout(timer);
      if (externalSignal && controller) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    }
  }

  function buildGetUrl(gasUrl, params) {
    const url = new URL(gasUrl);
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, String(v));
    }
    return url.toString();
  }

  async function testConnection(overrideConfig) {
    const rawCfg = overrideConfig || store.getConfig();
    const validated = validateConfigInput(rawCfg);
    if (!validated.ok) {
      return validated;
    }
    if (!isOnline()) {
      return { ok: false, error: 'OFFLINE', message: '目前處於離線狀態，無法測試連線' };
    }

    const url = buildGetUrl(validated.config.gasUrl, {
      action: 'ping',
      token: validated.config.token,
    });
    const data = await fetchJsonWithTimeout(url, { method: 'GET', redirect: 'follow' });
    if (!data.ok) {
      if (data.offline) {
        return { ok: false, error: 'NETWORK_ERROR', message: '無法連線至 GAS Web App，請檢查網址與部署權限' };
      }
      return {
        ok: false,
        error: data.error || 'PING_FAILED',
        message: data.message || '連線驗證失敗',
      };
    }
    return {
      ok: true,
      sheetName: data.sheetName || 'Transactions',
      serverTime: data.serverTime || '',
    };
  }

  async function postGasWithToken(payload) {
    const { gasUrl, token } = store.getConfig();
    return fetchJsonWithTimeout(
      gasUrl,
      {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        body: JSON.stringify({ ...payload, token }),
      },
      { timeoutMs: effectiveWriteTimeoutMs },
    );
  }

  async function flushCreateBatch(creates) {
    if (creates.length === 0) return { ok: true, syncedCount: 0 };
    let totalSynced = 0;
    for (let i = 0; i < creates.length; i += MAX_CREATE_BATCH_SIZE) {
      const chunk = creates.slice(i, i + MAX_CREATE_BATCH_SIZE);
      const sentIds = chunk.map((item) => item.id);
      const sentById = new Map(chunk.map((item) => [item.id, item]));
      const cleanChunk = chunk.map((item) => toCleanTxPayload(item, { includeCreatedAt: true }));
      if (typeof store.markQueueInFlight === 'function') {
        store.markQueueInFlight(sentIds);
      }
      const data = await postGasWithToken({ transactions: cleanChunk });
      if (!data.ok) {
        if (data.offline) {
          return {
            ok: false,
            offline: true,
            retryable: true,
            timedOut: Boolean(data.timedOut),
            message: data.message || '目前離線或網路逾時，將於連線恢復後自動補傳',
            syncedCount: totalSynced,
          };
        }
        const reason = data.message || '同步遭伺服器拒絕';
        if (NON_RETRYABLE_ERRORS.has(data.error)) {
          store.markFailed(sentIds, reason);
        }
        return {
          ok: false,
          error: data.error || 'SYNC_REJECTED',
          retryable: Boolean(data.retryable || isRetryableServerError(data.error, data.status)),
          message: reason,
          syncedCount: totalSynced,
        };
      }

      const hasAckArrays =
        Array.isArray(data.insertedIds) || Array.isArray(data.duplicateIds);
      const insertedSet = new Set(Array.isArray(data.insertedIds) ? data.insertedIds : []);
      const duplicateSet = new Set(Array.isArray(data.duplicateIds) ? data.duplicateIds : []);
      const ackIds = hasAckArrays
        ? [
            ...(Array.isArray(data.insertedIds) ? data.insertedIds : []),
            ...(Array.isArray(data.duplicateIds) ? data.duplicateIds : []),
          ]
        : sentIds;
      const ackEntries = ackIds
        .filter((id) => sentById.has(id))
        .map((id) => {
          const item = sentById.get(id);
          return {
            id,
            expectedRev: item._rev,
            expectedOp: QUEUE_OP.create,
            promotedFromDuplicate: hasAckArrays && duplicateSet.has(id) && !insertedSet.has(id),
          };
        });
      store.markSynced(ackEntries);
      totalSynced += ackEntries.length;
    }
    return { ok: true, syncedCount: totalSynced };
  }

  async function flushMutationBatch(updates, deletes) {
    const total = updates.length + deletes.length;
    if (total === 0) return { ok: true, syncedCount: 0 };
    if (total === 1) {
      return flushSingleMutation(updates[0] || deletes[0]);
    }

    const chunks = [];
    let uIdx = 0;
    let dIdx = 0;
    while (uIdx < updates.length || dIdx < deletes.length) {
      const chunk = [];
      while (uIdx < updates.length && chunk.length < MAX_MUTATION_BATCH_SIZE) {
        chunk.push({ kind: 'update', item: updates[uIdx] });
        uIdx += 1;
      }
      let delInChunk = 0;
      while (
        dIdx < deletes.length &&
        chunk.length < MAX_MUTATION_BATCH_SIZE &&
        delInChunk < MAX_DELETE_BATCH_SIZE
      ) {
        chunk.push({ kind: 'delete', item: deletes[dIdx] });
        dIdx += 1;
        delInChunk += 1;
      }
      if (chunk.length > 0) chunks.push(chunk);
    }

    let totalSynced = 0;
    let firstFailure = null;
    let useSingleFallback = false;

    for (const chunk of chunks) {
      if (useSingleFallback) {
        for (const entry of chunk) {
          const stepRes = await flushSingleMutation(entry.item);
          totalSynced += stepRes.syncedCount || 0;
          if (!stepRes.ok) {
            if (stepRes.offline) return { ...stepRes, syncedCount: totalSynced };
            if (!firstFailure) firstFailure = stepRes;
          }
        }
        continue;
      }

      const chunkUpdates = chunk
        .filter((entry) => entry.kind === 'update')
        .map(({ item }) => toCleanTxPayload(item));
      const chunkDeleteIds = chunk
        .filter((entry) => entry.kind === 'delete')
        .map(({ item }) => item.id);
      const chunkIds = chunk.map(({ item }) => item.id);
      const entryById = new Map(chunk.map((entry) => [entry.item.id, entry]));

      if (typeof store.markQueueInFlight === 'function') {
        store.markQueueInFlight(chunkIds);
      }

      const data = await postGasWithToken({
        action: 'batchMutations',
        updates: chunkUpdates,
        deleteIds: chunkDeleteIds,
      });
      if (!data.ok) {
        if (data.offline) {
          return {
            ok: false,
            offline: true,
            retryable: true,
            timedOut: Boolean(data.timedOut),
            message: data.message || '目前離線或網路逾時，將於連線恢復後自動補傳',
            syncedCount: totalSynced,
          };
        }
        const reason = data.message || '同步遭伺服器拒絕';
        if (NON_RETRYABLE_ERRORS.has(data.error)) {
          store.markFailed(chunkIds, reason);
        }
        return {
          ok: false,
          error: data.error || 'SYNC_REJECTED',
          retryable: Boolean(data.retryable || isRetryableServerError(data.error, data.status)),
          message: reason,
          syncedCount: totalSynced,
        };
      }

      // 舊版 GAS 尚未支援 batchMutations 時，自動降級為逐筆 update / delete 相容處理並記住狀態
      if (data.action !== 'batchMutations') {
        useSingleFallback = true;
        for (const entry of chunk) {
          const stepRes = await flushSingleMutation(entry.item);
          totalSynced += stepRes.syncedCount || 0;
          if (!stepRes.ok) {
            if (stepRes.offline) return { ...stepRes, syncedCount: totalSynced };
            if (!firstFailure) firstFailure = stepRes;
          }
        }
        continue;
      }

      const syncedIds = [
        ...(Array.isArray(data.updatedIds) ? data.updatedIds : []),
        ...(Array.isArray(data.deletedIds) ? data.deletedIds : []),
        ...(Array.isArray(data.notFoundDeleteIds) ? data.notFoundDeleteIds : []),
      ];
      if (syncedIds.length > 0) {
        const ackEntries = syncedIds
          .filter((id) => entryById.has(id))
          .map((id) => {
            const { item } = entryById.get(id);
            return { id, expectedRev: item._rev, expectedOp: item.op };
          });
        store.markSynced(ackEntries);
        totalSynced += ackEntries.length;
      }

      const missingUpdateIds = Array.isArray(data.notFoundUpdateIds)
        ? data.notFoundUpdateIds
        : [];
      if (missingUpdateIds.length > 0) {
        store.markFailed(missingUpdateIds, '試算表中找不到該筆紀錄');
        if (!firstFailure) {
          firstFailure = {
            ok: false,
            error: 'NOT_FOUND',
            message: '部分修改紀錄在試算表中找不到',
          };
        }
      }
      const invalidIds = Array.isArray(data.invalidIds) ? data.invalidIds : [];
      if (invalidIds.length > 0) {
        store.markFailed(invalidIds, '更新資料格式無效');
        if (!firstFailure) {
          firstFailure = {
            ok: false,
            error: 'INVALID_TRANSACTION',
            message: '部分修改紀錄格式無效',
          };
        }
      }
    }

    if (firstFailure) {
      return { ...firstFailure, syncedCount: totalSynced };
    }
    return { ok: true, syncedCount: totalSynced };
  }

  async function flushSingleMutation(item) {
    const action = item.op;
    const payload =
      action === QUEUE_OP.update
        ? { action: 'update', transaction: toCleanTxPayload(item) }
        : { action: 'delete', id: item.id };

    if (typeof store.markQueueInFlight === 'function') {
      store.markQueueInFlight([item.id]);
    }
    const ackEntry = [{ id: item.id, expectedRev: item._rev, expectedOp: item.op }];

    const data = await postGasWithToken(payload);
    if (!data.ok) {
      if (data.offline) {
        return {
          ok: false,
          offline: true,
          retryable: true,
          timedOut: Boolean(data.timedOut),
          message: data.message || '目前離線或網路逾時，將於連線恢復後自動補傳',
          syncedCount: 0,
        };
      }
      if (action === QUEUE_OP.delete && data.error === 'NOT_FOUND') {
        store.markSynced(ackEntry);
        return { ok: true, syncedCount: 1 };
      }
      const reason = data.message || '同步遭伺服器拒絕';
      const nonRetryable =
        NON_RETRYABLE_ERRORS.has(data.error) ||
        (action === QUEUE_OP.update && data.error === 'NOT_FOUND');
      if (nonRetryable) {
        store.markFailed([item.id], reason);
      }
      return {
        ok: false,
        error: data.error || 'SYNC_REJECTED',
        retryable: Boolean(data.retryable || isRetryableServerError(data.error, data.status)),
        message: reason,
        syncedCount: 0,
      };
    }

    if (data.action !== action) {
      const msg = '雲端 GAS 程式尚未更新，請先更新 Code.gs 並重新部署新版本';
      store.markFailed([item.id], msg);
      return { ok: false, error: 'OUTDATED_GAS', message: msg, syncedCount: 0 };
    }

    store.markSynced(ackEntry);
    return { ok: true, syncedCount: 1 };
  }

  async function syncSettings() {
    if (!isOnline() || !store.hasValidConfig()) {
      return { ok: false, skipped: true };
    }
    const catalogs = store.getCatalogs();
    const sentUpdatedAt = catalogs.updatedAt || '';
    const baseUpdatedAt = catalogs.syncedUpdatedAt || '';
    const data = await postGasWithToken({
      action: 'saveSettings',
      baseUpdatedAt,
      catalogs: {
        ledgers: catalogs.ledgers,
        legacyLedger: catalogs.legacyLedger,
        expenseCategories: catalogs.expenseCategories,
        incomeCategories: catalogs.incomeCategories,
        paymentMethods: catalogs.paymentMethods,
        merchants: catalogs.merchants,
        hiddenMerchants: catalogs.hiddenMerchants,
        merchantNotes: catalogs.merchantNotes,
        hiddenMerchantNotes: catalogs.hiddenMerchantNotes,
        recurringRules: catalogs.recurringRules,
        skippedRecurringIds: catalogs.skippedRecurringIds,
        budgets: catalogs.budgets,
        quickTemplates: catalogs.quickTemplates,
        categoryVisuals: catalogs.categoryVisuals,
        updatedAt: sentUpdatedAt || new Date().toISOString(),
      },
    });
    if (!data.ok) {
      if (data.offline) {
        return { ok: false, offline: true, retryable: true };
      }
      if (data.error === 'SETTINGS_CONFLICT') {
        if (data.catalogs) {
          store.applyRemoteCatalogs(data.catalogs, { force: true });
        }
        return {
          ok: false,
          error: 'SETTINGS_CONFLICT',
          conflictResolved: true,
          retryable: false,
          message: '偵測到另一裝置有較新設定，已載入最新版本',
        };
      }
      return {
        ok: false,
        error: data.error || 'SETTINGS_SYNC_FAILED',
        retryable: Boolean(data.retryable || isRetryableServerError(data.error, data.status)),
        message: data.message,
      };
    }
    if (data.action !== 'saveSettings') {
      return {
        ok: false,
        error: 'OUTDATED_GAS',
        message: '雲端 GAS 程式尚未更新，請先更新 Code.gs 並重新部署新版本',
      };
    }
    store.markCatalogsClean(data.updatedAt || sentUpdatedAt, sentUpdatedAt);
    return { ok: true, updatedAt: data.updatedAt || sentUpdatedAt };
  }

  async function syncPendingRenames() {
    const renames = store.getPendingRenames().filter((r) => r.status !== 'failed');
    if (renames.length === 0) return { ok: true, skipped: true };
    for (const item of renames) {
      const data = await postGasWithToken({
        action: 'bulkRename',
        kind: item.kind,
        oldName: item.oldName,
        newName: item.newName,
      });
      if (!data.ok) {
        if (data.offline) {
          return {
            ok: false,
            offline: true,
            retryable: true,
            message: '目前離線或網路逾時，將於連線恢復後同步更名',
          };
        }
        const retryable = Boolean(data.retryable || isRetryableServerError(data.error, data.status));
        const msg = data.message || '歷史明細更名同步失敗';
        if (!retryable && typeof store.markPendingRenameFailed === 'function') {
          store.markPendingRenameFailed(item.id, msg);
        }
        return {
          ok: false,
          error: data.error || 'RENAME_SYNC_FAILED',
          retryable,
          message: msg,
        };
      }
      if (data.action !== 'bulkRename') {
        const msg = '雲端 GAS 程式尚未更新，請先更新 Code.gs 並重新部署新版本';
        if (typeof store.markPendingRenameFailed === 'function') {
          store.markPendingRenameFailed(item.id, msg);
        }
        return {
          ok: false,
          error: 'OUTDATED_GAS',
          retryable: false,
          message: msg,
        };
      }
      store.removePendingRename(item.id);
    }
    return { ok: true };
  }

  function withCrossTabSyncLock(fn) {
    if (
      typeof navigator !== 'undefined' &&
      navigator.locks &&
      typeof navigator.locks.request === 'function'
    ) {
      return navigator.locks.request(
        'sheetflow-sync-lock',
        { ifAvailable: true },
        async (lock) => {
          if (!lock) {
            return { ok: true, skipped: true, lockedByOtherTab: true, syncedCount: 0 };
          }
          return fn();
        },
      );
    }
    return fn();
  }

  function syncPending() {
    if (inflightSync) {
      followUpRequested = true;
      return inflightSync;
    }

    inflightSync = withCrossTabSyncLock(async () => {
      let totalSyncedCount = 0;
      let anySkipped = true;

      for (let pass = 0; pass < MAX_FOLLOWUP_PASSES; pass += 1) {
        followUpRequested = false;
        const pending = store.getQueue().filter(isReadyPending);
        const activeRenames = store.getPendingRenames().filter((r) => r.status !== 'failed');
        const catalogsDirty = store.getCatalogs().dirty;
        if (pending.length === 0 && activeRenames.length === 0 && !catalogsDirty) {
          if (pass === 0) return { ok: true, syncedCount: 0, skipped: true };
          break;
        }
        anySkipped = false;
        if (!isOnline()) {
          return {
            ok: false,
            offline: true,
            retryable: true,
            skipped: pass === 0,
            syncedCount: totalSyncedCount,
            message: '目前離線，已暫存待同步佇列',
          };
        }
        if (!store.hasValidConfig()) {
          return {
            ok: false,
            unconfigured: true,
            skipped: pass === 0,
            syncedCount: totalSyncedCount,
            message: '尚未設定連線資訊，已暫存待同步佇列',
          };
        }

        const creates = pending.filter((item) => item.op === QUEUE_OP.create);
        const updates = pending.filter((item) => item.op === QUEUE_OP.update);
        const deletes = pending.filter((item) => item.op === QUEUE_OP.delete);

        let syncedCount = 0;
        let firstFailure = null;

        // 先於 create/update 補傳既有的批次更名，避免更名後再以舊名稱記的新交易被誤改
        if (store.getPendingRenames().some((r) => r.status !== 'failed')) {
          const renameRes = await syncPendingRenames();
          if (!renameRes.ok && !renameRes.skipped) {
            if (renameRes.offline) {
              return { ...renameRes, syncedCount: totalSyncedCount + syncedCount };
            }
            if (!firstFailure) firstFailure = renameRes;
          }
        }

        const createRes = await flushCreateBatch(creates);
        syncedCount += createRes.syncedCount || 0;
        if (!createRes.ok) {
          if (createRes.offline) {
            return { ...createRes, syncedCount: totalSyncedCount + syncedCount };
          }
          if (!firstFailure) firstFailure = createRes;
        }

        const mutRes = await flushMutationBatch(updates, deletes);
        syncedCount += mutRes.syncedCount || 0;
        if (!mutRes.ok) {
          if (mutRes.offline) {
            return { ...mutRes, syncedCount: totalSyncedCount + syncedCount };
          }
          if (!firstFailure) firstFailure = mutRes;
        }

        // 交易上傳期間若有併發新增的更名請求，補送剩餘未失敗之 pendingRenames
        if (!firstFailure && store.getPendingRenames().some((r) => r.status !== 'failed')) {
          const trailingRenameRes = await syncPendingRenames();
          if (!trailingRenameRes.ok && !trailingRenameRes.skipped) {
            if (trailingRenameRes.offline) {
              return { ...trailingRenameRes, syncedCount: totalSyncedCount + syncedCount };
            }
            firstFailure = trailingRenameRes;
          }
        }

        if (
          store.getCatalogs().dirty &&
          store.getPendingRenames().every((r) => r.status === 'failed')
        ) {
          const settingsRes = await syncSettings();
          if (!settingsRes.ok && !settingsRes.skipped) {
            if (settingsRes.offline) {
              return { ...settingsRes, syncedCount: totalSyncedCount + syncedCount };
            }
            if (!firstFailure) firstFailure = settingsRes;
          }
        }

        totalSyncedCount += syncedCount;

        if (firstFailure) {
          return {
            ok: false,
            error: firstFailure.error,
            retryable: Boolean(firstFailure.retryable),
            conflictResolved: Boolean(firstFailure.conflictResolved),
            message: firstFailure.message,
            syncedCount: totalSyncedCount,
          };
        }

        const hasMorePending =
          store.getQueue().some(isReadyPending) ||
          store.getPendingRenames().some((r) => r.status !== 'failed') ||
          store.getCatalogs().dirty;
        if (!hasMorePending) {
          break;
        }
        if (!followUpRequested && pass >= MAX_FOLLOWUP_PASSES - 1) {
          break;
        }
      }

      return anySkipped
        ? { ok: true, syncedCount: 0, skipped: true }
        : { ok: true, syncedCount: totalSyncedCount };
    });

    inflightSync.finally(() => {
      inflightSync = null;
    });
    return inflightSync;
  }

  async function refreshPeriod({ action, paramName, periodKey, getView, applyRows }) {
    if (!isOnline()) {
      return {
        ok: false,
        offline: true,
        message: '目前離線，顯示本機快取資料',
        view: getView(periodKey),
      };
    }
    if (!store.hasValidConfig()) {
      return {
        ok: false,
        unconfigured: true,
        message: '尚未設定連線資訊，僅顯示本機資料',
        view: getView(periodKey),
      };
    }

    const syncRes = await syncPending();

    const { gasUrl, token } = store.getConfig();
    const url = buildGetUrl(gasUrl, { action, [paramName]: periodKey, token });
    const reqTimeoutMs = action === 'listYear' ? effectiveWriteTimeoutMs : timeoutMs;
    const data = await fetchJsonWithTimeout(
      url,
      { method: 'GET', redirect: 'follow' },
      { timeoutMs: reqTimeoutMs },
    );
    if (!data.ok) {
      if (data.offline) {
        return {
          ok: false,
          offline: true,
          retryable: true,
          timedOut: Boolean(data.timedOut),
          message: '網路連線失敗或逾時，顯示本機快取資料',
          view: getView(periodKey),
        };
      }
      const isOutdatedYear = action === 'listYear' && data.error === 'UNKNOWN_ACTION';
      return {
        ok: false,
        error: isOutdatedYear ? 'OUTDATED_GAS' : data.error || 'LIST_FAILED',
        retryable: Boolean(data.retryable || isRetryableServerError(data.error, data.status)),
        message: isOutdatedYear
          ? '雲端 GAS 尚未支援整年查詢（listYear），請重新部署 Code.gs；目前先顯示本機已快取月份。'
          : data.message || '無法取得雲端明細',
        view: getView(periodKey),
      };
    }
    applyRows(periodKey, data.transactions);
    if (data.catalogs) {
      store.applyRemoteCatalogs(data.catalogs);
    }
    if (syncRes.conflictResolved) {
      return {
        ok: true,
        conflictResolved: true,
        txVer: typeof data.txVer === 'string' ? data.txVer : '',
        message: syncRes.message || '偵測到另一裝置有較新設定，已載入最新版本',
        view: getView(periodKey),
      };
    }
    if (
      !syncRes.ok &&
      !syncRes.skipped &&
      [
        'OUTDATED_GAS',
        'INVALID_RENAME',
        'RENAME_SYNC_FAILED',
        'SETTINGS_SYNC_FAILED',
        'SETTINGS_CELL_LIMIT',
        'UNAUTHORIZED',
      ].includes(syncRes.error)
    ) {
      return {
        ok: false,
        error: syncRes.error,
        message: syncRes.message || '部分設定或歷史更名同步失敗',
        view: getView(periodKey),
      };
    }
    return {
      ok: true,
      txVer: typeof data.txVer === 'string' ? data.txVer : '',
      view: getView(periodKey),
    };
  }

  async function refreshMonth(month) {
    return refreshPeriod({
      action: 'list',
      paramName: 'month',
      periodKey: month,
      getView: store.getMonthView,
      applyRows: store.applyRemoteMonth,
    });
  }

  async function refreshYear(year) {
    return refreshPeriod({
      action: 'listYear',
      paramName: 'year',
      periodKey: String(year || '').slice(0, 4),
      getView: store.getYearView,
      applyRows: store.applyRemoteYear,
    });
  }

  async function fetchRemoteVersion() {
    if (!isOnline() || !store.hasValidConfig()) {
      return { ok: false, skipped: true };
    }
    const { gasUrl, token } = store.getConfig();
    const url = buildGetUrl(gasUrl, { action: 'version', token });
    const data = await fetchJsonWithTimeout(url, { method: 'GET', redirect: 'follow' });
    if (!data.ok) {
      if (data.offline) return { ok: false, offline: true };
      const isOutdated = data.error === 'UNKNOWN_ACTION';
      return {
        ok: false,
        error: isOutdated ? 'OUTDATED_GAS' : data.error || 'VERSION_FAILED',
      };
    }
    return {
      ok: true,
      txVer: typeof data.txVer === 'string' ? data.txVer : '',
      settingsVer: typeof data.settingsVer === 'string' ? data.settingsVer : '',
    };
  }

  async function checkLedgerUsage(ledgerName) {
    const clean = typeof ledgerName === 'string' ? ledgerName.trim() : '';
    if (!clean) return { ok: false, message: '缺少帳本名稱' };
    if (!isOnline() || !store.hasValidConfig()) {
      return { ok: false, skipped: true };
    }
    const { gasUrl, token } = store.getConfig();
    const url = buildGetUrl(gasUrl, { action: 'ledgerUsage', ledger: clean, token });
    const data = await fetchJsonWithTimeout(url, { method: 'GET', redirect: 'follow' });
    if (!data.ok || data.action !== 'ledgerUsage') {
      if (data.offline) {
        return { ok: false, offline: true, message: '網路連線失敗，無法確認雲端帳本使用狀態' };
      }
      return {
        ok: false,
        error: data.error || 'LEDGER_USAGE_UNAVAILABLE',
        message: data.message || '無法確認雲端帳本使用狀態',
      };
    }
    return {
      ok: true,
      count: Math.max(0, Number(data.count) || 0),
    };
  }

  async function searchCloud({ query = '', limit = 200, signal = null } = {}) {
    const cleanQuery = typeof query === 'string' ? query.trim().slice(0, 100) : '';
    if (!cleanQuery) {
      return { ok: true, query: '', transactions: [], totalMatched: 0, truncated: false };
    }
    if (!isOnline()) {
      return { ok: false, offline: true, message: '目前離線，僅顯示本機已快取紀錄' };
    }
    if (!store.hasValidConfig()) {
      return { ok: false, unconfigured: true, message: '尚未設定連線資訊，僅顯示本機紀錄' };
    }
    const safeLimit = Math.max(1, Math.min(300, Math.trunc(Number(limit) || 200)));
    const { gasUrl, token } = store.getConfig();
    const url = buildGetUrl(gasUrl, {
      action: 'search',
      q: cleanQuery,
      limit: safeLimit,
      token,
    });
    const data = await fetchJsonWithTimeout(
      url,
      { method: 'GET', redirect: 'follow' },
      { signal },
    );
    if (data.aborted) {
      return { ok: false, aborted: true };
    }
    if (!data.ok) {
      if (data.offline) {
        return { ok: false, offline: true, message: '雲端搜尋逾時或離線，目前顯示本機紀錄' };
      }
      const isOutdated = data.error === 'UNKNOWN_ACTION';
      return {
        ok: false,
        error: isOutdated ? 'OUTDATED_GAS' : data.error || 'SEARCH_FAILED',
        message: isOutdated
          ? '雲端 GAS 尚未支援全域搜尋（search），請更新 Code.gs；目前先顯示本機紀錄。'
          : data.message || '雲端搜尋失敗',
      };
    }
    return {
      ok: true,
      query: cleanQuery,
      transactions: Array.isArray(data.transactions) ? data.transactions : [],
      totalMatched: Number(data.totalMatched) || 0,
      truncated: Boolean(data.truncated),
    };
  }

  return {
    testConnection,
    syncPending,
    syncSettings,
    checkLedgerUsage,
    fetchRemoteVersion,
    refreshMonth,
    refreshYear,
    searchCloud,
  };
}

