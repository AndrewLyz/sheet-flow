/**
 * SheetFlow — Google Sheets API v4 同步引擎（取代舊版 GAS Web App 同步）
 *
 * - 透過 google-auth.js（GIS OAuth 2.0 access_token）與 sheets-client.js 直接讀寫使用者的 Google Sheet
 * - 維持 ADR-0005 跨分頁互斥鎖、create → update → delete 順序、_rev 版本保護與 Settings CAS 樂觀鎖
 * - 所有欄位讀寫嚴格走 sheetSchema.js 的標題名稱對應，絕不寫死欄索引
 */

import {
  SYNC_STATUS,
  QUEUE_OP,
  MASTER_LEDGER_NAME,
  normalizeLedgerName,
  normalizeTagName,
  parseTagsField,
  serializeTagsField,
  isPlainObject,
} from './domain.js';
import {
  SHEET_SCHEMA,
} from './config/sheetSchema.js';
import {
  MAX_CREATE_BATCH_SIZE,
  MAX_MUTATION_BATCH_SIZE,
} from './tags-and-templates.js';
import { createSheetsClient, MAX_SETTINGS_CELL_CHARS } from './sheets-client.js';
import { hasUsableAuthSession } from './google-auth.js';

const CROSS_TAB_LOCK_KEY = 'sheetflow_sync_lock';
const CROSS_TAB_LOCK_TTL_MS = 35 * 1000;
const SETTINGS_CATALOG_KEYS = [
  'ledgers',
  'legacyLedger',
  'expenseCategories',
  'incomeCategories',
  'paymentMethods',
  'merchants',
  'hiddenMerchants',
  'merchantNotes',
  'hiddenMerchantNotes',
  'recurringRules',
  'skippedRecurringIds',
  'budgets',
  'quickTemplates',
  'categoryVisuals',
  'categoryTags',
  'subcategories',
  'commonTags',
  'storedValueCards',
];

function parseJsonSetting(raw, fallback) {
  if (raw === null || raw === undefined || raw === '') return fallback;
  try {
    const parsed = JSON.parse(String(raw));
    return parsed === undefined ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function parseSettingsMapToCatalogs(settingsMap = {}) {
  const getVal = (key) => settingsMap[key]?.value;
  const metaObj = parseJsonSetting(getVal('meta'), {});
  const updatedAt =
    typeof metaObj?.updatedAt === 'string' && metaObj.updatedAt
      ? metaObj.updatedAt
      : settingsMap.meta?.updatedAt || '';

  const catalogs = {
    ledgers: parseJsonSetting(getVal('ledgers'), undefined),
    legacyLedger:
      typeof getVal('legacyLedger') === 'string' && getVal('legacyLedger').trim()
        ? getVal('legacyLedger').trim()
        : MASTER_LEDGER_NAME,
    expenseCategories: parseJsonSetting(getVal('expenseCategories'), undefined),
    incomeCategories: parseJsonSetting(getVal('incomeCategories'), undefined),
    paymentMethods: parseJsonSetting(getVal('paymentMethods'), undefined),
    merchants: parseJsonSetting(getVal('merchants'), []),
    hiddenMerchants: parseJsonSetting(getVal('hiddenMerchants'), []),
    merchantNotes: parseJsonSetting(getVal('merchantNotes'), {}),
    hiddenMerchantNotes: parseJsonSetting(getVal('hiddenMerchantNotes'), {}),
    recurringRules: parseJsonSetting(getVal('recurringRules'), []),
    skippedRecurringIds: parseJsonSetting(getVal('skippedRecurringIds'), []),
    budgets: parseJsonSetting(getVal('budgets'), {}),
    quickTemplates: parseJsonSetting(getVal('quickTemplates'), []),
    categoryVisuals: parseJsonSetting(getVal('categoryVisuals'), {}),
    categoryTags: parseJsonSetting(getVal('categoryTags'), undefined),
    subcategories: parseJsonSetting(getVal('subcategories'), undefined),
    commonTags: parseJsonSetting(getVal('commonTags'), undefined),
    storedValueCards: parseJsonSetting(getVal('storedValueCards'), {}),
    updatedAt,
  };
  return catalogs;
}

function buildSettingsEntries(catalogs, updatedAt) {
  const entries = [];
  for (const key of SETTINGS_CATALOG_KEYS) {
    const value =
      key === 'legacyLedger'
        ? String(catalogs[key] || MASTER_LEDGER_NAME)
        : JSON.stringify(catalogs[key] ?? null);
    entries.push({ key, value, updatedAt });
  }
  entries.push({
    key: 'meta',
    value: JSON.stringify({ updatedAt }),
    updatedAt,
  });
  return entries;
}

const RENAME_KIND_MATCHERS = Object.freeze({
  ledgers: (tx, fromVal, toVal) => (normalizeLedgerName(tx.ledger) === fromVal ? { ...tx, ledger: toVal } : null),
  ledger: (tx, fromVal, toVal) => (normalizeLedgerName(tx.ledger) === fromVal ? { ...tx, ledger: toVal } : null),
  expenseCategories: (tx, fromVal, toVal) =>
    tx.type === '支出' && tx.category === fromVal ? { ...tx, category: toVal } : null,
  incomeCategories: (tx, fromVal, toVal) =>
    tx.type === '收入' && tx.category === fromVal ? { ...tx, category: toVal } : null,
  category: (tx, fromVal, toVal, rename) =>
    tx.type === rename.txType && tx.category === fromVal ? { ...tx, category: toVal } : null,
  paymentMethods: (tx, fromVal, toVal) =>
    tx.paymentMethod === fromVal ? { ...tx, paymentMethod: toVal } : null,
  paymentMethod: (tx, fromVal, toVal) =>
    tx.paymentMethod === fromVal ? { ...tx, paymentMethod: toVal } : null,
  merchants: (tx, fromVal, toVal) =>
    tx.merchant === fromVal ? { ...tx, merchant: toVal } : null,
  merchant: (tx, fromVal, toVal) =>
    tx.merchant === fromVal ? { ...tx, merchant: toVal } : null,
  subcategories: (tx, fromVal, toVal, rename) => {
    if (String(tx.subcategory || '').trim() !== fromVal) return null;
    if (rename?.category && tx.category !== rename.category) return null;
    return { ...tx, subcategory: toVal };
  },
  tags: (tx, fromVal, toVal) => {
    const oldTag = normalizeTagName(fromVal);
    const newTag = normalizeTagName(toVal);
    if (!oldTag || !newTag || oldTag === newTag) return null;
    const curTags = parseTagsField(tx.tags);
    const hasInTags = curTags.includes(oldTag);
    const nextNote =
      typeof tx.note === 'string' && tx.note.includes(`#${oldTag}`)
        ? tx.note.replace(
            new RegExp(
              `#${oldTag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[\\s.,;:!?，。；：！？、()（）[\\]{}])`,
              'g',
            ),
            `#${newTag}`,
          )
        : tx.note;
    if (!hasInTags && nextNote === tx.note) return null;
    const nextTags = parseTagsField(curTags.map((t) => (t === oldTag ? newTag : t)));
    return { ...tx, tags: serializeTagsField(nextTags), note: nextNote };
  },
});

function applyRenameToTxRecord(tx, rename) {
  if (!tx || !rename) return null;
  const matcher = RENAME_KIND_MATCHERS[rename.kind];
  if (!matcher) return null;
  const fromVal = String(rename.oldName ?? rename.from ?? '').trim();
  const toVal = String(rename.newName ?? rename.to ?? '').trim();
  if (!fromVal || !toVal || fromVal === toVal) return null;
  return matcher(tx, fromVal, toVal, rename);
}

/**
 * 同步引擎：直接以 GIS access_token 呼叫 Google Drive v3 / Sheets v4 API。
 */
export function createSyncEngine({
  store,
  auth = null,
  sheetsClient = null,
  fetchImpl = (...args) => globalThis.fetch(...args),
  isOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false),
  timeoutMs = 15000,
  clock = () => Date.now(),
}) {
  const client =
    sheetsClient ||
    createSheetsClient({
      getAccessToken: () => (auth && typeof auth.getAccessToken === 'function' ? auth.getAccessToken() : ''),
      refreshAccessToken:
        auth && typeof auth.ensureFreshAccessToken === 'function'
          ? () => auth.ensureFreshAccessToken()
          : null,
      onUnauthorized: () => {
        if (auth && typeof auth.markTokenExpired === 'function') {
          auth.markTokenExpired();
        }
      },
      fetchImpl,
      timeoutMs,
      writeTimeoutMs: timeoutMs === 15000 ? 25000 : timeoutMs,
    });

  let inflightSync = null;
  let followUpRequested = false;
  const MAX_FOLLOWUP_PASSES = 4;
  const MAX_DELETE_BATCH_SIZE = 20;
  const tabOwnerId = `tab_${Math.random().toString(36).slice(2, 10)}`;

  function isReadyPending(item) {
    return item.syncStatus === SYNC_STATUS.pending && !(Number(item.holdUntil) > clock());
  }

  function hasValidToken() {
    return hasUsableAuthSession(auth, true);
  }

  function getSpreadsheetId() {
    return String(store.getConfig()?.spreadsheetId || '').trim();
  }

  function acquireCrossTabLock() {
    try {
      if (typeof localStorage === 'undefined') return true;
      const now = clock();
      const raw = localStorage.getItem(CROSS_TAB_LOCK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.owner && parsed.owner !== tabOwnerId && Number(parsed.expiresAt) > now) {
          return false;
        }
      }
      localStorage.setItem(
        CROSS_TAB_LOCK_KEY,
        JSON.stringify({ owner: tabOwnerId, expiresAt: now + CROSS_TAB_LOCK_TTL_MS }),
      );
      return true;
    } catch {
      return true;
    }
  }

  function releaseCrossTabLock() {
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem(CROSS_TAB_LOCK_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.owner === tabOwnerId) {
        localStorage.removeItem(CROSS_TAB_LOCK_KEY);
      }
    } catch {}
  }

  function toCleanSheetRecord(item, syncedAtIso) {
    return {
      id: item.id,
      date: item.date,
      type: item.type,
      category: item.category,
      amount: item.amount,
      paymentMethod: item.paymentMethod,
      note: item.note || '',
      syncedAt: syncedAtIso,
      merchant: item.merchant || '',
      ledger: item.ledger || '',
      tags: serializeTagsField(item.tags),
      subcategory: item.subcategory || '',
    };
  }

  async function connectAndInit({ prompt = '', forceCreate = false, forceAuth = false } = {}) {
    if (!isOnline()) {
      return { ok: false, offline: true, message: '目前處於離線狀態，請連線後再連結 Google 帳號' };
    }

    let email = store.getConfig().accountEmail || '';
    if (auth && (forceAuth || prompt || !auth.hasValidToken())) {
      const authRes = await auth.requestAccessToken({
        prompt,
        loginHint: prompt === 'select_account' ? '' : email,
      });
      if (!authRes.ok) return authRes;
      if (authRes.email) email = authRes.email;
    }

    const existingId = forceCreate ? '' : getSpreadsheetId();
    const sheetRes = await client.findOrCreateSpreadsheet(existingId);
    if (!sheetRes.ok) return sheetRes;

    store.saveConfig({
      spreadsheetId: sheetRes.spreadsheetId,
      spreadsheetTitle: sheetRes.title || '',
      accountEmail: email,
    });

    return {
      ok: true,
      spreadsheetId: sheetRes.spreadsheetId,
      title: sheetRes.title,
      url: sheetRes.url,
      created: Boolean(sheetRes.created),
      addedSheets: sheetRes.addedSheets || [],
      addedColumns: sheetRes.addedColumns || {},
    };
  }

  async function syncSchema() {
    if (!isOnline()) {
      return { ok: false, offline: true, message: '目前處於離線狀態，無法同步欄位結構' };
    }
    const spreadsheetId = getSpreadsheetId();
    if (!spreadsheetId) {
      return { ok: false, unconfigured: true, message: '尚未連結 Google 試算表' };
    }
    if (!hasValidToken()) {
      return {
        ok: false,
        error: 'UNAUTHORIZED',
        needsReauth: true,
        message: 'Google 授權已過期，請重新連結 Google 帳號',
      };
    }
    const res = await client.ensureSchema(spreadsheetId);
    if (!res.ok) return res;
    if (res.title && res.title !== store.getConfig().spreadsheetTitle) {
      store.saveConfig({ spreadsheetTitle: res.title });
    }
    return res;
  }

  async function testConnection() {
    return syncSchema();
  }

  async function flushSettingsOnSnapshot(spreadsheetId, snapshot) {
    const catalogs = store.getCatalogs();
    if (!catalogs.dirty) return { ok: true, skipped: true };

    const settingsTitle = SHEET_SCHEMA.settings.title;
    const settingsHeaders = snapshot.headers[settingsTitle] || [];
    const settingsMap = snapshot.settingsMap || {};
    const cloudMeta = parseJsonSetting(settingsMap.meta?.value, {});
    const cloudUpdatedAt =
      typeof cloudMeta?.updatedAt === 'string' && cloudMeta.updatedAt
        ? cloudMeta.updatedAt
        : settingsMap.meta?.updatedAt || '';
    const baseUpdatedAt = catalogs.syncedUpdatedAt || '';

    if (cloudUpdatedAt && baseUpdatedAt && cloudUpdatedAt > baseUpdatedAt) {
      const cloudCatalogs = parseSettingsMapToCatalogs(settingsMap);
      store.applyRemoteCatalogs(cloudCatalogs, { force: true });
      return {
        ok: true,
        conflictResolved: true,
        message: '偵測到其他裝置更新設定，已自動載入最新雲端設定',
      };
    }

    const nextUpdatedAt = new Date(clock()).toISOString();
    const entries = buildSettingsEntries(catalogs, nextUpdatedAt);
    for (const entry of entries) {
      if (String(entry.value ?? '').length > MAX_SETTINGS_CELL_CHARS) {
        return {
          ok: false,
          error: 'SETTINGS_CELL_LIMIT',
          message: `設定項目「${entry.key}」超過 Google Sheets 單格上限（50,000 字元）`,
        };
      }
    }

    const writeRes = await client.upsertSettingsRows(
      spreadsheetId,
      entries,
      settingsHeaders,
      settingsMap,
    );
    if (!writeRes.ok) return writeRes;
    store.markCatalogsClean(nextUpdatedAt);
    return { ok: true, updatedAt: nextUpdatedAt };
  }

  async function runSingleSyncPass() {
    if (!isOnline()) {
      return { ok: false, offline: true, syncedCount: 0, failedCount: 0, message: '離線快取中' };
    }
    const spreadsheetId = getSpreadsheetId();
    if (!store.hasValidConfig() || !spreadsheetId) {
      return {
        ok: false,
        unconfigured: true,
        syncedCount: 0,
        failedCount: 0,
        message: '尚未連結 Google 試算表',
      };
    }
    if (!hasValidToken()) {
      return {
        ok: false,
        error: 'UNAUTHORIZED',
        needsReauth: true,
        syncedCount: 0,
        failedCount: 0,
        message: 'Google 授權已過期，請重新連結 Google 帳號',
      };
    }

    const queue = store.getQueue();
    const renames = store.getPendingRenames().filter((r) => r.status !== 'failed');
    const catalogsDirty = Boolean(store.getCatalogs().dirty);
    const hasPendingQueue = queue.some((item) => isReadyPending(item));

    if (!hasPendingQueue && renames.length === 0 && !catalogsDirty) {
      return { ok: true, skipped: true, syncedCount: 0, failedCount: 0 };
    }

    const snapshot = await client.readAllSheets(spreadsheetId);
    if (!snapshot.ok) {
      return { ...snapshot, syncedCount: 0, failedCount: 0 };
    }

    const txTitle = SHEET_SCHEMA.transactions.title;
    const txHeaders = snapshot.headers[txTitle] || [];
    const txSheetId = snapshot.sheetIds[txTitle];
    const txRowMetaById = snapshot.txRowMetaById;
    const syncedAtIso = new Date(clock()).toISOString();

    let syncedCount = 0;
    let failedCount = 0;
    let conflictResolved = false;
    let message = '';

    // 1. Apply pendingRenames directly to matching sheet rows
    if (renames.length > 0) {
      const validRenames = [];
      for (const r of renames) {
        const validKind = Boolean(RENAME_KIND_MATCHERS[r?.kind]);
        const fromVal = String(r?.oldName ?? r?.from ?? '').trim();
        const toVal = String(r?.newName ?? r?.to ?? '').trim();
        if (!validKind || !fromVal || !toVal || fromVal === toVal) {
          store.markPendingRenameFailed(r.id, '無效的更名規則');
          continue;
        }
        validRenames.push(r);
      }

      if (validRenames.length > 0) {
        const pendingUpdatesById = new Map();
        for (const tx of snapshot.transactions) {
          let current = tx;
          let changed = false;
          for (const r of validRenames) {
            const next = applyRenameToTxRecord(current, r);
            if (next) {
              current = next;
              changed = true;
            }
          }
          if (changed) {
            pendingUpdatesById.set(tx.id, current);
          }
        }
        let renameFailed = false;
        if (pendingUpdatesById.size > 0) {
          const updates = [];
          for (const [id, record] of pendingUpdatesById.entries()) {
            const meta = txRowMetaById.get(id);
            if (!meta) continue;
            updates.push({
              rowNumber: meta.rowNumber,
              record: { ...record, syncedAt: syncedAtIso },
              existingRowValues: meta.rawRow,
            });
          }
          for (let i = 0; i < updates.length; i += MAX_MUTATION_BATCH_SIZE) {
            const batch = updates.slice(i, i + MAX_MUTATION_BATCH_SIZE);
            const updRes = await client.updateTransactionRows(spreadsheetId, batch, txHeaders);
            if (!updRes.ok) {
              if (!updRes.retryable && !updRes.offline && !updRes.needsReauth && !updRes.sheetMissing) {
                for (const r of validRenames) {
                  store.markPendingRenameFailed(r.id, updRes.message || '批次更名失敗');
                }
                renameFailed = true;
                break;
              }
              return { ...updRes, syncedCount, failedCount };
            }
          }
        }
        if (!renameFailed) {
          for (const r of validRenames) {
            store.removePendingRename(r.id);
          }
        }
      }
    }

    // 2. Flush queue in order: create -> update -> delete
    const currentQueue = store.getQueue().filter((item) => isReadyPending(item));
    const creates = currentQueue.filter((item) => item.op === QUEUE_OP.create);
    const updates = currentQueue.filter((item) => item.op === QUEUE_OP.update);
    const deletes = currentQueue.filter((item) => item.op === QUEUE_OP.delete);

    // 2a. Creates
    for (let i = 0; i < creates.length; i += MAX_CREATE_BATCH_SIZE) {
      const batch = creates.slice(i, i + MAX_CREATE_BATCH_SIZE);
      const revMap = new Map(batch.map((item) => [item.id, item._rev || 0]));
      store.markQueueInFlight(batch.map((item) => item.id));

      const toAppend = [];
      const alreadyExists = [];
      for (const item of batch) {
        if (txRowMetaById.has(item.id)) {
          alreadyExists.push(item.id);
        } else {
          toAppend.push(toCleanSheetRecord(item, syncedAtIso));
        }
      }

      if (toAppend.length > 0) {
        const appRes = await client.appendTransactions(spreadsheetId, toAppend, txHeaders);
        if (!appRes.ok) {
          return { ...appRes, syncedCount, failedCount };
        }
      }

      const syncedIds = batch.map((item) => item.id);
      const dupSet = new Set(alreadyExists);
      store.markSynced(
        batch.map((item) => ({
          id: item.id,
          expectedRev: revMap.get(item.id),
          expectedOp: QUEUE_OP.create,
          promotedFromDuplicate: dupSet.has(item.id),
        })),
      );
      syncedCount += syncedIds.length;
    }

    // 2b. Updates
    for (let i = 0; i < updates.length; i += MAX_MUTATION_BATCH_SIZE) {
      const batch = updates.slice(i, i + MAX_MUTATION_BATCH_SIZE);
      const revMap = new Map(batch.map((item) => [item.id, item._rev || 0]));
      store.markQueueInFlight(batch.map((item) => item.id));

      const sheetUpdates = [];
      const foundIds = [];
      for (const item of batch) {
        const meta = txRowMetaById.get(item.id);
        if (!meta) {
          store.markFailed([item.id], '找不到雲端紀錄（可能已在試算表被刪除）');
          failedCount += 1;
          continue;
        }
        sheetUpdates.push({
          rowNumber: meta.rowNumber,
          record: toCleanSheetRecord(item, syncedAtIso),
          existingRowValues: meta.rawRow,
        });
        foundIds.push(item.id);
      }

      if (sheetUpdates.length > 0) {
        const updRes = await client.updateTransactionRows(spreadsheetId, sheetUpdates, txHeaders);
        if (!updRes.ok) {
          return { ...updRes, syncedCount, failedCount };
        }
        store.markSynced(
          foundIds.map((id) => ({
            id,
            expectedRev: revMap.get(id),
            expectedOp: QUEUE_OP.update,
          })),
        );
        syncedCount += foundIds.length;
      }
    }

    // 2c. Deletes (sort descending BEFORE slicing so earlier delete batches never shift later row numbers)
    const sortedDeletes = deletes.slice().sort((a, b) => {
      const rowA = txRowMetaById.get(a.id)?.rowNumber || 0;
      const rowB = txRowMetaById.get(b.id)?.rowNumber || 0;
      return rowB - rowA;
    });
    for (let i = 0; i < sortedDeletes.length; i += MAX_DELETE_BATCH_SIZE) {
      const batch = sortedDeletes.slice(i, i + MAX_DELETE_BATCH_SIZE);
      const revMap = new Map(batch.map((item) => [item.id, item._rev || 0]));
      store.markQueueInFlight(batch.map((item) => item.id));

      const rowsToDelete = [];
      for (const item of batch) {
        const meta = txRowMetaById.get(item.id);
        if (meta) rowsToDelete.push(meta.rowNumber);
      }

      if (rowsToDelete.length > 0 && txSheetId !== undefined) {
        const delRes = await client.deleteTransactionRows(spreadsheetId, txSheetId, rowsToDelete);
        if (!delRes.ok) {
          return { ...delRes, syncedCount, failedCount };
        }
      }

      const deletedIds = batch.map((item) => item.id);
      store.markSynced(
        deletedIds.map((id) => ({
          id,
          expectedRev: revMap.get(id),
          expectedOp: QUEUE_OP.delete,
        })),
      );
      syncedCount += deletedIds.length;
    }

    // 3. Flush Settings (CAS check)
    if (catalogsDirty) {
      const setRes = await flushSettingsOnSnapshot(spreadsheetId, snapshot);
      if (!setRes.ok) {
        return { ...setRes, syncedCount, failedCount };
      }
      if (setRes.conflictResolved) {
        conflictResolved = true;
        message = setRes.message || '';
      }
    }

    return {
      ok: true,
      syncedCount,
      failedCount,
      conflictResolved,
      message,
    };
  }

  async function syncPending() {
    if (inflightSync) {
      followUpRequested = true;
      return inflightSync;
    }
    if (!acquireCrossTabLock()) {
      return { ok: true, skipped: true, lockedByOtherTab: true, syncedCount: 0, failedCount: 0 };
    }

    inflightSync = (async () => {
      try {
        let totalSynced = 0;
        let totalFailed = 0;
        let lastRes = { ok: true, skipped: true, syncedCount: 0, failedCount: 0 };
        let conflictResolved = false;
        let conflictMessage = '';

        for (let pass = 0; pass < MAX_FOLLOWUP_PASSES; pass += 1) {
          followUpRequested = false;
          const res = await runSingleSyncPass();
          totalSynced += Number(res.syncedCount) || 0;
          totalFailed += Number(res.failedCount) || 0;
          if (res.conflictResolved) {
            conflictResolved = true;
            conflictMessage = res.message || conflictMessage;
          }
          lastRes = res;
          if (!res.ok) break;
          if (!followUpRequested) break;
        }

        return {
          ...lastRes,
          syncedCount: totalSynced,
          failedCount: totalFailed,
          conflictResolved,
          ...(conflictMessage ? { message: conflictMessage } : {}),
        };
      } finally {
        inflightSync = null;
        followUpRequested = false;
        releaseCrossTabLock();
      }
    })();

    return inflightSync;
  }

  async function syncSettings() {
    if (!isOnline()) return { ok: false, offline: true, message: '目前離線' };
    const spreadsheetId = getSpreadsheetId();
    if (!store.hasValidConfig() || !spreadsheetId) {
      return { ok: false, unconfigured: true, message: '尚未連結 Google 試算表' };
    }
    if (!hasValidToken()) {
      return { ok: false, error: 'UNAUTHORIZED', needsReauth: true, message: 'Google 授權已過期' };
    }
    const snapshot = await client.readAllSheets(spreadsheetId);
    if (!snapshot.ok) return snapshot;
    return flushSettingsOnSnapshot(spreadsheetId, snapshot);
  }

  async function fetchRemoteVersion() {
    if (!isOnline()) return { ok: false, offline: true };
    const spreadsheetId = getSpreadsheetId();
    if (!store.hasValidConfig() || !spreadsheetId) {
      return { ok: false, unconfigured: true };
    }
    if (!hasValidToken()) {
      return { ok: false, error: 'UNAUTHORIZED', needsReauth: true };
    }
    const meta = await client.getSpreadsheetDriveMeta(spreadsheetId);
    if (meta.ok) {
      return { ok: true, txVer: meta.modifiedTime || '' };
    }
    // User-pasted legacy spreadsheetId may not be visible to drive.file;
    // gracefully fall back to Sheets API (which is authoritative for 404).
    if (meta.sheetMissing || meta.status === 404) {
      return { ok: true, txVer: '', fallbackPull: true };
    }
    return meta;
  }

  async function refreshAll() {
    if (!isOnline()) {
      return { ok: false, offline: true, message: '離線快取中，暫無法連線同步' };
    }
    const spreadsheetId = getSpreadsheetId();
    if (!store.hasValidConfig() || !spreadsheetId) {
      return { ok: false, unconfigured: true, message: '尚未連結 Google 試算表' };
    }
    if (!hasValidToken()) {
      return {
        ok: false,
        error: 'UNAUTHORIZED',
        needsReauth: true,
        message: 'Google 授權已過期，請重新連結 Google 帳號',
      };
    }

    const syncRes = await syncPending();
    if (!syncRes.ok && (syncRes.needsReauth || syncRes.sheetMissing || syncRes.offline)) {
      return syncRes;
    }

    const snapshot = await client.readAllSheets(spreadsheetId);
    if (!snapshot.ok) return snapshot;

    store.applyRemoteAllTransactions(snapshot.transactions);
    if (snapshot.title && snapshot.title !== store.getConfig().spreadsheetTitle) {
      store.saveConfig({ spreadsheetTitle: snapshot.title });
    }

    if (snapshot.settingsMap && Object.keys(snapshot.settingsMap).length > 0 && !store.getCatalogs().dirty) {
      const cloudCatalogs = parseSettingsMapToCatalogs(snapshot.settingsMap);
      store.applyRemoteCatalogs(cloudCatalogs);
    }

    let txVer = '';
    const meta = await client.getSpreadsheetDriveMeta(spreadsheetId);
    if (meta.ok && meta.modifiedTime) {
      txVer = meta.modifiedTime;
    }

    return {
      ok: true,
      transactions: snapshot.transactions,
      title: snapshot.title,
      txVer,
      conflictResolved: Boolean(syncRes.conflictResolved),
      message: syncRes.conflictResolved ? syncRes.message : '',
    };
  }

  async function refreshMonth(_month) {
    return refreshAll();
  }

  async function refreshYear(_year) {
    return refreshAll();
  }

  async function checkLedgerUsage(ledgerName) {
    const clean = typeof ledgerName === 'string' ? ledgerName.trim() : '';
    if (!clean) return { ok: false, message: '缺少帳本名稱' };
    const count =
      typeof store.countLedgerTransactions === 'function'
        ? store.countLedgerTransactions(clean)
        : 0;
    return { ok: true, count };
  }

  async function searchCloud({ query = '', limit = 200 } = {}) {
    const cleanQuery = typeof query === 'string' ? query.trim().slice(0, 100) : '';
    if (!cleanQuery) {
      return { ok: true, query: '', transactions: [], totalMatched: 0, truncated: false };
    }
    const safeLimit = Math.max(1, Math.min(300, Math.trunc(Number(limit) || 200)));
    const result = store.searchLocalTransactions({ query: cleanQuery });
    const list = Array.isArray(result?.transactions)
      ? result.transactions
      : Array.isArray(result)
      ? result
      : [];
    const truncated = list.length > safeLimit;
    return {
      ok: true,
      query: cleanQuery,
      transactions: truncated ? list.slice(0, safeLimit) : list,
      totalMatched: list.length,
      truncated,
    };
  }

  return {
    connectAndInit,
    syncSchema,
    testConnection,
    syncPending,
    syncSettings,
    checkLedgerUsage,
    fetchRemoteVersion,
    refreshAll,
    refreshMonth,
    refreshYear,
    searchCloud,
  };
}
