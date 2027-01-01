/**
 * SheetFlow — 本機離線優先 Ledger Store（交易、佇列、快取、多帳本、固定收支、預算、範本）
 */

import {
  DEFAULT_GOOGLE_CLIENT_ID,
  DEFAULT_AUTH_PROXY_URL,
  LEGACY_DEFAULT_SUBCATEGORIES,
  DEFAULT_SUBCATEGORIES,
  DEFAULT_CATEGORY_TAGS,
  DEFAULT_COMMON_TAGS,
  normalizeTagName,
  parseTagsField,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  MASTER_LEDGER_NAME,
  LEGACY_DAILY_LEDGER_NAME,
  DEFAULT_LEDGERS,
  reorderListItem,
  formatLocalDate,
  shiftYearMonth,
  getMaxDayForRecurringMonth,
  computeDueRecurringOccurrences,
  sanitizeRecurringRules,
  sanitizeBudgetSnapshot,
  hasBudgetSnapshotValues,
  sanitizeBudgetsMap,
  cloneBudgetsMap,
  sanitizeSkippedRecurringIds,
  MERCHANT_FREQ_WINDOW_DAYS,
  computeRollingWindowCutoff,
  TX_TYPE,
  normalizeTxType,
  sanitizeStoredValueCardsMap,
  computeStoredValueCardBalance,
  computeCalibratedInitialBalance,
  SYNC_STATUS,
  QUEUE_OP,
  validateConfigInput,
  validateTransactionFields,
  STORAGE_KEYS,
  MAX_CATALOG_MERCHANTS,
  MAX_HIDDEN_MERCHANTS,
  MAX_MERCHANT_STATS,
  pruneMerchantStatsMap,
  sanitizeOptionalList,
  sanitizeMerchantNotesMap,
  sanitizeCategoryVisualsMap,
  cloneNotesMap,
  filterAndSummarizeSearchTransactions,
  normalizeLedgerName,
  sanitizeLedgersList,
  sanitizeCatalogList,
  readJson,
  MAX_REMOTE_CACHE_MONTHS,
  pruneRemoteCache,
  writeJson,
  isPlainObject,
} from './domain.js';

import {
  collectNoteTagsSummary,
  getTransactionTags,
  MAX_QUICK_TEMPLATES,
  sanitizeQuickTemplates,
} from './tags-and-templates.js';
import { normalizeCustomDateRange } from './analytics.js';

export function createLedgerStore({
  storage,
  clock = () => new Date().toISOString(),
  idGenerator = () =>
    typeof globalThis.crypto?.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `sf_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
} = {}) {
  function getRawStorageString(key) {
    try {
      return storage?.getItem?.(key) ?? null;
    } catch {
      return null;
    }
  }

  let cachedConfigRaw = null;
  let cachedConfigObj = null;
  let cachedPrefsRaw = null;
  let cachedPrefsObj = null;
  let cachedCatalogsRaw = null;
  let cachedCatalogsObj = null;
  let cachedRenamesRaw = null;
  let cachedRenamesArr = null;
  let cachedTxIndex = null;
  let merchantSuggestionsCache = new Map();
  let merchantSuggestionsCacheSig = '';
  const periodViewCache = new Map();
  const MAX_PERIOD_VIEW_CACHE = 12;

  function invalidateTxIndex() {
    cachedTxIndex = null;
    merchantSuggestionsCache.clear();
    merchantSuggestionsCacheSig = '';
    periodViewCache.clear();
  }

  function persistJson(key, value) {
    return writeJson(storage, key, value, {
      onRemoteCachePruned: ({ keptKeys = [], droppedKeys = [], cleared = false } = {}) => {
        cachedRemoteRaw = null;
        cachedRemoteObj = null;
        invalidateTxIndex();
        const keptSet = cleared ? new Set() : new Set(Array.isArray(keptKeys) ? keptKeys : []);
        for (const dk of Array.isArray(droppedKeys) ? droppedKeys : []) {
          if (/^\d{4}-\d{2}$/.test(dk)) {
            evictedMonthsSet.add(dk);
            evictedYearsSet.add(dk.slice(0, 4));
          }
        }
        for (let i = remoteMonthLru.length - 1; i >= 0; i -= 1) {
          const mk = remoteMonthLru[i];
          if (!keptSet.has(mk)) {
            evictedMonthsSet.add(mk);
            evictedYearsSet.add(mk.slice(0, 4));
            remoteMonthLru.splice(i, 1);
          }
        }
      },
    });
  }

  function cloneCategoryTagsMap(map) {
    const out = {};
    if (!isPlainObject(map)) return out;
    for (const [k, v] of Object.entries(map)) {
      out[k] = parseTagsField(v);
    }
    return out;
  }

  function sanitizeCategoryTagsMap(raw) {
    if (!isPlainObject(raw)) {
      return cloneCategoryTagsMap(DEFAULT_SUBCATEGORIES);
    }
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      const key = String(k || '').trim().slice(0, 30);
      if (!key) continue;
      const parsed = parseTagsField(v).slice(0, 40);
      const legacy = LEGACY_DEFAULT_SUBCATEGORIES[key];
      const isExactLegacy =
        Array.isArray(legacy) &&
        parsed.length === legacy.length &&
        parsed.every((item, idx) => item === legacy[idx]);
      out[key] =
        isExactLegacy && Array.isArray(DEFAULT_SUBCATEGORIES[key])
          ? [...DEFAULT_SUBCATEGORIES[key]]
          : parsed;
    }
    return out;
  }

  function sanitizeCommonTagsList(raw) {
    if (!Array.isArray(raw)) {
      return [...DEFAULT_COMMON_TAGS];
    }
    return parseTagsField(raw).slice(0, 40);
  }

  function cloneCatalogs(obj) {
    return {
      ...obj,
      ledgers: [...obj.ledgers],
      expenseCategories: [...obj.expenseCategories],
      incomeCategories: [...obj.incomeCategories],
      paymentMethods: [...obj.paymentMethods],
      merchants: [...obj.merchants],
      hiddenMerchants: [...obj.hiddenMerchants],
      merchantNotes: cloneNotesMap(obj.merchantNotes),
      hiddenMerchantNotes: cloneNotesMap(obj.hiddenMerchantNotes),
      recurringRules: obj.recurringRules.map((r) => ({
        ...r,
        tags: Array.isArray(r.tags) ? [...r.tags] : [],
      })),
      skippedRecurringIds: [...obj.skippedRecurringIds],
      budgets: cloneBudgetsMap(obj.budgets),
      quickTemplates: obj.quickTemplates.map((t) => ({ ...t })),
      categoryVisuals: { ...obj.categoryVisuals },
      categoryTags: cloneCategoryTagsMap(obj.categoryTags),
      subcategories: cloneCategoryTagsMap(obj.subcategories || obj.categoryTags),
      commonTags: [...(Array.isArray(obj.commonTags) ? obj.commonTags : DEFAULT_COMMON_TAGS)],
      storedValueCards: sanitizeStoredValueCardsMap(obj.storedValueCards),
    };
  }

  function getConfig() {
    const rawStr = getRawStorageString(STORAGE_KEYS.config);
    if (rawStr !== null && rawStr === cachedConfigRaw && cachedConfigObj) {
      return { ...cachedConfigObj };
    }
    const raw = readJson(storage, STORAGE_KEYS.config, {});
    const normalized = isPlainObject(raw)
      ? {
          clientIdOverride:
            typeof raw.clientIdOverride === 'string' ? raw.clientIdOverride.trim() : '',
          authProxyUrlOverride:
            typeof raw.authProxyUrlOverride === 'string' ? raw.authProxyUrlOverride.trim() : '',
          spreadsheetId: typeof raw.spreadsheetId === 'string' ? raw.spreadsheetId.trim() : '',
          spreadsheetTitle:
            typeof raw.spreadsheetTitle === 'string' ? raw.spreadsheetTitle.trim() : '',
          accountEmail: typeof raw.accountEmail === 'string' ? raw.accountEmail.trim() : '',
        }
      : {
          clientIdOverride: '',
          authProxyUrlOverride: '',
          spreadsheetId: '',
          spreadsheetTitle: '',
          accountEmail: '',
        };
    cachedConfigRaw = rawStr;
    cachedConfigObj = normalized;
    return { ...normalized };
  }

  function getEffectiveClientId() {
    return getConfig().clientIdOverride || DEFAULT_GOOGLE_CLIENT_ID;
  }

  function getEffectiveAuthProxyUrl() {
    return getConfig().authProxyUrlOverride || DEFAULT_AUTH_PROXY_URL;
  }

  function hasValidConfig() {
    const cfg = getConfig();
    return Boolean(getEffectiveClientId() && cfg.spreadsheetId);
  }

  function saveConfig(rawConfig) {
    const current = getConfig();
    const merged = isPlainObject(rawConfig)
      ? {
          clientIdOverride:
            rawConfig.clientIdOverride !== undefined
              ? rawConfig.clientIdOverride
              : current.clientIdOverride,
          authProxyUrlOverride:
            rawConfig.authProxyUrlOverride !== undefined
              ? rawConfig.authProxyUrlOverride
              : current.authProxyUrlOverride,
          spreadsheetId:
            rawConfig.spreadsheetId !== undefined ? rawConfig.spreadsheetId : current.spreadsheetId,
          spreadsheetTitle:
            rawConfig.spreadsheetTitle !== undefined
              ? rawConfig.spreadsheetTitle
              : current.spreadsheetTitle,
          accountEmail:
            rawConfig.accountEmail !== undefined ? rawConfig.accountEmail : current.accountEmail,
        }
      : current;
    const validated = validateConfigInput(merged);
    if (!validated.ok) {
      throw new Error(validated.message);
    }
    cachedConfigRaw = null;
    cachedConfigObj = null;
    persistJson(STORAGE_KEYS.config, validated.config);
    return validated.config;
  }

  function clearConfig() {
    cachedConfigRaw = null;
    cachedConfigObj = null;
    storage.removeItem(STORAGE_KEYS.config);
    const prefs = getPrefs();
    if (prefs.lastSeenTxVer) {
      writePrefs({ ...prefs, lastSeenTxVer: '' });
    }
  }

  function getPrefs() {
    const rawStr = getRawStorageString(STORAGE_KEYS.prefs);
    if (rawStr !== null && rawStr === cachedPrefsRaw && cachedPrefsObj) {
      return { ...cachedPrefsObj };
    }
    const raw = readJson(storage, STORAGE_KEYS.prefs, {});
    const normalized = isPlainObject(raw) ? raw : {};
    cachedPrefsRaw = rawStr;
    cachedPrefsObj = normalized;
    return { ...normalized };
  }

  function writePrefs(next) {
    cachedPrefsRaw = null;
    cachedPrefsObj = null;
    persistJson(STORAGE_KEYS.prefs, next);
  }

  function readCatalogsCached() {
    const rawStr = getRawStorageString(STORAGE_KEYS.catalogs);
    if (rawStr !== null && rawStr === cachedCatalogsRaw && cachedCatalogsObj) {
      return cachedCatalogsObj;
    }
    const raw = readJson(storage, STORAGE_KEYS.catalogs, null);
    const normalized = !isPlainObject(raw)
      ? {
          ledgers: [...DEFAULT_LEDGERS],
          legacyLedger: MASTER_LEDGER_NAME,
          expenseCategories: [...EXPENSE_CATEGORIES],
          incomeCategories: [...INCOME_CATEGORIES],
          paymentMethods: [...PAYMENT_METHODS],
          merchants: [],
          hiddenMerchants: [],
          merchantNotes: {},
          hiddenMerchantNotes: {},
          recurringRules: [],
          skippedRecurringIds: [],
          budgets: {},
          quickTemplates: [],
          categoryVisuals: {},
          categoryTags: cloneCategoryTagsMap(DEFAULT_CATEGORY_TAGS),
          subcategories: cloneCategoryTagsMap(DEFAULT_SUBCATEGORIES),
          commonTags: [...DEFAULT_COMMON_TAGS],
          storedValueCards: {},
          updatedAt: '',
          syncedUpdatedAt: '',
          dirty: false,
        }
      : {
          ledgers: sanitizeLedgersList(raw.ledgers),
          legacyLedger: MASTER_LEDGER_NAME,
          expenseCategories: sanitizeCatalogList(raw.expenseCategories, EXPENSE_CATEGORIES),
          incomeCategories: sanitizeCatalogList(raw.incomeCategories, INCOME_CATEGORIES),
          paymentMethods: sanitizeCatalogList(raw.paymentMethods, PAYMENT_METHODS),
          merchants: sanitizeOptionalList(raw.merchants, 60, MAX_CATALOG_MERCHANTS),
          hiddenMerchants: sanitizeOptionalList(raw.hiddenMerchants, 60, MAX_HIDDEN_MERCHANTS),
          merchantNotes: sanitizeMerchantNotesMap(raw.merchantNotes),
          hiddenMerchantNotes: sanitizeMerchantNotesMap(raw.hiddenMerchantNotes),
          recurringRules: sanitizeRecurringRules(raw.recurringRules),
          skippedRecurringIds: sanitizeSkippedRecurringIds(raw.skippedRecurringIds),
          budgets: sanitizeBudgetsMap(raw.budgets),
          quickTemplates: sanitizeQuickTemplates(raw.quickTemplates),
          categoryVisuals: sanitizeCategoryVisualsMap(raw.categoryVisuals),
          categoryTags: sanitizeCategoryTagsMap(raw.categoryTags),
          subcategories: sanitizeCategoryTagsMap(raw.subcategories || raw.categoryTags),
          commonTags: sanitizeCommonTagsList(raw.commonTags),
          storedValueCards: sanitizeStoredValueCardsMap(raw.storedValueCards),
          updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
          syncedUpdatedAt:
            typeof raw.syncedUpdatedAt === 'string'
              ? raw.syncedUpdatedAt
              : !raw.dirty && typeof raw.updatedAt === 'string'
              ? raw.updatedAt
              : '',
          dirty: Boolean(raw.dirty),
        };
    cachedCatalogsRaw = rawStr;
    cachedCatalogsObj = normalized;
    return normalized;
  }

  function getCatalogs() {
    return cloneCatalogs(readCatalogsCached());
  }

  function saveCatalogsState(next) {
    const prevSynced =
      typeof next.syncedUpdatedAt === 'string'
        ? next.syncedUpdatedAt
        : cachedCatalogsObj && typeof cachedCatalogsObj.syncedUpdatedAt === 'string'
        ? cachedCatalogsObj.syncedUpdatedAt
        : readCatalogsCached().syncedUpdatedAt || '';
    const ledgers = sanitizeLedgersList(next.ledgers);
    const normalized = {
      ledgers,
      legacyLedger: MASTER_LEDGER_NAME,
      expenseCategories: [...next.expenseCategories],
      incomeCategories: [...next.incomeCategories],
      paymentMethods: [...next.paymentMethods],
      merchants: sanitizeOptionalList(next.merchants, 60, MAX_CATALOG_MERCHANTS),
      hiddenMerchants: sanitizeOptionalList(next.hiddenMerchants, 60, MAX_HIDDEN_MERCHANTS),
      merchantNotes: sanitizeMerchantNotesMap(next.merchantNotes),
      hiddenMerchantNotes: sanitizeMerchantNotesMap(next.hiddenMerchantNotes),
      recurringRules: sanitizeRecurringRules(next.recurringRules),
      skippedRecurringIds: sanitizeSkippedRecurringIds(next.skippedRecurringIds),
      budgets: sanitizeBudgetsMap(next.budgets),
      quickTemplates: sanitizeQuickTemplates(next.quickTemplates),
      categoryVisuals: sanitizeCategoryVisualsMap(next.categoryVisuals),
      categoryTags: sanitizeCategoryTagsMap(next.categoryTags),
      subcategories: sanitizeCategoryTagsMap(next.subcategories || next.categoryTags),
      commonTags: sanitizeCommonTagsList(next.commonTags),
      storedValueCards: sanitizeStoredValueCardsMap(next.storedValueCards, next.paymentMethods),
      updatedAt: typeof next.updatedAt === 'string' ? next.updatedAt : '',
      syncedUpdatedAt: prevSynced,
      dirty: Boolean(next.dirty),
    };
    cachedCatalogsRaw = null;
    cachedCatalogsObj = null;
    invalidateTxIndex();
    persistJson(STORAGE_KEYS.catalogs, normalized);
    return cloneCatalogs(normalized);
  }

  function getPendingRenames() {
    const rawStr = getRawStorageString(STORAGE_KEYS.renames);
    if (rawStr !== null && rawStr === cachedRenamesRaw && cachedRenamesArr) {
      return cachedRenamesArr.map((item) => ({ ...item }));
    }
    const raw = readJson(storage, STORAGE_KEYS.renames, []);
    const normalized = !Array.isArray(raw)
      ? []
      : raw
          .filter(
            (r) =>
              isPlainObject(r) &&
              typeof r.id === 'string' &&
              typeof r.kind === 'string' &&
              typeof r.oldName === 'string' &&
              typeof r.newName === 'string',
          )
          .map((r) => ({
            ...r,
            status: r.status === 'failed' ? 'failed' : 'pending',
            lastError: typeof r.lastError === 'string' ? r.lastError : '',
          }));
    cachedRenamesRaw = rawStr;
    cachedRenamesArr = normalized;
    return normalized.map((item) => ({ ...item }));
  }

  function writePendingRenames(list) {
    cachedRenamesRaw = null;
    cachedRenamesArr = null;
    persistJson(STORAGE_KEYS.renames, list);
  }

  function enqueuePendingRename(kind, oldName, newName) {
    const list = getPendingRenames();
    list.push({
      id: idGenerator(),
      kind,
      oldName,
      newName,
      status: 'pending',
      lastError: '',
      createdAt: clock(),
    });
    writePendingRenames(list);
  }

  function markPendingRenameFailed(id, message) {
    const next = getPendingRenames().map((item) =>
      item.id === id
        ? { ...item, status: 'failed', lastError: String(message || '更名同步失敗') }
        : item,
    );
    writePendingRenames(next);
  }

  function retryPendingRename(id) {
    const next = getPendingRenames().map((item) =>
      item.id === id ? { ...item, status: 'pending', lastError: '' } : item,
    );
    writePendingRenames(next);
  }

  function removePendingRename(id) {
    const next = getPendingRenames().filter((item) => item.id !== id);
    writePendingRenames(next);
  }

  function getActiveLedger() {
    const prefs = getPrefs();
    const catalogs = readCatalogsCached();
    const candidate = normalizeLedgerName(prefs.activeLedger);
    if (catalogs.ledgers.includes(candidate)) {
      return candidate;
    }
    return MASTER_LEDGER_NAME;
  }

  function setActiveLedger(name) {
    const catalogs = readCatalogsCached();
    const clean = normalizeLedgerName(name);
    const resolved = catalogs.ledgers.includes(clean) ? clean : MASTER_LEDGER_NAME;
    const prefs = getPrefs();
    writePrefs({ ...prefs, activeLedger: resolved });
    return resolved;
  }

  function forEachEffectiveTransaction(visitor, { month = '', year = '', startDate = '', endDate = '' } = {}) {
    const queue = readQueue();
    const queueById = new Map(queue.map((item) => [item.id, item]));
    const cache = readEffectiveRemoteCache();
    const hasRange = Boolean(startDate && endDate);
    const prefix = month || year;
    const prefixLen = prefix.length;
    const matchesPeriod = (entry) => {
      const dateStr = String(entry?.date || '');
      if (hasRange) {
        return dateStr >= startDate && dateStr <= endDate;
      }
      return !prefixLen || dateStr.slice(0, prefixLen) === prefix;
    };

    let rowSets;
    if (hasRange) {
      const startYm = startDate.slice(0, 7);
      const endYm = endDate.slice(0, 7);
      rowSets = Object.entries(cache)
        .filter(([k]) => /^\d{4}-\d{2}$/.test(k) && k >= startYm && k <= endYm)
        .map(([, rows]) => rows);
    } else if (month) {
      rowSets = [Array.isArray(cache[month]) ? cache[month] : []];
    } else if (year) {
      const yearPrefix = `${year}-`;
      rowSets = Object.entries(cache)
        .filter(([k]) => k.startsWith(yearPrefix))
        .map(([, rows]) => rows);
    } else {
      rowSets = Object.values(cache);
    }

    for (const rows of rowSets) {
      if (!Array.isArray(rows)) continue;
      for (const row of rows) {
        if (!row || queueById.has(row.id) || !matchesPeriod(row)) continue;
        if (
          visitor(
            {
              ...row,
              ledger: normalizeLedgerName(row.ledger),
              syncStatus: SYNC_STATUS.synced,
              lastError: '',
            },
            'remote',
          ) === false
        ) {
          return queue;
        }
      }
    }

    for (const item of queue) {
      if (item.op === QUEUE_OP.delete || !matchesPeriod(item)) continue;
      if (
        visitor(
          {
            ...item,
            ledger: normalizeLedgerName(item.ledger),
          },
          'queue',
        ) === false
      ) {
        return queue;
      }
    }
    return queue;
  }

  function hasLedgerTransactions(ledgerName) {
    const target = typeof ledgerName === 'string' ? ledgerName.trim() : '';
    if (!target) return false;
    let found = false;
    forEachEffectiveTransaction((tx) => {
      if (tx.ledger === target) {
        found = true;
        return false;
      }
    });
    return found;
  }

  function countLedgerTransactions(ledgerName) {
    const target = typeof ledgerName === 'string' ? ledgerName.trim() : '';
    if (!target) return 0;
    let count = 0;
    forEachEffectiveTransaction((tx) => {
      if (tx.ledger === target) {
        count += 1;
      }
    });
    return count;
  }

  function rewriteTxField(tx, kind, oldName, newName) {
    if (!isPlainObject(tx)) return tx;
    if (kind === 'expenseCategories') {
      if (tx.type !== TX_TYPE.income && tx.category === oldName) {
        return { ...tx, category: newName };
      }
    } else if (kind === 'incomeCategories') {
      if (tx.type === TX_TYPE.income && tx.category === oldName) {
        return { ...tx, category: newName };
      }
    } else if (kind === 'paymentMethods') {
      if (tx.paymentMethod === oldName) {
        return { ...tx, paymentMethod: newName };
      }
    } else if (kind === 'merchants') {
      if (tx.merchant === oldName) {
        return { ...tx, merchant: newName };
      }
    } else if (kind === 'ledgers') {
      if (normalizeLedgerName(tx.ledger) === oldName) {
        return { ...tx, ledger: newName };
      }
    } else if (kind === 'subcategories') {
      if (String(tx.subcategory || '').trim() === oldName) {
        return { ...tx, subcategory: newName };
      }
    } else if (kind === 'tags') {
      const oldTag = normalizeTagName(oldName);
      const newTag = normalizeTagName(newName);
      if (oldTag && newTag && oldTag !== newTag) {
        const curTags = parseTagsField(tx.tags);
        const hasInTags = curTags.includes(oldTag);
        const nextNote =
          typeof tx.note === 'string' && tx.note.includes(`#${oldTag}`)
            ? tx.note.replace(new RegExp(`#${oldTag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[\\s.,;:!?，。；：！？、()（）[\\]{}])`, 'g'), `#${newTag}`)
            : tx.note;
        if (hasInTags || nextNote !== tx.note) {
          const nextTags = parseTagsField(
            curTags.map((t) => (t === oldTag ? newTag : t)),
          );
          return { ...tx, tags: nextTags, note: nextNote };
        }
      }
    }
    return tx;
  }

  function applyLocalCascadeRename(kind, oldName, newName) {
    if (!oldName || !newName || oldName === newName) return;

    const cache = readRemoteCache();
    let cacheChanged = false;
    const nextCache = {};
    for (const [month, rows] of Object.entries(cache)) {
      if (!Array.isArray(rows)) {
        nextCache[month] = rows;
        continue;
      }
      nextCache[month] = rows.map((row) => {
        const updated = rewriteTxField(row, kind, oldName, newName);
        if (updated !== row) cacheChanged = true;
        return updated;
      });
    }
    if (cacheChanged) writeRemoteCache(nextCache);

    let memChanged = false;
    for (const [month, rows] of memoryRemoteMonths.entries()) {
      if (!Array.isArray(rows)) continue;
      let monthChanged = false;
      const nextRows = rows.map((row) => {
        const updated = rewriteTxField(row, kind, oldName, newName);
        if (updated !== row) monthChanged = true;
        return updated;
      });
      if (monthChanged) {
        memoryRemoteMonths.set(month, nextRows);
        memChanged = true;
      }
    }
    if (memChanged) {
      memoryRemoteVersion += 1;
      invalidateTxIndex();
    }

    const queue = readQueue();
    let queueChanged = false;
    const nextQueue = queue.map((item) => {
      const updated = rewriteTxField(item, kind, oldName, newName);
      if (updated !== item) queueChanged = true;
      return updated;
    });
    if (queueChanged) writeQueue(nextQueue);
  }

  const CATALOG_KEYS = new Set(['ledgers', 'expenseCategories', 'incomeCategories', 'paymentMethods']);

  function isReservedLedgerName(name) {
    return name === MASTER_LEDGER_NAME || name === LEGACY_DAILY_LEDGER_NAME;
  }

  function addCatalogItem(kind, rawName) {
    if (!CATALOG_KEYS.has(kind)) throw new Error('不支援的管理類型');
    const name = typeof rawName === 'string' ? rawName.trim().slice(0, 30) : '';
    if (!name) throw new Error('項目名稱不可為空白');
    if (kind === 'ledgers' && isReservedLedgerName(name)) {
      throw new Error(`「${name}」為系統保留名稱，請使用其他名稱`);
    }
    const catalogs = getCatalogs();
    if (catalogs[kind].includes(name)) throw new Error(`「${name}」已存在`);
    catalogs[kind] = [...catalogs[kind], name];
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function renameCatalogItem(kind, oldName, rawNewName) {
    if (!CATALOG_KEYS.has(kind)) throw new Error('不支援的管理類型');
    if (kind === 'ledgers' && isReservedLedgerName(oldName)) {
      throw new Error(`系統預設「${MASTER_LEDGER_NAME}」不可更名`);
    }
    const nextName = typeof rawNewName === 'string' ? rawNewName.trim().slice(0, 30) : '';
    if (!nextName) throw new Error('項目名稱不可為空白');
    if (kind === 'ledgers' && isReservedLedgerName(nextName)) {
      throw new Error(`「${nextName}」為系統保留名稱，請使用其他名稱`);
    }
    const catalogs = getCatalogs();
    const list = catalogs[kind];
    const idx = list.indexOf(oldName);
    if (idx === -1) throw new Error('找不到要編輯的項目');
    if (oldName === nextName) return catalogs;
    if (list.includes(nextName)) throw new Error(`「${nextName}」已存在`);
    const nextList = [...list];
    nextList[idx] = nextName;
    catalogs[kind] = nextList;
    catalogs.recurringRules = catalogs.recurringRules.map((r) =>
      rewriteTxField(r, kind, oldName, nextName),
    );
    catalogs.quickTemplates = (catalogs.quickTemplates || []).map((t) =>
      rewriteTxField(t, kind, oldName, nextName),
    );
    if (kind === 'expenseCategories') {
      const nextBudgets = cloneBudgetsMap(catalogs.budgets);
      const renameCat = (catMap) => {
        if (catMap && catMap[oldName]) {
          catMap[nextName] = catMap[oldName];
          delete catMap[oldName];
        }
      };
      for (const entry of Object.values(nextBudgets)) {
        for (const mSnap of Object.values(entry.months || {})) renameCat(mSnap.categories);
        if (entry.futureDefault) renameCat(entry.futureDefault.categories);
      }
      catalogs.budgets = nextBudgets;
    } else if (kind === 'ledgers' && catalogs.budgets[oldName]) {
      const nextBudgets = cloneBudgetsMap(catalogs.budgets);
      nextBudgets[nextName] = nextBudgets[oldName];
      delete nextBudgets[oldName];
      catalogs.budgets = nextBudgets;
    }
    if (
      (kind === 'expenseCategories' || kind === 'incomeCategories') &&
      catalogs.categoryVisuals?.[oldName]
    ) {
      const nextVisuals = { ...catalogs.categoryVisuals };
      nextVisuals[nextName] = nextVisuals[oldName];
      delete nextVisuals[oldName];
      catalogs.categoryVisuals = nextVisuals;
    }
    if (
      (kind === 'expenseCategories' || kind === 'incomeCategories') &&
      Array.isArray(catalogs.categoryTags?.[oldName])
    ) {
      const nextCatTags = { ...catalogs.categoryTags };
      nextCatTags[nextName] = [...nextCatTags[oldName]];
      delete nextCatTags[oldName];
      catalogs.categoryTags = nextCatTags;
    }
    if (
      (kind === 'expenseCategories' || kind === 'incomeCategories') &&
      Array.isArray(catalogs.subcategories?.[oldName])
    ) {
      const nextSubs = { ...catalogs.subcategories };
      nextSubs[nextName] = [...nextSubs[oldName]];
      delete nextSubs[oldName];
      catalogs.subcategories = nextSubs;
    }
    if (kind === 'paymentMethods' && catalogs.storedValueCards?.[oldName]) {
      const nextCards = { ...catalogs.storedValueCards };
      nextCards[nextName] = { ...nextCards[oldName] };
      delete nextCards[oldName];
      catalogs.storedValueCards = nextCards;
    }
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    const saved = saveCatalogsState(catalogs);
    if (kind === 'paymentMethods' && getPrefs().lastPaymentMethod === oldName) {
      setLastPaymentMethod(nextName);
    }
    if (kind === 'expenseCategories' && getPrefs().lastExpenseCategory === oldName) {
      setLastCategory(TX_TYPE.expense, nextName);
    }
    if (kind === 'incomeCategories' && getPrefs().lastIncomeCategory === oldName) {
      setLastCategory(TX_TYPE.income, nextName);
    }
    if (kind === 'ledgers' && getPrefs().activeLedger === oldName) {
      setActiveLedger(nextName);
    }
    applyLocalCascadeRename(kind, oldName, nextName);
    enqueuePendingRename(kind, oldName, nextName);
    return saved;
  }

  function deleteCatalogItem(kind, name) {
    if (!CATALOG_KEYS.has(kind)) throw new Error('不支援的管理類型');
    if (kind === 'ledgers' && name === MASTER_LEDGER_NAME) {
      throw new Error(`系統預設「${MASTER_LEDGER_NAME}」不可刪除`);
    }
    const catalogs = getCatalogs();
    const list = catalogs[kind];
    if (!list.includes(name)) throw new Error('找不到要刪除的項目');
    if (list.length <= 1) throw new Error('至少須保留 1 個項目，無法刪除最後一項');
    catalogs[kind] = list.filter((item) => item !== name);
    if (kind === 'ledgers') {
      catalogs.recurringRules = catalogs.recurringRules.map((r) =>
        normalizeLedgerName(r.ledger) === name ? { ...r, ledger: MASTER_LEDGER_NAME } : r,
      );
      catalogs.quickTemplates = (catalogs.quickTemplates || []).map((t) =>
        normalizeLedgerName(t.ledger) === name ? { ...t, ledger: MASTER_LEDGER_NAME } : t,
      );
      if (catalogs.budgets[name]) {
        const nextBudgets = cloneBudgetsMap(catalogs.budgets);
        delete nextBudgets[name];
        catalogs.budgets = nextBudgets;
      }
    } else if (kind === 'expenseCategories') {
      const fallbackCat = catalogs.expenseCategories[0];
      catalogs.quickTemplates = (catalogs.quickTemplates || []).map((t) =>
        t.type !== TX_TYPE.income && t.category === name ? { ...t, category: fallbackCat } : t,
      );
      const nextBudgets = cloneBudgetsMap(catalogs.budgets);
      for (const [ledgerKey, entry] of Object.entries(nextBudgets)) {
        for (const mSnap of Object.values(entry.months || {})) {
          if (mSnap.categories && mSnap.categories[name]) delete mSnap.categories[name];
        }
        if (entry.futureDefault?.categories && entry.futureDefault.categories[name]) {
          delete entry.futureDefault.categories[name];
          if (!hasBudgetSnapshotValues(entry.futureDefault)) {
            entry.futureDefault = null;
          }
        }
        if (Object.keys(entry.months || {}).length === 0 && !entry.futureDefault) {
          delete nextBudgets[ledgerKey];
        }
      }
      catalogs.budgets = nextBudgets;
    } else if (kind === 'incomeCategories') {
      const fallbackCat = catalogs.incomeCategories[0];
      catalogs.quickTemplates = (catalogs.quickTemplates || []).map((t) =>
        t.type === TX_TYPE.income && t.category === name ? { ...t, category: fallbackCat } : t,
      );
    } else if (kind === 'paymentMethods') {
      const fallbackPay = catalogs.paymentMethods[0];
      catalogs.quickTemplates = (catalogs.quickTemplates || []).map((t) =>
        t.paymentMethod === name ? { ...t, paymentMethod: fallbackPay } : t,
      );
      if (catalogs.storedValueCards?.[name]) {
        const nextCards = { ...catalogs.storedValueCards };
        delete nextCards[name];
        catalogs.storedValueCards = nextCards;
      }
    }
    if (
      (kind === 'expenseCategories' || kind === 'incomeCategories') &&
      catalogs.categoryVisuals?.[name]
    ) {
      const nextVisuals = { ...catalogs.categoryVisuals };
      delete nextVisuals[name];
      catalogs.categoryVisuals = nextVisuals;
    }
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    const saved = saveCatalogsState(catalogs);
    if (kind === 'ledgers') {
      applyLocalCascadeRename('ledgers', name, MASTER_LEDGER_NAME);
      enqueuePendingRename('ledgers', name, MASTER_LEDGER_NAME);
      if (getPrefs().activeLedger === name) {
        setActiveLedger(MASTER_LEDGER_NAME);
      }
    }
    return saved;
  }

  function reorderCatalogItem(kind, fromIndex, toIndex) {
    if (!CATALOG_KEYS.has(kind)) throw new Error('不支援的排序類型');
    const catalogs = getCatalogs();
    if (kind === 'ledgers' && (fromIndex === 0 || toIndex === 0)) {
      return catalogs;
    }
    const reordered = reorderListItem(catalogs[kind], fromIndex, toIndex);
    if (reordered.every((item, idx) => item === catalogs[kind][idx])) {
      return catalogs;
    }
    catalogs[kind] = reordered;
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function applyRemoteCatalogs(remote, { force = false } = {}) {
    if (!isPlainObject(remote)) return getCatalogs();
    const local = getCatalogs();
    const remoteUpdatedAt = typeof remote.updatedAt === 'string' ? remote.updatedAt : '';
    if (!force && local.dirty && (!remoteUpdatedAt || remoteUpdatedAt <= (local.updatedAt || ''))) {
      return local;
    }
    const ledgers =
      Array.isArray(remote.ledgers) && remote.ledgers.length > 0
        ? sanitizeLedgersList(remote.ledgers)
        : local.ledgers;
    const merged = {
      ledgers,
      legacyLedger: MASTER_LEDGER_NAME,
      expenseCategories: Array.isArray(remote.expenseCategories) && remote.expenseCategories.length > 0
        ? sanitizeCatalogList(remote.expenseCategories, EXPENSE_CATEGORIES)
        : local.expenseCategories,
      incomeCategories: Array.isArray(remote.incomeCategories) && remote.incomeCategories.length > 0
        ? sanitizeCatalogList(remote.incomeCategories, INCOME_CATEGORIES)
        : local.incomeCategories,
      paymentMethods: Array.isArray(remote.paymentMethods) && remote.paymentMethods.length > 0
        ? sanitizeCatalogList(remote.paymentMethods, PAYMENT_METHODS)
        : local.paymentMethods,
      merchants: Array.isArray(remote.merchants)
        ? sanitizeOptionalList(remote.merchants, 60, MAX_CATALOG_MERCHANTS)
        : local.merchants,
      hiddenMerchants: Array.isArray(remote.hiddenMerchants)
        ? sanitizeOptionalList(remote.hiddenMerchants, 60, MAX_HIDDEN_MERCHANTS)
        : local.hiddenMerchants,
      merchantNotes: isPlainObject(remote.merchantNotes)
        ? sanitizeMerchantNotesMap(remote.merchantNotes)
        : local.merchantNotes,
      hiddenMerchantNotes: isPlainObject(remote.hiddenMerchantNotes)
        ? sanitizeMerchantNotesMap(remote.hiddenMerchantNotes)
        : local.hiddenMerchantNotes,
      recurringRules: Array.isArray(remote.recurringRules)
        ? sanitizeRecurringRules(remote.recurringRules)
        : local.recurringRules,
      skippedRecurringIds: Array.isArray(remote.skippedRecurringIds)
        ? sanitizeSkippedRecurringIds([
            ...local.skippedRecurringIds,
            ...remote.skippedRecurringIds,
          ])
        : local.skippedRecurringIds,
      budgets: isPlainObject(remote.budgets)
        ? sanitizeBudgetsMap(remote.budgets)
        : local.budgets,
      quickTemplates: Array.isArray(remote.quickTemplates)
        ? sanitizeQuickTemplates(remote.quickTemplates)
        : local.quickTemplates,
      categoryVisuals: isPlainObject(remote.categoryVisuals)
        ? sanitizeCategoryVisualsMap(remote.categoryVisuals)
        : local.categoryVisuals,
      categoryTags: isPlainObject(remote.categoryTags)
        ? sanitizeCategoryTagsMap(remote.categoryTags)
        : local.categoryTags,
      subcategories: isPlainObject(remote.subcategories)
        ? sanitizeCategoryTagsMap(remote.subcategories)
        : isPlainObject(remote.categoryTags)
          ? sanitizeCategoryTagsMap(remote.categoryTags)
          : local.subcategories,
      commonTags: Array.isArray(remote.commonTags)
        ? sanitizeCommonTagsList(remote.commonTags)
        : local.commonTags,
      storedValueCards: isPlainObject(remote.storedValueCards)
        ? sanitizeStoredValueCardsMap(remote.storedValueCards)
        : local.storedValueCards,
      updatedAt: remoteUpdatedAt || local.updatedAt,
      syncedUpdatedAt: remoteUpdatedAt || local.syncedUpdatedAt || local.updatedAt,
      dirty: false,
    };
    return saveCatalogsState(merged);
  }

  function markCatalogsClean(updatedAt, expectedLocalUpdatedAt = '') {
    const catalogs = getCatalogs();
    if (
      expectedLocalUpdatedAt &&
      catalogs.updatedAt &&
      catalogs.updatedAt !== expectedLocalUpdatedAt
    ) {
      return catalogs;
    }
    catalogs.dirty = false;
    if (updatedAt) catalogs.updatedAt = String(updatedAt);
    catalogs.syncedUpdatedAt = catalogs.updatedAt;
    return saveCatalogsState(catalogs);
  }

  function recordMerchant(name, note = '', { incrementCount = true } = {}) {
    const clean = typeof name === 'string' ? name.trim().slice(0, 60) : '';
    if (!clean) return;
    if (incrementCount) {
      const raw = readJson(storage, STORAGE_KEYS.merchants, {});
      const map = isPlainObject(raw) ? { ...raw } : {};
      const prev = isPlainObject(map[clean]) ? map[clean] : { count: 0, lastUsedAt: '' };
      map[clean] = { count: (Number(prev.count) || 0) + 1, lastUsedAt: clock() };
      persistJson(STORAGE_KEYS.merchants, pruneMerchantStatsMap(map, MAX_MERCHANT_STATS));
    }

    const cleanNote = typeof note === 'string' ? note.trim().slice(0, 200) : '';
    const catalogs = getCatalogs();
    let catalogsChanged = false;
    if (catalogs.hiddenMerchants.includes(clean)) {
      catalogs.hiddenMerchants = catalogs.hiddenMerchants.filter((m) => m !== clean);
      if (!catalogs.merchants.includes(clean)) {
        catalogs.merchants = [clean, ...catalogs.merchants];
      }
      catalogsChanged = true;
    }
    if (cleanNote) {
      const hiddenForMerchant = catalogs.hiddenMerchantNotes[clean] || [];
      if (hiddenForMerchant.includes(cleanNote)) {
        const nextHidden = hiddenForMerchant.filter((n) => n !== cleanNote);
        if (nextHidden.length > 0) catalogs.hiddenMerchantNotes[clean] = nextHidden;
        else delete catalogs.hiddenMerchantNotes[clean];
        const prevNotes = catalogs.merchantNotes[clean] || [];
        catalogs.merchantNotes[clean] = [cleanNote, ...prevNotes.filter((n) => n !== cleanNote)];
        catalogsChanged = true;
      }
    }
    if (catalogsChanged) {
      catalogs.updatedAt = clock();
      catalogs.dirty = true;
      saveCatalogsState(catalogs);
    }
  }

  function addMerchantHistory(rawName) {
    const name = typeof rawName === 'string' ? rawName.trim().slice(0, 60) : '';
    if (!name) throw new Error('店家名稱不可為空白');
    const existing = getMerchantSuggestions(200);
    if (existing.includes(name)) throw new Error(`「${name}」已存在`);

    const raw = readJson(storage, STORAGE_KEYS.merchants, {});
    const map = isPlainObject(raw) ? { ...raw } : {};
    const prev = isPlainObject(map[name]) ? map[name] : { count: 0, lastUsedAt: '' };
    map[name] = { count: Math.max(1, Number(prev.count) || 0), lastUsedAt: clock() };
    persistJson(STORAGE_KEYS.merchants, pruneMerchantStatsMap(map, MAX_MERCHANT_STATS));

    const catalogs = getCatalogs();
    catalogs.hiddenMerchants = catalogs.hiddenMerchants.filter((m) => m !== name);
    catalogs.merchants = [name, ...catalogs.merchants.filter((m) => m !== name)];
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function renameMerchantHistory(oldName, rawNewName) {
    const cleanOld = typeof oldName === 'string' ? oldName.trim().slice(0, 60) : '';
    const nextName = typeof rawNewName === 'string' ? rawNewName.trim().slice(0, 60) : '';
    if (!cleanOld) throw new Error('找不到要編輯的店家');
    if (!nextName) throw new Error('店家名稱不可為空白');
    if (cleanOld === nextName) return getCatalogs();

    const raw = readJson(storage, STORAGE_KEYS.merchants, {});
    const map = isPlainObject(raw) ? { ...raw } : {};
    const oldInfo = isPlainObject(map[cleanOld]) ? map[cleanOld] : { count: 1, lastUsedAt: '' };
    const targetInfo = isPlainObject(map[nextName]) ? map[nextName] : { count: 0, lastUsedAt: '' };
    delete map[cleanOld];
    map[nextName] = {
      count: (Number(oldInfo.count) || 1) + (Number(targetInfo.count) || 0),
      lastUsedAt: clock(),
    };
    persistJson(STORAGE_KEYS.merchants, map);

    const catalogs = getCatalogs();
    catalogs.merchants = catalogs.merchants
      .map((m) => (m === cleanOld ? nextName : m))
      .filter((m, idx, arr) => arr.indexOf(m) === idx);
    if (!catalogs.merchants.includes(nextName)) {
      catalogs.merchants.unshift(nextName);
    }
    catalogs.hiddenMerchants = [
      cleanOld,
      ...catalogs.hiddenMerchants.filter((m) => m !== cleanOld && m !== nextName),
    ];
    if (catalogs.merchantNotes[cleanOld]) {
      catalogs.merchantNotes[nextName] = sanitizeOptionalList(
        [...(catalogs.merchantNotes[nextName] || []), ...catalogs.merchantNotes[cleanOld]],
        200,
      );
      delete catalogs.merchantNotes[cleanOld];
    }
    if (catalogs.hiddenMerchantNotes[cleanOld]) {
      catalogs.hiddenMerchantNotes[nextName] = sanitizeOptionalList(
        [...(catalogs.hiddenMerchantNotes[nextName] || []), ...catalogs.hiddenMerchantNotes[cleanOld]],
        200,
      );
      delete catalogs.hiddenMerchantNotes[cleanOld];
    }
    catalogs.recurringRules = catalogs.recurringRules.map((r) =>
      r.merchant === cleanOld ? { ...r, merchant: nextName } : r,
    );
    catalogs.quickTemplates = (catalogs.quickTemplates || []).map((t) =>
      t.merchant === cleanOld
        ? { ...t, merchant: nextName, name: t.name === cleanOld ? nextName : t.name }
        : t,
    );
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    const saved = saveCatalogsState(catalogs);

    applyLocalCascadeRename('merchants', cleanOld, nextName);
    enqueuePendingRename('merchants', cleanOld, nextName);
    return saved;
  }

  function deleteMerchantHistory(name) {
    const clean = typeof name === 'string' ? name.trim().slice(0, 60) : '';
    if (!clean) throw new Error('找不到要刪除的店家');

    const raw = readJson(storage, STORAGE_KEYS.merchants, {});
    if (isPlainObject(raw) && clean in raw) {
      const map = { ...raw };
      delete map[clean];
      persistJson(STORAGE_KEYS.merchants, map);
    }

    const catalogs = getCatalogs();
    catalogs.merchants = catalogs.merchants.filter((m) => m !== clean);
    if (!catalogs.hiddenMerchants.includes(clean)) {
      catalogs.hiddenMerchants = [...catalogs.hiddenMerchants, clean];
    }
    delete catalogs.merchantNotes[clean];
    delete catalogs.hiddenMerchantNotes[clean];
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function addMerchantNoteHistory(merchantName, rawNote) {
    const cleanMerchant = typeof merchantName === 'string' ? merchantName.trim().slice(0, 60) : '';
    if (!cleanMerchant) throw new Error('請先指定店家名稱');
    const cleanNote = typeof rawNote === 'string' ? rawNote.trim().slice(0, 200) : '';
    if (!cleanNote) throw new Error('備註內容不可為空白');

    const existing = getMerchantNoteSuggestions(cleanMerchant, Infinity);
    if (existing.includes(cleanNote)) throw new Error(`「${cleanNote}」已存在`);

    const catalogs = getCatalogs();
    if (catalogs.hiddenMerchantNotes[cleanMerchant]) {
      const nextHidden = catalogs.hiddenMerchantNotes[cleanMerchant].filter((n) => n !== cleanNote);
      if (nextHidden.length > 0) catalogs.hiddenMerchantNotes[cleanMerchant] = nextHidden;
      else delete catalogs.hiddenMerchantNotes[cleanMerchant];
    }
    const prevList = catalogs.merchantNotes[cleanMerchant] || [];
    catalogs.merchantNotes[cleanMerchant] = [cleanNote, ...prevList.filter((n) => n !== cleanNote)];
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function renameMerchantNoteHistory(merchantName, oldNote, rawNewNote) {
    const cleanMerchant = typeof merchantName === 'string' ? merchantName.trim().slice(0, 60) : '';
    const cleanOld = typeof oldNote === 'string' ? oldNote.trim().slice(0, 200) : '';
    const nextNote = typeof rawNewNote === 'string' ? rawNewNote.trim().slice(0, 200) : '';
    if (!cleanMerchant) throw new Error('請先指定店家名稱');
    if (!cleanOld) throw new Error('找不到要編輯的備註');
    if (!nextNote) throw new Error('備註內容不可為空白');
    if (cleanOld === nextNote) return getCatalogs();

    const existing = getMerchantNoteSuggestions(cleanMerchant, Infinity);
    if (existing.includes(nextNote)) throw new Error(`「${nextNote}」已存在`);

    const catalogs = getCatalogs();
    const list = catalogs.merchantNotes[cleanMerchant] || [];
    const oldIdx = list.indexOf(cleanOld);
    const nextList = list.filter((n) => n !== cleanOld && n !== nextNote);
    if (oldIdx >= 0) nextList.splice(oldIdx, 0, nextNote);
    else nextList.unshift(nextNote);
    catalogs.merchantNotes[cleanMerchant] = nextList;

    const prevHidden = catalogs.hiddenMerchantNotes[cleanMerchant] || [];
    catalogs.hiddenMerchantNotes[cleanMerchant] = [
      cleanOld,
      ...prevHidden.filter((n) => n !== cleanOld && n !== nextNote),
    ];
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function deleteMerchantNoteHistory(merchantName, note) {
    const cleanMerchant = typeof merchantName === 'string' ? merchantName.trim().slice(0, 60) : '';
    const cleanNote = typeof note === 'string' ? note.trim().slice(0, 200) : '';
    if (!cleanMerchant) throw new Error('請先指定店家名稱');
    if (!cleanNote) throw new Error('找不到要刪除的備註');

    const catalogs = getCatalogs();
    if (catalogs.merchantNotes[cleanMerchant]) {
      const nextList = catalogs.merchantNotes[cleanMerchant].filter((n) => n !== cleanNote);
      if (nextList.length > 0) catalogs.merchantNotes[cleanMerchant] = nextList;
      else delete catalogs.merchantNotes[cleanMerchant];
    }
    const prevHidden = catalogs.hiddenMerchantNotes[cleanMerchant] || [];
    if (!prevHidden.includes(cleanNote)) {
      catalogs.hiddenMerchantNotes[cleanMerchant] = [...prevHidden, cleanNote];
    }
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function getTxSummaryIndex(refDate) {
    const resolvedRef =
      typeof refDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(refDate)
        ? refDate
        : formatLocalDate(new Date(clock()));
    const queueRaw = getRawStorageString(STORAGE_KEYS.queue);
    const remoteRaw = getRawStorageString(STORAGE_KEYS.remoteCache);
    const catalogsRaw = getRawStorageString(STORAGE_KEYS.catalogs);
    if (
      cachedTxIndex &&
      queueRaw !== null &&
      remoteRaw !== null &&
      catalogsRaw !== null &&
      cachedTxIndex.queueRaw === queueRaw &&
      cachedTxIndex.remoteRaw === remoteRaw &&
      cachedTxIndex.catalogsRaw === catalogsRaw &&
      cachedTxIndex.memoryRemoteVersion === memoryRemoteVersion &&
      cachedTxIndex.refDate === resolvedRef
    ) {
      return cachedTxIndex;
    }

    const cutoffDate = computeRollingWindowCutoff(resolvedRef, MERCHANT_FREQ_WINDOW_DAYS);
    const noteStatsByMerchant = new Map();
    const tagTxs = [];

    forEachEffectiveTransaction((tx) => {
      if (!tx) return;
      const cleanNote = typeof tx.note === 'string' ? tx.note.trim().slice(0, 200) : '';
      if (!cleanNote) return;
      if (tx.note.includes('#')) {
        tagTxs.push(tx);
      }
      const cleanMerchant = typeof tx.merchant === 'string' ? tx.merchant.trim().slice(0, 60) : '';
      if (!cleanMerchant) return;
      let stats = noteStatsByMerchant.get(cleanMerchant);
      if (!stats) {
        stats = new Map();
        noteStatsByMerchant.set(cleanMerchant, stats);
      }
      const cur = stats.get(cleanNote) || { recentCount: 0, totalCount: 0, lastAt: '' };
      const txDate = typeof tx.date === 'string' ? tx.date.slice(0, 10) : '';
      const recencyKey = txDate ? `${txDate}|${tx.createdAt || ''}` : String(tx.createdAt || '');
      cur.totalCount += 1;
      if (txDate && txDate >= cutoffDate) {
        cur.recentCount += 1;
      }
      if (recencyKey && recencyKey > cur.lastAt) {
        cur.lastAt = recencyKey;
      }
      stats.set(cleanNote, cur);
    });

    const tagSummary = collectNoteTagsSummary(tagTxs);
    const nextIndex = {
      queueRaw,
      remoteRaw,
      catalogsRaw,
      memoryRemoteVersion,
      refDate: resolvedRef,
      noteStatsByMerchant,
      tagSummary,
    };
    cachedTxIndex = nextIndex;
    return nextIndex;
  }

  function getMerchantNoteCountsMap(refDate) {
    const idx = getTxSummaryIndex(refDate);
    const catalogs = readCatalogsCached();
    const counts = {};
    const merchants = new Set([
      ...idx.noteStatsByMerchant.keys(),
      ...Object.keys(catalogs.merchantNotes || {}),
    ]);
    for (const merchant of merchants) {
      const hidden = new Set(catalogs.hiddenMerchantNotes[merchant] || []);
      const uniqueNotes = new Set();
      const txStats = idx.noteStatsByMerchant.get(merchant);
      if (txStats) {
        for (const note of txStats.keys()) {
          if (!hidden.has(note)) uniqueNotes.add(note);
        }
      }
      const manualList = catalogs.merchantNotes[merchant] || [];
      for (const rawNote of manualList) {
        const cleanNote = typeof rawNote === 'string' ? rawNote.trim().slice(0, 200) : '';
        if (cleanNote && !hidden.has(cleanNote)) uniqueNotes.add(cleanNote);
      }
      if (uniqueNotes.size > 0) {
        counts[merchant] = uniqueNotes.size;
      }
    }
    return counts;
  }

  function getMerchantNoteSuggestions(merchantName, limitOrOptions = 12) {
    const cleanMerchant = typeof merchantName === 'string' ? merchantName.trim().slice(0, 60) : '';
    if (!cleanMerchant) return [];

    const opts = isPlainObject(limitOrOptions)
      ? limitOrOptions
      : { limit: limitOrOptions };
    const rawLimit = opts.limit === undefined ? 12 : Number(opts.limit);
    const limit =
      rawLimit === Infinity
        ? Infinity
        : Math.max(1, Math.trunc(Number.isFinite(rawLimit) ? rawLimit : 12));
    const refDate =
      typeof opts.referenceDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(opts.referenceDate)
        ? opts.referenceDate
        : formatLocalDate(new Date(clock()));

    const catalogs = readCatalogsCached();
    const hidden = new Set(catalogs.hiddenMerchantNotes[cleanMerchant] || []);
    const txStats = getTxSummaryIndex(refDate).noteStatsByMerchant.get(cleanMerchant);
    const stats = new Map();

    if (txStats) {
      for (const [note, entry] of txStats.entries()) {
        if (!hidden.has(note)) stats.set(note, entry);
      }
    }

    const manualList = catalogs.merchantNotes[cleanMerchant] || [];
    for (const rawNote of manualList) {
      const cleanNote = typeof rawNote === 'string' ? rawNote.trim().slice(0, 200) : '';
      if (!cleanNote || hidden.has(cleanNote) || stats.has(cleanNote)) continue;
      stats.set(cleanNote, { recentCount: 0, totalCount: 0, lastAt: '' });
    }

    const sorted = Array.from(stats.entries())
      .sort((a, b) => {
        if (b[1].recentCount !== a[1].recentCount) return b[1].recentCount - a[1].recentCount;
        const lastCmp = String(b[1].lastAt).localeCompare(String(a[1].lastAt));
        if (lastCmp !== 0) return lastCmp;
        return b[1].totalCount - a[1].totalCount;
      })
      .map(([note]) => note);
    return Number.isFinite(limit) ? sorted.slice(0, limit) : sorted;
  }

  function getMerchantSuggestions(limitOrOptions = 12) {
    const opts = isPlainObject(limitOrOptions)
      ? limitOrOptions
      : { limit: limitOrOptions };
    const rawLimit = opts.limit === undefined ? 12 : Number(opts.limit);
    const limit =
      rawLimit === Infinity
        ? Infinity
        : Math.max(1, Math.trunc(Number.isFinite(rawLimit) ? rawLimit : 12));
    const filterType = typeof opts.type === 'string' ? opts.type.trim() : '';
    const filterCategory = typeof opts.category === 'string' ? opts.category.trim() : '';
    const onlyUsedInCategory = Boolean(opts.onlyUsedInCategory);
    const refDate =
      typeof opts.referenceDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(opts.referenceDate)
        ? opts.referenceDate
        : formatLocalDate(new Date(clock()));
    let queueRaw = '';
    let remoteRaw = '';
    let catalogsRaw = '';
    let merchantsRaw = '';
    let cacheable = false;
    if (typeof storage?.getItem === 'function') {
      try {
        queueRaw = storage.getItem(STORAGE_KEYS.queue) ?? '';
        remoteRaw = storage.getItem(STORAGE_KEYS.remoteCache) ?? '';
        catalogsRaw = storage.getItem(STORAGE_KEYS.catalogs) ?? '';
        merchantsRaw = storage.getItem(STORAGE_KEYS.merchants) ?? '';
        cacheable = true;
      } catch {
        cacheable = false;
      }
    }
    const scopeKey = `${filterType}|${filterCategory}|${onlyUsedInCategory ? 1 : 0}|${refDate}`;
    if (
      cacheable &&
      merchantSuggestionsCacheSig &&
      typeof merchantSuggestionsCacheSig === 'object' &&
      merchantSuggestionsCacheSig.queueRaw === queueRaw &&
      merchantSuggestionsCacheSig.remoteRaw === remoteRaw &&
      merchantSuggestionsCacheSig.catalogsRaw === catalogsRaw &&
      merchantSuggestionsCacheSig.merchantsRaw === merchantsRaw &&
      merchantSuggestionsCacheSig.memoryRemoteVersion === memoryRemoteVersion &&
      merchantSuggestionsCacheSig.refDate === refDate
    ) {
      const hit = merchantSuggestionsCache.get(scopeKey);
      if (hit) {
        return Number.isFinite(limit) ? hit.slice(0, limit) : hit.slice();
      }
    } else if (cacheable) {
      merchantSuggestionsCache.clear();
      merchantSuggestionsCacheSig = {
        queueRaw,
        remoteRaw,
        catalogsRaw,
        merchantsRaw,
        memoryRemoteVersion,
        refDate,
      };
    }

    const cutoffDate = computeRollingWindowCutoff(refDate, MERCHANT_FREQ_WINDOW_DAYS);

    const catalogs = readCatalogsCached();
    const hidden = new Set(catalogs.hiddenMerchants);
    const stats = new Map();

    const recordTxMerchant = (tx) => {
      const clean = typeof tx?.merchant === 'string' ? tx.merchant.trim() : '';
      if (!clean || hidden.has(clean)) return;
      const cur = stats.get(clean) || { recentCount: 0, totalCount: 0, lastAt: '' };
      const txDate = typeof tx.date === 'string' ? tx.date.slice(0, 10) : '';
      const recencyKey = txDate ? `${txDate}|${tx.createdAt || ''}` : String(tx.createdAt || '');
      cur.totalCount += 1;
      if (txDate && txDate >= cutoffDate) {
        cur.recentCount += 1;
      }
      if (recencyKey && recencyKey > cur.lastAt) {
        cur.lastAt = recencyKey;
      }
      stats.set(clean, cur);
    };

    const matchesScope = (tx) => {
      if (filterType && tx?.type !== filterType) return false;
      if (!onlyUsedInCategory) return true;
      if (filterCategory && String(tx?.category || '').trim() !== filterCategory) return false;
      return true;
    };

    forEachEffectiveTransaction((tx) => {
      if (matchesScope(tx)) {
        recordTxMerchant(tx);
      }
    });

    if (!onlyUsedInCategory && !filterType) {
      const ensureManualMerchant = (name, totalCount = 0, lastUsedAt = '') => {
        const clean = typeof name === 'string' ? name.trim() : '';
        if (!clean || hidden.has(clean) || stats.has(clean)) return;
        stats.set(clean, {
          recentCount: 0,
          totalCount,
          lastAt: lastUsedAt ? String(lastUsedAt).slice(0, 10) : '',
        });
      };
      const saved = readJson(storage, STORAGE_KEYS.merchants, {});
      if (isPlainObject(saved)) {
        for (const [name, info] of Object.entries(saved)) {
          if (isPlainObject(info)) {
            ensureManualMerchant(name, Number(info.count) || 0, info.lastUsedAt || '');
          }
        }
      }
      for (const name of catalogs.merchants) {
        ensureManualMerchant(name, 0, '');
      }
    }

    const sorted = Array.from(stats.entries())
      .sort((a, b) => {
        if (b[1].recentCount !== a[1].recentCount) return b[1].recentCount - a[1].recentCount;
        const lastCmp = String(b[1].lastAt).localeCompare(String(a[1].lastAt));
        if (lastCmp !== 0) return lastCmp;
        return b[1].totalCount - a[1].totalCount;
      })
      .map(([name]) => name);
    if (cacheable) {
      merchantSuggestionsCache.set(scopeKey, sorted);
    }
    return Number.isFinite(limit) ? sorted.slice(0, limit) : sorted.slice();
  }

  function getLastPaymentMethod() {
    const prefs = getPrefs();
    const methods = readCatalogsCached().paymentMethods;
    return methods.includes(prefs.lastPaymentMethod)
      ? prefs.lastPaymentMethod
      : methods[0] || '現金';
  }

  function setLastPaymentMethod(method) {
    const methods = readCatalogsCached().paymentMethods;
    if (!methods.includes(method)) return;
    const prefs = getPrefs();
    writePrefs({ ...prefs, lastPaymentMethod: method });
  }

  function getLastCategory(type) {
    const isIncome = type === TX_TYPE.income;
    const prefs = getPrefs();
    const catalogs = readCatalogsCached();
    const list = isIncome ? catalogs.incomeCategories : catalogs.expenseCategories;
    const saved = isIncome ? prefs.lastIncomeCategory : prefs.lastExpenseCategory;
    if (saved && list.includes(saved)) return saved;
    return list[0] || (isIncome ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
  }

  function setLastCategory(type, category) {
    const isIncome = type === TX_TYPE.income;
    const catalogs = readCatalogsCached();
    const list = isIncome ? catalogs.incomeCategories : catalogs.expenseCategories;
    if (!list.includes(category)) return;
    const prefs = getPrefs();
    const key = isIncome ? 'lastIncomeCategory' : 'lastExpenseCategory';
    writePrefs({ ...prefs, [key]: category });
  }

  function normalizeThemeId(value) {
    if (value === 'paper-light' || value === 'paper-dark' || value === 'glass-flat') {
      return value;
    }
    if (value === 'light') return 'paper-light';
    if (value === 'dark') return 'glass-flat';
    return 'paper-light';
  }

  function getTheme() {
    const prefs = getPrefs();
    if (prefs.theme) return normalizeThemeId(prefs.theme);
    try {
      const legacy = storage.getItem('sheetflow_theme');
      if (legacy) return normalizeThemeId(legacy);
    } catch {}
    return 'paper-light';
  }

  function setTheme(theme) {
    const resolved = normalizeThemeId(theme);
    const prefs = getPrefs();
    writePrefs({ ...prefs, theme: resolved });
    try {
      storage.setItem('sheetflow_theme', resolved);
    } catch {}
    return resolved;
  }

  function getLastSeenTxVer() {
    const prefs = getPrefs();
    return typeof prefs.lastSeenTxVer === 'string' ? prefs.lastSeenTxVer.trim() : '';
  }

  function setLastSeenTxVer(ver) {
    const clean = String(ver || '').trim();
    const prefs = getPrefs();
    if (prefs.lastSeenTxVer === clean) return clean;
    writePrefs({ ...prefs, lastSeenTxVer: clean });
    return clean;
  }

  function getPrivacyPrefs() {
    const prefs = getPrefs();
    return {
      hideExpense: Boolean(prefs.hideExpense),
      hideIncome: Boolean(prefs.hideIncome),
    };
  }

  function setPrivacyPrefs({ hideExpense = false, hideIncome = false } = {}) {
    const prefs = getPrefs();
    const next = {
      ...prefs,
      hideExpense: Boolean(hideExpense),
      hideIncome: Boolean(hideIncome),
    };
    writePrefs(next);
    return { hideExpense: next.hideExpense, hideIncome: next.hideIncome };
  }

  function normalizeQueueItem(item) {
    const op =
      item?.op === QUEUE_OP.update || item?.op === QUEUE_OP.delete
        ? item.op
        : QUEUE_OP.create;
    const rawRev = Number(item?._rev);
    const rev = Number.isFinite(rawRev) && rawRev >= 1 ? Math.trunc(rawRev) : 1;
    const rawHold = Number(item?.holdUntil);
    const holdUntil = Number.isFinite(rawHold) && rawHold > 0 ? Math.trunc(rawHold) : 0;
    return {
      ...item,
      merchant: typeof item?.merchant === 'string' ? item.merchant.trim() : '',
      ledger: typeof item?.ledger === 'string' ? item.ledger.trim() : '',
      op,
      _rev: rev,
      _everSent: Boolean(item?._everSent),
      _editedAfterSend: Boolean(item?._editedAfterSend),
      holdUntil,
    };
  }

  let cachedQueueRaw = null;
  let cachedQueueArr = null;
  let cachedRemoteRaw = null;
  let cachedRemoteObj = null;

  function readQueue() {
    const rawStr = getRawStorageString(STORAGE_KEYS.queue);
    if (rawStr !== null && rawStr === cachedQueueRaw && cachedQueueArr) {
      return cachedQueueArr.map((item) => ({ ...item }));
    }
    const raw = readJson(storage, STORAGE_KEYS.queue, []);
    const normalized = Array.isArray(raw) ? raw.map(normalizeQueueItem) : [];
    cachedQueueRaw = rawStr;
    cachedQueueArr = normalized;
    return normalized.map((item) => ({ ...item }));
  }

  function writeQueue(queue) {
    cachedQueueRaw = null;
    cachedQueueArr = null;
    invalidateTxIndex();
    persistJson(STORAGE_KEYS.queue, queue);
  }

  function readRemoteCacheRef() {
    const rawStr = getRawStorageString(STORAGE_KEYS.remoteCache);
    if (rawStr !== null && rawStr === cachedRemoteRaw && cachedRemoteObj) {
      return cachedRemoteObj;
    }
    const raw = readJson(storage, STORAGE_KEYS.remoteCache, {});
    const valid = isPlainObject(raw) ? raw : {};
    cachedRemoteRaw = rawStr;
    cachedRemoteObj = valid;
    return valid;
  }

  function readRemoteCache() {
    const ref = readRemoteCacheRef();
    const clone = {};
    for (const [k, v] of Object.entries(ref)) {
      clone[k] = Array.isArray(v) ? v.slice() : v;
    }
    return clone;
  }

  const remoteMonthLru = [];
  const evictedYearsSet = new Set();
  const evictedMonthsSet = new Set();
  const MAX_MEMORY_REMOTE_MONTHS = 120;
  const memoryRemoteMonths = new Map();
  let memoryRemoteVersion = 0;

  function invalidateMemoryCache() {
    if (memoryRemoteMonths.size > 0) {
      memoryRemoteMonths.clear();
      memoryRemoteVersion += 1;
    }
    cachedRemoteRaw = null;
    cachedRemoteObj = null;
    cachedQueueRaw = null;
    cachedQueueArr = null;
    cachedRenamesRaw = null;
    cachedRenamesArr = null;
    invalidateTxIndex();
  }

  function touchRemoteMonth(month) {
    const mk = String(month || '');
    if (!/^\d{4}-\d{2}$/.test(mk)) return;
    const prevIdx = remoteMonthLru.indexOf(mk);
    if (prevIdx === 0) return;
    if (prevIdx > 0) remoteMonthLru.splice(prevIdx, 1);
    remoteMonthLru.unshift(mk);
    if (remoteMonthLru.length > MAX_REMOTE_CACHE_MONTHS * 2) {
      remoteMonthLru.length = MAX_REMOTE_CACHE_MONTHS * 2;
    }
  }

  function consumeEvictedYears() {
    const out = Array.from(evictedYearsSet);
    evictedYearsSet.clear();
    return out;
  }

  function consumeEvictedMonths() {
    const out = Array.from(evictedMonthsSet);
    evictedMonthsSet.clear();
    return out;
  }

  function getCachedMonths() {
    return Object.keys(readRemoteCacheRef()).filter((k) => /^\d{4}-\d{2}$/.test(k));
  }

  function hasCachedMonth(month) {
    const mk = String(month || '');
    if (!/^\d{4}-\d{2}$/.test(mk)) return false;
    return Object.prototype.hasOwnProperty.call(readRemoteCacheRef(), mk);
  }

  function readEffectiveRemoteCache() {
    const persisted = readRemoteCache();
    if (memoryRemoteMonths.size === 0) return persisted;
    for (const [k, rows] of memoryRemoteMonths.entries()) {
      if (!Object.prototype.hasOwnProperty.call(persisted, k)) {
        persisted[k] = Array.isArray(rows) ? rows.slice() : rows;
      }
    }
    return persisted;
  }

  function getEffectiveCachedMonths() {
    const keys = new Set(getCachedMonths());
    for (const k of memoryRemoteMonths.keys()) {
      if (/^\d{4}-\d{2}$/.test(k)) keys.add(k);
    }
    return Array.from(keys);
  }

  function hasEffectiveCachedMonth(month) {
    const mk = String(month || '');
    if (!/^\d{4}-\d{2}$/.test(mk)) return false;
    return hasCachedMonth(mk) || memoryRemoteMonths.has(mk);
  }

  function findInMemoryRemoteMonths(targetId) {
    for (const rows of memoryRemoteMonths.values()) {
      if (!Array.isArray(rows)) continue;
      const hit = rows.find((row) => row && row.id === targetId);
      if (hit) return hit;
    }
    return null;
  }

  function removeFromMemoryRemoteMonths(targetId) {
    let changed = false;
    let preservedCreatedAt = '';
    for (const [monthKey, rows] of memoryRemoteMonths.entries()) {
      if (!Array.isArray(rows)) continue;
      const hit = rows.find((row) => row && row.id === targetId);
      if (hit && !preservedCreatedAt) {
        preservedCreatedAt = String(hit.createdAt || '');
      }
      const filtered = rows.filter((row) => !row || row.id !== targetId);
      if (filtered.length !== rows.length) {
        memoryRemoteMonths.set(monthKey, filtered);
        changed = true;
      }
    }
    if (changed) {
      memoryRemoteVersion += 1;
      invalidateTxIndex();
    }
    return { changed, preservedCreatedAt };
  }

  function writeRemoteCache(cache, keepMonths = []) {
    cachedRemoteRaw = null;
    cachedRemoteObj = null;
    invalidateTxIndex();
    const prevKeys = isPlainObject(cache)
      ? Object.keys(cache).filter((k) => /^\d{4}-\d{2}$/.test(k))
      : [];
    const pruned = pruneRemoteCache(cache, {
      maxMonths: MAX_REMOTE_CACHE_MONTHS,
      keepMonths,
      lruMonths: remoteMonthLru,
    });
    for (const k of prevKeys) {
      if (Object.prototype.hasOwnProperty.call(pruned, k)) {
        if (memoryRemoteMonths.delete(k)) {
          memoryRemoteVersion += 1;
        }
      } else {
        evictedYearsSet.add(k.slice(0, 4));
        evictedMonthsSet.add(k);
        memoryRemoteMonths.delete(k);
        memoryRemoteMonths.set(k, Array.isArray(cache[k]) ? cache[k].slice() : []);
        while (memoryRemoteMonths.size > MAX_MEMORY_REMOTE_MONTHS) {
          const oldestKey = memoryRemoteMonths.keys().next().value;
          memoryRemoteMonths.delete(oldestKey);
        }
        memoryRemoteVersion += 1;
      }
    }
    persistJson(STORAGE_KEYS.remoteCache, pruned);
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
      type: normalizeTxType(tx.type),
      merchant: typeof tx.merchant === 'string' ? tx.merchant.trim() : '',
      category: String(tx.category || '固定與其他'),
      subcategory: typeof tx.subcategory === 'string' ? tx.subcategory.trim().slice(0, 30) : '',
      amount: Math.round(Number(tx.amount) || 0),
      paymentMethod: String(tx.paymentMethod || '現金'),
      note: typeof tx.note === 'string' ? tx.note : '',
      tags: parseTagsField(tx.tags),
      ledger: normalizeLedgerName(tx.ledger),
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

  function addTransaction(fields, opts = {}) {
    const valid = validateTransactionFields(fields);
    const holdUntil = Number(opts?.holdUntil) > 0 ? Math.trunc(Number(opts.holdUntil)) : 0;
    const tx = {
      id: idGenerator(),
      op: QUEUE_OP.create,
      ...valid,
      ledger: valid.ledger || getActiveLedger(),
      syncStatus: SYNC_STATUS.pending,
      lastError: '',
      createdAt: clock(),
      _rev: 1,
      _everSent: false,
      _editedAfterSend: false,
      holdUntil,
    };

    const queue = readQueue();
    queue.push(tx);
    writeQueue(queue);
    try {
      recordMerchant(valid.merchant, valid.note);
      setLastPaymentMethod(valid.paymentMethod);
      setLastCategory(valid.type, valid.category);
    } catch {}
    return { ...tx };
  }

  function addTransactionsBatch(payloads, opts = {}) {
    const list = Array.isArray(payloads) ? payloads : [];
    if (list.length === 0) return [];
    const holdUntil = Number(opts?.holdUntil) > 0 ? Math.trunc(Number(opts.holdUntil)) : 0;
    const activeLedger = getActiveLedger();
    const nowIso = clock();
    const validatedList = list.map((fields) => validateTransactionFields(fields));
    const created = validatedList.map((valid) => ({
      id: idGenerator(),
      op: QUEUE_OP.create,
      ...valid,
      ledger: valid.ledger || activeLedger,
      syncStatus: SYNC_STATUS.pending,
      lastError: '',
      createdAt: nowIso,
      _rev: 1,
      _everSent: false,
      _editedAfterSend: false,
      holdUntil,
    }));

    const queue = readQueue();
    queue.push(...created);
    writeQueue(queue);
    try {
      const first = validatedList[0];
      recordMerchant(first.merchant, first.note);
      setLastPaymentMethod(first.paymentMethod);
      setLastCategory(first.type, first.category);
    } catch {}
    return created.map((tx) => ({ ...tx }));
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
      const existing = queue[index];
      if (existing.op === QUEUE_OP.delete) {
        throw new Error('該筆紀錄已排隊刪除');
      }
      const everSent = Boolean(existing._everSent);
      const updated = {
        ...existing,
        ...valid,
        ledger: valid.ledger || normalizeLedgerName(existing.ledger),
        syncStatus: SYNC_STATUS.pending,
        lastError: '',
        _rev: (Number(existing._rev) || 1) + 1,
        _everSent: everSent,
        _editedAfterSend: Boolean(everSent || existing._editedAfterSend),
        holdUntil: 0,
      };
      queue[index] = updated;
      writeQueue(queue);
      try {
        recordMerchant(valid.merchant, valid.note, { incrementCount: false });
      } catch {}
      return { ...updated };
    }

    const cache = readRemoteCache();
    const cached = findInRemoteCache(cache, targetId) || findInMemoryRemoteMonths(targetId);
    if (!cached) {
      throw new Error('找不到該筆記帳紀錄');
    }

    const queuedEdit = {
      id: targetId,
      op: QUEUE_OP.update,
      ...valid,
      ledger: valid.ledger || normalizeLedgerName(cached.ledger),
      syncStatus: SYNC_STATUS.pending,
      lastError: '',
      createdAt: String(cached.createdAt || clock()),
      _rev: 1,
      _everSent: false,
      _editedAfterSend: false,
      holdUntil: 0,
    };
    queue.push(queuedEdit);
    writeQueue(queue);
    try {
      recordMerchant(valid.merchant, valid.note, { incrementCount: false });
    } catch {}
    return { ...queuedEdit };
  }

  function unhideMerchantAndNoteInCatalogs(catalogs, name, note) {
    let changed = false;
    const clean = typeof name === 'string' ? name.trim().slice(0, 60) : '';
    const cleanNote = typeof note === 'string' ? note.trim().slice(0, 200) : '';
    if (clean && catalogs.hiddenMerchants.includes(clean)) {
      catalogs.hiddenMerchants = catalogs.hiddenMerchants.filter((m) => m !== clean);
      if (!catalogs.merchants.includes(clean)) {
        catalogs.merchants = [clean, ...catalogs.merchants];
      }
      changed = true;
    }
    if (clean && cleanNote) {
      const hiddenForMerchant = catalogs.hiddenMerchantNotes[clean] || [];
      if (hiddenForMerchant.includes(cleanNote)) {
        const nextHidden = hiddenForMerchant.filter((n) => n !== cleanNote);
        if (nextHidden.length > 0) catalogs.hiddenMerchantNotes[clean] = nextHidden;
        else delete catalogs.hiddenMerchantNotes[clean];
        const prevNotes = catalogs.merchantNotes[clean] || [];
        catalogs.merchantNotes[clean] = [cleanNote, ...prevNotes.filter((n) => n !== cleanNote)];
        changed = true;
      }
    }
    return changed;
  }

  function queueBatchEdits(entries) {
    const list = Array.isArray(entries) ? entries : [];
    const results = [];
    const skipped = [];
    if (list.length === 0) return { updated: 0, skipped, items: results };

    const queue = readQueue();
    const indexById = new Map();
    for (let i = 0; i < queue.length; i += 1) {
      if (queue[i] && queue[i].id) indexById.set(queue[i].id, i);
    }
    const cache = readRemoteCache();
    let remoteCacheDirty = false;
    const keepMonths = new Set();
    let queueChanged = false;
    let catalogs = null;
    let catalogsChanged = false;

    for (const entry of list) {
      const targetId = String(entry?.id || '').trim();
      if (!targetId) {
        skipped.push({ id: '', error: '缺少記帳紀錄 ID' });
        continue;
      }
      try {
        const valid = validateTransactionFields(entry.fields || {});
        const queueIdx = indexById.has(targetId) ? indexById.get(targetId) : -1;
        if (queueIdx !== -1) {
          const existing = queue[queueIdx];
          if (existing.op === QUEUE_OP.delete) {
            throw new Error('該筆紀錄已排隊刪除');
          }
          const everSent = Boolean(existing._everSent);
          const updated = {
            ...existing,
            ...valid,
            ledger: valid.ledger || normalizeLedgerName(existing.ledger),
            syncStatus: SYNC_STATUS.pending,
            lastError: '',
            _rev: (Number(existing._rev) || 1) + 1,
            _everSent: everSent,
            _editedAfterSend: Boolean(everSent || existing._editedAfterSend),
            holdUntil: 0,
          };
          queue[queueIdx] = updated;
          queueChanged = true;
          results.push({ ...updated });
        } else {
          let cached = findInRemoteCache(cache, targetId) || findInMemoryRemoteMonths(targetId);
          if (!cached && entry.remoteTx && String(entry.remoteTx.id || '').trim() === targetId) {
            const validRemote = validateTransactionFields(entry.remoteTx, {
              allowEmptyMerchant: true,
            });
            const normalizedRemote = upsertInRemoteCache(cache, {
              ...entry.remoteTx,
              id: targetId,
              ...validRemote,
            });
            if (normalizedRemote) {
              const monthKey = String(normalizedRemote.date || '').slice(0, 7);
              if (monthKey) {
                keepMonths.add(monthKey);
                touchRemoteMonth(monthKey);
              }
              cached = normalizedRemote;
              remoteCacheDirty = true;
            }
          }
          if (!cached) {
            throw new Error('找不到該筆記帳紀錄');
          }
          const queuedEdit = {
            id: targetId,
            op: QUEUE_OP.update,
            ...valid,
            ledger: valid.ledger || normalizeLedgerName(cached.ledger),
            syncStatus: SYNC_STATUS.pending,
            lastError: '',
            createdAt: String(cached.createdAt || clock()),
            _rev: 1,
            _everSent: false,
            _editedAfterSend: false,
            holdUntil: 0,
          };
          indexById.set(targetId, queue.length);
          queue.push(queuedEdit);
          queueChanged = true;
          results.push({ ...queuedEdit });
        }

        if (valid.merchant) {
          if (!catalogs) catalogs = getCatalogs();
          if (unhideMerchantAndNoteInCatalogs(catalogs, valid.merchant, valid.note)) {
            catalogsChanged = true;
          }
        }
      } catch (err) {
        skipped.push({ id: targetId, error: err?.message || '更新失敗' });
      }
    }

    if (remoteCacheDirty) {
      writeRemoteCache(cache, Array.from(keepMonths));
    }
    if (queueChanged) {
      writeQueue(queue);
    }
    if (catalogsChanged && catalogs) {
      catalogs.updatedAt = clock();
      catalogs.dirty = true;
      saveCatalogsState(catalogs);
    }
    return { updated: results.length, skipped, items: results };
  }

  function updateQueueItem(id, fields) {
    const queue = readQueue();
    if (!queue.some((item) => item.id === id)) {
      throw new Error('找不到該筆待同步紀錄');
    }
    return queueEditTransaction(id, fields);
  }

  function recordSkippedRecurringId(id) {
    const clean = typeof id === 'string' ? id.trim() : '';
    if (!clean || !clean.startsWith('rec_')) return;
    const catalogs = getCatalogs();
    if (catalogs.skippedRecurringIds.includes(clean)) return;
    catalogs.skippedRecurringIds = sanitizeSkippedRecurringIds([
      ...catalogs.skippedRecurringIds,
      clean,
    ]);
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    saveCatalogsState(catalogs);
  }

  function clearSkippedRecurringId(id) {
    const clean = typeof id === 'string' ? id.trim() : '';
    if (!clean || !clean.startsWith('rec_')) return;
    const catalogs = getCatalogs();
    if (!catalogs.skippedRecurringIds.includes(clean)) return;
    catalogs.skippedRecurringIds = catalogs.skippedRecurringIds.filter((item) => item !== clean);
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    saveCatalogsState(catalogs);
  }

  function resolveBudgetMonthKey(month) {
    const clean = String(month || '').trim();
    return /^\d{4}-\d{2}$/.test(clean) ? clean : formatLocalDate(new Date(clock())).slice(0, 7);
  }

  function getLedgerBudget(ledger = MASTER_LEDGER_NAME, month = '') {
    const name = normalizeLedgerName(ledger);
    const cleanMonth = resolveBudgetMonthKey(month);
    const entry = getCatalogs().budgets[name];
    if (!entry) return { monthlyTotal: 0, categories: {} };
    if (entry.months && Object.prototype.hasOwnProperty.call(entry.months, cleanMonth)) {
      const mSnap = entry.months[cleanMonth];
      return {
        monthlyTotal: Number(mSnap?.monthlyTotal) || 0,
        categories: { ...(mSnap?.categories || {}) },
      };
    }
    if (entry.futureDefault && cleanMonth >= entry.futureDefault.effectiveFrom) {
      return {
        monthlyTotal: Number(entry.futureDefault.monthlyTotal) || 0,
        categories: { ...(entry.futureDefault.categories || {}) },
      };
    }
    return { monthlyTotal: 0, categories: {} };
  }

  function saveLedgerBudget(ledger, { monthlyTotal = 0, categories = {} } = {}, month = '') {
    const name = normalizeLedgerName(ledger);
    const cleanMonth = resolveBudgetMonthKey(month);
    const catalogs = getCatalogs();
    const nextBudgets = cloneBudgetsMap(catalogs.budgets);
    const entry = nextBudgets[name] || { months: {}, futureDefault: null };
    const snap = sanitizeBudgetSnapshot({ monthlyTotal, categories });
    const inheritsDefault = Boolean(
      entry.futureDefault && cleanMonth >= entry.futureDefault.effectiveFrom,
    );
    if (hasBudgetSnapshotValues(snap) || inheritsDefault) {
      entry.months[cleanMonth] = snap;
    } else {
      delete entry.months[cleanMonth];
    }
    if (Object.keys(entry.months).length > 0 || entry.futureDefault) {
      nextBudgets[name] = entry;
    } else {
      delete nextBudgets[name];
    }
    catalogs.budgets = nextBudgets;
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    saveCatalogsState(catalogs);
    return getLedgerBudget(name, cleanMonth);
  }

  function clearLedgerBudget(ledger, month = '') {
    return saveLedgerBudget(ledger, { monthlyTotal: 0, categories: {} }, month);
  }

  function syncLedgerBudgetToFutureMonths(
    ledger,
    { monthlyTotal = 0, categories = {} } = {},
    todayIso = formatLocalDate(new Date(clock())),
  ) {
    const name = normalizeLedgerName(ledger);
    const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
      ? String(todayIso)
      : formatLocalDate(new Date(clock()));
    const todayMonth = cleanToday.slice(0, 7);
    const nextMonth = shiftYearMonth(todayMonth, 1);
    const catalogs = getCatalogs();
    const nextBudgets = cloneBudgetsMap(catalogs.budgets);
    const entry = nextBudgets[name] || { months: {}, futureDefault: null };

    // Freeze any months <= todayMonth that previously inherited an older futureDefault
    // so past and current months are never modified by syncing to future months.
    if (entry.futureDefault && entry.futureDefault.effectiveFrom <= todayMonth) {
      const oldSnap = {
        monthlyTotal: entry.futureDefault.monthlyTotal,
        categories: { ...entry.futureDefault.categories },
      };
      // Guard against huge legacy ranges (e.g. '2000-01') by freezing at most 240 months back
      const floorMonth = shiftYearMonth(todayMonth, -240);
      let cursor =
        entry.futureDefault.effectiveFrom > floorMonth
          ? entry.futureDefault.effectiveFrom
          : floorMonth;
      while (cursor <= todayMonth) {
        if (!Object.prototype.hasOwnProperty.call(entry.months, cursor)) {
          entry.months[cursor] = {
            monthlyTotal: oldSnap.monthlyTotal,
            categories: { ...oldSnap.categories },
          };
        }
        cursor = shiftYearMonth(cursor, 1);
      }
    }

    // Clear explicit overrides on future months (>= nextMonth) so all future months adopt the synced budget
    for (const mk of Object.keys(entry.months)) {
      if (mk >= nextMonth) delete entry.months[mk];
    }

    const snap = sanitizeBudgetSnapshot({ monthlyTotal, categories });
    entry.futureDefault = hasBudgetSnapshotValues(snap)
      ? { effectiveFrom: nextMonth, ...snap }
      : null;

    if (Object.keys(entry.months).length > 0 || entry.futureDefault) {
      nextBudgets[name] = entry;
    } else {
      delete nextBudgets[name];
    }
    catalogs.budgets = nextBudgets;
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    saveCatalogsState(catalogs);
    return { effectiveFrom: nextMonth, ...snap };
  }

  function getRecurringRules() {
    return getCatalogs().recurringRules.map((r) => ({ ...r }));
  }

  function validateRecurringRuleInput(raw) {
    const amount = Math.round(Number(raw?.amount) || 0);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error('固定金額必須為大於 0 的整數');
    }
    const frequency = raw?.frequency === 'yearly' ? 'yearly' : 'monthly';
    const monthOfYear = Math.max(1, Math.min(12, Math.trunc(Number(raw?.monthOfYear) || 1)));
    const maxDay = frequency === 'yearly' ? getMaxDayForRecurringMonth(monthOfYear) : 31;
    const dayOfMonth = Math.max(1, Math.min(maxDay, Math.trunc(Number(raw?.dayOfMonth) || 1)));
    const type = raw?.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    const catalogs = getCatalogs();
    const defaultCat =
      type === TX_TYPE.income
        ? catalogs.incomeCategories[0] || INCOME_CATEGORIES[0]
        : catalogs.expenseCategories[0] || EXPENSE_CATEGORIES[0];
    const category = String(raw?.category || defaultCat).trim().slice(0, 30) || defaultCat;
    const subcategory = typeof raw?.subcategory === 'string' ? raw.subcategory.trim().slice(0, 20) : '';
    const tags = parseTagsField(raw?.tags);
    const paymentMethod =
      String(raw?.paymentMethod || catalogs.paymentMethods[0] || PAYMENT_METHODS[0])
        .trim()
        .slice(0, 30) || PAYMENT_METHODS[0];
    const ledger = normalizeLedgerName(raw?.ledger || getActiveLedger());
    const merchant = typeof raw?.merchant === 'string' ? raw.merchant.trim().slice(0, 60) : '';
    const note = typeof raw?.note === 'string' ? raw.note.trim().slice(0, 200) : '';
    const startDate =
      typeof raw?.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.startDate.trim())
        ? raw.startDate.trim()
        : formatLocalDate(new Date(clock()));
    return {
      type,
      amount,
      category,
      subcategory,
      tags,
      paymentMethod,
      ledger,
      merchant,
      note,
      frequency,
      monthOfYear,
      dayOfMonth,
      startDate,
      enabled: raw?.enabled !== false,
    };
  }

  function addRecurringRule(raw) {
    const valid = validateRecurringRuleInput(raw);
    const rule = {
      id: idGenerator(),
      ...valid,
      createdAt: clock(),
    };
    const catalogs = getCatalogs();
    catalogs.recurringRules = [rule, ...catalogs.recurringRules];
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    saveCatalogsState(catalogs);
    return { ...rule };
  }

  function updateRecurringRule(id, patch) {
    const targetId = String(id || '').trim();
    if (!targetId) throw new Error('找不到要編輯的固定規則');
    const catalogs = getCatalogs();
    const idx = catalogs.recurringRules.findIndex((r) => r.id === targetId);
    if (idx === -1) throw new Error('找不到要編輯的固定規則');
    const existing = catalogs.recurringRules[idx];
    const valid = validateRecurringRuleInput({ ...existing, ...patch });
    const updated = { ...existing, ...valid };
    const nextRules = [...catalogs.recurringRules];
    nextRules[idx] = updated;
    catalogs.recurringRules = nextRules;
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    saveCatalogsState(catalogs);
    return { ...updated };
  }

  function toggleRecurringRule(id, enabled) {
    return updateRecurringRule(id, { enabled: Boolean(enabled) });
  }

  function deleteRecurringRule(id) {
    const targetId = String(id || '').trim();
    const catalogs = getCatalogs();
    if (!catalogs.recurringRules.some((r) => r.id === targetId)) {
      throw new Error('找不到要刪除的固定規則');
    }
    catalogs.recurringRules = catalogs.recurringRules.filter((r) => r.id !== targetId);
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function applyDueRecurringRules(todayIso = formatLocalDate(new Date(clock()))) {
    const catalogs = getCatalogs();
    const activeRules = catalogs.recurringRules.filter((r) => r.enabled !== false);
    if (activeRules.length === 0) return [];

    const existingIds = new Set(catalogs.skippedRecurringIds);
    const queue = readQueue();
    for (const item of queue) {
      if (item && item.id) existingIds.add(item.id);
    }
    const cache = readEffectiveRemoteCache();
    for (const rows of Object.values(cache)) {
      if (!Array.isArray(rows)) continue;
      for (const row of rows) {
        if (row && row.id) existingIds.add(row.id);
      }
    }

    const created = [];
    for (const rule of activeRules) {
      const dueList = computeDueRecurringOccurrences(rule, todayIso);
      for (const occ of dueList) {
        if (existingIds.has(occ.id)) continue;
        const tx = {
          id: occ.id,
          op: QUEUE_OP.create,
          date: occ.date,
          type: rule.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense,
          merchant: rule.merchant || '',
          category: rule.category,
          subcategory: rule.subcategory || '',
          tags: parseTagsField(rule.tags),
          amount: Math.max(0, Math.round(Number(rule.amount) || 0)),
          paymentMethod: rule.paymentMethod,
          note: rule.note || '',
          ledger: normalizeLedgerName(rule.ledger),
          syncStatus: SYNC_STATUS.pending,
          lastError: '',
          createdAt: clock(),
        };
        queue.push(tx);
        existingIds.add(occ.id);
        created.push({ ...tx });
      }
    }

    if (created.length > 0) {
      writeQueue(queue);
    }
    return created;
  }

  function queueDeleteTransaction(id, opts = {}) {
    const targetId = String(id || '').trim();
    if (!targetId) {
      throw new Error('缺少記帳紀錄 ID');
    }
    const holdUntil = Number(opts?.holdUntil) > 0 ? Math.trunc(Number(opts.holdUntil)) : 0;
    const queue = readQueue();
    const index = queue.findIndex((item) => item.id === targetId);

    if (index !== -1) {
      const existing = queue[index];
      if (existing.op === QUEUE_OP.create && !existing._everSent) {
        queue.splice(index, 1);
        writeQueue(queue);
        recordSkippedRecurringId(targetId);
        return { coalesced: 'discarded', id: targetId };
      }
      queue[index] = {
        ...existing,
        op: QUEUE_OP.delete,
        syncStatus: SYNC_STATUS.pending,
        lastError: '',
        _rev: (Number(existing._rev) || 1) + 1,
        _everSent: Boolean(existing._everSent),
        _editedAfterSend: false,
        holdUntil,
      };
      writeQueue(queue);
      recordSkippedRecurringId(targetId);
      return { coalesced: 'delete', id: targetId };
    }

    const cache = readRemoteCache();
    const cached = findInRemoteCache(cache, targetId) || findInMemoryRemoteMonths(targetId);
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
      _rev: 1,
      _everSent: false,
      _editedAfterSend: false,
      holdUntil,
    });
    writeQueue(queue);
    recordSkippedRecurringId(targetId);
    return { coalesced: 'delete', id: targetId };
  }

  function queueBatchDeletes(entries, opts = {}) {
    const list = Array.isArray(entries) ? entries : [];
    const results = [];
    let discardedCount = 0;
    let deletedCount = 0;
    let skippedCount = 0;
    if (list.length === 0) {
      return { results, discardedCount, deletedCount, skippedCount };
    }
    const holdUntil = Number(opts?.holdUntil) > 0 ? Math.trunc(Number(opts.holdUntil)) : 0;
    const queue = readQueue();
    const indexById = new Map();
    for (let i = 0; i < queue.length; i += 1) {
      if (queue[i] && queue[i].id) indexById.set(queue[i].id, i);
    }
    const cache = readRemoteCache();
    let remoteCacheDirty = false;
    const keepMonths = new Set();
    let queueChanged = false;
    const toRemoveIndices = new Set();
    const skippedRecIds = [];

    for (const entry of list) {
      const targetId = String(typeof entry === 'string' ? entry : entry?.id || '').trim();
      const remoteTx = entry && typeof entry === 'object' ? entry.remoteTx : null;
      if (!targetId) {
        skippedCount += 1;
        results.push({ id: '', coalesced: 'noop', prevQueueItem: null });
        continue;
      }

      const queueIdx = indexById.has(targetId) ? indexById.get(targetId) : -1;
      if (queueIdx !== -1 && !toRemoveIndices.has(queueIdx)) {
        const existing = queue[queueIdx];
        const prevQueueItem = { ...existing };
        if (existing.op === QUEUE_OP.create && !existing._everSent) {
          toRemoveIndices.add(queueIdx);
          indexById.delete(targetId);
          queueChanged = true;
          discardedCount += 1;
          if (targetId.startsWith('rec_')) skippedRecIds.push(targetId);
          results.push({ id: targetId, coalesced: 'discarded', prevQueueItem });
          continue;
        }
        queue[queueIdx] = {
          ...existing,
          op: QUEUE_OP.delete,
          syncStatus: SYNC_STATUS.pending,
          lastError: '',
          _rev: (Number(existing._rev) || 1) + 1,
          _everSent: Boolean(existing._everSent),
          _editedAfterSend: false,
          holdUntil,
        };
        queueChanged = true;
        deletedCount += 1;
        if (targetId.startsWith('rec_')) skippedRecIds.push(targetId);
        results.push({ id: targetId, coalesced: 'delete', prevQueueItem });
        continue;
      }

      let cached = findInRemoteCache(cache, targetId) || findInMemoryRemoteMonths(targetId);
      if (!cached && remoteTx && String(remoteTx.id || '').trim() === targetId) {
        try {
          const validRemote = validateTransactionFields(remoteTx, { allowEmptyMerchant: true });
          const normalizedRemote = upsertInRemoteCache(cache, {
            ...remoteTx,
            id: targetId,
            ...validRemote,
          });
          if (normalizedRemote) {
            const monthKey = String(normalizedRemote.date || '').slice(0, 7);
            if (monthKey) {
              keepMonths.add(monthKey);
              touchRemoteMonth(monthKey);
            }
            cached = normalizedRemote;
            remoteCacheDirty = true;
          }
        } catch {}
      }
      if (!cached) {
        skippedCount += 1;
        results.push({ id: targetId, coalesced: 'noop', prevQueueItem: null });
        continue;
      }

      indexById.set(targetId, queue.length);
      queue.push({
        ...cached,
        id: targetId,
        op: QUEUE_OP.delete,
        syncStatus: SYNC_STATUS.pending,
        lastError: '',
        createdAt: String(cached.createdAt || clock()),
        _rev: 1,
        _everSent: false,
        _editedAfterSend: false,
        holdUntil,
      });
      queueChanged = true;
      deletedCount += 1;
      if (targetId.startsWith('rec_')) skippedRecIds.push(targetId);
      results.push({ id: targetId, coalesced: 'delete', prevQueueItem: null });
    }

    if (remoteCacheDirty) {
      writeRemoteCache(cache, Array.from(keepMonths));
    }
    if (queueChanged) {
      const finalQueue =
        toRemoveIndices.size > 0
          ? queue.filter((_, idx) => !toRemoveIndices.has(idx))
          : queue;
      writeQueue(finalQueue);
    }
    if (skippedRecIds.length > 0) {
      const catalogs = getCatalogs();
      const existingSkipped = new Set(catalogs.skippedRecurringIds);
      let added = false;
      for (const rid of skippedRecIds) {
        if (!existingSkipped.has(rid)) {
          existingSkipped.add(rid);
          added = true;
        }
      }
      if (added) {
        catalogs.skippedRecurringIds = sanitizeSkippedRecurringIds(Array.from(existingSkipped));
        catalogs.updatedAt = clock();
        catalogs.dirty = true;
        saveCatalogsState(catalogs);
      }
    }

    return { results, discardedCount, deletedCount, skippedCount };
  }

  function markQueueInFlight(ids) {
    const idSet = new Set(Array.isArray(ids) ? ids : []);
    if (idSet.size === 0) return;
    let changed = false;
    const queue = readQueue().map((item) => {
      if (!idSet.has(item.id) || item._everSent) return item;
      changed = true;
      return { ...item, _everSent: true };
    });
    if (changed) writeQueue(queue);
  }

  function releaseQueueHold(ids = null) {
    const idSet = Array.isArray(ids) ? new Set(ids) : null;
    let changed = false;
    const queue = readQueue().map((item) => {
      if (!item.holdUntil) return item;
      if (idSet && !idSet.has(item.id)) return item;
      changed = true;
      return { ...item, holdUntil: 0 };
    });
    if (changed) writeQueue(queue);
  }

  function updateRemoteTransaction(updatedTx) {
    const id = String(updatedTx?.id || '').trim();
    if (!id) {
      throw new Error('缺少記帳紀錄 ID');
    }
    const valid = validateTransactionFields(updatedTx, { allowEmptyMerchant: true });
    removeFromMemoryRemoteMonths(id);
    const cache = readRemoteCache();
    const normalized = upsertInRemoteCache(cache, { ...updatedTx, id, ...valid });
    writeRemoteCache(cache);
    return normalized ? { ...normalized } : null;
  }

  function deleteRemoteTransaction(id) {
    const targetId = String(id || '').trim();
    if (!targetId) return;
    const memRes = removeFromMemoryRemoteMonths(targetId);
    const cache = readRemoteCache();
    const { changed } = removeFromRemoteCache(cache, targetId);
    if (changed) {
      writeRemoteCache(cache);
      recordSkippedRecurringId(targetId);
    } else if (memRes.changed) {
      recordSkippedRecurringId(targetId);
    }
  }

  function markSynced(entries) {
    const list = Array.isArray(entries) ? entries : [];
    if (list.length === 0) return;
    const ackById = new Map();
    for (const entry of list) {
      if (typeof entry === 'string') {
        ackById.set(entry, { id: entry });
      } else if (isPlainObject(entry) && entry.id) {
        ackById.set(String(entry.id), entry);
      }
    }
    if (ackById.size === 0) return;

    const queue = readQueue();
    const remaining = [];
    const cache = readRemoteCache();
    let cacheChanged = false;

    for (const item of queue) {
      const ack = ackById.get(item.id);
      if (!ack) {
        remaining.push(item);
        continue;
      }

      const hasRevCheck = ack.expectedRev !== undefined;
      const revMatches = !hasRevCheck || item._rev === ack.expectedRev;
      const opMatches = !ack.expectedOp || item.op === ack.expectedOp;
      const duplicateEdited = Boolean(
        ack.promotedFromDuplicate &&
          item.op === QUEUE_OP.create &&
          (item._editedAfterSend || !revMatches),
      );

      if (!revMatches || !opMatches || duplicateEdited) {
        if (ack.expectedOp === QUEUE_OP.create && item.op === QUEUE_OP.create) {
          remaining.push({
            ...item,
            op: QUEUE_OP.update,
            _everSent: true,
            _editedAfterSend: false,
            syncStatus: SYNC_STATUS.pending,
          });
        } else {
          remaining.push(item);
        }
        continue;
      }

      removeFromMemoryRemoteMonths(item.id);
      if (item.op === QUEUE_OP.delete) {
        const { changed } = removeFromRemoteCache(cache, item.id);
        if (changed) cacheChanged = true;
      } else {
        upsertInRemoteCache(cache, item);
        cacheChanged = true;
      }
    }

    writeQueue(remaining);
    if (cacheChanged) {
      writeRemoteCache(cache);
    }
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
    const targetId = String(id || '').trim();
    const queue = readQueue().filter((item) => item.id !== targetId);
    writeQueue(queue);
    clearSkippedRecurringId(targetId);
  }

  function restoreQueueItem(snapshot) {
    if (!isPlainObject(snapshot) || !snapshot.id) return null;
    const valid = validateTransactionFields(snapshot, {
      allowEmptyMerchant: true,
    });
    const normalized = normalizeQueueItem({
      ...snapshot,
      ...valid,
      syncStatus: SYNC_STATUS.pending,
      lastError: '',
    });
    if (!normalized) return null;
    const queue = readQueue().filter((item) => item.id !== normalized.id);
    queue.push(normalized);
    writeQueue(queue);
    clearSkippedRecurringId(normalized.id);
    return { ...normalized };
  }

  function normalizeRemoteRow(row, pendingRenames) {
    if (!isPlainObject(row) || !row.id) return null;
    const id = String(row.id);
    let entry = {
      id,
      date: String(row.date || ''),
      type: normalizeTxType(row.type),
      merchant: typeof row.merchant === 'string' ? row.merchant.trim() : '',
      category: String(row.category || '固定與其他'),
      subcategory: typeof row.subcategory === 'string' ? row.subcategory.trim().slice(0, 30) : '',
      amount: Math.round(Number(row.amount) || 0),
      paymentMethod: String(row.paymentMethod || '現金'),
      note: typeof row.note === 'string' ? row.note : '',
      ledger: normalizeLedgerName(row.ledger),
      tags: parseTagsField(row.tags),
      syncStatus: SYNC_STATUS.synced,
      lastError: '',
      createdAt: String(row.syncedAt || row.createdAt || row.date || ''),
    };
    for (const rename of pendingRenames) {
      entry = rewriteTxField(entry, rename.kind, rename.oldName, rename.newName);
    }
    return entry;
  }

  function reconcileSyncedCreates(remoteIds) {
    if (remoteIds.size === 0) return;
    const queue = readQueue();
    let changed = false;
    const remaining = [];
    for (const item of queue) {
      if (item.op === QUEUE_OP.create && remoteIds.has(item.id)) {
        changed = true;
        if (item._editedAfterSend) {
          remaining.push({
            ...item,
            op: QUEUE_OP.update,
            _everSent: true,
            _editedAfterSend: false,
            syncStatus: SYNC_STATUS.pending,
          });
        }
        continue;
      }
      remaining.push(item);
    }
    if (changed) {
      writeQueue(remaining);
    }
  }

  function applyRemoteMonth(month, remoteRows) {
    if (!/^\d{4}-\d{2}$/.test(String(month || ''))) return;
    const pendingRenames = getPendingRenames();
    const list = Array.isArray(remoteRows) ? remoteRows : [];
    const normalized = [];
    const remoteIds = new Set();

    for (const row of list) {
      const entry = normalizeRemoteRow(row, pendingRenames);
      if (!entry) continue;
      remoteIds.add(entry.id);
      normalized.push(entry);
    }

    const cache = readRemoteCache();
    cache[month] = normalized;
    touchRemoteMonth(month);
    writeRemoteCache(cache, [month]);
    reconcileSyncedCreates(remoteIds);
  }

  function applyRemoteYear(year, remoteRows) {
    const cleanYear = String(year || '').trim();
    if (!/^\d{4}$/.test(cleanYear)) return;
    const pendingRenames = getPendingRenames();
    const list = Array.isArray(remoteRows) ? remoteRows : [];
    const cache = readRemoteCache();

    const currentYm = formatLocalDate(new Date(clock())).slice(0, 7);
    const yearMonths = [];
    for (let m = 1; m <= 12; m++) {
      const ymKey = `${cleanYear}-${String(m).padStart(2, '0')}`;
      if (ymKey <= currentYm) {
        cache[ymKey] = [];
        yearMonths.push(ymKey);
        touchRemoteMonth(ymKey);
      } else {
        delete cache[ymKey];
      }
    }

    const remoteIds = new Set();
    for (const row of list) {
      const entry = normalizeRemoteRow(row, pendingRenames);
      if (!entry) continue;
      const ym = entry.date.slice(0, 7);
      if (ym.slice(0, 4) !== cleanYear) continue;
      if (!Array.isArray(cache[ym])) {
        cache[ym] = [];
        yearMonths.push(ym);
        touchRemoteMonth(ym);
      }
      remoteIds.add(entry.id);
      cache[ym].push(entry);
    }

    writeRemoteCache(cache, yearMonths);
    reconcileSyncedCreates(remoteIds);
  }

  function applyRemoteAllTransactions(remoteRows) {
    const pendingRenames = getPendingRenames();
    const list = Array.isArray(remoteRows) ? remoteRows : [];
    const currentYm = formatLocalDate(new Date(clock())).slice(0, 7);
    const nextCache = { [currentYm]: [] };
    const remoteIds = new Set();

    for (const row of list) {
      const entry = normalizeRemoteRow(row, pendingRenames);
      if (!entry) continue;
      const ym = entry.date.slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(ym)) continue;
      if (!Array.isArray(nextCache[ym])) {
        nextCache[ym] = [];
      }
      remoteIds.add(entry.id);
      nextCache[ym].push(entry);
    }

    const months = Object.keys(nextCache).sort();
    for (const ym of months) {
      touchRemoteMonth(ym);
    }
    invalidateMemoryCache();
    writeRemoteCache(nextCache, months);
    reconcileSyncedCreates(remoteIds);
  }

  function buildPeriodView(filterSpec, ledger = null) {
    const rawTarget = typeof ledger === 'string' && ledger.trim() ? ledger.trim() : '';
    const targetLedger = rawTarget ? normalizeLedgerName(rawTarget) : '';
    const filterBySubLedger = Boolean(targetLedger && targetLedger !== MASTER_LEDGER_NAME);
    const cacheKey = [
      filterSpec.month || '',
      filterSpec.year || '',
      filterSpec.startDate || '',
      filterSpec.endDate || '',
      targetLedger,
      memoryRemoteVersion,
      getRawStorageString(STORAGE_KEYS.remoteCache) || '',
      getRawStorageString(STORAGE_KEYS.queue) || '',
      getRawStorageString(STORAGE_KEYS.renames) || '',
    ].join('|');
    const cachedView = periodViewCache.get(cacheKey);
    if (cachedView) {
      return cachedView;
    }

    const visible = [];
    const allQueue = forEachEffectiveTransaction(
      (tx) => {
        if (filterBySubLedger && tx.ledger !== targetLedger) return;
        visible.push(tx);
      },
      filterSpec,
    );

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
      } else if (tx.type !== TX_TYPE.topup) {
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

    const result = {
      ...filterSpec,
      ledger: targetLedger || null,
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
    if (periodViewCache.size >= MAX_PERIOD_VIEW_CACHE) {
      const oldestKey = periodViewCache.keys().next().value;
      periodViewCache.delete(oldestKey);
    }
    periodViewCache.set(cacheKey, result);
    return result;
  }

  function getLatestMerchantNoteAmount(merchantName, note) {
    const cleanMerchant = typeof merchantName === 'string' ? merchantName.trim().slice(0, 60) : '';
    const cleanNote = typeof note === 'string' ? note.trim().slice(0, 200) : '';
    if (!cleanMerchant || !cleanNote) return null;
    let best = null;
    let bestKey = '';
    forEachEffectiveTransaction((tx) => {
      if (String(tx?.merchant || '').trim() !== cleanMerchant) return;
      const txNote = typeof tx?.note === 'string' ? tx.note.trim().slice(0, 200) : '';
      if (txNote !== cleanNote) return;
      const recencyKey = `${String(tx.date || '')}|${tx.createdAt || ''}`;
      if (best === null || recencyKey > bestKey) {
        best = Math.max(0, Math.round(Number(tx.amount) || 0));
        bestKey = recencyKey;
      }
    });
    return best;
  }

  function getLatestMerchantDefaults(merchantName, { type = '' } = {}) {
    const cleanMerchant = typeof merchantName === 'string' ? merchantName.trim().slice(0, 60) : '';
    if (!cleanMerchant) return null;
    const catalogs = getCatalogs();
    const wantType = type === TX_TYPE.income ? TX_TYPE.income : type === TX_TYPE.expense ? TX_TYPE.expense : '';
    let best = null;
    let bestKey = '';
    forEachEffectiveTransaction((tx) => {
      if (String(tx?.merchant || '').trim() !== cleanMerchant) return;
      const txType = tx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
      if (wantType && txType !== wantType) return;
      const recencyKey = `${String(tx.date || '')}|${tx.createdAt || ''}`;
      if (best === null || recencyKey > bestKey) {
        const validCats = txType === TX_TYPE.income ? catalogs.incomeCategories : catalogs.expenseCategories;
        const cat = validCats.includes(tx.category) ? tx.category : null;
        const pay = catalogs.paymentMethods.includes(tx.paymentMethod) ? tx.paymentMethod : null;
        const tags = getTransactionTags(tx).filter((t) => t !== '待分類');
        const subcategory = String(tx.subcategory || '').trim();
        if (cat || pay || tags.length > 0 || subcategory) {
          best = { category: cat, subcategory, paymentMethod: pay, tags, type: txType };
          bestKey = recencyKey;
        }
      }
    });
    return best;
  }

  function saveQuickTemplate(rawTemplate) {
    if (!isPlainObject(rawTemplate)) return null;
    const catalogs = getCatalogs();
    const list = catalogs.quickTemplates.map((t) => ({ ...t }));
    const idRaw = typeof rawTemplate.id === 'string' ? rawTemplate.id.trim() : '';
    const existingIdx = idRaw ? list.findIndex((t) => t.id === idRaw) : -1;
    const id = existingIdx >= 0 ? list[existingIdx].id : idRaw || `tpl_${idGenerator()}`;
    const [normalized] = sanitizeQuickTemplates([{ ...rawTemplate, id }]);
    if (!normalized) return null;
    if (existingIdx >= 0) {
      list[existingIdx] = normalized;
    } else {
      if (list.length >= MAX_QUICK_TEMPLATES) {
        throw new Error(`最多可儲存 ${MAX_QUICK_TEMPLATES} 筆常用範本，請先刪除舊範本`);
      }
      list.unshift(normalized);
    }
    saveCatalogsState({
      ...catalogs,
      quickTemplates: list,
      updatedAt: clock(),
      dirty: true,
    });
    return { ...normalized };
  }

  function reorderQuickTemplate(fromIndex, toIndex) {
    const catalogs = getCatalogs();
    const list = catalogs.quickTemplates;
    const from = Number(fromIndex);
    const to = Number(toIndex);
    if (
      !Number.isInteger(from) ||
      !Number.isInteger(to) ||
      from < 0 ||
      from >= list.length ||
      to < 0 ||
      to >= list.length ||
      from === to
    ) {
      return false;
    }
    const next = reorderListItem(list, from, to);
    saveCatalogsState({
      ...catalogs,
      quickTemplates: next,
      updatedAt: clock(),
      dirty: true,
    });
    return true;
  }

  function deleteQuickTemplate(id) {
    const cleanId = typeof id === 'string' ? id.trim() : '';
    if (!cleanId) return false;
    const catalogs = getCatalogs();
    const next = catalogs.quickTemplates.filter((t) => t.id !== cleanId);
    if (next.length === catalogs.quickTemplates.length) return false;
    saveCatalogsState({
      ...catalogs,
      quickTemplates: next,
      updatedAt: clock(),
      dirty: true,
    });
    return true;
  }

  function getAllNoteTagsSummary() {
    const idx = getTxSummaryIndex(formatLocalDate(new Date(clock())));
    return idx.tagSummary.map((t) => ({ ...t }));
  }

  function ensureRemoteTransactionCached(tx) {
    if (!isPlainObject(tx) || !tx.id) return null;
    const id = String(tx.id).trim();
    if (!id) return null;
    const cache = readRemoteCache();
    const existing = findInRemoteCache(cache, id);
    if (existing) {
      touchRemoteMonth(String(existing.date || '').slice(0, 7));
      return { ...existing };
    }
    try {
      const valid = validateTransactionFields(tx);
      const normalized = upsertInRemoteCache(cache, { ...tx, id, ...valid });
      if (normalized) {
        const monthKey = String(normalized.date || '').slice(0, 7);
        if (monthKey) touchRemoteMonth(monthKey);
        writeRemoteCache(cache, monthKey ? [monthKey] : []);
      }
      return normalized ? { ...normalized } : null;
    } catch {
      return null;
    }
  }

  function searchLocalTransactions(options = {}) {
    const effective = [];
    forEachEffectiveTransaction((tx) => effective.push(tx));
    return filterAndSummarizeSearchTransactions(effective, options);
  }

  function mergeCloudSearchResults(remoteRows, options = {}) {
    const pendingRenames = getPendingRenames();
    const queue = readQueue();
    const queueById = new Map(queue.map((item) => [item.id, item]));
    const byId = new Map();

    forEachEffectiveTransaction((tx) => {
      byId.set(tx.id, tx);
    });

    const list = Array.isArray(remoteRows) ? remoteRows : [];
    for (const row of list) {
      const entry = normalizeRemoteRow(row, pendingRenames);
      if (!entry) continue;
      if (queueById.has(entry.id)) continue;
      if (!byId.has(entry.id)) {
        byId.set(entry.id, entry);
      }
    }

    return filterAndSummarizeSearchTransactions(Array.from(byId.values()), options);
  }

  function getMonthView(month, ledger = null) {
    touchRemoteMonth(month);
    return buildPeriodView({ month }, ledger);
  }

  function getYearView(year, ledger = null) {
    return buildPeriodView({ year: String(year || '').slice(0, 4) }, ledger);
  }

  function getDateRangeView(startDate, endDate, ledger = null) {
    const normalized = normalizeCustomDateRange(startDate, endDate);
    return buildPeriodView(
      { startDate: normalized.startDate, endDate: normalized.endDate },
      ledger,
    );
  }

  function setCategoryVisual(categoryName, { icon = '', color = '' } = {}) {
    const cleanName = String(categoryName || '').trim().slice(0, 30);
    if (!cleanName) throw new Error('分類名稱不可為空');
    const catalogs = getCatalogs();
    const nextVisuals = { ...catalogs.categoryVisuals };
    const validated = sanitizeCategoryVisualsMap({
      [cleanName]: { icon, color },
    });
    if (validated[cleanName]) {
      nextVisuals[cleanName] = validated[cleanName];
    } else {
      delete nextVisuals[cleanName];
    }
    return saveCatalogsState({
      ...catalogs,
      categoryVisuals: nextVisuals,
      updatedAt: clock(),
      dirty: true,
    });
  }

  function resetCategoryVisual(categoryName) {
    const cleanName = String(categoryName || '').trim().slice(0, 30);
    if (!cleanName) return getCatalogs();
    const catalogs = getCatalogs();
    if (!catalogs.categoryVisuals?.[cleanName]) return catalogs;
    const nextVisuals = { ...catalogs.categoryVisuals };
    delete nextVisuals[cleanName];
    return saveCatalogsState({
      ...catalogs,
      categoryVisuals: nextVisuals,
      updatedAt: clock(),
      dirty: true,
    });
  }

  function getCategoryTags(categoryName) {
    const cat = String(categoryName || '').trim();
    if (!cat) return [];
    const catalogs = getCatalogs();
    return Array.isArray(catalogs.categoryTags?.[cat])
      ? [...catalogs.categoryTags[cat]]
      : [];
  }

  function getCommonTags() {
    const catalogs = getCatalogs();
    return Array.isArray(catalogs.commonTags) ? [...catalogs.commonTags] : [];
  }

  function addTag(scope, rawName) {
    const tag = normalizeTagName(rawName);
    if (!tag) throw new Error('標籤名稱不可為空白');
    const catalogs = getCatalogs();
    if (scope === '__common__') {
      if (catalogs.commonTags.includes(tag)) {
        throw new Error(`通用標籤「${tag}」已存在`);
      }
      catalogs.commonTags = [...catalogs.commonTags, tag];
    } else {
      const cat = String(scope || '').trim();
      if (!cat) throw new Error('請指定分類');
      const cur = Array.isArray(catalogs.categoryTags?.[cat]) ? catalogs.categoryTags[cat] : [];
      if (cur.includes(tag)) {
        throw new Error(`分類「${cat}」已存在標籤「${tag}」`);
      }
      catalogs.categoryTags = {
        ...catalogs.categoryTags,
        [cat]: [...cur, tag],
      };
    }
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function renameTag(scope, oldName, rawNewName) {
    const oldTag = normalizeTagName(oldName);
    const nextTag = normalizeTagName(rawNewName);
    if (!oldTag) throw new Error('找不到要編輯的標籤');
    if (!nextTag) throw new Error('標籤名稱不可為空白');
    const catalogs = getCatalogs();
    if (oldTag === nextTag) return catalogs;
    if (scope === '__common__') {
      const idx = catalogs.commonTags.indexOf(oldTag);
      if (idx === -1) throw new Error('找不到要編輯的標籤');
      if (catalogs.commonTags.includes(nextTag)) {
        throw new Error(`通用標籤「${nextTag}」已存在`);
      }
      const next = [...catalogs.commonTags];
      next[idx] = nextTag;
      catalogs.commonTags = next;
      catalogs.recurringRules = (catalogs.recurringRules || []).map((r) => {
        const rTags = parseTagsField(r.tags);
        if (!rTags.includes(oldTag)) return r;
        return {
          ...r,
          tags: parseTagsField(rTags.map((t) => (t === oldTag ? nextTag : t))),
        };
      });
    } else {
      const cat = String(scope || '').trim();
      const cur = Array.isArray(catalogs.categoryTags?.[cat]) ? catalogs.categoryTags[cat] : [];
      const idx = cur.indexOf(oldTag);
      if (idx === -1) throw new Error('找不到要編輯的標籤');
      if (cur.includes(nextTag)) {
        throw new Error(`分類「${cat}」已存在標籤「${nextTag}」`);
      }
      const next = [...cur];
      next[idx] = nextTag;
      catalogs.categoryTags = {
        ...catalogs.categoryTags,
        [cat]: next,
      };
    }
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    const saved = saveCatalogsState(catalogs);
    applyLocalCascadeRename('tags', oldTag, nextTag);
    enqueuePendingRename('tags', oldTag, nextTag);
    return saved;
  }

  function deleteTag(scope, tagName) {
    const tag = normalizeTagName(tagName);
    if (!tag) throw new Error('找不到要刪除的標籤');
    const catalogs = getCatalogs();
    if (scope === '__common__') {
      if (!catalogs.commonTags.includes(tag)) throw new Error('找不到要刪除的標籤');
      catalogs.commonTags = catalogs.commonTags.filter((t) => t !== tag);
    } else {
      const cat = String(scope || '').trim();
      const cur = Array.isArray(catalogs.categoryTags?.[cat]) ? catalogs.categoryTags[cat] : [];
      if (!cur.includes(tag)) throw new Error('找不到要刪除的標籤');
      catalogs.categoryTags = {
        ...catalogs.categoryTags,
        [cat]: cur.filter((t) => t !== tag),
      };
    }
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function reorderTag(scope, fromIndex, toIndex) {
    const catalogs = getCatalogs();
    const list =
      scope === '__common__'
        ? catalogs.commonTags
        : Array.isArray(catalogs.categoryTags?.[scope])
          ? catalogs.categoryTags[scope]
          : [];
    if (
      !Number.isInteger(fromIndex) ||
      !Number.isInteger(toIndex) ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= list.length ||
      toIndex >= list.length ||
      fromIndex === toIndex
    ) {
      return catalogs;
    }
    const next = [...list];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    if (scope === '__common__') {
      catalogs.commonTags = next;
    } else {
      catalogs.categoryTags = {
        ...catalogs.categoryTags,
        [scope]: next,
      };
    }
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function getSubcategories(categoryName) {
    const cat = String(categoryName || '').trim();
    if (!cat) return [];
    const catalogs = getCatalogs();
    const list = catalogs.subcategories?.[cat] || catalogs.categoryTags?.[cat];
    return Array.isArray(list) ? [...list] : [];
  }

  function addSubcategory(categoryName, rawName) {
    const cat = String(categoryName || '').trim();
    const sub = normalizeTagName(rawName);
    if (!cat) throw new Error('請指定大分類');
    if (!sub) throw new Error('小分類名稱不可為空白');
    const catalogs = getCatalogs();
    const cur = Array.isArray(catalogs.subcategories?.[cat]) ? catalogs.subcategories[cat] : [];
    if (cur.includes(sub)) throw new Error(`「${cat}」已存在小分類「${sub}」`);
    const nextList = [...cur, sub];
    catalogs.subcategories = { ...catalogs.subcategories, [cat]: nextList };
    catalogs.categoryTags = { ...catalogs.categoryTags, [cat]: nextList };
    catalogs.recurringRules = (catalogs.recurringRules || []).map((r) =>
      r.category === cat && String(r.subcategory || '').trim() === oldSub
        ? { ...r, subcategory: nextSub }
        : r,
    );
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function renameSubcategory(categoryName, oldName, rawNewName) {
    const cat = String(categoryName || '').trim();
    const oldSub = normalizeTagName(oldName);
    const nextSub = normalizeTagName(rawNewName);
    if (!cat || !oldSub) throw new Error('找不到要編輯的小分類');
    if (!nextSub) throw new Error('小分類名稱不可為空白');
    const catalogs = getCatalogs();
    if (oldSub === nextSub) return catalogs;
    const cur = Array.isArray(catalogs.subcategories?.[cat]) ? catalogs.subcategories[cat] : [];
    const idx = cur.indexOf(oldSub);
    if (idx === -1) throw new Error('找不到要編輯的小分類');
    if (cur.includes(nextSub)) throw new Error(`「${cat}」已存在小分類「${nextSub}」`);
    const nextList = [...cur];
    nextList[idx] = nextSub;
    catalogs.subcategories = { ...catalogs.subcategories, [cat]: nextList };
    catalogs.categoryTags = { ...catalogs.categoryTags, [cat]: nextList };
    catalogs.recurringRules = (catalogs.recurringRules || []).map((r) =>
      r.category === cat && String(r.subcategory || '').trim() === oldSub
        ? { ...r, subcategory: nextSub }
        : r,
    );
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    const saved = saveCatalogsState(catalogs);
    applyLocalCascadeRename('subcategories', oldSub, nextSub);
    enqueuePendingRename('subcategories', oldSub, nextSub);
    return saved;
  }

  function deleteSubcategory(categoryName, subName) {
    const cat = String(categoryName || '').trim();
    const sub = normalizeTagName(subName);
    if (!cat || !sub) throw new Error('找不到要刪除的小分類');
    const catalogs = getCatalogs();
    const cur = Array.isArray(catalogs.subcategories?.[cat]) ? catalogs.subcategories[cat] : [];
    if (!cur.includes(sub)) throw new Error('找不到要刪除的小分類');
    const nextList = cur.filter((s) => s !== sub);
    catalogs.subcategories = { ...catalogs.subcategories, [cat]: nextList };
    catalogs.categoryTags = { ...catalogs.categoryTags, [cat]: nextList };
    catalogs.recurringRules = (catalogs.recurringRules || []).map((r) =>
      r.category === cat && String(r.subcategory || '').trim() === oldSub
        ? { ...r, subcategory: nextSub }
        : r,
    );
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function reorderSubcategory(categoryName, fromIndex, toIndex) {
    const cat = String(categoryName || '').trim();
    const catalogs = getCatalogs();
    const list = Array.isArray(catalogs.subcategories?.[cat]) ? catalogs.subcategories[cat] : [];
    if (
      !Number.isInteger(fromIndex) ||
      !Number.isInteger(toIndex) ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= list.length ||
      toIndex >= list.length ||
      fromIndex === toIndex
    ) {
      return catalogs;
    }
    const next = [...list];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    catalogs.subcategories = { ...catalogs.subcategories, [cat]: next };
    catalogs.categoryTags = { ...catalogs.categoryTags, [cat]: next };
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function getStoredValueCards() {
    const catalogs = getCatalogs();
    return sanitizeStoredValueCardsMap(catalogs.storedValueCards, catalogs.paymentMethods);
  }

  function getEnabledStoredValueCards() {
    const catalogs = getCatalogs();
    const map = sanitizeStoredValueCardsMap(catalogs.storedValueCards, catalogs.paymentMethods);
    const list = [];
    for (const pm of catalogs.paymentMethods) {
      if (map[pm]?.enabled) {
        list.push({ paymentMethod: pm, ...map[pm] });
      }
    }
    return list;
  }

  function setStoredValueCardConfig(paymentMethod, cfg = {}) {
    const name = String(paymentMethod || '').trim().slice(0, 30);
    const catalogs = getCatalogs();
    if (!name || !catalogs.paymentMethods.includes(name)) {
      throw new Error('找不到指定的支付方式');
    }
    const prev = catalogs.storedValueCards?.[name] || {
      enabled: false,
      initialBalance: 0,
      lowBalanceThreshold: 0,
    };
    const nextEntry = {
      enabled: cfg.enabled !== undefined ? Boolean(cfg.enabled) : Boolean(prev.enabled),
      initialBalance:
        cfg.initialBalance !== undefined
          ? Math.max(-99999999, Math.min(99999999, Math.round(Number(cfg.initialBalance) || 0)))
          : prev.initialBalance,
      lowBalanceThreshold:
        cfg.lowBalanceThreshold !== undefined
          ? Math.max(0, Math.min(99999999, Math.round(Number(cfg.lowBalanceThreshold) || 0)))
          : prev.lowBalanceThreshold,
    };
    const nextMap = { ...(catalogs.storedValueCards || {}) };
    if (!nextEntry.enabled && nextEntry.initialBalance === 0 && nextEntry.lowBalanceThreshold === 0) {
      delete nextMap[name];
    } else {
      nextMap[name] = nextEntry;
    }
    catalogs.storedValueCards = nextMap;
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
  }

  function getStoredValueCardBalance(paymentMethod) {
    const name = String(paymentMethod || '').trim();
    const map = getStoredValueCards();
    const cfg = map[name] || { enabled: false, initialBalance: 0, lowBalanceThreshold: 0 };
    const matchedTxs = [];
    forEachEffectiveTransaction((tx) => {
      if (tx && String(tx.paymentMethod || '').trim() === name) {
        matchedTxs.push(tx);
      }
    });
    return {
      ...computeStoredValueCardBalance({
        paymentMethod: name,
        cardConfig: cfg,
        transactions: matchedTxs,
      }),
      enabled: Boolean(cfg.enabled),
    };
  }

  function getAllStoredValueCardBalances() {
    const enabled = getEnabledStoredValueCards();
    if (enabled.length === 0) return [];
    const enabledNames = new Set(enabled.map((c) => c.paymentMethod));
    const byPayment = new Map();
    for (const c of enabled) byPayment.set(c.paymentMethod, []);
    forEachEffectiveTransaction((tx) => {
      const pm = String(tx?.paymentMethod || '').trim();
      if (pm && enabledNames.has(pm)) {
        byPayment.get(pm).push(tx);
      }
    });
    return enabled.map((c) => ({
      ...computeStoredValueCardBalance({
        paymentMethod: c.paymentMethod,
        cardConfig: c,
        transactions: byPayment.get(c.paymentMethod) || [],
      }),
      enabled: true,
    }));
  }

  function calibrateStoredValueCardBalance(paymentMethod, targetBalance) {
    const current = getStoredValueCardBalance(paymentMethod);
    const nextInit = computeCalibratedInitialBalance({
      currentInitialBalance: current.initialBalance,
      currentBalance: current.balance,
      targetBalance,
    });
    setStoredValueCardConfig(paymentMethod, {
      enabled: true,
      initialBalance: nextInit,
    });
    return getStoredValueCardBalance(paymentMethod);
  }

  return {
    getConfig,
    getEffectiveClientId,
    getEffectiveAuthProxyUrl,
    hasValidConfig,
    saveConfig,
    clearConfig,
    getActiveLedger,
    setActiveLedger,
    hasLedgerTransactions,
    countLedgerTransactions,
    getLastPaymentMethod,
    setLastPaymentMethod,
    getLastCategory,
    setLastCategory,
    getPrivacyPrefs,
    setPrivacyPrefs,
    getTheme,
    setTheme,
    getLastSeenTxVer,
    setLastSeenTxVer,
    getCatalogs,
    addCatalogItem,
    renameCatalogItem,
    deleteCatalogItem,
    reorderCatalogItem,
    applyRemoteCatalogs,
    markCatalogsClean,
    addMerchantHistory,
    renameMerchantHistory,
    deleteMerchantHistory,
    getMerchantSuggestions,
    addMerchantNoteHistory,
    renameMerchantNoteHistory,
    deleteMerchantNoteHistory,
    getMerchantNoteSuggestions,
    getMerchantNoteCountsMap,
    getLatestMerchantNoteAmount,
    getRecurringRules,
    addRecurringRule,
    updateRecurringRule,
    toggleRecurringRule,
    deleteRecurringRule,
    applyDueRecurringRules,
    getLedgerBudget,
    saveLedgerBudget,
    clearLedgerBudget,
    syncLedgerBudgetToFutureMonths,
    ensureRemoteTransactionCached,
    searchLocalTransactions,
    mergeCloudSearchResults,
    getPendingRenames,
    markPendingRenameFailed,
    retryPendingRename,
    removePendingRename,
    getQueue,
    addTransaction,
    addTransactionsBatch,
    markSynced,
    markFailed,
    retryQueueItem,
    retryAllFailed,
    discardQueueItem,
    restoreQueueItem,
    queueEditTransaction,
    queueBatchEdits,
    queueDeleteTransaction,
    queueBatchDeletes,
    markQueueInFlight,
    releaseQueueHold,
    updateQueueItem,
    updateRemoteTransaction,
    deleteRemoteTransaction,
    applyRemoteMonth,
    applyRemoteYear,
    applyRemoteAllTransactions,
    consumeEvictedYears,
    consumeEvictedMonths,
    getCachedMonths,
    hasCachedMonth,
    getEffectiveCachedMonths,
    hasEffectiveCachedMonth,
    invalidateMemoryCache,
    getMonthView,
    getYearView,
    getDateRangeView,
    getLatestMerchantDefaults,
    getAllNoteTagsSummary,
    saveQuickTemplate,
    reorderQuickTemplate,
    deleteQuickTemplate,
    setCategoryVisual,
    resetCategoryVisual,
    getCategoryTags,
    getCommonTags,
    addTag,
    renameTag,
    deleteTag,
    reorderTag,
    getSubcategories,
    addSubcategory,
    renameSubcategory,
    deleteSubcategory,
    reorderSubcategory,
    getStoredValueCards,
    getEnabledStoredValueCards,
    setStoredValueCardConfig,
    getStoredValueCardBalance,
    getAllStoredValueCardBalances,
    calibrateStoredValueCardBalance,
  };
}

