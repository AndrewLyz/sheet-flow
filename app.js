/**
 * SheetFlow 核心領域模型、同步引擎與 iOS PWA 介面控制器。
 * 純 ES6+ 零依賴模組，直接相容靜態託管與 Node 測試環境。
 */

export const APP_VERSION = '0.02.0.1';

export const EXPENSE_CATEGORIES = Object.freeze([
  '餐飲',
  '交通',
  '購物',
  '日用',
  '娛樂',
  '居家',
  '醫療',
  '其他',
]);

export const INCOME_CATEGORIES = Object.freeze([
  '薪資',
  '獎金',
  '投資',
  '副業',
  '其他',
]);

export const PAYMENT_METHODS = Object.freeze([
  '現金',
  '信用卡',
  '行動支付',
  '儲值卡',
  '轉帳',
]);

export const CATEGORY_ICONS = Object.freeze({
  餐飲: '🍜',
  交通: '🚇',
  購物: '🛍️',
  日用: '🧻',
  娛樂: '🎬',
  居家: '🏠',
  醫療: '💊',
  薪資: '💼',
  獎金: '🎁',
  投資: '📈',
  副業: '💻',
  其他: '📦',
});

/**
 * 將 Date 物件轉為本地時區的 YYYY-MM-DD 字串，避免 UTC 跨日偏移。
 */
export function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 格式化新台幣整數金額（千分位逗號）。
 */
export function formatCurrency(amount) {
  const n = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return n.toLocaleString('en-US');
}

/**
 * 解析日期輸入值；若 iOS Safari 日期選擇器按「重置」清空，自動回復為預設日期。
 */
export function resolveDateInput(rawValue, fallbackDate) {
  if (typeof rawValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawValue)) {
    return rawValue;
  }
  return fallbackDate;
}

export const TX_TYPE = Object.freeze({
  expense: '支出',
  income: '收入',
});

export const SYNC_STATUS = Object.freeze({
  synced: 'synced',
  pending: 'pending',
  failed: 'failed',
});

export const QUEUE_OP = Object.freeze({
  create: 'create',
  update: 'update',
  delete: 'delete',
});

/**
 * 驗證並正規化 BYOC 設定欄位（供 saveConfig 與 testConnection 共用）。
 */
function validateConfigInput(rawConfig) {
  const validUrl = validateGasUrl(rawConfig?.gasUrl);
  if (!validUrl) {
    return {
      ok: false,
      error: 'INVALID_URL',
      message: '請輸入有效的 HTTPS Google Apps Script Web App 網址',
    };
  }
  const cleanToken = typeof rawConfig?.token === 'string' ? rawConfig.token.trim() : '';
  if (!cleanToken) {
    return {
      ok: false,
      error: 'MISSING_TOKEN',
      message: '請輸入自訂通關密鑰（Token）',
    };
  }
  return { ok: true, config: { gasUrl: validUrl, token: cleanToken } };
}

/**
 * 驗證並正規化記帳紀錄欄位，供新增與編輯共用。
 */
function validateTransactionFields({ date, type, category, amount, paymentMethod, note = '' }) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('交易日期格式須為 YYYY-MM-DD');
  }
  if (type !== TX_TYPE.expense && type !== TX_TYPE.income) {
    throw new Error('收支類型僅限支出或收入');
  }
  const allowedCategories = type === TX_TYPE.income ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  if (!allowedCategories.includes(category)) {
    throw new Error('分類不屬於指定的收支類型');
  }
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error('金額必須為大於 0 的新台幣整數');
  }
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    throw new Error('不支援的付款方式');
  }
  return {
    date,
    type,
    category,
    amount,
    paymentMethod,
    note: typeof note === 'string' ? note.trim() : '',
  };
}

/**
 * 驗證 GAS Web App 網址是否為合法的 HTTPS URL。
 */
export function validateGasUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return trimmed;
  } catch {
    return null;
  }
}

/**
 * 新台幣整數金額自訂鍵盤狀態機（上限 8 位數、不支援小數與運算）。
 */
export function createAmountKeypad() {
  const MAX_DIGITS = 8;
  let buffer = '0';

  return {
    pressDigit(ch) {
      if (typeof ch !== 'string' || !/^[0-9]$/.test(ch)) return;
      if (buffer === '0') {
        buffer = ch;
        return;
      }
      if (buffer.length >= MAX_DIGITS) return;
      buffer += ch;
    },
    backspace() {
      buffer = buffer.length <= 1 ? '0' : buffer.slice(0, -1);
    },
    clear() {
      buffer = '0';
    },
    getValue() {
      return Number.parseInt(buffer, 10) || 0;
    },
    formatDisplay() {
      return formatCurrency(Number.parseInt(buffer, 10) || 0);
    },
  };
}

const STORAGE_KEYS = Object.freeze({
  config: 'sheetflow_config',
  queue: 'sheetflow_queue',
  remoteCache: 'sheetflow_remote_cache',
  prefs: 'sheetflow_prefs',
});

function readJson(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function writeJson(storage, key, value) {
  storage.setItem(key, JSON.stringify(value));
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 帳本狀態、BYOC 設定與本機離線佇列管理模組。
 */
export function createLedgerStore({
  storage,
  clock = () => new Date().toISOString(),
  idGenerator = () =>
    typeof globalThis.crypto?.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `sf_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
} = {}) {
  function getConfig() {
    const raw = readJson(storage, STORAGE_KEYS.config, {});
    if (!isPlainObject(raw)) return { gasUrl: '', token: '' };
    return {
      gasUrl: typeof raw.gasUrl === 'string' ? raw.gasUrl : '',
      token: typeof raw.token === 'string' ? raw.token : '',
    };
  }

  function hasValidConfig() {
    const cfg = getConfig();
    return Boolean(validateGasUrl(cfg.gasUrl) && cfg.token.trim());
  }

  function saveConfig(rawConfig) {
    const validated = validateConfigInput(rawConfig);
    if (!validated.ok) {
      throw new Error(validated.message);
    }
    writeJson(storage, STORAGE_KEYS.config, validated.config);
    return validated.config;
  }

  function clearConfig() {
    storage.removeItem(STORAGE_KEYS.config);
  }

  function getPrefs() {
    const raw = readJson(storage, STORAGE_KEYS.prefs, {});
    return isPlainObject(raw) ? raw : {};
  }

  function getLastPaymentMethod() {
    const prefs = getPrefs();
    return PAYMENT_METHODS.includes(prefs.lastPaymentMethod)
      ? prefs.lastPaymentMethod
      : '現金';
  }

  function setLastPaymentMethod(method) {
    if (!PAYMENT_METHODS.includes(method)) return;
    const prefs = getPrefs();
    writeJson(storage, STORAGE_KEYS.prefs, { ...prefs, lastPaymentMethod: method });
  }

  function normalizeQueueItem(item) {
    const op =
      item?.op === QUEUE_OP.update || item?.op === QUEUE_OP.delete
        ? item.op
        : QUEUE_OP.create;
    return { ...item, op };
  }

  function readQueue() {
    const raw = readJson(storage, STORAGE_KEYS.queue, []);
    return Array.isArray(raw) ? raw.map(normalizeQueueItem) : [];
  }

  function writeQueue(queue) {
    writeJson(storage, STORAGE_KEYS.queue, queue);
  }

  function readRemoteCache() {
    const raw = readJson(storage, STORAGE_KEYS.remoteCache, {});
    return isPlainObject(raw) ? raw : {};
  }

  function writeRemoteCache(cache) {
    writeJson(storage, STORAGE_KEYS.remoteCache, cache);
  }

  function findInRemoteCache(cache, targetId) {
    for (const rows of Object.values(cache)) {
      if (!Array.isArray(rows)) continue;
      const hit = rows.find((row) => row.id === targetId);
      if (hit) return hit;
    }
    return null;
  }

  function removeFromRemoteCache(cache, targetId) {
    let changed = false;
    let preservedCreatedAt = '';
    for (const [monthKey, rows] of Object.entries(cache)) {
      if (!Array.isArray(rows)) continue;
      const hit = rows.find((row) => row.id === targetId);
      if (hit && !preservedCreatedAt) {
        preservedCreatedAt = String(hit.createdAt || '');
      }
      const filtered = rows.filter((row) => row.id !== targetId);
      if (filtered.length !== rows.length) {
        cache[monthKey] = filtered;
        changed = true;
      }
    }
    return { changed, preservedCreatedAt };
  }

  function upsertInRemoteCache(cache, tx) {
    const { preservedCreatedAt } = removeFromRemoteCache(cache, tx.id);
    const targetMonth = String(tx.date || '').slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(targetMonth)) return null;
    const bucket = Array.isArray(cache[targetMonth]) ? cache[targetMonth] : [];
    const normalized = {
      id: tx.id,
      date: String(tx.date || ''),
      type: tx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense,
      category: String(tx.category || '其他'),
      amount: Math.round(Number(tx.amount) || 0),
      paymentMethod: String(tx.paymentMethod || '現金'),
      note: typeof tx.note === 'string' ? tx.note : '',
      syncStatus: SYNC_STATUS.synced,
      lastError: '',
      createdAt: String(tx.createdAt || tx.syncedAt || preservedCreatedAt || clock()),
    };
    bucket.push(normalized);
    cache[targetMonth] = bucket;
    return normalized;
  }

  function getQueue() {
    return readQueue().map((item) => ({ ...item }));
  }

  function addTransaction(fields) {
    const valid = validateTransactionFields(fields);
    const tx = {
      id: idGenerator(),
      op: QUEUE_OP.create,
      ...valid,
      syncStatus: SYNC_STATUS.pending,
      lastError: '',
      createdAt: clock(),
    };

    const queue = readQueue();
    queue.push(tx);
    writeQueue(queue);
    setLastPaymentMethod(valid.paymentMethod);
    return { ...tx };
  }

  function queueEditTransaction(id, fields) {
    const targetId = String(id || '').trim();
    if (!targetId) {
      throw new Error('缺少記帳紀錄 ID');
    }
    const valid = validateTransactionFields(fields);
    const queue = readQueue();
    const index = queue.findIndex((item) => item.id === targetId);

    if (index !== -1) {
      if (queue[index].op === QUEUE_OP.delete) {
        throw new Error('該筆紀錄已排隊刪除');
      }
      const updated = {
        ...queue[index],
        ...valid,
        syncStatus: SYNC_STATUS.pending,
        lastError: '',
      };
      queue[index] = updated;
      writeQueue(queue);
      return { ...updated };
    }

    const cache = readRemoteCache();
    const cached = findInRemoteCache(cache, targetId);
    if (!cached) {
      throw new Error('找不到該筆記帳紀錄');
    }

    const queuedEdit = {
      id: targetId,
      op: QUEUE_OP.update,
      ...valid,
      syncStatus: SYNC_STATUS.pending,
      lastError: '',
      createdAt: String(cached.createdAt || clock()),
    };
    queue.push(queuedEdit);
    writeQueue(queue);
    return { ...queuedEdit };
  }

  function updateQueueItem(id, fields) {
    const queue = readQueue();
    if (!queue.some((item) => item.id === id)) {
      throw new Error('找不到該筆待同步紀錄');
    }
    return queueEditTransaction(id, fields);
  }

  function queueDeleteTransaction(id) {
    const targetId = String(id || '').trim();
    if (!targetId) {
      throw new Error('缺少記帳紀錄 ID');
    }
    const queue = readQueue();
    const index = queue.findIndex((item) => item.id === targetId);

    if (index !== -1) {
      const existing = queue[index];
      if (existing.op === QUEUE_OP.create) {
        queue.splice(index, 1);
        writeQueue(queue);
        return { coalesced: 'discarded', id: targetId };
      }
      queue[index] = {
        ...existing,
        op: QUEUE_OP.delete,
        syncStatus: SYNC_STATUS.pending,
        lastError: '',
      };
      writeQueue(queue);
      return { coalesced: 'delete', id: targetId };
    }

    const cache = readRemoteCache();
    const cached = findInRemoteCache(cache, targetId);
    if (!cached) {
      return { coalesced: 'noop', id: targetId };
    }

    queue.push({
      ...cached,
      id: targetId,
      op: QUEUE_OP.delete,
      syncStatus: SYNC_STATUS.pending,
      lastError: '',
      createdAt: String(cached.createdAt || clock()),
    });
    writeQueue(queue);
    return { coalesced: 'delete', id: targetId };
  }

  function updateRemoteTransaction(updatedTx) {
    const id = String(updatedTx?.id || '').trim();
    if (!id) {
      throw new Error('缺少記帳紀錄 ID');
    }
    const valid = validateTransactionFields(updatedTx);
    const cache = readRemoteCache();
    const normalized = upsertInRemoteCache(cache, { ...updatedTx, id, ...valid });
    writeRemoteCache(cache);
    return normalized ? { ...normalized } : null;
  }

  function deleteRemoteTransaction(id) {
    const targetId = String(id || '').trim();
    if (!targetId) return;
    const cache = readRemoteCache();
    const { changed } = removeFromRemoteCache(cache, targetId);
    if (changed) {
      writeRemoteCache(cache);
    }
  }

  function markSynced(ids) {
    const idSet = new Set(Array.isArray(ids) ? ids : []);
    if (idSet.size === 0) return;

    const queue = readQueue();
    const remaining = [];
    const cache = readRemoteCache();

    for (const item of queue) {
      if (!idSet.has(item.id)) {
        remaining.push(item);
        continue;
      }
      if (item.op === QUEUE_OP.delete) {
        removeFromRemoteCache(cache, item.id);
      } else {
        upsertInRemoteCache(cache, item);
      }
    }

    writeQueue(remaining);
    writeRemoteCache(cache);
  }

  function markFailed(ids, reason = '同步失敗') {
    const idSet = new Set(Array.isArray(ids) ? ids : []);
    if (idSet.size === 0) return;
    const queue = readQueue().map((item) =>
      idSet.has(item.id)
        ? { ...item, syncStatus: SYNC_STATUS.failed, lastError: String(reason || '同步失敗') }
        : item,
    );
    writeQueue(queue);
  }

  function retryQueueItem(id) {
    const queue = readQueue().map((item) =>
      item.id === id ? { ...item, syncStatus: SYNC_STATUS.pending, lastError: '' } : item,
    );
    writeQueue(queue);
  }

  function retryAllFailed() {
    const queue = readQueue().map((item) =>
      item.syncStatus === SYNC_STATUS.failed
        ? { ...item, syncStatus: SYNC_STATUS.pending, lastError: '' }
        : item,
    );
    writeQueue(queue);
  }

  function discardQueueItem(id) {
    const queue = readQueue().filter((item) => item.id !== id);
    writeQueue(queue);
  }

  function applyRemoteMonth(month, remoteRows) {
    if (!/^\d{4}-\d{2}$/.test(String(month || ''))) return;
    const list = Array.isArray(remoteRows) ? remoteRows : [];
    const normalized = [];
    const remoteIds = new Set();

    for (const row of list) {
      if (!isPlainObject(row) || !row.id) continue;
      const id = String(row.id);
      remoteIds.add(id);
      normalized.push({
        id,
        date: String(row.date || ''),
        type: row.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense,
        category: String(row.category || '其他'),
        amount: Math.round(Number(row.amount) || 0),
        paymentMethod: String(row.paymentMethod || '現金'),
        note: typeof row.note === 'string' ? row.note : '',
        syncStatus: SYNC_STATUS.synced,
        lastError: '',
        createdAt: String(row.syncedAt || row.createdAt || row.date || ''),
      });
    }

    const cache = readRemoteCache();
    cache[month] = normalized;
    writeRemoteCache(cache);

    if (remoteIds.size > 0) {
      const remaining = readQueue().filter(
        (item) => !(item.op === QUEUE_OP.create && remoteIds.has(item.id)),
      );
      writeQueue(remaining);
    }
  }

  function getMonthView(month) {
    const cache = readRemoteCache();
    const remoteRows = Array.isArray(cache[month]) ? cache[month] : [];
    const allQueue = readQueue();
    const queueById = new Map(allQueue.map((item) => [item.id, item]));

    const visible = [];
    for (const row of remoteRows) {
      if (queueById.has(row.id)) continue;
      if (String(row.date || '').slice(0, 7) === month) {
        visible.push({ ...row, syncStatus: SYNC_STATUS.synced, lastError: '' });
      }
    }
    for (const item of allQueue) {
      if (item.op === QUEUE_OP.delete) continue;
      if (String(item.date || '').slice(0, 7) === month) {
        visible.push({ ...item });
      }
    }

    const transactions = visible.sort((a, b) => {
      const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
      if (dateCmp !== 0) return dateCmp;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });

    let totalExpense = 0;
    let totalIncome = 0;
    const categoryTotals = new Map();

    for (const tx of transactions) {
      if (tx.type === TX_TYPE.income) {
        totalIncome += tx.amount;
      } else {
        totalExpense += tx.amount;
        categoryTotals.set(tx.category, (categoryTotals.get(tx.category) || 0) + tx.amount);
      }
    }

    const expenseBreakdown = Array.from(categoryTotals.entries())
      .filter(([, amount]) => amount > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount]) => ({
        category,
        amount,
        percentage:
          totalExpense > 0 ? Math.round((amount / totalExpense) * 1000) / 10 : 0,
      }));

    return {
      month,
      totalExpense,
      totalIncome,
      balance: totalIncome - totalExpense,
      expenseBreakdown,
      transactions,
      totalQueueCount: allQueue.length,
      pendingQueueCount: allQueue.filter((item) => item.syncStatus === SYNC_STATUS.pending).length,
      pendingDeletesCount: allQueue.filter((item) => item.op === QUEUE_OP.delete).length,
      failedDeletes: allQueue.filter(
        (item) => item.op === QUEUE_OP.delete && item.syncStatus === SYNC_STATUS.failed,
      ),
    };
  }

  return {
    getConfig,
    hasValidConfig,
    saveConfig,
    clearConfig,
    getLastPaymentMethod,
    setLastPaymentMethod,
    getQueue,
    addTransaction,
    markSynced,
    markFailed,
    retryQueueItem,
    retryAllFailed,
    discardQueueItem,
    queueEditTransaction,
    queueDeleteTransaction,
    updateQueueItem,
    updateRemoteTransaction,
    deleteRemoteTransaction,
    applyRemoteMonth,
    getMonthView,
  };
}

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

  async function fetchWithTimeout(url, options) {
    if (typeof AbortController === 'undefined' || !timeoutMs || timeoutMs <= 0) {
      return fetchImpl(url, options);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetchImpl(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  function buildGetUrl(gasUrl, params) {
    const url = new URL(gasUrl);
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, String(v));
    }
    return url.toString();
  }

  async function parseJsonResponse(res) {
    if (!res || !res.ok) {
      return { ok: false, error: 'HTTP_ERROR', message: `伺服器回應異常 (${res?.status || '未知'})` };
    }
    const data = await res.json();
    if (!isPlainObject(data)) {
      return { ok: false, error: 'INVALID_JSON', message: '伺服器回傳格式錯誤' };
    }
    return data;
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

    try {
      const url = buildGetUrl(validated.config.gasUrl, {
        action: 'ping',
        token: validated.config.token,
      });
      const res = await fetchWithTimeout(url, { method: 'GET', redirect: 'follow' });
      const data = await parseJsonResponse(res);
      if (!data.ok) {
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
    } catch {
      return { ok: false, error: 'NETWORK_ERROR', message: '無法連線至 GAS Web App，請檢查網址與部署權限' };
    }
  }

  async function postGasWithToken(payload) {
    const { gasUrl, token } = store.getConfig();
    const res = await fetchWithTimeout(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      body: JSON.stringify({ ...payload, token }),
    });
    return parseJsonResponse(res);
  }

  async function flushCreateBatch(creates) {
    if (creates.length === 0) return { ok: true, syncedCount: 0 };
    const sentIds = creates.map((item) => item.id);
    try {
      const data = await postGasWithToken({ transactions: creates });
      if (!data.ok) {
        const reason = data.message || '同步遭伺服器拒絕';
        if (NON_RETRYABLE_ERRORS.has(data.error)) {
          store.markFailed(sentIds, reason);
        }
        return { ok: false, error: data.error || 'SYNC_REJECTED', message: reason, syncedCount: 0 };
      }

      const hasAckArrays =
        Array.isArray(data.insertedIds) || Array.isArray(data.duplicateIds);
      const syncedIds = hasAckArrays
        ? [
            ...(Array.isArray(data.insertedIds) ? data.insertedIds : []),
            ...(Array.isArray(data.duplicateIds) ? data.duplicateIds : []),
          ]
        : sentIds;
      store.markSynced(syncedIds);
      return { ok: true, syncedCount: syncedIds.length };
    } catch {
      return {
        ok: false,
        offline: true,
        message: '目前離線或網路逾時，將於連線恢復後自動補傳',
        syncedCount: 0,
      };
    }
  }

  async function flushSingleMutation(item) {
    const action = item.op;
    const payload =
      action === QUEUE_OP.update
        ? {
            action: 'update',
            transaction: {
              id: item.id,
              date: item.date,
              type: item.type,
              category: item.category,
              amount: item.amount,
              paymentMethod: item.paymentMethod,
              note: item.note,
            },
          }
        : { action: 'delete', id: item.id };

    try {
      const data = await postGasWithToken(payload);
      if (!data.ok) {
        if (action === QUEUE_OP.delete && data.error === 'NOT_FOUND') {
          store.markSynced([item.id]);
          return { ok: true, syncedCount: 1 };
        }
        const reason = data.message || '同步遭伺服器拒絕';
        const nonRetryable =
          NON_RETRYABLE_ERRORS.has(data.error) ||
          (action === QUEUE_OP.update && data.error === 'NOT_FOUND');
        if (nonRetryable) {
          store.markFailed([item.id], reason);
        }
        return { ok: false, error: data.error || 'SYNC_REJECTED', message: reason, syncedCount: 0 };
      }

      if (data.action !== action) {
        const msg = '雲端 GAS 程式尚未更新，請先更新 Code.gs 並重新部署新版本';
        store.markFailed([item.id], msg);
        return { ok: false, error: 'OUTDATED_GAS', message: msg, syncedCount: 0 };
      }

      store.markSynced([item.id]);
      return { ok: true, syncedCount: 1 };
    } catch {
      return {
        ok: false,
        offline: true,
        message: '目前離線或網路逾時，將於連線恢復後自動補傳',
        syncedCount: 0,
      };
    }
  }

  function syncPending() {
    if (inflightSync) return inflightSync;

    inflightSync = (async () => {
      const pending = store.getQueue().filter((item) => item.syncStatus === SYNC_STATUS.pending);
      if (pending.length === 0) {
        return { ok: true, syncedCount: 0, skipped: true };
      }
      if (!isOnline()) {
        return { ok: false, offline: true, skipped: true, message: '目前離線，已暫存待同步佇列' };
      }
      if (!store.hasValidConfig()) {
        return { ok: false, unconfigured: true, skipped: true, message: '尚未設定連線資訊，已暫存待同步佇列' };
      }

      const creates = pending.filter((item) => item.op === QUEUE_OP.create);
      const updates = pending.filter((item) => item.op === QUEUE_OP.update);
      const deletes = pending.filter((item) => item.op === QUEUE_OP.delete);

      let syncedCount = 0;
      let firstFailure = null;

      const createRes = await flushCreateBatch(creates);
      syncedCount += createRes.syncedCount || 0;
      if (!createRes.ok) {
        if (createRes.offline) {
          return { ...createRes, syncedCount };
        }
        firstFailure = createRes;
      }

      for (const item of [...updates, ...deletes]) {
        const stepRes = await flushSingleMutation(item);
        syncedCount += stepRes.syncedCount || 0;
        if (!stepRes.ok) {
          if (stepRes.offline) {
            return { ...stepRes, syncedCount };
          }
          if (!firstFailure) firstFailure = stepRes;
        }
      }

      if (firstFailure) {
        return {
          ok: false,
          error: firstFailure.error,
          message: firstFailure.message,
          syncedCount,
        };
      }
      return { ok: true, syncedCount };
    })();

    inflightSync.finally(() => {
      inflightSync = null;
    });
    return inflightSync;
  }

  async function refreshMonth(month) {
    if (!isOnline()) {
      return {
        ok: false,
        offline: true,
        message: '目前離線，顯示本機快取資料',
        view: store.getMonthView(month),
      };
    }
    if (!store.hasValidConfig()) {
      return {
        ok: false,
        unconfigured: true,
        message: '尚未設定連線資訊，僅顯示本機資料',
        view: store.getMonthView(month),
      };
    }

    await syncPending();

    const { gasUrl, token } = store.getConfig();
    try {
      const url = buildGetUrl(gasUrl, { action: 'list', month, token });
      const res = await fetchWithTimeout(url, { method: 'GET', redirect: 'follow' });
      const data = await parseJsonResponse(res);
      if (!data.ok) {
        return {
          ok: false,
          error: data.error || 'LIST_FAILED',
          message: data.message || '無法取得雲端明細',
          view: store.getMonthView(month),
        };
      }
      store.applyRemoteMonth(month, data.transactions);
      return { ok: true, view: store.getMonthView(month) };
    } catch {
      return {
        ok: false,
        offline: true,
        message: '網路連線失敗或逾時，顯示本機快取資料',
        view: store.getMonthView(month),
      };
    }
  }

  return {
    testConnection,
    syncPending,
    refreshMonth,
  };
}

function shiftYearMonth(ym, delta) {
  const [yStr, mStr] = String(ym).split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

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

/**
 * 瀏覽器端 PWA UI 控制器（Node 測試環境不會執行）。
 */
function initBrowserApp() {
  const store = createLedgerStore({ storage: window.localStorage });
  const syncEngine = createSyncEngine({ store });
  const keypad = createAmountKeypad();

  const state = {
    activeTab: store.hasValidConfig() ? 'capture' : 'settings',
    txType: '支出',
    selectedCategory: EXPENSE_CATEGORIES[0],
    selectedPayment: store.getLastPaymentMethod(),
    selectedMonth: formatLocalDate(new Date()).slice(0, 7),
    isSyncing: false,
    editingTx: null,
    editType: '支出',
  };

  const els = {
    toast: document.getElementById('toast'),
    views: {
      capture: document.getElementById('view-capture'),
      records: document.getElementById('view-records'),
      settings: document.getElementById('view-settings'),
    },
    tabBtns: Array.from(document.querySelectorAll('.tab-item')),
    navQueueBadge: document.getElementById('nav-queue-badge'),
    captureNetworkPill: document.getElementById('capture-network-pill'),
    segmentBtns: Array.from(document.querySelectorAll('#view-capture .segment-btn')),
    amountBanner: document.querySelector('.amount-banner'),
    amountDisplay: document.getElementById('amount-display'),
    categoryGrid: document.getElementById('category-grid'),
    paymentPills: document.getElementById('payment-pills'),
    txDate: document.getElementById('tx-date'),
    txNote: document.getElementById('tx-note'),
    keypadGrid: document.getElementById('keypad-grid'),
    submitTxBtn: document.getElementById('submit-tx-btn'),
    monthPicker: document.getElementById('month-picker'),
    prevMonthBtn: document.getElementById('prev-month-btn'),
    nextMonthBtn: document.getElementById('next-month-btn'),
    syncNowBtn: document.getElementById('sync-now-btn'),
    recordsStatusBanner: document.getElementById('records-status-banner'),
    summaryExpense: document.getElementById('summary-expense'),
    summaryIncome: document.getElementById('summary-income'),
    summaryBalance: document.getElementById('summary-balance'),
    breakdownHint: document.getElementById('breakdown-hint'),
    breakdownList: document.getElementById('breakdown-list'),
    recordsCount: document.getElementById('records-count'),
    txList: document.getElementById('tx-list'),
    onboardingBanner: document.getElementById('onboarding-banner'),
    settingsForm: document.getElementById('settings-form'),
    gasUrlInput: document.getElementById('gas-url-input'),
    gasTokenInput: document.getElementById('gas-token-input'),
    toggleTokenBtn: document.getElementById('toggle-token-btn'),
    testConnectionBtn: document.getElementById('test-connection-btn'),
    connectionResult: document.getElementById('connection-result'),
    clearConfigBtn: document.getElementById('clear-config-btn'),
    appVersion: document.getElementById('app-version'),
    editModal: document.getElementById('edit-modal'),
    editForm: document.getElementById('edit-form'),
    editCloseBtn: document.getElementById('edit-close-btn'),
    editCancelBtn: document.getElementById('edit-cancel-btn'),
    editSaveBtn: document.getElementById('edit-save-btn'),
    editSegmentBtns: Array.from(document.querySelectorAll('.edit-segment-btn')),
    editAmount: document.getElementById('edit-amount'),
    editCategory: document.getElementById('edit-category'),
    editPayment: document.getElementById('edit-payment'),
    editDate: document.getElementById('edit-date'),
    editNote: document.getElementById('edit-note'),
    editError: document.getElementById('edit-error'),
  };

  let toastTimer = null;
  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2200);
  }

  function updateStatusIndicators() {
    const queue = store.getQueue();
    const pendingCount = queue.filter((i) => i.syncStatus === 'pending').length;
    const failedCount = queue.filter((i) => i.syncStatus === 'failed').length;
    const unsyncedCount = queue.length;

    if (els.navQueueBadge) {
      els.navQueueBadge.hidden = unsyncedCount === 0;
      els.navQueueBadge.textContent = String(unsyncedCount);
    }

    if (els.captureNetworkPill) {
      els.captureNetworkPill.classList.remove('is-warning');
      if (failedCount > 0) {
        els.captureNetworkPill.textContent = `同步失敗 ${failedCount}`;
        els.captureNetworkPill.classList.add('is-warning');
      } else if (!navigator.onLine) {
        els.captureNetworkPill.textContent = pendingCount > 0 ? `離線・待同步 ${pendingCount}` : '目前離線';
        els.captureNetworkPill.classList.add('is-warning');
      } else if (!store.hasValidConfig()) {
        els.captureNetworkPill.textContent = pendingCount > 0 ? `未連線・待同步 ${pendingCount}` : '未設定連線';
        els.captureNetworkPill.classList.add('is-warning');
      } else if (pendingCount > 0) {
        els.captureNetworkPill.textContent = `待同步 ${pendingCount}`;
        els.captureNetworkPill.classList.add('is-warning');
      } else {
        els.captureNetworkPill.textContent = '已連線雲端';
      }
    }
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    for (const [key, view] of Object.entries(els.views)) {
      if (view) view.hidden = key !== tabName;
    }
    for (const btn of els.tabBtns) {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    }
    if (tabName === 'records') {
      renderRecords();
    } else if (tabName === 'settings') {
      renderSettings();
    }
  }

  function renderAmountAndSubmit() {
    els.amountDisplay.textContent = keypad.formatDisplay();
    els.amountBanner.classList.toggle('is-income', state.txType === '收入');
    els.submitTxBtn.disabled = keypad.getValue() <= 0;
  }

  function renderCategories() {
    const categories = state.txType === '收入' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!categories.includes(state.selectedCategory)) {
      state.selectedCategory = categories[0];
    }
    els.categoryGrid.replaceChildren();
    for (const cat of categories) {
      const btn = createEl('button', 'cat-btn');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      const selected = cat === state.selectedCategory;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
      btn.appendChild(createEl('span', 'cat-emoji', CATEGORY_ICONS[cat] || '📦'));
      btn.appendChild(createEl('span', 'cat-label', cat));
      btn.addEventListener('click', () => {
        state.selectedCategory = cat;
        renderCategories();
      });
      els.categoryGrid.appendChild(btn);
    }
  }

  function renderPaymentMethods() {
    els.paymentPills.replaceChildren();
    for (const method of PAYMENT_METHODS) {
      const btn = createEl('button', 'pill-btn', method);
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      const selected = method === state.selectedPayment;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
      btn.addEventListener('click', () => {
        state.selectedPayment = method;
        store.setLastPaymentMethod(method);
        renderPaymentMethods();
      });
      els.paymentPills.appendChild(btn);
    }
  }

  function renderRecords() {
    els.monthPicker.value = state.selectedMonth;
    const view = store.getMonthView(state.selectedMonth);

    els.recordsStatusBanner.replaceChildren();
    els.recordsStatusBanner.classList.remove('is-danger-banner');

    if (view.failedDeletes.length > 0) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.classList.add('is-danger-banner');
      const reason = view.failedDeletes[0].lastError || '請檢查連線或試算表狀態';
      els.recordsStatusBanner.appendChild(
        createEl('span', '', `有 ${view.failedDeletes.length} 筆刪除作業同步失敗：${reason}`),
      );
      const actions = createEl('div', 'banner-actions');
      const retryDelBtn = createEl('button', 'mini-btn', '重試刪除');
      retryDelBtn.type = 'button';
      retryDelBtn.addEventListener('click', () => {
        for (const item of view.failedDeletes) {
          store.retryQueueItem(item.id);
        }
        updateStatusIndicators();
        renderRecords();
        void runBackgroundSync();
      });
      const cancelDelBtn = createEl('button', 'mini-btn is-danger', '取消刪除');
      cancelDelBtn.type = 'button';
      cancelDelBtn.addEventListener('click', () => {
        for (const item of view.failedDeletes) {
          store.discardQueueItem(item.id);
        }
        updateStatusIndicators();
        renderRecords();
        showToast('已取消刪除並恢復紀錄');
      });
      actions.appendChild(retryDelBtn);
      actions.appendChild(cancelDelBtn);
      els.recordsStatusBanner.appendChild(actions);
    } else if (!store.hasValidConfig()) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.textContent =
        '尚未設定 GAS 連線，目前僅顯示本機紀錄；完成設定後將自動補傳。';
    } else if (!navigator.onLine) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.textContent =
        view.pendingDeletesCount > 0
          ? `目前離線，另有 ${view.pendingDeletesCount} 筆刪除待同步，連線後將自動套用。`
          : '目前處於離線狀態，新增／編輯／刪除皆會於恢復連線後自動同步。';
    } else if (view.pendingDeletesCount > 0) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.textContent = `有 ${view.pendingDeletesCount} 筆刪除作業待同步至 Google Sheets。`;
    } else {
      els.recordsStatusBanner.hidden = true;
    }

    els.summaryExpense.textContent = `NT$ ${formatCurrency(view.totalExpense)}`;
    els.summaryIncome.textContent = `NT$ ${formatCurrency(view.totalIncome)}`;
    els.summaryBalance.textContent = formatSignedCurrency(view.balance);

    els.breakdownHint.textContent =
      view.totalExpense > 0 ? `總支出 NT$ ${formatCurrency(view.totalExpense)}` : '尚無支出';
    els.breakdownList.replaceChildren();
    if (view.expenseBreakdown.length === 0) {
      els.breakdownList.appendChild(createEl('div', 'empty-state', '本月尚無支出紀錄'));
    } else {
      for (const item of view.expenseBreakdown) {
        const row = createEl('div', 'breakdown-row');
        const meta = createEl('div', 'breakdown-meta');
        meta.appendChild(
          createEl('span', '', `${CATEGORY_ICONS[item.category] || '📦'} ${item.category}`),
        );
        meta.appendChild(
          createEl('span', '', `NT$ ${formatCurrency(item.amount)} (${item.percentage}%)`),
        );
        const track = createEl('div', 'breakdown-track');
        const fill = createEl('div', 'breakdown-fill');
        fill.style.width = `${Math.max(item.percentage, 3)}%`;
        track.appendChild(fill);
        row.appendChild(meta);
        row.appendChild(track);
        els.breakdownList.appendChild(row);
      }
    }

    els.recordsCount.textContent = `${view.transactions.length} 筆`;
    els.txList.replaceChildren();
    if (view.transactions.length === 0) {
      els.txList.appendChild(createEl('li', 'empty-state', '此月份尚無記帳明細'));
    } else {
      for (const tx of view.transactions) {
        const li = createEl('li', 'tx-item');
        const main = createEl('div', 'tx-main');
        const left = createEl('div', 'tx-left');
        left.appendChild(createEl('div', 'tx-icon-box', CATEGORY_ICONS[tx.category] || '📦'));

        const info = createEl('div', 'tx-info');
        const titleRow = createEl('div', 'tx-title-row');
        titleRow.appendChild(createEl('span', 'tx-cat', tx.category));
        titleRow.appendChild(createEl('span', 'tx-method', tx.paymentMethod));
        const subText = tx.note ? `${tx.date} · ${tx.note}` : tx.date;
        info.appendChild(titleRow);
        info.appendChild(createEl('span', 'tx-sub', subText));
        left.appendChild(info);

        const right = createEl('div', 'tx-right');
        const amountStr =
          tx.type === '收入'
            ? `+NT$ ${formatCurrency(tx.amount)}`
            : `-NT$ ${formatCurrency(tx.amount)}`;
        const amtEl = createEl(
          'span',
          `tx-amount ${tx.type === '收入' ? 'is-income' : 'is-expense'}`,
          amountStr,
        );
        const badgeMeta =
          tx.syncStatus === 'synced'
            ? { cls: 'is-synced', label: '已同步' }
            : tx.syncStatus === 'failed'
            ? { cls: 'is-failed', label: '同步失敗' }
            : { cls: 'is-pending', label: '待同步' };
        const badge = createEl('span', `status-badge ${badgeMeta.cls}`, badgeMeta.label);
        right.appendChild(amtEl);
        right.appendChild(badge);

        main.appendChild(left);
        main.appendChild(right);
        li.appendChild(main);

        const rowFooter = createEl('div', 'tx-row-footer');
        const errSpan =
          tx.syncStatus === SYNC_STATUS.failed && tx.lastError
            ? createEl('span', 'tx-error-msg', tx.lastError)
            : createEl('span', '', '');
        rowFooter.appendChild(errSpan);

        const btnWrap = createEl('div', 'tx-action-btns');
        const editBtn = createEl('button', 'mini-btn', '編輯');
        editBtn.type = 'button';
        editBtn.addEventListener('click', () => openEditModal(tx));
        btnWrap.appendChild(editBtn);

        if (tx.syncStatus !== SYNC_STATUS.synced) {
          const retryBtn = createEl('button', 'mini-btn', '重試');
          retryBtn.type = 'button';
          retryBtn.addEventListener('click', async () => {
            store.retryQueueItem(tx.id);
            updateStatusIndicators();
            renderRecords();
            await runBackgroundSync();
          });
          btnWrap.appendChild(retryBtn);

          if (tx.op === QUEUE_OP.update) {
            const revertBtn = createEl('button', 'mini-btn', '還原');
            revertBtn.type = 'button';
            revertBtn.addEventListener('click', () => {
              store.discardQueueItem(tx.id);
              updateStatusIndicators();
              renderRecords();
              showToast('已還原為雲端紀錄');
            });
            btnWrap.appendChild(revertBtn);

            const deleteBtn = createEl('button', 'mini-btn is-danger', '刪除');
            deleteBtn.type = 'button';
            deleteBtn.addEventListener('click', () => handleDeleteTransaction(tx));
            btnWrap.appendChild(deleteBtn);
          } else {
            const discardBtn = createEl('button', 'mini-btn is-danger', '移除');
            discardBtn.type = 'button';
            discardBtn.addEventListener('click', () => handleDeleteTransaction(tx));
            btnWrap.appendChild(discardBtn);
          }
        } else {
          const deleteBtn = createEl('button', 'mini-btn is-danger', '刪除');
          deleteBtn.type = 'button';
          deleteBtn.addEventListener('click', () => handleDeleteTransaction(tx));
          btnWrap.appendChild(deleteBtn);
        }

        rowFooter.appendChild(btnWrap);
        li.appendChild(rowFooter);

        els.txList.appendChild(li);
      }
    }
    updateStatusIndicators();
  }

  function renderEditSelectOptions(type, selectedCategory, selectedPayment) {
    const categories = type === TX_TYPE.income ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    els.editCategory.replaceChildren();
    for (const cat of categories) {
      const opt = createEl('option', '', `${CATEGORY_ICONS[cat] || '📦'} ${cat}`);
      opt.value = cat;
      if (cat === selectedCategory) opt.selected = true;
      els.editCategory.appendChild(opt);
    }

    els.editPayment.replaceChildren();
    for (const method of PAYMENT_METHODS) {
      const opt = createEl('option', '', method);
      opt.value = method;
      if (method === selectedPayment) opt.selected = true;
      els.editPayment.appendChild(opt);
    }
  }

  function applyEditTypeToggle(type) {
    state.editType = type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    for (const btn of els.editSegmentBtns) {
      const active = btn.dataset.editType === state.editType;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }
  }

  function setEditType(type) {
    applyEditTypeToggle(type);
    renderEditSelectOptions(state.editType, els.editCategory.value, els.editPayment.value);
  }

  function openEditModal(tx) {
    state.editingTx = tx;
    applyEditTypeToggle(tx.type);

    els.editAmount.value = String(tx.amount || '');
    renderEditSelectOptions(state.editType, tx.category, tx.paymentMethod);
    els.editDate.value = tx.date || formatLocalDate(new Date());
    els.editNote.value = tx.note || '';
    els.editError.hidden = true;
    els.editError.textContent = '';
    els.editSaveBtn.disabled = false;
    els.editSaveBtn.textContent = '儲存變更';
    els.editModal.hidden = false;
  }

  function closeEditModal() {
    state.editingTx = null;
    els.editModal.hidden = true;
    els.editError.hidden = true;
  }

  function handleDeleteTransaction(tx) {
    const isLocalCreate = tx.syncStatus !== SYNC_STATUS.synced && tx.op === QUEUE_OP.create;
    const promptMsg = isLocalCreate
      ? `確定要移除尚未同步的「${tx.category} NT$ ${formatCurrency(tx.amount)}」嗎？`
      : `確定要刪除「${tx.category} NT$ ${formatCurrency(tx.amount)}」嗎？`;
    if (!window.confirm(promptMsg)) {
      return;
    }

    const res = store.queueDeleteTransaction(tx.id);
    updateStatusIndicators();
    renderRecords();
    if (res.coalesced === 'discarded') {
      showToast('已移除未同步紀錄');
    } else {
      showToast('已刪除紀錄');
      void runBackgroundSync();
    }
  }

  function renderSettings() {
    const cfg = store.getConfig();
    els.gasUrlInput.value = cfg.gasUrl;
    els.gasTokenInput.value = cfg.token;
    els.onboardingBanner.hidden = store.hasValidConfig();
  }

  async function runBackgroundSync() {
    const result = await syncEngine.syncPending();
    updateStatusIndicators();
    if (state.activeTab === 'records') {
      renderRecords();
    }
    return result;
  }

  // 事件綁定
  for (const btn of els.tabBtns) {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  }

  for (const btn of els.segmentBtns) {
    btn.addEventListener('click', () => {
      state.txType = btn.dataset.type;
      for (const item of els.segmentBtns) {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      }
      renderCategories();
      renderAmountAndSubmit();
    });
  }

  els.keypadGrid.addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.dataset.key !== undefined) {
      keypad.pressDigit(btn.dataset.key);
    } else if (btn.dataset.action === 'backspace') {
      keypad.backspace();
    } else if (btn.dataset.action === 'clear') {
      keypad.clear();
    }
    renderAmountAndSubmit();
  });

  els.submitTxBtn.addEventListener('click', () => {
    const amount = keypad.getValue();
    if (amount <= 0) return;

    const date = els.txDate.value || formatLocalDate(new Date());
    try {
      store.addTransaction({
        date,
        type: state.txType,
        category: state.selectedCategory,
        amount,
        paymentMethod: state.selectedPayment,
        note: els.txNote.value,
      });
    } catch (err) {
      showToast(err.message || '記帳失敗');
      return;
    }

    keypad.clear();
    els.txNote.value = '';
    renderAmountAndSubmit();
    updateStatusIndicators();
    showToast('已記帳');
    void runBackgroundSync();
  });

  const syncCaptureDate = () => {
    els.txDate.value = resolveDateInput(els.txDate.value, formatLocalDate(new Date()));
  };
  els.txDate.addEventListener('change', syncCaptureDate);
  els.txDate.addEventListener('blur', syncCaptureDate);

  const syncMonthPicker = () => {
    if (/^\d{4}-\d{2}$/.test(els.monthPicker.value)) {
      state.selectedMonth = els.monthPicker.value;
      renderRecords();
    } else {
      els.monthPicker.value = state.selectedMonth;
    }
  };
  els.monthPicker.addEventListener('change', syncMonthPicker);
  els.monthPicker.addEventListener('blur', syncMonthPicker);

  els.prevMonthBtn.addEventListener('click', () => {
    state.selectedMonth = shiftYearMonth(state.selectedMonth, -1);
    renderRecords();
  });

  els.nextMonthBtn.addEventListener('click', () => {
    state.selectedMonth = shiftYearMonth(state.selectedMonth, 1);
    renderRecords();
  });

  els.syncNowBtn.addEventListener('click', async () => {
    if (state.isSyncing) return;
    state.isSyncing = true;
    els.syncNowBtn.disabled = true;
    els.syncNowBtn.textContent = '同步中…';
    try {
      const res = await syncEngine.refreshMonth(state.selectedMonth);
      renderRecords();
      if (res.ok) {
        showToast('同步完成');
      } else {
        showToast(res.message || '同步未完成');
      }
    } finally {
      state.isSyncing = false;
      els.syncNowBtn.disabled = false;
      els.syncNowBtn.textContent = '立即同步';
    }
  });

  els.toggleTokenBtn.addEventListener('click', () => {
    const isPassword = els.gasTokenInput.type === 'password';
    els.gasTokenInput.type = isPassword ? 'text' : 'password';
    els.toggleTokenBtn.textContent = isPassword ? '隱藏' : '顯示';
  });

  els.settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    els.connectionResult.hidden = true;
    try {
      store.saveConfig({
        gasUrl: els.gasUrlInput.value,
        token: els.gasTokenInput.value,
      });
    } catch (err) {
      els.connectionResult.hidden = false;
      els.connectionResult.className = 'connection-result is-error';
      els.connectionResult.textContent = err.message;
      return;
    }

    renderSettings();
    updateStatusIndicators();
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
        store.saveConfig({
          gasUrl: els.gasUrlInput.value,
          token: els.gasTokenInput.value,
        });
        renderSettings();
        updateStatusIndicators();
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

  els.clearConfigBtn.addEventListener('click', () => {
    store.clearConfig();
    els.connectionResult.hidden = true;
    renderSettings();
    updateStatusIndicators();
    showToast('已清除本機連線設定');
  });

  for (const btn of els.editSegmentBtns) {
    btn.addEventListener('click', () => setEditType(btn.dataset.editType));
  }

  els.editAmount.addEventListener('input', () => {
    const digits = els.editAmount.value.replace(/[^0-9]/g, '').slice(0, 8);
    els.editAmount.value = digits;
  });

  const syncEditDate = () => {
    els.editDate.value = resolveDateInput(
      els.editDate.value,
      state.editingTx?.date || formatLocalDate(new Date()),
    );
  };
  els.editDate.addEventListener('change', syncEditDate);
  els.editDate.addEventListener('blur', syncEditDate);

  els.editCloseBtn.addEventListener('click', closeEditModal);
  els.editCancelBtn.addEventListener('click', closeEditModal);
  els.editModal.addEventListener('click', (event) => {
    if (event.target === els.editModal) closeEditModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !els.editModal.hidden) {
      closeEditModal();
    }
  });

  els.editForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!state.editingTx) return;

    const amount = Number.parseInt(els.editAmount.value.replace(/[^0-9]/g, ''), 10);
    const patch = {
      date: els.editDate.value,
      type: state.editType,
      category: els.editCategory.value,
      amount: Number.isSafeInteger(amount) ? amount : 0,
      paymentMethod: els.editPayment.value,
      note: els.editNote.value,
    };

    try {
      store.queueEditTransaction(state.editingTx.id, patch);
    } catch (err) {
      els.editError.hidden = false;
      els.editError.textContent = err.message || '儲存失敗';
      return;
    }

    closeEditModal();
    updateStatusIndicators();
    renderRecords();
    showToast('已更新紀錄');
    void runBackgroundSync();
  });

  window.addEventListener('online', () => {
    updateStatusIndicators();
    void runBackgroundSync();
  });

  window.addEventListener('offline', () => {
    updateStatusIndicators();
    if (state.activeTab === 'records') renderRecords();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void runBackgroundSync();
    }
  });

  document.addEventListener(
    'gesturestart',
    (event) => event.preventDefault(),
    { passive: false },
  );

  if ('serviceWorker' in navigator) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let swReloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || swReloading) return;
      swReloading = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js', { scope: './' })
        .then((reg) => reg.update().catch(() => {}))
        .catch(() => {});
    });
  }

  // 初始化首屏狀態
  if (els.appVersion) {
    els.appVersion.textContent = `SheetFlow v${APP_VERSION}`;
  }
  els.txDate.value = formatLocalDate(new Date());
  renderCategories();
  renderPaymentMethods();
  renderAmountAndSubmit();
  updateStatusIndicators();
  switchTab(state.activeTab);

  if (store.hasValidConfig() && navigator.onLine !== false) {
    void runBackgroundSync();
  }
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  initBrowserApp();
}
