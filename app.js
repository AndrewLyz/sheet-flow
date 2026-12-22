/**
 * SheetFlow 核心領域模型、同步引擎與 iOS PWA 介面控制器。
 * 純 ES6+ 零依賴模組，直接相容靜態託管與 Node 測試環境。
 */

export const APP_VERSION = '0.13.4.2';
export const MASKED_AMOUNT = '****';

export const EXPENSE_CATEGORIES = Object.freeze([
  '飲食',
  '交通',
  '居住日用',
  '運動娛樂',
  '個人打理',
  '固定與其他',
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
  '數位扣款',
]);

export const MASTER_LEDGER_NAME = '總帳本';
export const LEGACY_DAILY_LEDGER_NAME = '日常帳本';
export const DEFAULT_LEDGER_NAME = MASTER_LEDGER_NAME;
export const DEFAULT_LEDGERS = Object.freeze([MASTER_LEDGER_NAME]);

export const CATEGORY_ICONS = Object.freeze({
  飲食: '🍜',
  交通: '🚇',
  居住日用: '🏠',
  運動娛樂: '🎬',
  個人打理: '🧴',
  固定與其他: '📦',
  薪資: '💼',
  獎金: '🎁',
  投資: '📈',
  副業: '💻',
  其他: '📦',
});

export const CATEGORY_VISUALS = Object.freeze({
  飲食: {
    color: '#DA8E31',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  },
  餐飲: {
    color: '#DA8E31',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  },
  交通: {
    color: '#3285D4',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16"/><path d="M8 20l2-3"/><path d="M16 20l-2-3"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/></svg>',
  },
  居住日用: {
    color: '#3EC06F',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
  },
  居家: {
    color: '#3EC06F',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
  },
  日用: {
    color: '#38A5BA',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h14l-1.5 9h-11L5 10z"/><path d="M9 10l3-5 3 5"/></svg>',
  },
  運動娛樂: {
    color: '#A256D4',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6z"/></svg>',
  },
  娛樂: {
    color: '#A256D4',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6z"/></svg>',
  },
  個人打理: {
    color: '#DC4768',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  },
  購物: {
    color: '#DC4768',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  },
  醫療: {
    color: '#D65047',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-8.5-9A5 5 0 0 1 12 6a5 5 0 0 1 8.5 5c-1.5 4.5-8.5 9-8.5 9z"/></svg>',
  },
  固定與其他: {
    color: '#80848E',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18"/><path d="M8 15h4"/></svg>',
  },
  薪資: {
    color: '#3EC06F',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h5"/></svg>',
  },
  獎金: {
    color: '#DA8E31',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8"/><path d="M12 8v12"/></svg>',
  },
  投資: {
    color: '#5A58C8',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/></svg>',
  },
  副業: {
    color: '#38A5BA',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg>',
  },
  其他: {
    color: '#80848E',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/></svg>',
  },
});

const CUSTOM_BADGE_PALETTE = Object.freeze([
  '#3285D4',
  '#3EC06F',
  '#DA8E31',
  '#DC4768',
  '#A256D4',
  '#38A5BA',
  '#5A58C8',
  '#D65047',
]);

function getCategoryVisual(category) {
  const name = String(category || '其他').trim();
  if (CATEGORY_VISUALS[name]) return CATEGORY_VISUALS[name];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  const color = CUSTOM_BADGE_PALETTE[hash % CUSTOM_BADGE_PALETTE.length];
  return {
    color,
    svg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
  };
}

/**
 * 依拖曳或按鈕移動陣列項目位置（不變原陣列）。
 */
export function reorderListItem(list, fromIndex, toIndex) {
  if (!Array.isArray(list)) return [];
  const len = list.length;
  const from = Math.trunc(Number(fromIndex));
  const to = Math.trunc(Number(toIndex));
  if (
    !Number.isFinite(from) ||
    !Number.isFinite(to) ||
    from < 0 ||
    from >= len ||
    to < 0 ||
    to >= len ||
    from === to
  ) {
    return [...list];
  }
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/**
 * 依拖曳項目目前中心點高度與各列快照範圍，計算流暢拖曳排序之目標索引。
 */
export function computeDragTargetIndex({ fromIndex = 0, draggedCenterY = 0, rowRects = [] }) {
  if (!Array.isArray(rowRects) || rowRects.length === 0) return 0;
  const maxIdx = rowRects.length - 1;
  const from = Math.max(0, Math.min(maxIdx, Math.trunc(Number(fromIndex) || 0)));
  const fromRect = rowRects[from];
  const fromMid =
    typeof fromRect.midY === 'number'
      ? fromRect.midY
      : (fromRect.top + fromRect.bottom) / 2;

  if (draggedCenterY > fromMid) {
    let shift = 0;
    for (let k = from + 1; k <= maxIdx; k += 1) {
      const mid =
        typeof rowRects[k].midY === 'number'
          ? rowRects[k].midY
          : (rowRects[k].top + rowRects[k].bottom) / 2;
      if (draggedCenterY > mid) shift += 1;
    }
    return Math.min(maxIdx, from + shift);
  }

  if (draggedCenterY < fromMid) {
    let shift = 0;
    for (let k = from - 1; k >= 0; k -= 1) {
      const mid =
        typeof rowRects[k].midY === 'number'
          ? rowRects[k].midY
          : (rowRects[k].top + rowRects[k].bottom) / 2;
      if (draggedCenterY < mid) shift += 1;
    }
    return Math.max(0, from - shift);
  }

  return from;
}

/**
 * 依支出／收入分類與支付方式篩選交易明細，完整相容歷史與已刪除名稱。
 */
export function filterTransactions(transactions, { category = '', paymentMethod = '' } = {}) {
  const list = Array.isArray(transactions) ? transactions : [];
  const catFilter = category && category !== '全部分類' ? String(category).trim() : '';
  const payFilter = paymentMethod && paymentMethod !== '全部支付' ? String(paymentMethod).trim() : '';
  if (!catFilter && !payFilter) return list;
  return list.filter((tx) => {
    if (catFilter && String(tx.category || '') !== catFilter) return false;
    if (payFilter && String(tx.paymentMethod || '') !== payFilter) return false;
    return true;
  });
}

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

function shiftIsoDays(isoDate, deltaDays) {
  const [y, m, d] = String(isoDate).split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return formatLocalDate(dt);
}

/**
 * 將交易明細依交易日期降冪分組，並計算單日收支小計與 iOS 親切日期標籤。
 */
export function groupTransactionsByDate(transactions, todayIso = formatLocalDate(new Date())) {
  const yesterdayIso = shiftIsoDays(todayIso, -1);
  const sorted = (Array.isArray(transactions) ? transactions : []).slice().sort((a, b) => {
    const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
    if (dateCmp !== 0) return dateCmp;
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });

  const groupsMap = new Map();
  for (const tx of sorted) {
    const date = String(tx.date || '');
    if (!groupsMap.has(date)) groupsMap.set(date, []);
    groupsMap.get(date).push(tx);
  }

  return Array.from(groupsMap.entries()).map(([date, items]) => {
    let label = date;
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [y, m, d] = date.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const w = WEEKDAY_LABELS[dt.getDay()];
      const currentYear = String(todayIso || '').slice(0, 4);
      if (date === todayIso) label = `今天 · ${m}月${d}日（週${w}）`;
      else if (date === yesterdayIso) label = `昨天 · ${m}月${d}日（週${w}）`;
      else if (currentYear && String(y) !== currentYear) label = `${y}年${m}月${d}日（週${w}）`;
      else label = `${m}月${d}日（週${w}）`;
    }

    let dayExpense = 0;
    let dayIncome = 0;
    for (const item of items) {
      if (item.type === '收入') dayIncome += item.amount;
      else dayExpense += item.amount;
    }
    return { date, label, items, dayExpense, dayIncome };
  });
}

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

const MAX_SKIPPED_RECURRING_IDS = 500;

/**
 * 取得每年固定規則在指定月份允許的最大日期（2 月允許至 29 日以支援閏年）。
 */
export function getMaxDayForRecurringMonth(month) {
  const safeMonth = Math.max(1, Math.min(12, Math.trunc(Number(month) || 1)));
  return new Date(2024, safeMonth, 0).getDate();
}

/**
 * 計算指定年月之固定扣款日（若為 29–31 日且遇到小月或平年 2 月，自動對齊該月最後一天）。
 */
export function resolveMonthlyOccurrenceDate(year, month, dayOfMonth) {
  const safeYear = Math.max(1900, Math.min(2999, Math.trunc(Number(year) || 2026)));
  const safeMonth = Math.max(1, Math.min(12, Math.trunc(Number(month) || 1)));
  const daysInMonth = new Date(safeYear, safeMonth, 0).getDate();
  const safeDay = Math.max(1, Math.min(daysInMonth, Math.trunc(Number(dayOfMonth) || 1)));
  return `${safeYear}-${String(safeMonth).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

/**
 * 列出啟用中固定收支規則於 [startDate, todayIso] 區間內已到期的所有期別與確定性交易 ID。
 */
export function computeDueRecurringOccurrences(rule, todayIso = formatLocalDate(new Date())) {
  if (!rule || rule.enabled === false || !rule.id) return [];
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? String(todayIso)
    : formatLocalDate(new Date());
  const cleanStart = /^\d{4}-\d{2}-\d{2}$/.test(String(rule.startDate || ''))
    ? String(rule.startDate)
    : cleanToday;
  if (cleanStart > cleanToday) return [];

  const occurrences = [];
  if (rule.frequency === 'yearly') {
    const startY = Number(cleanStart.slice(0, 4));
    const endY = Number(cleanToday.slice(0, 4));
    const monthOfYear = Math.max(1, Math.min(12, Math.trunc(Number(rule.monthOfYear) || 1)));
    for (let y = startY; y <= endY; y += 1) {
      const date = resolveMonthlyOccurrenceDate(y, monthOfYear, rule.dayOfMonth || 1);
      if (date >= cleanStart && date <= cleanToday) {
        occurrences.push({ id: `rec_${rule.id}_${y}`, date, periodKey: String(y) });
      }
    }
    return occurrences;
  }

  let y = Number(cleanStart.slice(0, 4));
  let m = Number(cleanStart.slice(5, 7));
  const endY = Number(cleanToday.slice(0, 4));
  const endM = Number(cleanToday.slice(5, 7));
  while (y < endY || (y === endY && m <= endM)) {
    const date = resolveMonthlyOccurrenceDate(y, m, rule.dayOfMonth || 1);
    const periodKey = `${y}-${String(m).padStart(2, '0')}`;
    if (date >= cleanStart && date <= cleanToday) {
      occurrences.push({ id: `rec_${rule.id}_${periodKey}`, date, periodKey });
    }
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return occurrences;
}

/**
 * 計算固定收支規則下一次預計入帳日期（供設定頁與彈窗預覽）。
 */
export function computeNextRecurringOccurrenceDate(
  rule,
  referenceDate = formatLocalDate(new Date()),
) {
  const cleanRef = /^\d{4}-\d{2}-\d{2}$/.test(String(referenceDate || ''))
    ? String(referenceDate)
    : formatLocalDate(new Date());
  const anchor =
    /^\d{4}-\d{2}-\d{2}$/.test(String(rule?.startDate || '')) && rule.startDate > cleanRef
      ? String(rule.startDate)
      : cleanRef;

  if (rule?.frequency === 'yearly') {
    const y = Number(anchor.slice(0, 4));
    const mo = Math.max(1, Math.min(12, Math.trunc(Number(rule.monthOfYear) || 1)));
    const candidate = resolveMonthlyOccurrenceDate(y, mo, rule.dayOfMonth || 1);
    return candidate >= anchor
      ? candidate
      : resolveMonthlyOccurrenceDate(y + 1, mo, rule.dayOfMonth || 1);
  }

  const y = Number(anchor.slice(0, 4));
  const m = Number(anchor.slice(5, 7));
  const candidate = resolveMonthlyOccurrenceDate(y, m, rule?.dayOfMonth || 1);
  if (candidate >= anchor) return candidate;
  const nextM = m === 12 ? 1 : m + 1;
  const nextY = m === 12 ? y + 1 : y;
  return resolveMonthlyOccurrenceDate(nextY, nextM, rule?.dayOfMonth || 1);
}

function sanitizeRecurringRules(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const result = [];
  for (const raw of list) {
    if (!isPlainObject(raw)) continue;
    const id = typeof raw.id === 'string' ? raw.id.trim().slice(0, 64) : '';
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const frequency = raw.frequency === 'yearly' ? 'yearly' : 'monthly';
    const monthOfYear = Math.max(1, Math.min(12, Math.trunc(Number(raw.monthOfYear) || 1)));
    const maxDay = frequency === 'yearly' ? getMaxDayForRecurringMonth(monthOfYear) : 31;
    const dayOfMonth = Math.max(1, Math.min(maxDay, Math.trunc(Number(raw.dayOfMonth) || 1)));
    const amount = Math.max(1, Math.round(Number(raw.amount) || 0));
    const type = raw.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    const startDate =
      typeof raw.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.startDate.trim())
        ? raw.startDate.trim()
        : formatLocalDate(new Date());
    result.push({
      id,
      type,
      amount,
      category: String(raw.category || (type === TX_TYPE.income ? '薪資' : '固定與其他')).trim().slice(0, 30),
      paymentMethod: String(raw.paymentMethod || '現金').trim().slice(0, 30),
      ledger: normalizeLedgerName(raw.ledger),
      merchant: typeof raw.merchant === 'string' ? raw.merchant.trim().slice(0, 60) : '',
      note: typeof raw.note === 'string' ? raw.note.trim().slice(0, 200) : '',
      frequency,
      monthOfYear,
      dayOfMonth,
      startDate,
      enabled: raw.enabled !== false,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
    });
  }
  return result;
}

function sanitizeBudgetSnapshot(raw) {
  if (!isPlainObject(raw)) return { monthlyTotal: 0, categories: {} };
  const monthlyTotal = Math.max(0, Math.round(Number(raw.monthlyTotal) || 0));
  const categories = {};
  if (isPlainObject(raw.categories)) {
    for (const [rawCat, rawAmt] of Object.entries(raw.categories)) {
      const catName = String(rawCat || '').trim().slice(0, 30);
      const amt = Math.max(0, Math.round(Number(rawAmt) || 0));
      if (catName && amt > 0) categories[catName] = amt;
    }
  }
  return { monthlyTotal, categories };
}

function hasBudgetSnapshotValues(snap) {
  return Boolean(
    snap && (snap.monthlyTotal > 0 || Object.keys(snap.categories || {}).length > 0),
  );
}

function sanitizeBudgetsMap(raw) {
  if (!isPlainObject(raw)) return {};
  const result = {};
  for (const [rawLedger, entry] of Object.entries(raw)) {
    const ledgerName = String(rawLedger || '').trim().slice(0, 30);
    if (!ledgerName || !isPlainObject(entry)) continue;

    // Per-month schema: { months: { 'YYYY-MM': snap }, futureDefault: { effectiveFrom, ... } | null }
    if (isPlainObject(entry.months) || 'futureDefault' in entry) {
      const months = {};
      if (isPlainObject(entry.months)) {
        for (const [mk, mv] of Object.entries(entry.months)) {
          if (!/^\d{4}-\d{2}$/.test(mk)) continue;
          months[mk] = sanitizeBudgetSnapshot(mv);
        }
      }
      let futureDefault = null;
      if (isPlainObject(entry.futureDefault)) {
        const eff = String(entry.futureDefault.effectiveFrom || '').trim();
        if (/^\d{4}-\d{2}$/.test(eff)) {
          const snap = sanitizeBudgetSnapshot(entry.futureDefault);
          if (hasBudgetSnapshotValues(snap)) {
            futureDefault = { effectiveFrom: eff, ...snap };
          }
        }
      }
      if (Object.keys(months).length > 0 || futureDefault) {
        result[ledgerName] = { months, futureDefault };
      }
      continue;
    }

    // Legacy flat schema migrated to an empty-months entry carrying futureDefault?
    // Keep it active from '2000-01' until user edits or syncs a specific month.
    const snap = sanitizeBudgetSnapshot(entry);
    if (hasBudgetSnapshotValues(snap)) {
      result[ledgerName] = {
        months: {},
        futureDefault: { effectiveFrom: '2000-01', ...snap },
      };
    }
  }
  return result;
}

function cloneBudgetsMap(map) {
  const out = {};
  for (const [ledgerName, entry] of Object.entries(map || {})) {
    const months = {};
    if (isPlainObject(entry?.months)) {
      for (const [mk, mv] of Object.entries(entry.months)) {
        months[mk] = {
          monthlyTotal: Number(mv?.monthlyTotal) || 0,
          categories: { ...(mv?.categories || {}) },
        };
      }
    }
    const fd = entry?.futureDefault;
    const futureDefault = fd && /^\d{4}-\d{2}$/.test(String(fd.effectiveFrom || ''))
      ? {
          effectiveFrom: String(fd.effectiveFrom),
          monthlyTotal: Number(fd.monthlyTotal) || 0,
          categories: { ...(fd.categories || {}) },
        }
      : null;
    if (Object.keys(months).length > 0 || futureDefault) {
      out[ledgerName] = { months, futureDefault };
    }
  }
  return out;
}

/**
 * 計算單一支出分類在指定月份交易清單下的剩餘預算狀態（供記帳編輯器即時提示使用）。
 */
export function computeCategoryBudgetRemaining({
  category = '',
  limit = 0,
  transactions = [],
  pendingAmount = 0,
  excludeTxId = null,
} = {}) {
  const cleanLimit = Math.max(0, Math.round(Number(limit) || 0));
  if (!category || cleanLimit <= 0) return null;
  let spent = 0;
  for (const tx of Array.isArray(transactions) ? transactions : []) {
    if (!tx || tx.type === TX_TYPE.income) continue;
    if (excludeTxId && tx.id === excludeTxId) continue;
    if (String(tx.category || '').trim() !== category) continue;
    spent += Math.max(0, Math.round(Number(tx.amount) || 0));
  }
  spent += Math.max(0, Math.round(Number(pendingAmount) || 0));
  const remaining = cleanLimit - spent;
  const pct = Math.round((spent / cleanLimit) * 100);
  return {
    limit: cleanLimit,
    spent,
    remaining,
    pct,
    severity: getBudgetSeverity(spent, cleanLimit),
  };
}

/**
 * 格式化記帳編輯器左上角的分類預算提示文案（帶分類名、非本月才加月份、使用 $ 精簡幣別）。
 */
export function formatEditorBudgetHint({
  category = '',
  txMonth = '',
  currentMonth = '',
  remaining = 0,
  hideExpense = false,
} = {}) {
  const cleanCat = String(category || '').trim();
  if (!cleanCat) return '';
  const mNum = Number(String(txMonth || '').slice(5, 7));
  const showMonth = Boolean(txMonth && currentMonth && txMonth !== currentMonth && mNum >= 1 && mNum <= 12);
  const prefix = showMonth ? `${mNum}月 ${cleanCat}` : cleanCat;
  if (remaining === 0) return `${prefix} 預算已滿`;
  const amtStr = hideExpense ? MASKED_AMOUNT : `$${formatCurrency(Math.abs(remaining))}`;
  return remaining < 0 ? `${prefix} 超支 ${amtStr}` : `${prefix} 剩 ${amtStr}`;
}

function getBudgetSeverity(spent, limit) {
  if (limit <= 0) return 'ok';
  if (spent >= limit) return 'over';
  if (spent / limit >= 0.8) return 'warn';
  return 'ok';
}

/**
 * 計算指定帳本與月份的預算執行模型（總預算支援手動設定或自動加總分類預算、80%/100% 警戒、日均可用）。
 */
export function computeBudgetModel({
  month = '',
  ledger = MASTER_LEDGER_NAME,
  budgetConfig = null,
  expenseCategories = EXPENSE_CATEGORIES,
  transactions = [],
  todayIso = formatLocalDate(new Date()),
} = {}) {
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? String(todayIso)
    : formatLocalDate(new Date());
  const cleanMonth = /^\d{4}-\d{2}$/.test(String(month || ''))
    ? String(month)
    : cleanToday.slice(0, 7);
  const explicitTotal = Math.max(0, Math.round(Number(budgetConfig?.monthlyTotal) || 0));
  const rawCats = isPlainObject(budgetConfig?.categories) ? budgetConfig.categories : {};
  const catLimits = {};
  let sumCategoryLimits = 0;
  for (const [rawCat, rawAmt] of Object.entries(rawCats)) {
    const catName = String(rawCat || '').trim();
    const amt = Math.max(0, Math.round(Number(rawAmt) || 0));
    if (catName && amt > 0) {
      catLimits[catName] = amt;
      sumCategoryLimits += amt;
    }
  }

  const totalLimit = explicitTotal > 0 ? explicitTotal : sumCategoryLimits;
  const totalSource = explicitTotal > 0 ? 'explicit' : sumCategoryLimits > 0 ? 'sum' : 'none';
  const hasBudget = totalLimit > 0;

  let totalSpent = 0;
  const spentByCategory = new Map();
  const txByCategory = new Map();
  for (const tx of Array.isArray(transactions) ? transactions : []) {
    if (!tx || tx.type === TX_TYPE.income) continue;
    const amt = Math.max(0, Math.round(Number(tx.amount) || 0));
    const cat = String(tx.category || '').trim() || '固定與其他';
    totalSpent += amt;
    spentByCategory.set(cat, (spentByCategory.get(cat) || 0) + amt);
    const list = txByCategory.get(cat) || [];
    list.push(tx);
    txByCategory.set(cat, list);
  }

  const remaining = totalLimit - totalSpent;
  const pct = hasBudget ? Math.round((totalSpent / totalLimit) * 100) : 0;
  const severity = hasBudget ? getBudgetSeverity(totalSpent, totalLimit) : 'ok';

  const isCurrentMonth = cleanMonth === cleanToday.slice(0, 7);
  let elapsedDays = 0;
  let remainingDays = 0;
  let projectedTotal = 0;
  let projectedDelta = 0;
  let projectedSeverity = 'ok';
  if (isCurrentMonth) {
    const [y, m] = cleanMonth.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const todayDay = Math.max(1, Math.min(daysInMonth, Number(cleanToday.slice(8, 10)) || 1));
    elapsedDays = todayDay;
    remainingDays = Math.max(1, daysInMonth - todayDay + 1);
    projectedTotal = totalSpent > 0 ? Math.round((totalSpent / elapsedDays) * daysInMonth) : 0;
    projectedDelta = hasBudget && projectedTotal > 0 ? projectedTotal - totalLimit : 0;
    projectedSeverity =
      hasBudget && projectedTotal > 0 ? getBudgetSeverity(projectedTotal, totalLimit) : 'ok';
  }
  const dailyAllowance =
    isCurrentMonth && hasBudget && remaining > 0 ? Math.floor(remaining / remainingDays) : 0;

  const allCategoryNames = new Set([
    ...(Array.isArray(expenseCategories) ? expenseCategories : []),
    ...Object.keys(catLimits),
    ...spentByCategory.keys(),
  ]);
  const categories = [];
  for (const category of allCategoryNames) {
    const limit = catLimits[category] || 0;
    const spent = spentByCategory.get(category) || 0;
    if (limit <= 0 && spent <= 0) continue;
    const hasLimit = limit > 0;
    const catPct = hasLimit ? Math.round((spent / limit) * 100) : 0;
    categories.push({
      category,
      limit,
      hasLimit,
      spent,
      remaining: hasLimit ? limit - spent : 0,
      pct: catPct,
      severity: hasLimit ? getBudgetSeverity(spent, limit) : 'ok',
      transactions: txByCategory.get(category) || [],
    });
  }
  categories.sort((a, b) => {
    if (a.hasLimit !== b.hasLimit) return a.hasLimit ? -1 : 1;
    if (a.hasLimit && b.pct !== a.pct) return b.pct - a.pct;
    return b.spent - a.spent;
  });

  return {
    month: cleanMonth,
    ledger,
    hasBudget,
    totalLimit,
    totalSource,
    totalSpent,
    remaining,
    pct,
    severity,
    isCurrentMonth,
    elapsedDays,
    remainingDays,
    dailyAllowance,
    projectedTotal,
    projectedDelta,
    projectedSeverity,
    categories,
    budgetedCategoryCount: Object.keys(catLimits).length,
  };
}

function sanitizeSkippedRecurringIds(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const res = [];
  for (const raw of list) {
    const clean = typeof raw === 'string' ? raw.trim().slice(0, 120) : '';
    if (!clean || !clean.startsWith('rec_') || seen.has(clean)) continue;
    seen.add(clean);
    res.push(clean);
  }
  return res.length > MAX_SKIPPED_RECURRING_IDS
    ? res.slice(res.length - MAX_SKIPPED_RECURRING_IDS)
    : res;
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

/**
 * 將多行備註摺疊為單行預覽文字，便於於精簡列展示。
 */
export function formatNotePreview(rawNote) {
  if (typeof rawNote !== 'string') return '';
  return rawNote.replace(/\s+/g, ' ').trim();
}

/**
 * 將 YYYY-MM-DD 格式化為中文日期按鈕標籤（例：2026年12月14日）。
 */
export function formatDateDisplayLabel(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return String(isoDate || '');
  return `${Number(m[1])}年${Number(m[2])}月${Number(m[3])}日`;
}

/**
 * 產生指定帳務月份（YYYY-MM）的 6×7 週日為首月曆網格。
 */
export function buildCalendarMonthGrid(yearMonth) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(yearMonth || '').trim());
  const now = new Date();
  const year = m ? Number(m[1]) : now.getFullYear();
  const month = m ? Number(m[2]) : now.getMonth() + 1;
  const firstDay = new Date(year, month - 1, 1);
  const startWeekday = firstDay.getDay();
  const cells = [];

  for (let offset = -startWeekday; offset < 42 - startWeekday; offset += 1) {
    const d = new Date(year, month - 1, 1 + offset);
    cells.push({
      date: formatLocalDate(d),
      day: d.getDate(),
      inCurrentMonth: d.getFullYear() === year && d.getMonth() + 1 === month,
    });
  }

  return {
    year,
    month,
    label: `${year}年 ${month}月`,
    cells,
  };
}

const MIN_CALENDAR_YEAR = 1900;
const MAX_CALENDAR_YEAR = 2999;

/**
 * 產生年分快速選擇清單（由近至遠遞減），並確保目前已選年分永遠包含在內且限制於 [1900, 2999]。
 */
export function buildCalendarYearRange(
  anchorYear = new Date().getFullYear(),
  { selectedYear = anchorYear, pastYears = 30, futureYears = 5 } = {},
) {
  const fallbackYear = new Date().getFullYear();
  const clampYear = (y) =>
    Math.max(MIN_CALENDAR_YEAR, Math.min(MAX_CALENDAR_YEAR, Math.trunc(Number(y) || fallbackYear)));
  const anchor = clampYear(anchorYear);
  const selected = clampYear(selectedYear);
  const safePast = Math.max(0, Math.trunc(Number(pastYears) || 0));
  const safeFuture = Math.max(0, Math.trunc(Number(futureYears) || 0));
  const maxYear = clampYear(Math.max(anchor + safeFuture, selected));
  const minYear = clampYear(Math.min(anchor - safePast, selected));
  const years = [];
  for (let y = maxYear; y >= minYear; y -= 1) {
    years.push(y);
  }
  return years;
}

/**
 * 依指定年或月更新 YYYY-MM；無效值將保留原年／月。
 */
export function resolveCalendarYearMonthSelection(
  currentYearMonth,
  { year = null, month = null } = {},
) {
  const safeYm = resolveYearMonth(currentYearMonth);
  const [curYearStr, curMonthStr] = safeYm.split('-');
  let nextYear = Number(curYearStr);
  let nextMonth = Number(curMonthStr);

  if (year !== null && year !== undefined) {
    const parsedYear = Math.trunc(Number(year));
    if (
      Number.isFinite(parsedYear) &&
      parsedYear >= MIN_CALENDAR_YEAR &&
      parsedYear <= MAX_CALENDAR_YEAR
    ) {
      nextYear = parsedYear;
    }
  }
  if (month !== null && month !== undefined) {
    const parsedMonth = Math.trunc(Number(month));
    if (Number.isFinite(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12) {
      nextMonth = parsedMonth;
    }
  }

  return `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
}

/**
 * 計算年份清單捲動位置：僅在明確置中（如初開彈窗／箭頭切年）時將選中年份置中，
 * 直接點選清單內年份時保留目前 scrollTop 避免畫面跳動。
 */
export function computeYearListScrollTop({
  centerYear = false,
  prevScrollTop = 0,
  itemOffsetTop = 0,
  itemHeight = 34,
  containerHeight = 260,
} = {}) {
  if (!centerYear) {
    return Math.max(0, Number(prevScrollTop) || 0);
  }
  const offset = Number(itemOffsetTop) || 0;
  const h = Math.max(1, Number(itemHeight) || 34);
  const cH = Math.max(1, Number(containerHeight) || 260);
  return Math.max(0, Math.round(offset - (cH - h) / 2));
}

export const MERCHANT_FREQ_WINDOW_DAYS = 14;

/**
 * 計算含參考日在內的近 N 天起始日期（YYYY-MM-DD）。
 */
function computeRollingWindowCutoff(referenceDate, windowDays = MERCHANT_FREQ_WINDOW_DAYS) {
  const cleanRef =
    typeof referenceDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(referenceDate)
      ? referenceDate
      : formatLocalDate(new Date());
  const [y, m, d] = cleanRef.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const daysBack = Math.max(0, Math.trunc(Number(windowDays) || MERCHANT_FREQ_WINDOW_DAYS) - 1);
  dt.setDate(dt.getDate() - daysBack);
  return formatLocalDate(dt);
}

/**
 * 點選店家快選膠囊時切換選取或取消（已選中再點一次即清空）。
 */
export function toggleMerchantChipValue(currentValue, chipName) {
  const cur = typeof currentValue === 'string' ? currentValue.trim() : '';
  const target = typeof chipName === 'string' ? chipName.trim() : '';
  if (!target || cur === target) return '';
  return target;
}

/**
 * 依頂部標頭水平滑動距離決定月份切換方向（左滑進下月 +1，右滑退上月 -1）。
 */
export function resolveHeaderMonthSwipe(deltaX, threshold = 36) {
  const dx = Number(deltaX) || 0;
  const minDist = Math.max(1, Number(threshold) || 36);
  if (dx <= -minDist) return 1;
  if (dx >= minDist) return -1;
  return 0;
}

/**
 * 依滑動距離與速度決定月曆 3 格連續輪播是否切換月份（-1 上月、0 回彈、+1 下月）。
 */
export function resolveCalendarSwipeStep({ deltaX = 0, viewportWidth = 300, velocityX = 0 } = {}) {
  const dx = Number(deltaX) || 0;
  const vx = Number(velocityX) || 0;
  const w = Math.max(120, Number(viewportWidth) || 300);
  const threshold = w * 0.2;
  if (dx <= -threshold || (vx <= -0.35 && dx <= -12)) return 1;
  if (dx >= threshold || (vx >= 0.35 && dx >= 12)) return -1;
  return 0;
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
 * 切換明細頁摘要金額隱私狀態（分別隱藏支出、收入或全部隱藏／顯示）。
 */
export function toggleAmountPrivacy(current = {}, target = 'all') {
  const hideExpense = Boolean(current?.hideExpense);
  const hideIncome = Boolean(current?.hideIncome);
  if (target === 'expense') {
    return { hideExpense: !hideExpense, hideIncome };
  }
  if (target === 'income') {
    return { hideExpense, hideIncome: !hideIncome };
  }
  const nextAllHidden = !(hideExpense && hideIncome);
  return { hideExpense: nextAllHidden, hideIncome: nextAllHidden };
}

/**
 * 驗證並正規化記帳紀錄欄位，供新增與編輯共用。
 */
function validateTransactionFields(
  { date, type, merchant = '', category, amount, paymentMethod, note = '', ledger = '' },
) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('交易日期格式須為 YYYY-MM-DD');
  }
  if (type !== TX_TYPE.expense && type !== TX_TYPE.income) {
    throw new Error('收支類型僅限支出或收入');
  }
  const cleanMerchant = typeof merchant === 'string' ? merchant.trim().slice(0, 60) : '';
  const cleanCategory = typeof category === 'string' ? category.trim().slice(0, 30) : '';
  if (!cleanCategory) {
    throw new Error('請選擇支出／收入分類');
  }
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new Error('金額必須為大於或等於 0 的新台幣整數');
  }
  const cleanPayment = typeof paymentMethod === 'string' ? paymentMethod.trim().slice(0, 30) : '';
  if (!cleanPayment) {
    throw new Error('請選擇支付方式');
  }
  const cleanLedger = typeof ledger === 'string' ? ledger.trim().slice(0, 30) : '';
  return {
    date,
    type,
    merchant: cleanMerchant,
    category: cleanCategory,
    amount,
    paymentMethod: cleanPayment,
    note: typeof note === 'string' ? note.trim() : '',
    ledger: cleanLedger,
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
 * 支援四則運算的 iOS 5 欄計算機數字鍵盤狀態機（先乘除後加減、除以 0 安全防呆、上限 8 位數、新台幣整數）。
 */
export function createCalculatorKeypad() {
  const MAX_DIGITS = 8;
  const MAX_VALUE = 10 ** MAX_DIGITS - 1;
  const ALLOWED_OPS = new Set(['+', '-', '*', '/']);
  const OP_DISPLAY_MAP = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  let tokens = [];
  let currentInput = '0';
  let pendingReplace = false;

  function getAllTokens() {
    return currentInput !== '' ? [...tokens, currentInput] : [...tokens];
  }

  function computeRawValue() {
    const all = getAllTokens();
    if (all.length === 0) return 0;
    const first = Number.parseInt(all[0], 10);
    const addSub = [Number.isFinite(first) ? first : 0];
    for (let i = 1; i < all.length; i += 2) {
      const op = all[i];
      const rhs = all[i + 1];
      if (rhs === undefined) break;
      const val = Number.parseInt(rhs, 10) || 0;
      if (op === '*') {
        addSub[addSub.length - 1] *= val;
      } else if (op === '/') {
        addSub[addSub.length - 1] = val === 0 ? 0 : addSub[addSub.length - 1] / val;
      } else if (op === '+' || op === '-') {
        addSub.push(op, val);
      }
    }
    let acc = addSub[0];
    for (let i = 1; i < addSub.length; i += 2) {
      const op = addSub[i];
      const val = addSub[i + 1];
      if (op === '+') acc += val;
      else if (op === '-') acc -= val;
    }
    return Number.isFinite(acc) ? Math.round(acc) : 0;
  }

  return {
    pressDigit(ch) {
      if (typeof ch !== 'string' || !/^(?:[0-9]|00|000)$/.test(ch)) return;
      if (pendingReplace) {
        pendingReplace = false;
        currentInput = /^0+$/.test(ch) ? '0' : ch;
        return;
      }
      if (currentInput === '0' || currentInput === '') {
        currentInput = /^0+$/.test(ch) ? '0' : ch;
        return;
      }
      const remaining = MAX_DIGITS - currentInput.length;
      if (remaining <= 0) return;
      currentInput += ch.length <= remaining ? ch : ch.slice(0, remaining);
    },
    pressOperator(op) {
      if (!ALLOWED_OPS.has(op)) return;
      pendingReplace = false;
      if (currentInput !== '') {
        tokens.push(currentInput, op);
        currentInput = '';
      } else if (tokens.length >= 2) {
        tokens[tokens.length - 1] = op;
      }
    },
    backspace() {
      pendingReplace = false;
      if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
      } else if (currentInput.length === 1 && tokens.length > 0) {
        currentInput = '';
      } else if (tokens.length >= 2) {
        tokens.pop();
        currentInput = tokens.pop() || '0';
      } else {
        currentInput = '0';
      }
    },
    clear() {
      pendingReplace = false;
      tokens = [];
      currentInput = '0';
    },
    setValue(amount, { replaceOnDigit = false } = {}) {
      const n = Number.isFinite(amount) ? Math.max(0, Math.trunc(amount)) : 0;
      tokens = [];
      currentInput = String(n).slice(0, MAX_DIGITS);
      pendingReplace = Boolean(replaceOnDigit);
    },
    isPendingReplace() {
      return pendingReplace;
    },
    getSnapshot() {
      return { tokens: [...tokens], currentInput, pendingReplace };
    },
    restoreSnapshot(snap) {
      if (!snap || !Array.isArray(snap.tokens)) return;
      tokens = [...snap.tokens];
      currentInput = typeof snap.currentInput === 'string' ? snap.currentInput : '0';
      pendingReplace = Boolean(snap.pendingReplace);
    },
    evaluate() {
      pendingReplace = false;
      const result = Math.max(0, Math.min(MAX_VALUE, computeRawValue()));
      tokens = [];
      currentInput = String(result);
      return result;
    },
    hasOperator() {
      return tokens.length > 0;
    },
    getValue() {
      return computeRawValue();
    },
    getExpression() {
      if (tokens.length === 0) return '';
      return `${getAllTokens().map((t) => OP_DISPLAY_MAP[t] || t).join(' ')} =`;
    },
    formatDisplay() {
      return formatCurrency(computeRawValue());
    },
  };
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
  catalogs: 'sheetflow_catalogs',
  merchants: 'sheetflow_merchants',
  renames: 'sheetflow_renames',
});

function sanitizeOptionalList(list, maxLen = 60) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const res = [];
  for (const raw of list) {
    const clean = typeof raw === 'string' ? raw.trim().slice(0, maxLen) : '';
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    res.push(clean);
  }
  return res;
}

function sanitizeMerchantNotesMap(raw) {
  if (!isPlainObject(raw)) return {};
  const result = {};
  for (const [rawMerchant, rawNotes] of Object.entries(raw)) {
    const merchant = typeof rawMerchant === 'string' ? rawMerchant.trim().slice(0, 60) : '';
    if (!merchant) continue;
    const cleaned = sanitizeOptionalList(rawNotes, 200);
    if (cleaned.length > 0) {
      result[merchant] = cleaned;
    }
  }
  return result;
}

function cloneNotesMap(map) {
  const res = {};
  for (const [k, v] of Object.entries(map || {})) {
    res[k] = [...v];
  }
  return res;
}

/**
 * 判斷單筆交易是否符合空白分隔之多關鍵字 AND 搜尋條件（比對店家、備註、分類、支付、帳本、日期與金額）。
 */
export function matchesTransactionSearch(tx, rawQuery) {
  if (!tx || typeof rawQuery !== 'string') return false;
  const tokens = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return false;
  const amountNum = Math.max(0, Math.round(Number(tx.amount) || 0));
  const amountPlain = String(amountNum);
  const amountFormatted = formatCurrency(amountNum).toLowerCase();
  const haystack = [
    tx.merchant,
    tx.note,
    tx.category,
    tx.paymentMethod,
    normalizeLedgerName(tx.ledger),
    tx.date,
    tx.type,
    amountPlain,
    amountFormatted,
  ]
    .map((v) => String(v || '').toLowerCase())
    .join(' ');

  return tokens.every((tok) => {
    if (haystack.includes(tok)) return true;
    const normalizedNum = tok.replace(/^(?:nt\$?|[$＄])/i, '').replace(/[,，\s]/g, '');
    return /^\d+$/.test(normalizedNum) && amountPlain.includes(normalizedNum);
  });
}

/**
 * 依關鍵字、收支類型與帳本過濾交易清單，降冪排序並計算符合筆數與收支小計。
 */
export function filterAndSummarizeSearchTransactions(
  transactions = [],
  { query = '', txType = 'all', ledger = MASTER_LEDGER_NAME } = {},
) {
  const list = Array.isArray(transactions) ? transactions : [];
  const safeType = txType === TX_TYPE.expense || txType === TX_TYPE.income ? txType : 'all';
  const targetLedger = normalizeLedgerName(ledger);
  const filterByLedger = Boolean(targetLedger && targetLedger !== MASTER_LEDGER_NAME);
  const matched = [];
  let totalExpense = 0;
  let totalIncome = 0;

  for (const tx of list) {
    if (!tx) continue;
    const normType = tx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    if (safeType !== 'all' && normType !== safeType) continue;
    const normLedger = normalizeLedgerName(tx.ledger);
    if (filterByLedger && normLedger !== targetLedger) continue;
    if (!matchesTransactionSearch(tx, query)) continue;
    const amt = Math.max(0, Math.round(Number(tx.amount) || 0));
    const normalized = { ...tx, type: normType, amount: amt, ledger: normLedger };
    matched.push(normalized);
    if (normType === TX_TYPE.income) totalIncome += amt;
    else totalExpense += amt;
  }

  matched.sort((a, b) => {
    const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
    if (dateCmp !== 0) return dateCmp;
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });

  return {
    transactions: matched,
    count: matched.length,
    totalExpense,
    totalIncome,
    balance: totalIncome - totalExpense,
  };
}

/**
 * 將帳本名稱正規化，空白與舊版「日常帳本」統一對應至「總帳本」。
 */
export function normalizeLedgerName(rawLedger) {
  const clean = typeof rawLedger === 'string' ? rawLedger.trim().slice(0, 30) : '';
  if (!clean || clean === LEGACY_DAILY_LEDGER_NAME) return MASTER_LEDGER_NAME;
  return clean;
}

function sanitizeLedgersList(list) {
  const result = [MASTER_LEDGER_NAME];
  const seen = new Set(result);
  if (!Array.isArray(list)) return result;
  for (const raw of list) {
    const clean = normalizeLedgerName(raw);
    if (seen.has(clean)) continue;
    seen.add(clean);
    result.push(clean);
  }
  return result;
}
function sanitizeCatalogList(list, fallback) {
  if (!Array.isArray(list)) return [...fallback];
  const seen = new Set();
  const res = [];
  for (const raw of list) {
    const clean = typeof raw === 'string' ? raw.trim().slice(0, 30) : '';
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    res.push(clean);
  }
  return res.length > 0 ? res : [...fallback];
}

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

export const MAX_REMOTE_CACHE_MONTHS = 24;

/**
 * 裁剪雲端月份快取（LRU 保留最新月份與指定保護月份），避免 localStorage 無限膨脹。
 */
export function pruneRemoteCache(
  cache,
  { maxMonths = MAX_REMOTE_CACHE_MONTHS, keepMonths = [] } = {},
) {
  if (!isPlainObject(cache)) return {};
  const limit = Math.max(0, Math.floor(Number(maxMonths) || 0));
  const keepSet = new Set(
    (Array.isArray(keepMonths) ? keepMonths : []).filter((m) => /^\d{4}-\d{2}$/.test(String(m || ''))),
  );
  const allMonths = Object.keys(cache)
    .filter((k) => /^\d{4}-\d{2}$/.test(k))
    .sort((a, b) => b.localeCompare(a));
  if (allMonths.length <= limit) return { ...cache };

  const result = {};
  for (const mk of keepSet) {
    if (Object.prototype.hasOwnProperty.call(cache, mk)) {
      result[mk] = cache[mk];
    }
  }
  for (const mk of allMonths) {
    if (Object.keys(result).length >= limit && !keepSet.has(mk)) break;
    if (!Object.prototype.hasOwnProperty.call(result, mk)) {
      result[mk] = cache[mk];
    }
  }
  return result;
}

function writeJson(storage, key, value) {
  const trySet = (val) => {
    storage.setItem(key, JSON.stringify(val));
  };
  try {
    trySet(value);
  } catch (err) {
    const isQuota =
      err && (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED' || err.code === 22);
    if (!isQuota) throw err;

    if (key === STORAGE_KEYS.remoteCache && isPlainObject(value)) {
      for (const fallbackMax of [12, 6, 2, 0]) {
        try {
          trySet(pruneRemoteCache(value, { maxMonths: fallbackMax }));
          return;
        } catch {
          // 繼續縮減快取月份重試
        }
      }
      storage.removeItem(STORAGE_KEYS.remoteCache);
      return;
    }

    // 寫入關鍵資料（佇列、設定、目錄）遇容量上限時，先淘汰最舊雲端快取再重試
    const existingCache = readJson(storage, STORAGE_KEYS.remoteCache, null);
    if (isPlainObject(existingCache)) {
      for (const fallbackMax of [6, 2, 0]) {
        try {
          if (fallbackMax === 0) {
            storage.removeItem(STORAGE_KEYS.remoteCache);
          } else {
            storage.setItem(
              STORAGE_KEYS.remoteCache,
              JSON.stringify(pruneRemoteCache(existingCache, { maxMonths: fallbackMax })),
            );
          }
          trySet(value);
          return;
        } catch {
          // 繼續縮減快取重試
        }
      }
    }
    throw err;
  }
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

  function getCatalogs() {
    const raw = readJson(storage, STORAGE_KEYS.catalogs, null);
    if (!isPlainObject(raw)) {
      return {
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
        updatedAt: '',
        dirty: false,
      };
    }
    const ledgers = sanitizeLedgersList(raw.ledgers);
    return {
      ledgers,
      legacyLedger: MASTER_LEDGER_NAME,
      expenseCategories: sanitizeCatalogList(raw.expenseCategories, EXPENSE_CATEGORIES),
      incomeCategories: sanitizeCatalogList(raw.incomeCategories, INCOME_CATEGORIES),
      paymentMethods: sanitizeCatalogList(raw.paymentMethods, PAYMENT_METHODS),
      merchants: sanitizeOptionalList(raw.merchants, 60),
      hiddenMerchants: sanitizeOptionalList(raw.hiddenMerchants, 60),
      merchantNotes: sanitizeMerchantNotesMap(raw.merchantNotes),
      hiddenMerchantNotes: sanitizeMerchantNotesMap(raw.hiddenMerchantNotes),
      recurringRules: sanitizeRecurringRules(raw.recurringRules),
      skippedRecurringIds: sanitizeSkippedRecurringIds(raw.skippedRecurringIds),
      budgets: sanitizeBudgetsMap(raw.budgets),
      quickTemplates: sanitizeQuickTemplates(raw.quickTemplates),
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
      dirty: Boolean(raw.dirty),
    };
  }

  function saveCatalogsState(next) {
    const ledgers = sanitizeLedgersList(next.ledgers);
    const normalized = {
      ledgers,
      legacyLedger: MASTER_LEDGER_NAME,
      expenseCategories: [...next.expenseCategories],
      incomeCategories: [...next.incomeCategories],
      paymentMethods: [...next.paymentMethods],
      merchants: sanitizeOptionalList(next.merchants, 60),
      hiddenMerchants: sanitizeOptionalList(next.hiddenMerchants, 60),
      merchantNotes: sanitizeMerchantNotesMap(next.merchantNotes),
      hiddenMerchantNotes: sanitizeMerchantNotesMap(next.hiddenMerchantNotes),
      recurringRules: sanitizeRecurringRules(next.recurringRules),
      skippedRecurringIds: sanitizeSkippedRecurringIds(next.skippedRecurringIds),
      budgets: sanitizeBudgetsMap(next.budgets),
      quickTemplates: sanitizeQuickTemplates(next.quickTemplates),
      updatedAt: typeof next.updatedAt === 'string' ? next.updatedAt : '',
      dirty: Boolean(next.dirty),
    };
    writeJson(storage, STORAGE_KEYS.catalogs, normalized);
    return {
      ...normalized,
      ledgers: [...normalized.ledgers],
      expenseCategories: [...normalized.expenseCategories],
      incomeCategories: [...normalized.incomeCategories],
      paymentMethods: [...normalized.paymentMethods],
      merchants: [...normalized.merchants],
      hiddenMerchants: [...normalized.hiddenMerchants],
      merchantNotes: cloneNotesMap(normalized.merchantNotes),
      hiddenMerchantNotes: cloneNotesMap(normalized.hiddenMerchantNotes),
      recurringRules: normalized.recurringRules.map((r) => ({ ...r })),
      skippedRecurringIds: [...normalized.skippedRecurringIds],
      budgets: cloneBudgetsMap(normalized.budgets),
      quickTemplates: normalized.quickTemplates.map((t) => ({ ...t })),
    };
  }

  function getPendingRenames() {
    const raw = readJson(storage, STORAGE_KEYS.renames, []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (r) =>
        isPlainObject(r) &&
        typeof r.id === 'string' &&
        typeof r.kind === 'string' &&
        typeof r.oldName === 'string' &&
        typeof r.newName === 'string',
    );
  }

  function writePendingRenames(list) {
    writeJson(storage, STORAGE_KEYS.renames, list);
  }

  function enqueuePendingRename(kind, oldName, newName) {
    const list = getPendingRenames();
    list.push({
      id: idGenerator(),
      kind,
      oldName,
      newName,
      createdAt: clock(),
    });
    writePendingRenames(list);
  }

  function removePendingRename(id) {
    const next = getPendingRenames().filter((item) => item.id !== id);
    writePendingRenames(next);
  }

  function getActiveLedger() {
    const prefs = getPrefs();
    const catalogs = getCatalogs();
    const candidate = normalizeLedgerName(prefs.activeLedger);
    if (catalogs.ledgers.includes(candidate)) {
      return candidate;
    }
    return MASTER_LEDGER_NAME;
  }

  function setActiveLedger(name) {
    const catalogs = getCatalogs();
    const clean = normalizeLedgerName(name);
    const resolved = catalogs.ledgers.includes(clean) ? clean : MASTER_LEDGER_NAME;
    const prefs = getPrefs();
    writeJson(storage, STORAGE_KEYS.prefs, { ...prefs, activeLedger: resolved });
    return resolved;
  }

  function forEachEffectiveTransaction(visitor, { month = '', year = '', startDate = '', endDate = '' } = {}) {
    const queue = readQueue();
    const queueById = new Map(queue.map((item) => [item.id, item]));
    const cache = readRemoteCache();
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
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    const saved = saveCatalogsState(catalogs);
    if (kind === 'paymentMethods' && getPrefs().lastPaymentMethod === oldName) {
      setLastPaymentMethod(nextName);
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
      if (catalogs.budgets[name]) {
        const nextBudgets = cloneBudgetsMap(catalogs.budgets);
        delete nextBudgets[name];
        catalogs.budgets = nextBudgets;
      }
    } else if (kind === 'expenseCategories') {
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
        ? sanitizeOptionalList(remote.merchants, 60)
        : local.merchants,
      hiddenMerchants: Array.isArray(remote.hiddenMerchants)
        ? sanitizeOptionalList(remote.hiddenMerchants, 60)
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
      updatedAt: remoteUpdatedAt || local.updatedAt,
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
    return saveCatalogsState(catalogs);
  }

  function recordMerchant(name, note = '') {
    const clean = typeof name === 'string' ? name.trim().slice(0, 60) : '';
    if (!clean) return;
    const raw = readJson(storage, STORAGE_KEYS.merchants, {});
    const map = isPlainObject(raw) ? { ...raw } : {};
    const prev = isPlainObject(map[clean]) ? map[clean] : { count: 0, lastUsedAt: '' };
    map[clean] = { count: (Number(prev.count) || 0) + 1, lastUsedAt: clock() };
    writeJson(storage, STORAGE_KEYS.merchants, map);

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
    writeJson(storage, STORAGE_KEYS.merchants, map);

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
    writeJson(storage, STORAGE_KEYS.merchants, map);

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
      writeJson(storage, STORAGE_KEYS.merchants, map);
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
    const cutoffDate = computeRollingWindowCutoff(refDate, MERCHANT_FREQ_WINDOW_DAYS);

    const catalogs = getCatalogs();
    const hidden = new Set(catalogs.hiddenMerchantNotes[cleanMerchant] || []);
    const stats = new Map();

    forEachEffectiveTransaction((tx) => {
      if (String(tx?.merchant || '').trim() !== cleanMerchant) return;
      const cleanNote = typeof tx?.note === 'string' ? tx.note.trim().slice(0, 200) : '';
      if (!cleanNote || hidden.has(cleanNote)) return;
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
    const cutoffDate = computeRollingWindowCutoff(refDate, MERCHANT_FREQ_WINDOW_DAYS);

    const catalogs = getCatalogs();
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
      if (!onlyUsedInCategory) return true;
      if (filterType && tx?.type !== filterType) return false;
      if (filterCategory && String(tx?.category || '').trim() !== filterCategory) return false;
      return true;
    };

    forEachEffectiveTransaction((tx) => {
      if (matchesScope(tx)) {
        recordTxMerchant(tx);
      }
    });

    if (!onlyUsedInCategory) {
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
    return Number.isFinite(limit) ? sorted.slice(0, limit) : sorted;
  }

  function getLastPaymentMethod() {
    const prefs = getPrefs();
    const methods = getCatalogs().paymentMethods;
    return methods.includes(prefs.lastPaymentMethod)
      ? prefs.lastPaymentMethod
      : methods[0] || '現金';
  }

  function setLastPaymentMethod(method) {
    const methods = getCatalogs().paymentMethods;
    if (!methods.includes(method)) return;
    const prefs = getPrefs();
    writeJson(storage, STORAGE_KEYS.prefs, { ...prefs, lastPaymentMethod: method });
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
    writeJson(storage, STORAGE_KEYS.prefs, next);
    return { hideExpense: next.hideExpense, hideIncome: next.hideIncome };
  }

  function normalizeQueueItem(item) {
    const op =
      item?.op === QUEUE_OP.update || item?.op === QUEUE_OP.delete
        ? item.op
        : QUEUE_OP.create;
    return {
      ...item,
      merchant: typeof item?.merchant === 'string' ? item.merchant.trim() : '',
      ledger: typeof item?.ledger === 'string' ? item.ledger.trim() : '',
      op,
    };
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

  function writeRemoteCache(cache, keepMonths = []) {
    const pruned = pruneRemoteCache(cache, {
      maxMonths: MAX_REMOTE_CACHE_MONTHS,
      keepMonths,
    });
    writeJson(storage, STORAGE_KEYS.remoteCache, pruned);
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
      merchant: typeof tx.merchant === 'string' ? tx.merchant.trim() : '',
      category: String(tx.category || '固定與其他'),
      amount: Math.round(Number(tx.amount) || 0),
      paymentMethod: String(tx.paymentMethod || '現金'),
      note: typeof tx.note === 'string' ? tx.note : '',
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

  function addTransaction(fields) {
    const valid = validateTransactionFields(fields);
    const tx = {
      id: idGenerator(),
      op: QUEUE_OP.create,
      ...valid,
      ledger: valid.ledger || getActiveLedger(),
      syncStatus: SYNC_STATUS.pending,
      lastError: '',
      createdAt: clock(),
    };

    const queue = readQueue();
    queue.push(tx);
    writeQueue(queue);
    recordMerchant(valid.merchant, valid.note);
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
        ledger: valid.ledger || normalizeLedgerName(queue[index].ledger),
        syncStatus: SYNC_STATUS.pending,
        lastError: '',
      };
      queue[index] = updated;
      writeQueue(queue);
      recordMerchant(valid.merchant, valid.note);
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
      ledger: valid.ledger || normalizeLedgerName(cached.ledger),
      syncStatus: SYNC_STATUS.pending,
      lastError: '',
      createdAt: String(cached.createdAt || clock()),
    };
    queue.push(queuedEdit);
    writeQueue(queue);
    recordMerchant(valid.merchant, valid.note);
    return { ...queuedEdit };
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
    const cache = readRemoteCache();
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
        recordSkippedRecurringId(targetId);
        return { coalesced: 'discarded', id: targetId };
      }
      queue[index] = {
        ...existing,
        op: QUEUE_OP.delete,
        syncStatus: SYNC_STATUS.pending,
        lastError: '',
      };
      writeQueue(queue);
      recordSkippedRecurringId(targetId);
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
    recordSkippedRecurringId(targetId);
    return { coalesced: 'delete', id: targetId };
  }

  function updateRemoteTransaction(updatedTx) {
    const id = String(updatedTx?.id || '').trim();
    if (!id) {
      throw new Error('缺少記帳紀錄 ID');
    }
    const valid = validateTransactionFields(updatedTx, { allowEmptyMerchant: true });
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
      recordSkippedRecurringId(targetId);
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
      type: row.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense,
      merchant: typeof row.merchant === 'string' ? row.merchant.trim() : '',
      category: String(row.category || '固定與其他'),
      amount: Math.round(Number(row.amount) || 0),
      paymentMethod: String(row.paymentMethod || '現金'),
      note: typeof row.note === 'string' ? row.note : '',
      ledger: normalizeLedgerName(row.ledger),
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
    const remaining = readQueue().filter(
      (item) => !(item.op === QUEUE_OP.create && remoteIds.has(item.id)),
    );
    writeQueue(remaining);
  }

  function applyRemoteMonth(month, remoteRows) {
    if (!/^\d{4}-\d{2}$/.test(String(month || ''))) return;
    getCatalogs();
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
    writeRemoteCache(cache, [month]);
    reconcileSyncedCreates(remoteIds);
  }

  function applyRemoteYear(year, remoteRows) {
    const cleanYear = String(year || '').trim();
    if (!/^\d{4}$/.test(cleanYear)) return;
    getCatalogs();
    const pendingRenames = getPendingRenames();
    const list = Array.isArray(remoteRows) ? remoteRows : [];
    const cache = readRemoteCache();

    const yearMonths = [];
    for (let m = 1; m <= 12; m++) {
      const ymKey = `${cleanYear}-${String(m).padStart(2, '0')}`;
      cache[ymKey] = [];
      yearMonths.push(ymKey);
    }

    const remoteIds = new Set();
    for (const row of list) {
      const entry = normalizeRemoteRow(row, pendingRenames);
      if (!entry) continue;
      const ym = entry.date.slice(0, 7);
      if (ym.slice(0, 4) !== cleanYear || !Array.isArray(cache[ym])) continue;
      remoteIds.add(entry.id);
      cache[ym].push(entry);
    }

    writeRemoteCache(cache, yearMonths);
    reconcileSyncedCreates(remoteIds);
  }

  function buildPeriodView(filterSpec, ledger = null) {
    const rawTarget = typeof ledger === 'string' && ledger.trim() ? ledger.trim() : '';
    const targetLedger = rawTarget ? normalizeLedgerName(rawTarget) : '';
    const filterBySubLedger = Boolean(targetLedger && targetLedger !== MASTER_LEDGER_NAME);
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
        if (cat || pay) {
          best = { category: cat, paymentMethod: pay, type: txType };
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
        list.pop();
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
    const all = [];
    forEachEffectiveTransaction((tx) => {
      if (tx && typeof tx.note === 'string' && tx.note.includes('#')) {
        all.push(tx);
      }
    });
    return collectNoteTagsSummary(all);
  }

  function ensureRemoteTransactionCached(tx) {
    if (!isPlainObject(tx) || !tx.id) return null;
    const id = String(tx.id).trim();
    if (!id) return null;
    const cache = readRemoteCache();
    const existing = findInRemoteCache(cache, id);
    if (existing) return { ...existing };
    try {
      const valid = validateTransactionFields(tx);
      const normalized = upsertInRemoteCache(cache, { ...tx, id, ...valid });
      if (normalized) writeRemoteCache(cache);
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
    getCatalogs();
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

  return {
    getConfig,
    hasValidConfig,
    saveConfig,
    clearConfig,
    getActiveLedger,
    setActiveLedger,
    hasLedgerTransactions,
    getLastPaymentMethod,
    setLastPaymentMethod,
    getPrivacyPrefs,
    setPrivacyPrefs,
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
    removePendingRename,
    getQueue,
    addTransaction,
    markSynced,
    markFailed,
    retryQueueItem,
    retryAllFailed,
    discardQueueItem,
    restoreQueueItem,
    queueEditTransaction,
    queueDeleteTransaction,
    updateQueueItem,
    updateRemoteTransaction,
    deleteRemoteTransaction,
    applyRemoteMonth,
    applyRemoteYear,
    getMonthView,
    getYearView,
    getDateRangeView,
    getLatestMerchantDefaults,
    getAllNoteTagsSummary,
    saveQuickTemplate,
    deleteQuickTemplate,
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
    let totalSynced = 0;
    for (let i = 0; i < creates.length; i += MAX_CREATE_BATCH_SIZE) {
      const chunk = creates.slice(i, i + MAX_CREATE_BATCH_SIZE);
      const sentIds = chunk.map((item) => item.id);
      try {
        const data = await postGasWithToken({ transactions: chunk });
        if (!data.ok) {
          const reason = data.message || '同步遭伺服器拒絕';
          if (NON_RETRYABLE_ERRORS.has(data.error)) {
            store.markFailed(sentIds, reason);
          }
          return {
            ok: false,
            error: data.error || 'SYNC_REJECTED',
            message: reason,
            syncedCount: totalSynced,
          };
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
        totalSynced += syncedIds.length;
      } catch {
        return {
          ok: false,
          offline: true,
          message: '目前離線或網路逾時，將於連線恢復後自動補傳',
          syncedCount: totalSynced,
        };
      }
    }
    return { ok: true, syncedCount: totalSynced };
  }

  async function flushMutationBatch(updates, deletes) {
    const total = updates.length + deletes.length;
    if (total === 0) return { ok: true, syncedCount: 0 };
    if (total === 1) {
      return flushSingleMutation(updates[0] || deletes[0]);
    }

    const combined = [
      ...updates.map((item) => ({ kind: 'update', item })),
      ...deletes.map((item) => ({ kind: 'delete', item })),
    ];
    let totalSynced = 0;
    let firstFailure = null;

    for (let i = 0; i < combined.length; i += MAX_MUTATION_BATCH_SIZE) {
      const chunk = combined.slice(i, i + MAX_MUTATION_BATCH_SIZE);
      const chunkUpdates = chunk
        .filter((entry) => entry.kind === 'update')
        .map(({ item }) => ({
          id: item.id,
          date: item.date,
          type: item.type,
          merchant: item.merchant || '',
          category: item.category,
          amount: item.amount,
          paymentMethod: item.paymentMethod,
          note: item.note,
          ledger: item.ledger || '',
        }));
      const chunkDeleteIds = chunk
        .filter((entry) => entry.kind === 'delete')
        .map(({ item }) => item.id);
      const chunkIds = chunk.map(({ item }) => item.id);

      try {
        const data = await postGasWithToken({
          action: 'batchMutations',
          updates: chunkUpdates,
          deleteIds: chunkDeleteIds,
        });
        if (!data.ok) {
          const reason = data.message || '同步遭伺服器拒絕';
          if (NON_RETRYABLE_ERRORS.has(data.error)) {
            store.markFailed(chunkIds, reason);
          }
          return {
            ok: false,
            error: data.error || 'SYNC_REJECTED',
            message: reason,
            syncedCount: totalSynced,
          };
        }

        // 舊版 GAS 尚未支援 batchMutations 時，自動降級為逐筆 update / delete 相容處理
        if (data.action !== 'batchMutations') {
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
          store.markSynced(syncedIds);
          totalSynced += syncedIds.length;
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
      } catch {
        return {
          ok: false,
          offline: true,
          message: '目前離線或網路逾時，將於連線恢復後自動補傳',
          syncedCount: totalSynced,
        };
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
        ? {
            action: 'update',
            transaction: {
              id: item.id,
              date: item.date,
              type: item.type,
              merchant: item.merchant || '',
              category: item.category,
              amount: item.amount,
              paymentMethod: item.paymentMethod,
              note: item.note,
              ledger: item.ledger || '',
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

  async function syncSettings() {
    if (!isOnline() || !store.hasValidConfig()) {
      return { ok: false, skipped: true };
    }
    const catalogs = store.getCatalogs();
    const sentUpdatedAt = catalogs.updatedAt || '';
    try {
      const data = await postGasWithToken({
        action: 'saveSettings',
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
          updatedAt: sentUpdatedAt || new Date().toISOString(),
        },
      });
      if (!data.ok) {
        return { ok: false, error: data.error || 'SETTINGS_SYNC_FAILED', message: data.message };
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
    } catch {
      return { ok: false, offline: true };
    }
  }

  async function syncPendingRenames() {
    const renames = store.getPendingRenames();
    if (renames.length === 0) return { ok: true, skipped: true };
    for (const item of renames) {
      try {
        const data = await postGasWithToken({
          action: 'bulkRename',
          kind: item.kind,
          oldName: item.oldName,
          newName: item.newName,
        });
        if (!data.ok) {
          return {
            ok: false,
            error: data.error || 'RENAME_SYNC_FAILED',
            message: data.message || '歷史明細更名同步失敗',
          };
        }
        if (data.action !== 'bulkRename') {
          return {
            ok: false,
            error: 'OUTDATED_GAS',
            message: '雲端 GAS 程式尚未更新，請先更新 Code.gs 並重新部署新版本',
          };
        }
        store.removePendingRename(item.id);
      } catch {
        return {
          ok: false,
          offline: true,
          message: '目前離線或網路逾時，將於連線恢復後同步更名',
        };
      }
    }
    return { ok: true };
  }

  function syncPending() {
    if (inflightSync) return inflightSync;

    inflightSync = (async () => {
      const pending = store.getQueue().filter((item) => item.syncStatus === SYNC_STATUS.pending);
      const pendingRenames = store.getPendingRenames();
      const catalogsDirty = store.getCatalogs().dirty;
      if (pending.length === 0 && pendingRenames.length === 0 && !catalogsDirty) {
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

      // 先於 create/update 補傳既有的批次更名，避免更名後再以舊名稱記的新交易被誤改
      if (store.getPendingRenames().length > 0) {
        const renameRes = await syncPendingRenames();
        if (!renameRes.ok && !renameRes.skipped) {
          if (renameRes.offline) {
            return { ...renameRes, syncedCount };
          }
          if (!firstFailure) firstFailure = renameRes;
        }
      }

      const createRes = await flushCreateBatch(creates);
      syncedCount += createRes.syncedCount || 0;
      if (!createRes.ok) {
        if (createRes.offline) {
          return { ...createRes, syncedCount };
        }
        if (!firstFailure) firstFailure = createRes;
      }

      const mutRes = await flushMutationBatch(updates, deletes);
      syncedCount += mutRes.syncedCount || 0;
      if (!mutRes.ok) {
        if (mutRes.offline) {
          return { ...mutRes, syncedCount };
        }
        if (!firstFailure) firstFailure = mutRes;
      }

      // 交易上傳期間若有併發新增的更名請求，補送剩餘 pendingRenames
      if (!firstFailure && store.getPendingRenames().length > 0) {
        const trailingRenameRes = await syncPendingRenames();
        if (!trailingRenameRes.ok && !trailingRenameRes.skipped) {
          if (trailingRenameRes.offline) {
            return { ...trailingRenameRes, syncedCount };
          }
          firstFailure = trailingRenameRes;
        }
      }

      if (store.getCatalogs().dirty && store.getPendingRenames().length === 0) {
        const settingsRes = await syncSettings();
        if (!settingsRes.ok && !settingsRes.skipped) {
          if (settingsRes.offline) {
            return { ...settingsRes, syncedCount };
          }
          if (!firstFailure) firstFailure = settingsRes;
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
    try {
      const url = buildGetUrl(gasUrl, { action, [paramName]: periodKey, token });
      const res = await fetchWithTimeout(url, { method: 'GET', redirect: 'follow' });
      const data = await parseJsonResponse(res);
      if (!data.ok) {
        const isOutdatedYear = action === 'listYear' && data.error === 'UNKNOWN_ACTION';
        return {
          ok: false,
          error: isOutdatedYear ? 'OUTDATED_GAS' : data.error || 'LIST_FAILED',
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
      if (
        !syncRes.ok &&
        !syncRes.skipped &&
        [
          'OUTDATED_GAS',
          'INVALID_RENAME',
          'RENAME_SYNC_FAILED',
          'SETTINGS_SYNC_FAILED',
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
      return { ok: true, view: getView(periodKey) };
    } catch {
      return {
        ok: false,
        offline: true,
        message: '網路連線失敗或逾時，顯示本機快取資料',
        view: getView(periodKey),
      };
    }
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

  async function checkLedgerUsage(ledgerName) {
    const clean = typeof ledgerName === 'string' ? ledgerName.trim() : '';
    if (!clean) return { ok: false, message: '缺少帳本名稱' };
    if (!isOnline() || !store.hasValidConfig()) {
      return { ok: false, skipped: true };
    }
    const { gasUrl, token } = store.getConfig();
    try {
      const url = buildGetUrl(gasUrl, { action: 'ledgerUsage', ledger: clean, token });
      const res = await fetchWithTimeout(url, { method: 'GET', redirect: 'follow' });
      const data = await parseJsonResponse(res);
      if (!data.ok || data.action !== 'ledgerUsage') {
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
    } catch {
      return { ok: false, offline: true, message: '網路連線失敗，無法確認雲端帳本使用狀態' };
    }
  }

  async function searchCloud({ query = '', limit = 200 } = {}) {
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
    try {
      const url = buildGetUrl(gasUrl, {
        action: 'search',
        q: cleanQuery,
        limit: safeLimit,
        token,
      });
      const res = await fetchWithTimeout(url, { method: 'GET', redirect: 'follow' });
      const data = await parseJsonResponse(res);
      if (!data.ok) {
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
    } catch {
      return { ok: false, offline: true, message: '雲端搜尋逾時或離線，目前顯示本機紀錄' };
    }
  }

  return {
    testConnection,
    syncPending,
    syncSettings,
    checkLedgerUsage,
    refreshMonth,
    refreshYear,
    searchCloud,
  };
}

function resolveYearMonth(raw) {
  const m = /^(\d{4})-(\d{2})/.exec(String(raw || '').trim());
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    if (y >= 1900 && y <= 2999 && mo >= 1 && mo <= 12) {
      return `${m[1]}-${m[2]}`;
    }
  }
  return formatLocalDate(new Date()).slice(0, 7);
}

function shiftYearMonth(ym, delta) {
  const safeYm = resolveYearMonth(ym);
  const [yStr, mStr] = safeYm.split('-');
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

function createCssCategoryBadgeEl(category) {
  const vis = getCategoryVisual(category);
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

/**
 * 依水平拖曳距離、視窗寬度與手勢速度判定橫向分頁目標（鉗制於 0 到 pageCount - 1）。
 */
export function computeSwipeTargetPage({
  currentPage = 0,
  deltaX = 0,
  viewportWidth = 390,
  velocityX = 0,
  pageCount = 2,
}) {
  const maxPage = Math.max(0, Math.floor(Number(pageCount) || 2) - 1);
  const current = Math.max(0, Math.min(maxPage, Math.round(Number(currentPage) || 0)));
  const width = Math.max(1, Number(viewportWidth) || 390);
  const ratio = deltaX / width;

  if (deltaX < 0 && (ratio <= -0.22 || velocityX <= -0.35)) {
    return Math.min(maxPage, current + 1);
  }
  if (deltaX > 0 && (ratio >= 0.22 || velocityX >= 0.35)) {
    return Math.max(0, current - 1);
  }
  return current;
}

/**
 * 依水平拖曳距離、視窗寬度與手勢速度判定設定分頁目標（鉗制於 0 到 pageCount - 1）。
 */
export function computeSettingsTabPage({
  currentPage = 0,
  deltaX = 0,
  viewportWidth = 390,
  velocityX = 0,
  pageCount = 3,
}) {
  const maxPage = Math.max(0, Number(pageCount) - 1);
  const current = Math.max(0, Math.min(maxPage, Math.round(Number(currentPage) || 0)));
  const width = Math.max(1, Number(viewportWidth) || 390);
  const ratio = deltaX / width;

  if (deltaX < 0 && (ratio <= -0.22 || velocityX <= -0.35)) {
    return Math.min(maxPage, current + 1);
  }
  if (deltaX > 0 && (ratio >= 0.22 || velocityX >= 0.35)) {
    return Math.max(0, current - 1);
  }
  return current;
}

/**
 * 依分段控制器橫向拖曳距離與速度解析目標分頁索引（鉗制於 0 到 count - 1）。
 */
export function computeSegmentedDragTarget({
  startIndex = 0,
  deltaX = 0,
  segmentWidth = 60,
  count = 2,
  velocityX = 0,
}) {
  const maxIndex = Math.max(0, Math.floor(Number(count) || 1) - 1);
  const start = Math.max(0, Math.min(maxIndex, Math.round(Number(startIndex) || 0)));
  const segW = Math.max(20, Number(segmentWidth) || 60);
  const dx = Number(deltaX) || 0;
  const vx = Number(velocityX) || 0;
  const raw = Math.max(0, Math.min(maxIndex, start + dx / segW));
  let target = Math.round(raw);
  if (target === start && Math.abs(dx) >= 10) {
    if (vx >= 0.28) target = Math.min(maxIndex, start + 1);
    else if (vx <= -0.28) target = Math.max(0, start - 1);
  }
  return Math.max(0, Math.min(maxIndex, target));
}

/**
 * 比較前後帳務月份字串，回傳方向（1 = 往未來月、-1 = 往過去月、0 = 未變）。
 */
export function computeMonthSlideDirection(prevMonth, nextMonth) {
  const prev = String(prevMonth || '');
  const next = String(nextMonth || '');
  if (next > prev) return 1;
  if (next < prev) return -1;
  return 0;
}

/**
 * 決定單筆明細列的同步標籤：已同步時隱藏（回傳 null），僅待同步或失敗時提示。
 */
export function getTransactionSyncBadge(syncStatus) {
  if (syncStatus === SYNC_STATUS.failed) {
    return { cls: ' is-failed', label: '失敗' };
  }
  if (syncStatus === SYNC_STATUS.pending) {
    return { cls: ' is-pending', label: '待同步' };
  }
  return null;
}

/**
 * 推進 App Store iOS 26 液態水滴切換的阻尼彈簧物理狀態（含加減速細長／寬短形變）。
 */
export function stepDropletSpring(phys, dt = 1 / 60) {
  const stepDt = Math.min(0.032, Math.max(0.004, Number(dt) || 1 / 60));
  let x = Number(phys.x) || 0;
  let vx = Number(phys.vx) || 0;
  let swell = Math.max(0, Number(phys.swell) || 0);
  let vSwell = Number(phys.vSwell) || 0;
  let deform = Number(phys.deform) || 0;
  let vDeform = Number(phys.vDeform) || 0;
  const targetX = Number(phys.targetX) || 0;
  const dragTargetX = Number(phys.dragTargetX) || 0;
  const targetSwell = Number(phys.targetSwell) || 0;
  const dragging = Boolean(phys.dragging);

  const prevSpeed = Math.abs(vx);
  const fx = dragging
    ? (dragTargetX - x) * 320 - vx * 23
    : (targetX - x) * 95 - vx * 14.5;
  vx += fx * stepDt;
  x += vx * stepDt;

  const nextSpeed = Math.abs(vx);
  const speedAccel = (nextSpeed - prevSpeed) / stepDt;
  const targetDeform = Math.max(-1, Math.min(1, speedAccel / 16));
  const fDeform = (targetDeform - deform) * 190 - vDeform * 14.5;
  vDeform += fDeform * stepDt;
  deform = Math.max(-1, Math.min(1, deform + vDeform * stepDt));

  const desiredSwell = dragging
    ? 1
    : Math.min(1, Math.max(targetSwell, nextSpeed * 0.55));
  const fs = (desiredSwell - swell) * 150 - vSwell * 16.5;
  vSwell += fs * stepDt;
  swell = Math.max(0, swell + vSwell * stepDt);

  const settled =
    !dragging &&
    Math.abs(targetX - x) < 0.0015 &&
    Math.abs(vx) < 0.004 &&
    Math.abs(desiredSwell - swell) < 0.004 &&
    Math.abs(vSwell) < 0.004 &&
    Math.abs(deform) < 0.004 &&
    Math.abs(vDeform) < 0.006;

  if (settled) {
    return {
      ...phys,
      x: targetX,
      vx: 0,
      swell: 0,
      vSwell: 0,
      deform: 0,
      vDeform: 0,
      settled: true,
    };
  }

  return {
    ...phys,
    x,
    vx,
    swell,
    vSwell,
    deform,
    vDeform,
    settled: false,
  };
}

/**
 * 計算液態水滴切換每一幀的幾何與不透明度狀態：
 * 一旦啟動挖空（cutoutActive），水滴容器即刻維持不透明（lensOpacity === 1），
 * 防止按下第一幀尚未升滿前穿透顯示底部文字；邊框反光則由 rimOpacity 隨 swell 平滑淡入。
 */
export function computeDropletVisualState({
  x = 0,
  swell = 0,
  deform = 0,
  trackW = 220,
  trackH = 58,
  tabCount = 2,
  reducedMotion = false,
} = {}) {
  const safeTabCount = Math.max(1, Math.floor(Number(tabCount) || 2));
  const safeTrackW = Math.max(80, Number(trackW) || 220);
  const safeTrackH = Math.max(40, Number(trackH) || 58);
  const slotW = (safeTrackW - 8) / safeTabCount;
  const safeX = Number(x) || 0;
  const safeSwell = Math.max(0, Number(swell) || 0);
  const safeDeform = Math.max(-1, Math.min(1, Number(deform) || 0));
  const cy = safeTrackH / 2;
  const cx = 4 + slotW * (0.5 + safeX);

  if (reducedMotion || safeSwell <= 0.015) {
    return {
      active: false,
      cutoutActive: false,
      lensOpacity: 0,
      restOpacity: 1,
      rimOpacity: 0,
      x: safeX,
      swell: safeSwell,
      deform: 0,
      deformState: 'neutral',
      curW: slotW,
      curH: 50,
      cx,
      cy,
      lensLeft: 4 + slotW * safeX,
      lensTop: (safeTrackH - 50) / 2,
    };
  }

  const deformX = 1 + safeDeform * 0.15;
  const deformY = 1 - safeDeform * 0.14;
  const curW = slotW * (1 + safeSwell * 0.16) * deformX;
  const curH = 50 * (1 + safeSwell * 0.36) * deformY;
  const lensLeft = cx - curW / 2;
  const lensTop = cy - curH / 2;
  const deformState = safeDeform > 0.12 ? 'stretch' : safeDeform < -0.12 ? 'squash' : 'neutral';

  return {
    active: true,
    cutoutActive: true,
    lensOpacity: 1,
    restOpacity: Math.max(0, 1 - safeSwell * 2.2),
    rimOpacity: Math.min(1, Math.max(0, safeSwell * 1.45)),
    x: safeX,
    swell: safeSwell,
    deform: safeDeform,
    deformState,
    curW,
    curH,
    cx,
    cy,
    lensLeft,
    lensTop,
  };
}

/**
 * 計算頂部帳本大標題隨頁面捲動收合與漸進霧化幕狀態（方案 A）：
 * scrollTop >= 38px 視為進入收合態（大標題淡出、緊湊帳本膠囊進駐頂列）。
 */
export function computeHeaderCollapseState(scrollTop = 0, { reducedMotion = false } = {}) {
  const y = Math.max(0, Number(scrollTop) || 0);
  if (reducedMotion) {
    const collapsed = y >= 26;
    return {
      progress: collapsed ? 1 : 0,
      collapsed,
      largeOpacity: collapsed ? 0 : 1,
      largeTranslateY: 0,
      compactOpacity: collapsed ? 1 : 0,
      compactTranslateY: 0,
      compactScale: 1,
      curtainOpacity: collapsed ? 1 : 0.65,
    };
  }
  const progress = Math.max(0, Math.min(1, y / 52));
  const largeOpacity = Math.max(0, 1 - progress * 1.45);
  const largeTranslateY = Number((-progress * 18).toFixed(2));
  const compactProgress = Math.max(0, Math.min(1, (progress - 0.35) / 0.65));
  return {
    progress,
    collapsed: y >= 38,
    largeOpacity,
    largeTranslateY,
    compactOpacity: Number(compactProgress.toFixed(3)),
    compactTranslateY: Number(((1 - compactProgress) * 6).toFixed(2)),
    compactScale: Number((0.94 + compactProgress * 0.06).toFixed(3)),
    curtainOpacity: Number((0.65 + progress * 0.35).toFixed(3)),
  };
}

export const ANALYTICS_DIM_PALETTE = Object.freeze([
  '#3285D4',
  '#3EC06F',
  '#DA8E31',
  '#A256D4',
  '#DC4768',
  '#38A5BA',
]);

export const ANALYTICS_UNNAMED_MERCHANT = '未填店家';

/**
 * 精簡新台幣金額格式（無 NT$ 前綴，適合 3 欄 KPI 副標呈現 6 位數年度結餘）。
 */
export function formatCompactCurrency(amount) {
  const n = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  if (n < 0) return `-$${Math.abs(n).toLocaleString('en-US')}`;
  return `$${n.toLocaleString('en-US')}`;
}

/**
 * 格式化分析頁儲蓄率卡片顯示內容；當支出或收入被隱藏（結餘隱藏）時同步遮罩，
 * 避免透過「支出金額＋儲蓄率」反推出真實收入。
 */
export function formatSavingsRateDisplay({
  savingsRate = null,
  hideExpense = false,
  hideIncome = false,
} = {}) {
  if (hideExpense || hideIncome) {
    return { text: MASKED_AMOUNT, cls: '', masked: true };
  }
  const numRate =
    typeof savingsRate === 'number'
      ? savingsRate
      : typeof savingsRate === 'string' && savingsRate.trim() !== ''
      ? Number(savingsRate)
      : NaN;
  if (!Number.isFinite(numRate)) {
    return { text: '—', cls: '', masked: false };
  }
  const rate = Math.round(numRate);
  return {
    text: `${rate}%`,
    cls: rate >= 0 ? 'is-good' : 'is-warn',
    masked: false,
  };
}

function resolveAnalyticsDimKey(tx, dimension) {
  if (dimension === 'payment') {
    return String(tx?.paymentMethod || '').trim() || '現金';
  }
  if (dimension === 'ledger') {
    return normalizeLedgerName(tx?.ledger);
  }
  return String(tx?.category || '').trim() || '固定與其他';
}

function resolveAnalyticsMerchant(tx) {
  const m = typeof tx?.merchant === 'string' ? tx.merchant.trim() : '';
  return m || ANALYTICS_UNNAMED_MERCHANT;
}

function parseIsoDateUtc(isoDate) {
  const [y, m, d] = String(isoDate || '').split('-').map(Number);
  return Date.UTC(y || 2026, (m || 1) - 1, d || 1);
}

/**
 * 將 YYYY-MM-DD 日期依指定天數加減（跨月、跨年、閏年安全）。
 */
export function shiftIsoDate(isoDate, deltaDays) {
  const clean = /^\d{4}-\d{2}-\d{2}$/.test(String(isoDate || ''))
    ? String(isoDate)
    : formatLocalDate(new Date());
  const ms = parseIsoDateUtc(clean) + Math.trunc(Number(deltaDays) || 0) * 86400000;
  const dt = new Date(ms);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

/**
 * 正規化自訂分析日期區間（預設近 30 天，自動對調反向起迄日，計算等長前期區間、顆粒度與涵蓋年份）。
 */
export function normalizeCustomDateRange(
  startDate = '',
  endDate = '',
  todayIso = formatLocalDate(new Date()),
) {
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? String(todayIso)
    : formatLocalDate(new Date());
  const validStart = /^\d{4}-\d{2}-\d{2}$/.test(String(startDate || ''))
    ? String(startDate)
    : shiftIsoDate(cleanToday, -29);
  const validEnd = /^\d{4}-\d{2}-\d{2}$/.test(String(endDate || ''))
    ? String(endDate)
    : cleanToday;
  const start = validStart <= validEnd ? validStart : validEnd;
  const end = validStart <= validEnd ? validEnd : validStart;
  const dayCount = Math.max(
    1,
    Math.round((parseIsoDateUtc(end) - parseIsoDateUtc(start)) / 86400000) + 1,
  );
  const prevEndDate = shiftIsoDate(start, -1);
  const prevStartDate = shiftIsoDate(prevEndDate, -(dayCount - 1));
  const granularity = dayCount > 62 ? 'month' : 'day';
  const startYear = Number(start.slice(0, 4));
  const endYear = Number(end.slice(0, 4));
  const years = [];
  for (let y = startYear; y <= endYear; y += 1) {
    years.push(String(y));
  }
  return {
    startDate: start,
    endDate: end,
    dayCount,
    prevStartDate,
    prevEndDate,
    granularity,
    years,
  };
}

/**
 * 依快捷鍵代碼（7d / 30d / 90d / ytd）解析起迄日期。
 */
export function resolveCustomRangePreset(preset, todayIso = formatLocalDate(new Date())) {
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? String(todayIso)
    : formatLocalDate(new Date());
  if (preset === '7d') {
    return { startDate: shiftIsoDate(cleanToday, -6), endDate: cleanToday };
  }
  if (preset === '90d') {
    return { startDate: shiftIsoDate(cleanToday, -89), endDate: cleanToday };
  }
  if (preset === 'ytd') {
    return { startDate: `${cleanToday.slice(0, 4)}-01-01`, endDate: cleanToday };
  }
  return { startDate: shiftIsoDate(cleanToday, -29), endDate: cleanToday };
}

/**
 * 計算分析頁多維統計模型（支援本月 / 整年 / 自訂、支出 / 收入、分類 / 支付方式 / 帳本、時間節奏與 Top 5 店家）。
 */
export function computeAnalyticsModel({
  scope = 'month',
  periodKey = '',
  customStart = '',
  customEnd = '',
  txType = TX_TYPE.expense,
  dimension = 'category',
  selectedDimKey = null,
  transactions = [],
  prevTransactions = [],
  todayIso = formatLocalDate(new Date()),
} = {}) {
  const safeScope = scope === 'year' ? 'year' : scope === 'custom' ? 'custom' : 'month';
  const safeType = txType === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
  const safeDim = ['category', 'payment', 'ledger'].includes(dimension) ? dimension : 'category';
  const cleanSelectedDimKey =
    typeof selectedDimKey === 'string' && selectedDimKey.trim() ? selectedDimKey.trim() : null;
  const list = Array.isArray(transactions) ? transactions : [];
  const prevList = Array.isArray(prevTransactions) ? prevTransactions : [];

  let totalExpense = 0;
  let totalIncome = 0;
  const scopedList = [];
  for (const tx of list) {
    if (!tx) continue;
    const amt = Math.max(0, Math.round(Number(tx.amount) || 0));
    if (tx.type === TX_TYPE.income) {
      totalIncome += amt;
    } else {
      totalExpense += amt;
    }
    if ((tx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense) === safeType) {
      scopedList.push({ ...tx, amount: amt });
    }
  }

  let prevExpense = 0;
  for (const tx of prevList) {
    if (!tx || tx.type === TX_TYPE.income) continue;
    prevExpense += Math.max(0, Math.round(Number(tx.amount) || 0));
  }

  const scopedTotal = safeType === TX_TYPE.income ? totalIncome : totalExpense;

  // Elapsed denominator
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? todayIso
    : formatLocalDate(new Date());
  const cleanYear = /^\d{4}$/.test(String(periodKey || ''))
    ? periodKey
    : cleanToday.slice(0, 4);
  const cleanMonth = /^\d{4}-\d{2}$/.test(String(periodKey || ''))
    ? periodKey
    : cleanToday.slice(0, 7);

  const customRange =
    safeScope === 'custom' ? normalizeCustomDateRange(customStart, customEnd, cleanToday) : null;
  const granularity =
    safeScope === 'year' ? 'month' : safeScope === 'custom' ? customRange.granularity : 'day';

  let avgDivisor = 1;
  let avgSubtitle = '';
  let monthBucketCount = 30;
  if (safeScope === 'year') {
    const monthsElapsed =
      cleanYear === cleanToday.slice(0, 4)
        ? Math.max(1, Math.min(12, Number(cleanToday.slice(5, 7)) || 12))
        : 12;
    avgDivisor = monthsElapsed;
    avgSubtitle = monthsElapsed < 12 ? `已累積 ${monthsElapsed} 個月` : '12 個月平均';
  } else if (safeScope === 'custom') {
    avgDivisor = customRange.dayCount;
    avgSubtitle = `共 ${customRange.dayCount} 天`;
  } else {
    const [yNum, mNum] = cleanMonth.split('-').map(Number);
    const daysInMonth = new Date(yNum, mNum, 0).getDate();
    const isCurrentMonth = cleanMonth === cleanToday.slice(0, 7);
    const daysElapsed = isCurrentMonth
      ? Math.max(1, Math.min(daysInMonth, Number(cleanToday.slice(8, 10)) || daysInMonth))
      : daysInMonth;
    monthBucketCount = daysElapsed;
    avgDivisor = daysElapsed;
    avgSubtitle = isCurrentMonth ? `已累積 ${daysElapsed} 天` : `共 ${daysElapsed} 天`;
  }

  const hasBaseline = prevExpense > 0;
  const deltaAmount = totalExpense - prevExpense;
  const deltaPct = hasBaseline ? Math.round((deltaAmount / prevExpense) * 100) : null;
  const balance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Math.round((balance / totalIncome) * 100) : null;

  // Multi-dimension breakdown (with per-item period-over-period delta)
  const prevDimGroups = new Map();
  let prevScopedTotal = 0;
  for (const tx of prevList) {
    if (!tx) continue;
    if ((tx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense) !== safeType) continue;
    const amt = Math.max(0, Math.round(Number(tx.amount) || 0));
    const key = resolveAnalyticsDimKey(tx, safeDim);
    prevDimGroups.set(key, (prevDimGroups.get(key) || 0) + amt);
    prevScopedTotal += amt;
  }
  const hasScopedBaseline = prevScopedTotal > 0;

  const dimGroups = new Map();
  for (const tx of scopedList) {
    const key = resolveAnalyticsDimKey(tx, safeDim);
    const cur = dimGroups.get(key) || { key, amount: 0, count: 0 };
    cur.amount += tx.amount;
    cur.count += 1;
    dimGroups.set(key, cur);
  }
  const breakdown = Array.from(dimGroups.values())
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount || b.count - a.count)
    .map((item) => {
      const prevAmount = prevDimGroups.get(item.key) || 0;
      const deltaAmount = item.amount - prevAmount;
      const deltaPct = prevAmount > 0 ? Math.round((deltaAmount / prevAmount) * 100) : null;
      return {
        key: item.key,
        category: item.key,
        amount: item.amount,
        count: item.count,
        percentage: scopedTotal > 0 ? Math.round((item.amount / scopedTotal) * 1000) / 10 : 0,
        prevAmount,
        deltaAmount,
        deltaPct,
      };
    });

  let topIncrease = null;
  if (hasScopedBaseline) {
    for (const item of breakdown) {
      if (item.deltaAmount <= 0) continue;
      if (!topIncrease || item.deltaAmount > topIncrease.deltaAmount) {
        topIncrease = {
          key: item.key,
          deltaAmount: item.deltaAmount,
          deltaPct: item.deltaPct,
          amount: item.amount,
        };
      }
    }
  }

  // Time buckets (12 months in year mode; elapsed days in month mode; auto day/month in custom mode)
  const bucketTotals = new Map();
  for (const tx of scopedList) {
    const dateStr = String(tx.date || '');
    const key = granularity === 'month' ? dateStr.slice(0, 7) : dateStr.slice(0, 10);
    if (!key) continue;
    const cur = bucketTotals.get(key) || { total: 0, count: 0 };
    cur.total += tx.amount;
    cur.count += 1;
    bucketTotals.set(key, cur);
  }

  const buckets = [];
  if (safeScope === 'year') {
    for (let m = 1; m <= 12; m++) {
      const key = `${cleanYear}-${String(m).padStart(2, '0')}`;
      const agg = bucketTotals.get(key) || { total: 0, count: 0 };
      buckets.push({
        key,
        num: m,
        tick: String(m),
        shortLabel: `${m}月`,
        fullLabel: `${cleanYear}年 ${m}月`,
        total: agg.total,
        count: agg.count,
      });
    }
  } else if (safeScope === 'custom' && granularity === 'month') {
    const multiYear = customRange.years.length > 1;
    const [sy, sm] = customRange.startDate.slice(0, 7).split('-').map(Number);
    const [ey, em] = customRange.endDate.slice(0, 7).split('-').map(Number);
    let cy = sy;
    let cm = sm;
    let idx = 0;
    while (cy < ey || (cy === ey && cm <= em)) {
      const key = `${cy}-${String(cm).padStart(2, '0')}`;
      const agg = bucketTotals.get(key) || { total: 0, count: 0 };
      const tickLabel = multiYear ? `${String(cy).slice(2)}/${cm}` : `${cm}月`;
      buckets.push({
        key,
        num: idx + 1,
        tick: tickLabel,
        shortLabel: tickLabel,
        fullLabel: `${cy}年 ${cm}月`,
        total: agg.total,
        count: agg.count,
      });
      cm += 1;
      if (cm > 12) {
        cm = 1;
        cy += 1;
      }
      idx += 1;
    }
  } else if (safeScope === 'custom') {
    const tickStep = Math.max(1, Math.ceil(customRange.dayCount / 6));
    for (let i = 0; i < customRange.dayCount; i += 1) {
      const key = shiftIsoDate(customRange.startDate, i);
      const mNum = Number(key.slice(5, 7));
      const dNum = Number(key.slice(8, 10));
      const agg = bucketTotals.get(key) || { total: 0, count: 0 };
      const isEdge = i === 0 || i === customRange.dayCount - 1;
      buckets.push({
        key,
        num: dNum,
        tick: isEdge || i % tickStep === 0 ? `${mNum}/${dNum}` : '',
        shortLabel: `${mNum}/${dNum}`,
        fullLabel: `${mNum}月${dNum}日`,
        total: agg.total,
        count: agg.count,
      });
    }
  } else {
    const mNum = Number(cleanMonth.slice(5, 7));
    for (let d = 1; d <= monthBucketCount; d++) {
      const key = `${cleanMonth}-${String(d).padStart(2, '0')}`;
      const agg = bucketTotals.get(key) || { total: 0, count: 0 };
      buckets.push({
        key,
        num: d,
        tick: d === 1 || d % 5 === 0 ? String(d) : '',
        shortLabel: `${mNum}/${d}`,
        fullLabel: `${mNum}月${d}日`,
        total: agg.total,
        count: agg.count,
      });
    }
  }

  let maxTotal = 0;
  let peakBucket = null;
  let sumBuckets = 0;
  for (const b of buckets) {
    sumBuckets += b.total;
    if (b.total > maxTotal) {
      maxTotal = b.total;
      peakBucket = b;
    }
  }
  const avgBucketTotal = buckets.length > 0 ? Math.round(sumBuckets / buckets.length) : 0;

  // Top 5 merchants / sources (filtered by selectedDimKey when set)
  const merchantGroups = new Map();
  const merchantSource = cleanSelectedDimKey
    ? scopedList.filter((tx) => resolveAnalyticsDimKey(tx, safeDim) === cleanSelectedDimKey)
    : scopedList;
  for (const tx of merchantSource) {
    const name = resolveAnalyticsMerchant(tx);
    const cat = String(tx.category || '').trim() || '固定與其他';
    let entry = merchantGroups.get(name);
    if (!entry) {
      entry = {
        name,
        isUnnamed: name === ANALYTICS_UNNAMED_MERCHANT,
        total: 0,
        count: 0,
        catCounts: new Map(),
      };
      merchantGroups.set(name, entry);
    }
    entry.total += tx.amount;
    entry.count += 1;
    entry.catCounts.set(cat, (entry.catCounts.get(cat) || 0) + 1);
  }
  const topMerchants = Array.from(merchantGroups.values())
    .sort((a, b) => b.total - a.total || b.count - a.count)
    .slice(0, 5)
    .map((m) => {
      let primaryCategory = '固定與其他';
      let bestCount = -1;
      for (const [cat, cnt] of m.catCounts.entries()) {
        if (cnt > bestCount) {
          bestCount = cnt;
          primaryCategory = cat;
        }
      }
      return {
        name: m.name,
        isUnnamed: m.isUnnamed,
        total: m.total,
        count: m.count,
        category: primaryCategory,
      };
    });

  const tagGroups = new Map();
  for (const tx of scopedList) {
    const tags = extractNoteTags(tx.note);
    for (const tag of tags) {
      const cur = tagGroups.get(tag) || { tag, count: 0, total: 0 };
      cur.count += 1;
      cur.total += tx.amount;
      tagGroups.set(tag, cur);
    }
  }
  const tagSummary = Array.from(tagGroups.values())
    .sort((a, b) => b.total - a.total || b.count - a.count)
    .map((t) => ({
      ...t,
      percentage: scopedTotal > 0 ? Math.round((t.total / scopedTotal) * 1000) / 10 : 0,
    }));

  return {
    scope: safeScope,
    periodKey,
    customRange,
    txType: safeType,
    dimension: safeDim,
    selectedDimKey: cleanSelectedDimKey,
    totalCount: list.length,
    scopedCount: scopedList.length,
    totalExpense,
    totalIncome,
    balance,
    scopedTotal,
    kpi: {
      avgExpense: Math.round(totalExpense / avgDivisor),
      avgSubtitle,
      comparison: {
        hasBaseline,
        prevExpense,
        deltaAmount,
        deltaPct,
      },
      hasScopedBaseline,
      topIncrease,
      savingsRate,
    },
    breakdown,
    timeSeries: {
      granularity,
      buckets,
      avgTotal: avgBucketTotal,
      maxTotal,
      peakKey: peakBucket ? peakBucket.key : null,
    },
    topMerchants,
    tagSummary,
  };
}

/**
 * 依分析圖表目前選取的維度、時間桶或店家過濾明細清單。
 */
export function filterAnalyticsTransactions(
  transactions = [],
  {
    scope = 'month',
    txType = TX_TYPE.expense,
    dimension = 'category',
    selectedDimKey = null,
    selectedBucket = null,
    selectedMerchant = null,
    selectedTag = null,
  } = {},
) {
  const list = Array.isArray(transactions) ? transactions : [];
  const hasFilter = Boolean(selectedDimKey || selectedBucket || selectedMerchant || selectedTag);
  if (!hasFilter) return list.slice();

  const safeType = txType === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
  return list.filter((tx) => {
    if (!tx) return false;
    const type = tx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    if (type !== safeType) return false;
    if (selectedDimKey && resolveAnalyticsDimKey(tx, dimension) !== selectedDimKey) {
      return false;
    }
    if (selectedBucket) {
      const dateStr = String(tx.date || '');
      const isMonthBucket = selectedBucket.length === 7;
      const matchesBucket = isMonthBucket
        ? dateStr.slice(0, 7) === selectedBucket
        : dateStr.slice(0, 10) === selectedBucket;
      if (!matchesBucket) return false;
    }
    if (selectedMerchant && resolveAnalyticsMerchant(tx) !== selectedMerchant) {
      return false;
    }
    if (selectedTag && !extractNoteTags(tx.note).includes(selectedTag)) {
      return false;
    }
    return true;
  });
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function triggerTransientClass(el, className, durationMs = 340) {
  if (!el || prefersReducedMotion()) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  window.setTimeout(() => el.classList.remove(className), durationMs);
}

/**
 * 計算 Bottom Sheet 向下拖曳關閉仲裁狀態：
 * 支援頂部把手立即拖曳，或於內部捲動位於頂端時自表身任一處向下滑動關閉（水平滑動／內部捲動互不衝突）。
 */
const SHEET_DISMISS_AXIS_SLOPE = 1.15;
const SHEET_DISMISS_MAX_SCROLL_TOP = 1;

export function computeSheetDismissState({
  dy = 0,
  dx = 0,
  vy = 0,
  fromGrab = false,
  scrollTop = 0,
  dragging = false,
} = {}) {
  const numDy = Number(dy) || 0;
  const numDx = Number(dx) || 0;
  const numVy = Number(vy) || 0;
  const numScrollTop = Math.max(0, Number(scrollTop) || 0);
  const startThreshold = fromGrab ? 0 : 10;
  const makeDragResult = (rawDragY) => {
    const dragY = Math.max(0, rawDragY);
    const shouldDismiss = dragY > 85 || (dragY > 36 && numVy >= 0.45);
    return { action: 'drag', dragY, shouldDismiss };
  };

  if (dragging || fromGrab) {
    return makeDragResult(numDy - startThreshold);
  }
  if (Math.abs(numDx) > 10 && Math.abs(numDx) >= Math.abs(numDy)) {
    return { action: 'lockout', dragY: 0, shouldDismiss: false };
  }
  if (numDy < -6 && Math.abs(numDy) > Math.abs(numDx)) {
    return { action: 'lockout', dragY: 0, shouldDismiss: false };
  }
  if (numScrollTop > SHEET_DISMISS_MAX_SCROLL_TOP) {
    return { action: 'ignore', dragY: 0, shouldDismiss: false };
  }
  if (numDy >= startThreshold && numDy > Math.abs(numDx) * SHEET_DISMISS_AXIS_SLOPE) {
    return makeDragResult(numDy - startThreshold);
  }

  return { action: 'pending', dragY: 0, shouldDismiss: false };
}

export function shouldPreventSheetPullTouchMove({
  active = false,
  lockedOut = false,
  dragging = false,
  dy = 0,
  dx = 0,
  scrollTop = 0,
} = {}) {
  if (dragging) return true;
  if (!active || lockedOut) return false;
  if ((Number(scrollTop) || 0) > SHEET_DISMISS_MAX_SCROLL_TOP) return false;
  const numDy = Number(dy) || 0;
  const numDx = Number(dx) || 0;
  return numDy > 6 && numDy > Math.abs(numDx) * SHEET_DISMISS_AXIS_SLOPE;
}

function findVerticalScrollTop(target, rootEl) {
  let node = target;
  while (node && node !== rootEl) {
    if (
      typeof node.scrollHeight === 'number' &&
      typeof node.clientHeight === 'number' &&
      node.scrollHeight > node.clientHeight + 1
    ) {
      const ov =
        typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
          ? window.getComputedStyle(node).overflowY
          : '';
      if (ov === 'auto' || ov === 'scroll') {
        return node.scrollTop || 0;
      }
    }
    node = node.parentElement;
  }
  return rootEl && rootEl.scrollHeight > rootEl.clientHeight + 1 ? rootEl.scrollTop || 0 : 0;
}

function attachSheetDrag(
  grabEl,
  panelEl,
  onDismiss,
  onProgress = null,
  { fullPanel = false, ignoreSelector = '' } = {},
) {
  if (!grabEl || !panelEl) return;
  const triggerEl = fullPanel ? panelEl : grabEl;
  let startX = 0;
  let startY = 0;
  let lastY = 0;
  let lastTime = 0;
  let vy = 0;
  let rawDy = 0;
  let dragY = 0;
  let fromGrab = false;
  let active = false;
  let lockedOut = false;
  let dragging = false;
  let suppressClick = false;
  let suppressTimer = null;

  const capturePointer = (pointerId) => {
    if (typeof triggerEl.setPointerCapture !== 'function') return;
    try {
      triggerEl.setPointerCapture(pointerId);
    } catch {
      // 測試或部分瀏覽器不支援 pointer capture 時安全忽略
    }
  };

  triggerEl.addEventListener(
    'click',
    (e) => {
      if (!suppressClick) return;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );

  triggerEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('.segmented')) return;
    if (ignoreSelector && e.target.closest(ignoreSelector)) return;
    fromGrab = Boolean(grabEl.contains(e.target));
    if (fromGrab && e.target.closest('button')) return;
    if (!fullPanel && !fromGrab) return;
    if (!fromGrab && findVerticalScrollTop(e.target, panelEl) > 1) return;

    if (suppressTimer) {
      window.clearTimeout(suppressTimer);
      suppressTimer = null;
    }
    suppressClick = false;
    startX = e.clientX;
    startY = e.clientY;
    lastY = e.clientY;
    lastTime = performance.now();
    vy = 0;
    rawDy = 0;
    dragY = 0;
    active = true;
    lockedOut = false;
    dragging = false;

    if (fromGrab) {
      dragging = true;
      panelEl.style.transition = 'none';
      capturePointer(e.pointerId);
    }
  });

  triggerEl.addEventListener('pointermove', (e) => {
    if (!active || lockedOut) return;
    const curDx = e.clientX - startX;
    const curDy = e.clientY - startY;
    const now = performance.now();
    const dt = Math.max(1, now - lastTime);
    vy = (e.clientY - lastY) / dt;
    lastY = e.clientY;
    lastTime = now;

    const scrollTop = dragging || fromGrab ? 0 : findVerticalScrollTop(e.target, panelEl);
    const verdict = computeSheetDismissState({
      dy: curDy,
      dx: curDx,
      vy,
      fromGrab,
      scrollTop,
      dragging,
    });

    if (verdict.action === 'lockout') {
      lockedOut = true;
      active = false;
      return;
    }
    if (verdict.action !== 'drag') return;

    if (!dragging) {
      dragging = true;
      suppressClick = true;
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      panelEl.style.transition = 'none';
      capturePointer(e.pointerId);
    }

    rawDy = curDy;
    dragY = verdict.dragY;
    panelEl.style.transform = `translateY(${dragY}px)`;
    if (onProgress) {
      onProgress(Math.min(1, dragY / 260));
    }
  });

  if (fullPanel) {
    triggerEl.addEventListener(
      'touchmove',
      (e) => {
        if (!e.cancelable) return;
        const touch = e.touches && e.touches[0];
        const scrollTop =
          dragging || fromGrab ? 0 : findVerticalScrollTop(e.target, panelEl);
        if (
          shouldPreventSheetPullTouchMove({
            active,
            lockedOut,
            dragging,
            dy: touch ? touch.clientY - startY : rawDy,
            dx: touch ? touch.clientX - startX : 0,
            scrollTop,
          })
        ) {
          e.preventDefault();
        }
      },
      { passive: false },
    );
  }

  const finish = () => {
    if (!active) return;
    active = false;
    panelEl.style.transition = '';
    const wasDragging = dragging;
    dragging = false;

    if (wasDragging && suppressClick) {
      suppressTimer = window.setTimeout(() => {
        suppressClick = false;
        suppressTimer = null;
      }, 120);
    }

    if (!wasDragging) return;

    const effectiveVy = performance.now() - lastTime > 90 ? 0 : vy;
    const finalState = computeSheetDismissState({
      dy: rawDy,
      vy: effectiveVy,
      fromGrab,
      dragging: true,
    });
    if (finalState.shouldDismiss) {
      if (onProgress) onProgress(null);
      onDismiss();
    } else {
      panelEl.style.transform = '';
      if (onProgress) onProgress(null);
    }
  };

  triggerEl.addEventListener('pointerup', finish);
  triggerEl.addEventListener('pointercancel', finish);
}

const NOTE_TAG_REGEX = /#([^\s#.,;:!?，。；：！？、()（）[\]{}]+)/g;
const DEFAULT_QUICK_TAGS = ['#報帳', '#旅遊', '#聚餐'];

/**
 * 從備註文字解析出所有 `#標籤`（去重保序，支援中英數、底線與連字號）。
 */
export function extractNoteTags(note) {
  if (typeof note !== 'string' || !note.includes('#')) return [];
  const seen = new Set();
  const tags = [];
  NOTE_TAG_REGEX.lastIndex = 0;
  let match;
  while ((match = NOTE_TAG_REGEX.exec(note)) !== null) {
    const raw = String(match[1] || '').trim();
    if (!raw) continue;
    const tag = `#${raw}`;
    if (seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag);
  }
  return tags;
}

/**
 * 移除備註文字中的 `#標籤`（供純文字顯示去重使用，不修改原始資料）。
 */
export function stripNoteTags(note) {
  if (typeof note !== 'string' || !note) return '';
  if (!note.includes('#')) return note.trim();
  const lines = note.split('\n').map((line) =>
    line
      .replace(NOTE_TAG_REGEX, '')
      .replace(/[ \t]{2,}/g, ' ')
      .trim(),
  );
  return lines.filter((line) => line.length > 0).join('\n');
}

/**
 * 在備註文字中切換指定 `#標籤`（不存在則尾端追加，已存在則移除）。
 */
export function toggleNoteTag(note, rawTag) {
  const cleanTag = String(rawTag || '').trim().replace(/^#*/, '');
  if (!cleanTag) return String(note || '');
  const tag = `#${cleanTag}`;
  const current = String(note || '');
  const existing = extractNoteTags(current);
  if (existing.includes(tag)) {
    const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return current
      .replace(new RegExp(`(^|\\s)${escaped}(?=\\s|$)`, 'g'), '$1')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n[ \t]+/g, '\n')
      .trim();
  }
  const trimmed = current.trimEnd();
  return trimmed ? `${trimmed} ${tag}` : tag;
}

/**
 * 彙整交易清單內所有備註 `#標籤` 的筆數與收支金額。
 */
export function collectNoteTagsSummary(transactions = []) {
  const map = new Map();
  for (const tx of Array.isArray(transactions) ? transactions : []) {
    if (!tx) continue;
    const tags = extractNoteTags(tx.note);
    if (tags.length === 0) continue;
    const amt = Math.max(0, Math.round(Number(tx.amount) || 0));
    const isIncome = tx.type === TX_TYPE.income;
    const txDate = String(tx.date || '');
    for (const tag of tags) {
      const cur = map.get(tag) || {
        tag,
        count: 0,
        totalExpense: 0,
        totalIncome: 0,
        lastDate: '',
      };
      cur.count += 1;
      if (isIncome) cur.totalIncome += amt;
      else cur.totalExpense += amt;
      if (txDate > cur.lastDate) cur.lastDate = txDate;
      map.set(tag, cur);
    }
  }
  return Array.from(map.values()).sort(
    (a, b) =>
      b.count - a.count ||
      b.totalExpense + b.totalIncome - (a.totalExpense + a.totalIncome) ||
      b.lastDate.localeCompare(a.lastDate),
  );
}

export const MAX_CREATE_BATCH_SIZE = 50;
export const MAX_MUTATION_BATCH_SIZE = 50;

/**
 * 排序同步佇列供抽屜檢視：failed 項目優先，同狀態依交易日期與建立時間降冪。
 */
export function sortSyncQueueForDisplay(queue) {
  if (!Array.isArray(queue)) return [];
  return [...queue].sort((a, b) => {
    const aFailed = a?.syncStatus === SYNC_STATUS.failed ? 0 : 1;
    const bFailed = b?.syncStatus === SYNC_STATUS.failed ? 0 : 1;
    if (aFailed !== bFailed) return aFailed - bFailed;
    const dateCmp = String(b?.date || '').localeCompare(String(a?.date || ''));
    if (dateCmp !== 0) return dateCmp;
    return String(b?.createdAt || '').localeCompare(String(a?.createdAt || ''));
  });
}

export const MAX_QUICK_TEMPLATES = 12;

/**
 * 清理並正規化常用消費一鍵範本（上限 12 筆，金額為非負整數）。
 */
export function sanitizeQuickTemplates(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const result = [];
  for (const raw of list) {
    if (!isPlainObject(raw)) continue;
    const category = typeof raw.category === 'string' ? raw.category.trim().slice(0, 40) : '';
    const merchant = typeof raw.merchant === 'string' ? raw.merchant.trim().slice(0, 60) : '';
    const note = typeof raw.note === 'string' ? raw.note.trim().slice(0, 200) : '';
    const fallbackName = merchant || note.split('\n')[0] || category;
    const name = (typeof raw.name === 'string' ? raw.name.trim() : '') || fallbackName;
    if (!name || !category) continue;
    const idRaw = typeof raw.id === 'string' ? raw.id.trim().slice(0, 80) : '';
    const id = idRaw || `tpl_${result.length}_${Date.now().toString(36)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const type = raw.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    const ledger = raw.ledger ? normalizeLedgerName(raw.ledger) : MASTER_LEDGER_NAME;
    const paymentMethod =
      typeof raw.paymentMethod === 'string' && raw.paymentMethod.trim()
        ? raw.paymentMethod.trim().slice(0, 40)
        : PAYMENT_METHODS[0];
    const amount = Math.max(0, Math.round(Number(raw.amount) || 0));
    result.push({
      id,
      name: name.slice(0, 40),
      type,
      ledger,
      category,
      paymentMethod,
      merchant,
      note,
      amount,
    });
    if (result.length >= MAX_QUICK_TEMPLATES) break;
  }
  return result;
}

/**
 * 依 7 個核心欄位（不含日期）比對目前編輯器內容是否已存在於常用範本清單。
 */
export function findMatchingQuickTemplate(templates, draft) {
  if (!Array.isArray(templates) || !isPlainObject(draft)) return null;
  const dType = draft.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
  const dLedger = draft.ledger ? normalizeLedgerName(draft.ledger) : MASTER_LEDGER_NAME;
  const dCategory = String(draft.category || '').trim();
  const dPayment = String(draft.paymentMethod || '').trim();
  const dMerchant = String(draft.merchant || '').trim();
  const dNote = String(draft.note || '').trim();
  const dAmount = Math.max(0, Math.round(Number(draft.amount) || 0));
  for (const tpl of templates) {
    if (!tpl) continue;
    const tType = tpl.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    const tLedger = tpl.ledger ? normalizeLedgerName(tpl.ledger) : MASTER_LEDGER_NAME;
    const tCategory = String(tpl.category || '').trim();
    const tPayment = String(tpl.paymentMethod || '').trim();
    const tMerchant = String(tpl.merchant || '').trim();
    const tNote = String(tpl.note || '').trim();
    const tAmount = Math.max(0, Math.round(Number(tpl.amount) || 0));
    if (
      tType === dType &&
      tLedger === dLedger &&
      tCategory === dCategory &&
      tPayment === dPayment &&
      tMerchant === dMerchant &&
      tNote === dNote &&
      tAmount === dAmount
    ) {
      return tpl;
    }
  }
  return null;
}

/**
 * 判斷新增模式關閉前是否帶有尚未儲存的草稿內容（供誤關復原防呆使用）。
 */
export function hasUnsavedCreateDraft({
  amount = 0,
  merchant = '',
  note = '',
  expression = '',
} = {}) {
  const numAmt = Math.max(0, Number(amount) || 0);
  if (numAmt > 0) return true;
  if (String(expression || '').trim().length > 0) return true;
  if (String(merchant || '').trim().length > 0) return true;
  if (String(note || '').trim().length > 0) return true;
  return false;
}

/**
 * 依既有交易建立今日的新增草稿（保留收支、帳本、分類、付款方式、店家、備註與金額）。
 */
export function buildDuplicateDraft(tx, todayIso = formatLocalDate(new Date())) {
  if (!tx) return null;
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? String(todayIso)
    : formatLocalDate(new Date());
  return {
    date: cleanToday,
    type: tx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense,
    ledger: tx.ledger ? normalizeLedgerName(tx.ledger) : MASTER_LEDGER_NAME,
    category: String(tx.category || '').trim() || EXPENSE_CATEGORIES[0],
    paymentMethod: String(tx.paymentMethod || '').trim() || PAYMENT_METHODS[0],
    merchant: String(tx.merchant || ''),
    note: String(tx.note || ''),
    amount: Math.max(0, Math.round(Number(tx.amount) || 0)),
  };
}

/**
 * 計算交易列左滑展開動作按鈕之位移（支援阻尼過拉膠囊變形，放手仍彈回展開態不靜默刪除）。
 */
export function computeSwipeRevealState({
  deltaX = 0,
  wasOpen = false,
  actionWidth = 92,
  velocityX = 0,
  overPullMax = 0,
}) {
  const width = Math.max(1, Number(actionWidth) || 92);
  const maxOver = Math.max(0, Number(overPullMax) || 0);
  const base = wasOpen ? -width : 0;
  const raw = base + (Number(deltaX) || 0);
  let offset;
  let stretch = 0;
  if (raw > 0) {
    offset = 0;
  } else if (raw < -width) {
    if (maxOver > 0) {
      const over = -raw - width;
      stretch = maxOver * (1 - Math.exp(-over / (maxOver * 1.6)));
      offset = -(width + stretch);
    } else {
      offset = -width;
    }
  } else {
    offset = raw;
  }
  const progress = Math.max(0, Math.min(1, -offset / width));
  const vx = Number(velocityX) || 0;
  let snappedOffset;
  if (vx <= -0.22 && offset <= -12) {
    snappedOffset = -width;
  } else if (vx >= 0.22 && offset > -width + 12) {
    snappedOffset = 0;
  } else {
    snappedOffset = offset <= -Math.round(width * 0.48) ? -width : 0;
  }
  return {
    offset,
    snappedOffset,
    isOpen: snappedOffset < 0,
    progress,
    stretch,
  };
}

function applySwipeVisualVars(wrapEl, progress, stretch = 0, offset = 0) {
  const s = Math.max(0, Number(stretch) || 0);
  const openW = Math.max(0, Math.abs(Number(offset) || 0));
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // 右側刪除圓：0..44px 內率先彈出，全程不與左側卡片重疊
  const delT = clamp01(openW / 44);
  const delScale = 0.25 + 0.75 * delT;
  const delOpacity = clamp01((openW - 6) / 18);
  const delLabelO = clamp01((openW - 32) / 18);

  // 左側複製圓：展開超過 48px 後才從右側滑出並縮放成形，避免半滑時被硬邊裁切
  const copyT = clamp01((openW - 48) / 54);
  const copyBaseScale = 0.25 + 0.75 * copyT;
  const copyScale = s > 0 ? Math.max(0.72, copyBaseScale - s / 160) : copyBaseScale;
  const copyTx = (1 - copyT) * 28;
  const copyOpacity = clamp01((openW - 48) / 20);
  const copyLabelO = clamp01((openW - 76) / 20);

  wrapEl.style.setProperty('--swipe-stretch', `${s.toFixed(1)}px`);
  wrapEl.style.setProperty('--swipe-del-s', delScale.toFixed(3));
  wrapEl.style.setProperty('--swipe-del-o', delOpacity.toFixed(3));
  wrapEl.style.setProperty('--swipe-del-lo', delLabelO.toFixed(3));
  wrapEl.style.setProperty('--swipe-copy-s', copyScale.toFixed(3));
  wrapEl.style.setProperty('--swipe-copy-tx', `${copyTx.toFixed(1)}px`);
  wrapEl.style.setProperty('--swipe-copy-o', copyOpacity.toFixed(3));
  wrapEl.style.setProperty('--swipe-copy-lo', copyLabelO.toFixed(3));
}

function closeAllOpenSwipeRows(exceptWrap = null) {
  if (typeof document === 'undefined') return;
  for (const wrap of document.querySelectorAll('.tx-swipe-wrap.is-open, .tx-swipe-wrap.is-swiping')) {
    if (exceptWrap && wrap === exceptWrap) continue;
    wrap.classList.remove('is-open', 'is-swiping');
    applySwipeVisualVars(wrap, 0, 0, 0);
    const fg = wrap.querySelector('.tx-row-fg');
    if (fg) fg.style.transform = 'translate3d(0, 0, 0)';
  }
}

function bindSwipeRow(wrapEl, fgEl) {
  const ACTION_WIDTH = 102;
  const OVER_PULL_MAX = 44;
  let startX = 0;
  let startY = 0;
  let lockX = 0;
  let lastX = 0;
  let prevX = 0;
  let lastTime = 0;
  let prevTime = 0;
  let activePointerId = null;
  let activeTouchId = null;
  let hasCapture = false;
  let currentX = 0;
  let wasOpen = false;
  let dragging = false;
  let lockedVertical = false;
  let moved = false;

  const releaseCapture = () => {
    if (hasCapture && activePointerId !== null && typeof fgEl.releasePointerCapture === 'function') {
      try {
        fgEl.releasePointerCapture(activePointerId);
      } catch {
        // 安全忽略
      }
    }
    hasCapture = false;
    activePointerId = null;
  };

  const beginGesture = (x, y) => {
    startX = x;
    startY = y;
    lockX = x;
    lastX = x;
    prevX = x;
    lastTime = performance.now();
    prevTime = lastTime;
    wasOpen = wrapEl.classList.contains('is-open');
    currentX = wasOpen ? -ACTION_WIDTH : 0;
    dragging = true;
    lockedVertical = false;
    moved = false;
  };

  const updateGesture = (x, y, onLock = null) => {
    const dx = x - startX;
    const dy = y - startY;
    if (!moved) {
      // 只有明顯直向滑動才放手給垂直捲動，容忍單手拇指弧形左滑
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        lockedVertical = true;
        dragging = false;
        activePointerId = null;
        activeTouchId = null;
        return false;
      }
      if (!wasOpen && dx > 10 && Math.abs(dx) > Math.abs(dy)) {
        lockedVertical = true;
        dragging = false;
        activePointerId = null;
        activeTouchId = null;
        return false;
      }
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy) * 0.85) return false;
      if (!wasOpen && dx >= 0) return false;
      moved = true;
      lockX = x;
      lastX = x;
      prevX = x;
      lastTime = performance.now();
      prevTime = lastTime;
      wrapEl.classList.add('is-swiping');
      fgEl.classList.add('is-dragging');
      closeAllOpenSwipeRows(wrapEl);
      if (typeof onLock === 'function') onLock();
    }

    const now = performance.now();
    prevX = lastX;
    prevTime = lastTime;
    lastX = x;
    lastTime = now;

    // 從鎖定瞬間起算位移，避免跨越門檻時突然跳動
    const dragDx = x - lockX;
    const reveal = computeSwipeRevealState({
      deltaX: dragDx,
      wasOpen,
      actionWidth: ACTION_WIDTH,
      overPullMax: OVER_PULL_MAX,
    });
    currentX = reveal.offset;
    fgEl.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;
    applySwipeVisualVars(wrapEl, reveal.progress, reveal.stretch, currentX);
    return true;
  };

  const finishGesture = () => {
    if (!dragging) return;
    dragging = false;
    activeTouchId = null;
    releaseCapture();
    wrapEl.classList.remove('is-swiping');
    fgEl.classList.remove('is-dragging');
    if (!moved) return;

    fgEl.dataset.justSwiped = '1';
    window.setTimeout(() => {
      delete fgEl.dataset.justSwiped;
    }, 80);

    const dt = Math.max(1, lastTime - prevTime);
    const velocityX = (lastX - prevX) / dt;
    const base = wasOpen ? -ACTION_WIDTH : 0;
    const { snappedOffset, isOpen } = computeSwipeRevealState({
      deltaX: currentX - base,
      wasOpen,
      actionWidth: ACTION_WIDTH,
      velocityX,
      overPullMax: OVER_PULL_MAX,
    });
    wrapEl.classList.toggle('is-open', isOpen);
    applySwipeVisualVars(wrapEl, isOpen ? 1 : 0, 0, isOpen ? snappedOffset : 0);
    fgEl.style.transform = isOpen ? `translate3d(${snappedOffset}px, 0, 0)` : 'translate3d(0, 0, 0)';
  };

  // iOS Safari 觸控專用路徑：同步在 touchmove 呼叫 preventDefault() 防止 pan-y 搶走手勢
  const findTouch = (touchList, id) => {
    if (!touchList) return null;
    for (let i = 0; i < touchList.length; i += 1) {
      if (touchList[i].identifier === id) return touchList[i];
    }
    return null;
  };

  fgEl.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      activeTouchId = t.identifier;
      beginGesture(t.clientX, t.clientY);
    },
    { passive: true },
  );

  fgEl.addEventListener(
    'touchmove',
    (e) => {
      if (!dragging || lockedVertical || activeTouchId === null) return;
      const t = findTouch(e.touches, activeTouchId);
      if (!t) return;
      const isHorizontal = updateGesture(t.clientX, t.clientY);
      if (isHorizontal) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { passive: false },
  );

  fgEl.addEventListener('touchend', finishGesture);
  fgEl.addEventListener('touchcancel', finishGesture);

  // 滑鼠／觸控筆路徑（略過 touch，避免與 Touch Events 重複觸發）
  fgEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerId = e.pointerId;
    hasCapture = false;
    beginGesture(e.clientX, e.clientY);
  });

  fgEl.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (!dragging || lockedVertical) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    const isHorizontal = updateGesture(e.clientX, e.clientY, () => {
      if (typeof fgEl.setPointerCapture === 'function') {
        try {
          fgEl.setPointerCapture(e.pointerId);
          hasCapture = true;
        } catch {
          hasCapture = false;
        }
      }
    });
    if (isHorizontal) e.stopPropagation();
  });

  fgEl.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch') return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    finishGesture();
  });
  fgEl.addEventListener('pointercancel', (e) => {
    if (e.pointerType === 'touch') return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    finishGesture();
  });
  fgEl.addEventListener('lostpointercapture', (e) => {
    if (e.pointerType === 'touch') return;
    finishGesture();
  });
}

function renderDonutSvg(
  svgEl,
  breakdown,
  totalAmount,
  selectedKey,
  onToggleKey,
  resolveColor = null,
) {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  svgEl.replaceChildren();

  if (!breakdown.length || totalAmount <= 0) {
    const emptyCircle = document.createElementNS(SVG_NS, 'circle');
    emptyCircle.setAttribute('cx', '94');
    emptyCircle.setAttribute('cy', '94');
    emptyCircle.setAttribute('r', String(radius));
    emptyCircle.setAttribute('fill', 'none');
    emptyCircle.setAttribute('stroke', 'var(--bg-tertiary)');
    emptyCircle.setAttribute('stroke-width', '24');
    svgEl.appendChild(emptyCircle);
    return;
  }

  let offset = 0;
  breakdown.forEach((item, idx) => {
    const itemKey = item.key ?? item.category;
    const color =
      typeof resolveColor === 'function' ? resolveColor(item, idx) : getCategoryVisual(itemKey).color;
    const segLen = (item.amount / totalAmount) * circumference;
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', '94');
    circle.setAttribute('cy', '94');
    circle.setAttribute('r', String(radius));
    circle.setAttribute('stroke', color);
    circle.setAttribute('stroke-dasharray', `${Math.max(2, segLen - 2)} ${circumference}`);
    circle.setAttribute('stroke-dashoffset', String(-offset));
    const selected = selectedKey === itemKey;
    const dimmed = Boolean(selectedKey && !selected);
    circle.setAttribute(
      'class',
      `donut-seg${selected ? ' is-selected' : ''}${dimmed ? ' is-dimmed' : ''}`,
    );
    circle.addEventListener('click', () => onToggleKey(itemKey));
    svgEl.appendChild(circle);
    offset += segLen;
  });
}

function initServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    return { checkForUpdate: async () => ({ updated: false, unsupported: true }) };
  }

  const hadController = Boolean(navigator.serviceWorker.controller);
  let swReloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || swReloading) return;
    swReloading = true;
    window.location.reload();
  });

  function activateWaiting(reg) {
    if (reg?.waiting) {
      reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      return true;
    }
    return false;
  }

  function wireRegistration(reg) {
    if (!reg) return reg;
    activateWaiting(reg);
    reg.addEventListener('updatefound', () => {
      const installing = reg.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && navigator.serviceWorker.controller) {
          activateWaiting(reg);
        }
      });
    });
    return reg;
  }

  let regPromise = null;
  function ensureRegistered() {
    if (!regPromise) {
      regPromise = navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then((reg) => {
          wireRegistration(reg);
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

  async function checkForUpdate() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { updated: false, offline: true };
    }
    try {
      const reg = await ensureRegistered();
      if (!reg) return { updated: false, offline: true };
      await reg.update();
      const hasNew = Boolean(reg.installing || activateWaiting(reg));
      return { updated: hasNew };
    } catch {
      return { updated: false, offline: true };
    }
  }

  return { checkForUpdate };
}

/**
 * 建立跨平台 App Store 凸透鏡水滴光學渲染器（WebGL1 為主，無 WebGL 時自動切換 2D Canvas）。
 */
function createDropletLensRenderer({
  glassTabsEl,
  lensCanvasEl,
  tabBtns,
  tabInners,
  badgeEl,
}) {
  if (!glassTabsEl || !lensCanvasEl) return null;

  let activeCanvas = lensCanvasEl;
  const srcCanvas = document.createElement('canvas');
  let srcTrackW = 0;
  let srcTrackH = 58;
  let srcDpr = 2;
  let srcBadgeSig = '';
  let srcThemeSig = '';
  let srcImgDataCache = null;

  const isDarkTheme = () =>
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  const getPalette = () => {
    const dark = isDarkTheme();
    const cssActiveFg =
      typeof window.getComputedStyle === 'function'
        ? window.getComputedStyle(glassTabsEl).getPropertyValue('--tab-active-fg').trim()
        : '';
    return dark
      ? {
          themeKey: 'dark',
          activeFg: cssActiveFg || '#32ADE6',
          badgeBg: '#FF9F0A',
          trackFill: [0.11, 0.11, 0.125, 0.50],
          trackTopRim: [0.92, 0.96, 1.0],
          trackBotRim: [0.65, 0.72, 0.84],
        }
      : {
          themeKey: 'light',
          activeFg: cssActiveFg || '#0051D5',
          badgeBg: '#EA580C',
          trackFill: [1.0, 1.0, 1.0, 0.44],
          trackTopRim: [0.98, 0.99, 1.0],
          trackBotRim: [0.22, 0.28, 0.56],
        };
  };

  function swapToFresh2DCanvas() {
    const fresh = activeCanvas.cloneNode(false);
    if (activeCanvas.parentNode) {
      activeCanvas.parentNode.replaceChild(fresh, activeCanvas);
    }
    activeCanvas = fresh;
    return { mode: '2d', ctx2d: activeCanvas.getContext('2d') };
  }

  function initLensContext() {
    const gl = activeCanvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    if (!gl) return { mode: '2d', ctx2d: activeCanvas.getContext('2d') };

    const vsSrc = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;
    const fsSrc = `
      precision highp float;
      varying vec2 v_uv;
      uniform sampler2D u_src;
      uniform vec2 u_lensSize;
      uniform vec2 u_trackSize;
      uniform vec2 u_center;
      uniform float u_swell;
      uniform vec4 u_trackFill;
      uniform vec3 u_trackTopRim;
      uniform vec3 u_trackBotRim;

      vec4 sampleSrc(vec2 trackPos) {
        vec2 uv = trackPos / u_trackSize;
        if (uv.x <= 0.001 || uv.x >= 0.999 || uv.y <= 0.001 || uv.y >= 0.999) {
          return vec4(0.0);
        }
        return texture2D(u_src, uv);
      }

      vec4 sampleTrack(vec2 trackPos) {
        float tr = u_trackSize.y * 0.5;
        float tSpine = max(0.0, u_trackSize.x * 0.5 - tr);
        vec2 tp = trackPos - u_trackSize * 0.5;
        vec2 tq = tp - vec2(clamp(tp.x, -tSpine, tSpine), 0.0);
        float tDist = length(tq);
        float fillMask = 1.0 - smoothstep(tr - 0.8, tr + 0.5, tDist);
        if (fillMask <= 0.001) return vec4(0.0);
        float rimMask = smoothstep(tr - 2.0, tr - 0.9, tDist) * (1.0 - smoothstep(tr - 0.3, tr + 0.5, tDist));
        float topHint = tp.y < 0.0 ? 0.44 : 0.28;
        vec3 rimCol = tp.y < 0.0 ? u_trackTopRim : u_trackBotRim;
        vec3 col = mix(u_trackFill.rgb, rimCol, rimMask * topHint * 1.45);
        float alpha = clamp(u_trackFill.a * fillMask + rimMask * topHint, 0.0, 0.85);
        return vec4(col, alpha);
      }

      void main() {
        vec2 p = (v_uv - 0.5) * u_lensSize;
        float radius = u_lensSize.y * 0.5;
        float halfSpine = max(0.0, u_lensSize.x * 0.5 - radius);
        vec2 q = p - vec2(clamp(p.x, -halfSpine, halfSpine), 0.0);
        float dist = length(q);
        float d = dist / max(1.0, radius);

        float inside = 1.0 - smoothstep(0.985, 1.005, d);
        if (inside <= 0.001) {
          gl_FragColor = vec4(0.0);
          return;
        }

        vec2 n = dist > 0.0001 ? q / dist : vec2(0.0);

        float zoom = 1.0 + u_swell * 0.16;
        vec2 baseSample = u_center + p / zoom;

        float capWeight = smoothstep(0.14, 0.72, abs(n.x));
        float bevelFan = pow(clamp((d - 0.34) / 0.66, 0.0, 1.0), 1.65) * capWeight * u_swell;

        float topBotWeight = smoothstep(0.42, 0.90, abs(n.y)) * (1.0 - capWeight * 0.85);
        float yNorm = clamp(abs(p.y) / max(1.0, radius), 0.0, 1.0);
        float bevelY = pow(clamp((yNorm - 0.36) / 0.64, 0.0, 1.0), 1.75) * topBotWeight * u_swell;

        vec2 posR = baseSample - n * (6.0 * bevelFan) + vec2(0.0, n.y * (7.5 * bevelY));
        vec2 posG = baseSample - n * (11.5 * bevelFan) + vec2(0.0, n.y * (10.5 * bevelY));
        vec2 posB = baseSample - n * (17.0 * bevelFan) + vec2(0.0, n.y * (13.5 * bevelY));

        float trackXRaw = u_center.x + p.x;
        float nearLeftEnd = 1.0 - smoothstep(14.0, 46.0, trackXRaw);
        float nearRightEnd = 1.0 - smoothstep(14.0, 46.0, u_trackSize.x - trackXRaw);
        float endCapZone = clamp(nearLeftEnd + nearRightEnd, 0.0, 1.0);

        float trackPinch = (2.2 + 3.2 * pow(d, 1.35)) * smoothstep(0.22, 0.78, d) * u_swell;
        vec2 midTrackDispR = -n * (5.0 * bevelFan) + vec2(0.0, n.y * trackPinch * (1.0 - capWeight * 0.55));
        vec2 midTrackDispG = -n * (9.5 * bevelFan) + vec2(0.0, n.y * trackPinch * (1.0 - capWeight * 0.55));
        vec2 midTrackDispB = -n * (14.0 * bevelFan) + vec2(0.0, n.y * trackPinch * (1.0 - capWeight * 0.55));

        vec2 endTrackDispR = n * max(0.0, trackPinch - 0.9);
        vec2 endTrackDispG = n * trackPinch;
        vec2 endTrackDispB = n * (trackPinch + 0.9);

        vec2 trackPosR = u_center + p + mix(midTrackDispR, endTrackDispR, endCapZone);
        vec2 trackPosG = u_center + p + mix(midTrackDispG, endTrackDispG, endCapZone);
        vec2 trackPosB = u_center + p + mix(midTrackDispB, endTrackDispB, endCapZone);

        vec4 tR = sampleTrack(trackPosR);
        vec4 tG = sampleTrack(trackPosG);
        vec4 tB = sampleTrack(trackPosB);
        vec3 trackRgb = vec3(tR.r * tR.a, tG.g * tG.a, tB.b * tB.a);
        float trackAlpha = clamp(max(tR.a, max(tG.a, tB.a)), 0.0, 1.0);

        vec4 sR = sampleSrc(posR);
        vec4 sG = sampleSrc(posG);
        vec4 sB = sampleSrc(posB);
        vec3 iconRgb = vec3(sR.r * sR.a, sG.g * sG.a, sB.b * sB.a);
        vec3 iconChanA = vec3(sR.a, sG.a, sB.a);
        float iconAlpha = clamp(max(sR.a, max(sG.a, sB.a)), 0.0, 1.0);

        float rimBand = smoothstep(0.935, 0.990, d) * inside * u_swell;
        float specAngle = 0.32 + 0.68 * pow(max(0.0, abs(n.y) * 0.85 + max(0.0, -n.x) * 0.35), 1.3);
        vec3 rimRgb = mix(vec3(0.55, 0.90, 1.0), vec3(1.0), smoothstep(0.96, 0.992, d)) * specAngle * rimBand * 0.42;
        float rimAlpha = rimBand * specAngle * 0.42;

        vec3 underRgb = trackRgb * (1.0 - iconChanA) + iconRgb;
        float underAlpha = clamp(iconAlpha + trackAlpha * (1.0 - iconAlpha), 0.0, 1.0);
        vec3 outRgb = underRgb + rimRgb * (1.0 - iconAlpha * 0.5);
        float outAlpha = clamp(max(underAlpha, rimAlpha), 0.0, 1.0) * inside;

        gl_FragColor = vec4(outRgb * inside, outAlpha);
      }
    `;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return swapToFresh2DCanvas();
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return swapToFresh2DCanvas();
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    return {
      mode: 'webgl',
      gl,
      prog,
      tex,
      uSrc: gl.getUniformLocation(prog, 'u_src'),
      uLensSize: gl.getUniformLocation(prog, 'u_lensSize'),
      uTrackSize: gl.getUniformLocation(prog, 'u_trackSize'),
      uCenter: gl.getUniformLocation(prog, 'u_center'),
      uSwell: gl.getUniformLocation(prog, 'u_swell'),
      uTrackFill: gl.getUniformLocation(prog, 'u_trackFill'),
      uTrackTopRim: gl.getUniformLocation(prog, 'u_trackTopRim'),
      uTrackBotRim: gl.getUniformLocation(prog, 'u_trackBotRim'),
      texReady: false,
      contextLost: false,
    };
  }

  let lensGL = initLensContext();
  if (lensGL.mode === 'webgl') {
    activeCanvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (lensGL && lensGL.mode === 'webgl') {
        lensGL.contextLost = true;
        lensGL.texReady = false;
      }
    });
    activeCanvas.addEventListener('webglcontextrestored', () => {
      lensGL = initLensContext();
      srcTrackW = 0;
    });
  }

  function uploadSourceTexture() {
    if (!lensGL || lensGL.mode !== 'webgl') return;
    const { gl, tex } = lensGL;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
    lensGL.texReady = true;
  }

  function rebuildSourceTexture(force = false) {
    const trackRect = glassTabsEl.getBoundingClientRect();
    const trackW = Math.round(trackRect.width || glassTabsEl.clientWidth || 0);
    if (trackW <= 0) return false;
    const trackH = Math.max(40, Math.round(trackRect.height || glassTabsEl.clientHeight || 58));
    const palette = getPalette();
    const badgeSig = badgeEl && !badgeEl.hidden ? badgeEl.textContent.trim() : '';
    if (
      !force &&
      Math.abs(trackW - srcTrackW) <= 1 &&
      Math.abs(trackH - srcTrackH) <= 1 &&
      badgeSig === srcBadgeSig &&
      palette.themeKey === srcThemeSig
    ) {
      return true;
    }

    srcDpr = Math.min(3, window.devicePixelRatio || 2);
    srcTrackW = trackW;
    srcTrackH = trackH;
    srcBadgeSig = badgeSig;
    srcThemeSig = palette.themeKey;
    srcCanvas.width = Math.round(trackW * srcDpr);
    srcCanvas.height = Math.round(trackH * srcDpr);

    const ctx = srcCanvas.getContext('2d');
    if (!ctx) return false;
    ctx.setTransform(srcDpr, 0, 0, srcDpr, 0, 0);
    ctx.clearRect(0, 0, trackW, trackH);

    const prevScales = tabInners.map((el) => el.style.getPropertyValue('--mag'));
    for (const el of tabInners) el.style.setProperty('--mag', '1');

    for (let i = 0; i < tabBtns.length; i += 1) {
      const btn = tabBtns[i];
      const svg = btn.querySelector('svg');
      const labelSpan = btn.querySelector('.tab-inner > span');
      if (svg) {
        const sr = svg.getBoundingClientRect();
        if (sr.width > 0) {
          const ix = sr.left - trackRect.left;
          const iy = sr.top - trackRect.top;
          const sx = sr.width / 24;
          const sy = sr.height / 24;
          ctx.save();
          ctx.translate(ix, iy);
          ctx.scale(sx, sy);
          ctx.strokeStyle = palette.activeFg;
          ctx.fillStyle = palette.activeFg;
          ctx.lineWidth = 2.25;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          if (i === 0) {
            ctx.stroke(new Path2D('M8 6H21 M8 12H21 M8 18H21'));
            for (const cyPos of [6, 12, 18]) {
              const dot = new Path2D();
              dot.arc(3.5, cyPos, 1.1, 0, Math.PI * 2);
              ctx.fill(dot);
              ctx.stroke(dot);
            }
          } else if (i === 1) {
            ctx.stroke(new Path2D('M21.21 15.89A10 10 0 1 1 8 2.83'));
            ctx.stroke(new Path2D('M22 12A10 10 0 0 0 12 2v10z'));
          } else {
            const outer = new Path2D();
            outer.arc(12, 12, 9, 0, Math.PI * 2);
            ctx.stroke(outer);
            const inner = new Path2D();
            inner.arc(12, 12, 5, 0, Math.PI * 2);
            ctx.stroke(inner);
            const dot = new Path2D();
            dot.arc(12, 12, 1.4, 0, Math.PI * 2);
            ctx.fill(dot);
          }
          ctx.restore();
        }
      }
      if (labelSpan) {
        const lr = labelSpan.getBoundingClientRect();
        if (lr.width > 0) {
          const cs = window.getComputedStyle(labelSpan);
          const tx = lr.left + lr.width / 2 - trackRect.left;
          const ty = lr.top + lr.height / 2 - trackRect.top + 0.5;
          ctx.save();
          ctx.fillStyle = palette.activeFg;
          ctx.font = `${cs.fontWeight || '700'} ${cs.fontSize || '11px'} ${cs.fontFamily}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(labelSpan.textContent.trim(), tx, ty);
          ctx.restore();
        }
      }
    }

    if (badgeEl && !badgeEl.hidden) {
      const br = badgeEl.getBoundingClientRect();
      if (br.width > 0) {
        const bx = br.left - trackRect.left;
        const by = br.top - trackRect.top;
        const bw = br.width;
        const bh = br.height;
        const brRadius = bh / 2;
        ctx.save();
        ctx.fillStyle = palette.badgeBg;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, brRadius);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        const bcs =
          typeof window.getComputedStyle === 'function' ? window.getComputedStyle(badgeEl) : null;
        ctx.font = bcs
          ? `${bcs.fontWeight || '700'} ${bcs.fontSize || '10px'} ${bcs.fontFamily}`
          : '700 10px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeEl.textContent.trim(), bx + bw / 2, by + bh / 2 + 0.5);
        ctx.restore();
      }
    }

    for (let i = 0; i < tabInners.length; i += 1) {
      if (prevScales[i]) tabInners[i].style.setProperty('--mag', prevScales[i]);
      else tabInners[i].style.removeProperty('--mag');
    }

    if (lensGL.mode === '2d') {
      srcImgDataCache = ctx.getImageData(0, 0, srcCanvas.width, srcCanvas.height);
    } else {
      srcImgDataCache = null;
      const maxLensW = Math.max(2, Math.ceil(((trackW - 8) / 2) * 1.38 * srcDpr));
      const maxLensH = Math.max(2, Math.ceil(50 * 1.62 * srcDpr));
      if (activeCanvas.width !== maxLensW || activeCanvas.height !== maxLensH) {
        activeCanvas.width = maxLensW;
        activeCanvas.height = maxLensH;
      }
      uploadSourceTexture();
    }
    return true;
  }

  function render({ curW, curH, cx, cy, swell }) {
    if (!lensGL || lensGL.contextLost || curW <= 0 || curH <= 0) return;
    if (!rebuildSourceTexture(false)) return;

    const palette = getPalette();
    if (lensGL.mode === 'webgl') {
      if (!lensGL.texReady) uploadSourceTexture();
      const { gl, prog } = lensGL;
      gl.viewport(0, 0, activeCanvas.width, activeCanvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, lensGL.tex);
      gl.uniform1i(lensGL.uSrc, 0);
      gl.uniform2f(lensGL.uLensSize, curW, curH);
      gl.uniform2f(lensGL.uTrackSize, srcTrackW || 220, srcTrackH || 58);
      gl.uniform2f(lensGL.uCenter, cx, cy);
      gl.uniform1f(lensGL.uSwell, swell);
      gl.uniform4fv(lensGL.uTrackFill, palette.trackFill);
      gl.uniform3fv(lensGL.uTrackTopRim, palette.trackTopRim);
      gl.uniform3fv(lensGL.uTrackBotRim, palette.trackBotRim);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }

    const ctx = lensGL.ctx2d;
    if (!ctx || !srcImgDataCache) return;
    const dpr = Math.min(3, window.devicePixelRatio || 2);
    const targetW = Math.max(2, Math.round(curW * dpr));
    const targetH = Math.max(2, Math.round(curH * dpr));
    if (activeCanvas.width !== targetW || activeCanvas.height !== targetH) {
      activeCanvas.width = targetW;
      activeCanvas.height = targetH;
    }
    const outImg = ctx.createImageData(targetW, targetH);
    const out = outImg.data;
    const src = srcImgDataCache.data;
    const sw = srcImgDataCache.width;
    const sh = srcImgDataCache.height;
    const radius = curH * 0.5;
    const halfSpine = Math.max(0, curW * 0.5 - radius);
    const zoom = 1 + swell * 0.16;
    const tw = srcTrackW || 291;
    const th = srcTrackH || 58;
    const tr = th * 0.5;
    const tSpine = Math.max(0, tw * 0.5 - tr);
    const [tfR, tfG, tfB, tfA] = palette.trackFill;
    const [topR, topG, topB] = palette.trackTopRim;
    const [botR, botG, botB] = palette.trackBotRim;

    const sampleChan = (tx, ty, ch) => {
      const sx = Math.round(tx * srcDpr);
      const sy = Math.round(ty * srcDpr);
      if (sx < 0 || sx >= sw || sy < 0 || sy >= sh) return [0, 0];
      const idx = (sy * sw + sx) * 4;
      return [src[idx + ch] / 255, src[idx + 3] / 255];
    };

    const smoothstep = (e0, e1, v) => {
      const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };

    const sampleTrack2D = (tx, ty) => {
      const tpX = tx - tw * 0.5;
      const tpY = ty - th * 0.5;
      const tqX = tpX - Math.max(-tSpine, Math.min(tSpine, tpX));
      const tDist = Math.hypot(tqX, tpY);
      const fillMask = 1 - smoothstep(tr - 0.8, tr + 0.5, tDist);
      if (fillMask <= 0.001) return [0, 0, 0, 0];
      const rimMask =
        smoothstep(tr - 2.0, tr - 0.9, tDist) * (1 - smoothstep(tr - 0.3, tr + 0.5, tDist));
      const isTop = tpY < 0;
      const topHint = isTop ? 0.44 : 0.28;
      const trR = isTop ? topR : botR;
      const trG = isTop ? topG : botG;
      const trB = isTop ? topB : botB;
      const mixAmt = rimMask * topHint * 1.45;
      const rC = tfR + (trR - tfR) * mixAmt;
      const gC = tfG + (trG - tfG) * mixAmt;
      const bC = tfB + (trB - tfB) * mixAmt;
      const a = Math.min(0.85, tfA * fillMask + rimMask * topHint);
      return [rC, gC, bC, a];
    };

    for (let py = 0; py < targetH; py += 1) {
      const ly = (py + 0.5) / dpr - curH * 0.5;
      for (let px = 0; px < targetW; px += 1) {
        const lx = (px + 0.5) / dpr - curW * 0.5;
        const cxSpine = Math.max(-halfSpine, Math.min(halfSpine, lx));
        const qx = lx - cxSpine;
        const qy = ly;
        const dist = Math.hypot(qx, qy);
        const d = dist / Math.max(1, radius);
        const inside = 1 - smoothstep(0.985, 1.005, d);
        if (inside <= 0.001) continue;

        const nx = dist > 0.0001 ? qx / dist : 0;
        const ny = dist > 0.0001 ? qy / dist : 0;
        const capWeight = smoothstep(0.14, 0.72, Math.abs(nx));
        const bevelFan =
          Math.pow(Math.max(0, Math.min(1, (d - 0.34) / 0.66)), 1.65) * capWeight * swell;
        const topBotWeight = smoothstep(0.42, 0.90, Math.abs(ny)) * (1 - capWeight * 0.85);
        const yNorm = Math.max(0, Math.min(1, Math.abs(ly) / Math.max(1, radius)));
        const bevelY =
          Math.pow(Math.max(0, Math.min(1, (yNorm - 0.36) / 0.64)), 1.75) *
          topBotWeight *
          swell;

        const bx = cx + lx / zoom;
        const by = cy + ly / zoom;
        const pRx = bx - nx * 6 * bevelFan;
        const pRy = by - ny * 6 * bevelFan + ny * 7.5 * bevelY;
        const pGx = bx - nx * 11.5 * bevelFan;
        const pGy = by - ny * 11.5 * bevelFan + ny * 10.5 * bevelY;
        const pBx = bx - nx * 17 * bevelFan;
        const pBy = by - ny * 17 * bevelFan + ny * 13.5 * bevelY;

        const trackXRaw = cx + lx;
        const nearLeftEnd = 1 - smoothstep(14.0, 46.0, trackXRaw);
        const nearRightEnd = 1 - smoothstep(14.0, 46.0, tw - trackXRaw);
        const endCapZone = Math.min(1, nearLeftEnd + nearRightEnd);
        const trackPinch =
          (2.2 + 3.2 * Math.pow(d, 1.35)) * smoothstep(0.22, 0.78, d) * swell;
        const vertScale = 1 - capWeight * 0.55;

        const mRx = -nx * 5 * bevelFan;
        const mRy = -ny * 5 * bevelFan + ny * trackPinch * vertScale;
        const mGx = -nx * 9.5 * bevelFan;
        const mGy = -ny * 9.5 * bevelFan + ny * trackPinch * vertScale;
        const mBx = -nx * 14 * bevelFan;
        const mBy = -ny * 14 * bevelFan + ny * trackPinch * vertScale;

        const eRx = nx * Math.max(0, trackPinch - 0.9);
        const eRy = ny * Math.max(0, trackPinch - 0.9);
        const eGx = nx * trackPinch;
        const eGy = ny * trackPinch;
        const eBx = nx * (trackPinch + 0.9);
        const eBy = ny * (trackPinch + 0.9);

        const tR = sampleTrack2D(cx + lx + mRx + (eRx - mRx) * endCapZone, cy + ly + mRy + (eRy - mRy) * endCapZone);
        const tG = sampleTrack2D(cx + lx + mGx + (eGx - mGx) * endCapZone, cy + ly + mGy + (eGy - mGy) * endCapZone);
        const tB = sampleTrack2D(cx + lx + mBx + (eBx - mBx) * endCapZone, cy + ly + mBy + (eBy - mBy) * endCapZone);
        const tAlpha = Math.max(tR[3], tG[3], tB[3]);

        const [sRr, sRa] = sampleChan(pRx, pRy, 0);
        const [sGg, sGa] = sampleChan(pGx, pGy, 1);
        const [sBb, sBa] = sampleChan(pBx, pBy, 2);
        const iAlpha = Math.min(1, Math.max(sRa, sGa, sBa));

        const rimBand = smoothstep(0.935, 0.99, d) * inside * swell;
        const specAngle =
          0.32 +
          0.68 *
            Math.pow(Math.max(0, Math.abs(ny) * 0.85 + Math.max(0, -nx) * 0.35), 1.3);
        const rimMix = smoothstep(0.96, 0.992, d);
        const rimBase = specAngle * rimBand * 0.42;
        const rimR = (0.55 + (1 - 0.55) * rimMix) * rimBase;
        const rimG = (0.9 + (1 - 0.9) * rimMix) * rimBase;
        const rimB = rimBase;
        const rimAlpha = rimBase;

        const underR = tR[0] * tR[3] * (1 - sRa) + sRr * sRa;
        const underG = tG[1] * tG[3] * (1 - sGa) + sGg * sGa;
        const underB = tB[2] * tB[3] * (1 - sBa) + sBb * sBa;
        const underAlpha = Math.min(1, iAlpha + tAlpha * (1 - iAlpha));

        const rimFade = 1 - iAlpha * 0.5;
        const premulR = (underR + rimR * rimFade) * inside;
        const premulG = (underG + rimG * rimFade) * inside;
        const premulB = (underB + rimB * rimFade) * inside;
        const outAlpha = Math.min(1, Math.max(underAlpha, rimAlpha)) * inside;

        const idx = (py * targetW + px) * 4;
        if (outAlpha > 0.001) {
          out[idx] = Math.min(255, Math.round((premulR / outAlpha) * 255));
          out[idx + 1] = Math.min(255, Math.round((premulG / outAlpha) * 255));
          out[idx + 2] = Math.min(255, Math.round((premulB / outAlpha) * 255));
          out[idx + 3] = Math.min(255, Math.round(outAlpha * 255));
        }
      }
    }
    ctx.putImageData(outImg, 0, 0);
  }

  return {
    warmup() {
      rebuildSourceTexture(false);
    },
    invalidate() {
      srcTrackW = 0;
    },
    render,
  };
}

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
    catalogTab: 'ledgers',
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
    { showLedgerBadge = false } = {},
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
      header.appendChild(createEl('span', '', group.label));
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

        const fg = createEl('div', 'tx-row-fg');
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
          if (fg.dataset.justSwiped) return;
          if (wrap.classList.contains('is-open')) {
            closeAllOpenSwipeRows();
            return;
          }
          openEditSheet(tx);
        });
        bindSwipeRow(wrap, fg);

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
    if (dimension === 'category') return getCategoryVisual(key);
    return {
      color: ANALYTICS_DIM_PALETTE[idx % ANALYTICS_DIM_PALETTE.length],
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
    refreshAnalyticsOnly();
  }

  function refreshAnalyticsOnly({ revealDonut = false } = {}) {
    updateHeaderPeriodChrome();
    if (state.activeTab === 'analytics') {
      updateRecordsCountLabel();
    }
    renderAnalyticsView();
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

  function renderAnalyticsKpiGrid(model) {
    if (!els.analyticsKpiGrid) return;
    const isYear = model.scope === 'year';
    const isCustom = model.scope === 'custom';
    const avgLabel = isYear ? '月均支出' : '日均支出';
    const cmpLabel = isYear ? '較去年變化' : isCustom ? '較前期變化' : '較上月變化';
    const saveLabel = isYear ? '年度儲蓄率' : isCustom ? '區間儲蓄率' : '本月儲蓄率';

    const { hasBaseline, deltaAmount, deltaPct } = model.kpi.comparison;
    const cmpSign = deltaPct !== null && deltaPct > 0 ? '+' : '';
    const cmpValue = hasBaseline ? `${cmpSign}${deltaPct}%` : '—';
    const cmpClass = hasBaseline ? (deltaPct <= 0 ? 'is-good' : 'is-warn') : '';
    const cmpSub = !hasBaseline
      ? isYear
        ? '尚無去年紀錄'
        : isCustom
        ? '尚無前期紀錄'
        : '尚無上月紀錄'
      : state.privacy.hideExpense
      ? MASKED_AMOUNT
      : `${deltaAmount <= 0 ? '省' : '增'} ${formatCompactCurrency(Math.abs(deltaAmount))}`;

    const saveDisplay = formatSavingsRateDisplay({
      savingsRate: model.kpi.savingsRate,
      hideExpense: state.privacy.hideExpense,
      hideIncome: state.privacy.hideIncome,
    });
    const saveValue = saveDisplay.text;
    const saveClass = saveDisplay.cls;
    const netMasked = saveDisplay.masked;
    const netLabel = isYear ? '年結餘' : '結餘';
    const saveSub = netMasked
      ? `${netLabel} ${MASKED_AMOUNT}`
      : `${netLabel} ${formatCompactCurrency(model.balance)}`;

    const cards = [
      {
        label: avgLabel,
        value: formatExpenseAmount(model.kpi.avgExpense),
        valueCls: '',
        sub: model.kpi.avgSubtitle,
      },
      {
        label: cmpLabel,
        value: cmpValue,
        valueCls: cmpClass,
        sub: cmpSub,
      },
      {
        label: saveLabel,
        value: saveValue,
        valueCls: saveClass,
        sub: saveSub,
      },
    ];

    els.analyticsKpiGrid.replaceChildren();
    for (const c of cards) {
      const card = createEl('div', 'analytics-kpi-card lg-glass');
      card.appendChild(createEl('span', 'analytics-kpi-label', c.label));
      card.appendChild(
        createEl(
          'strong',
          `analytics-kpi-val tabular${c.valueCls ? ` ${c.valueCls}` : ''}`,
          c.value,
        ),
      );
      card.appendChild(createEl('span', 'analytics-kpi-sub tabular', c.sub));
      els.analyticsKpiGrid.appendChild(card);
    }
  }

  function renderAnalyticsTimeChart(model) {
    if (!els.analyticsTimeCard || !els.analyticsTimeBars) return;
    const isYear = model.scope === 'year';
    const isCustom = model.scope === 'custom';
    const isMonthGranularity = model.timeSeries.granularity === 'month';
    const typeLabel = model.txType;
    const avgPrefix = isMonthGranularity ? '月均' : '日均';
    const { buckets, avgTotal, maxTotal, peakKey } = model.timeSeries;
    const safeMax = Math.max(100, maxTotal);

    if (els.analyticsTimeTitle) {
      els.analyticsTimeTitle.textContent = isYear
        ? `${model.periodKey} 逐月${typeLabel}趨勢`
        : isCustom
        ? `自訂區間${isMonthGranularity ? '逐月' : '每日'}${typeLabel}趨勢`
        : `本月每日${typeLabel}節奏`;
    }
    if (els.analyticsTimeRange && buckets.length > 0) {
      if (isYear) {
        els.analyticsTimeRange.textContent = '1月 – 12月';
      } else if (isCustom && model.customRange) {
        els.analyticsTimeRange.textContent = formatCustomRangeLabel(model.customRange);
      } else {
        const last = buckets[buckets.length - 1];
        const mm = String(Number(model.periodKey.slice(5, 7))).padStart(2, '0');
        els.analyticsTimeRange.textContent = `${mm}/01 – ${mm}/${String(last.num).padStart(2, '0')}`;
      }
    }

    if (els.analyticsAvgRule && els.analyticsAvgTag) {
      if (maxTotal > 0) {
        els.analyticsAvgRule.hidden = false;
        const bottomPct = Math.min(88, Math.max(8, (avgTotal / safeMax) * 76));
        els.analyticsAvgRule.style.bottom = `${Math.round(bottomPct + 12)}px`;
        els.analyticsAvgTag.textContent = `${avgPrefix} ${formatTxRawAmount(model.txType, avgTotal)}`;
      } else {
        els.analyticsAvgRule.hidden = true;
      }
    }

    if (els.analyticsTimeCallout) {
      els.analyticsTimeCallout.replaceChildren();
      const selectedBucketInfo = state.analyticsSelectedBucket
        ? buckets.find((b) => b.key === state.analyticsSelectedBucket) || null
        : null;
      const peakInfo = peakKey ? buckets.find((b) => b.key === peakKey) : null;
      const leftSpan = createEl('span', '');
      if (selectedBucketInfo) {
        leftSpan.append('已選 ', createEl('strong', '', selectedBucketInfo.fullLabel), ` · ${selectedBucketInfo.count} 筆`);
        els.analyticsTimeCallout.append(
          leftSpan,
          createEl('strong', 'tabular', formatTxRawAmount(model.txType, selectedBucketInfo.total)),
        );
      } else if (peakInfo) {
        leftSpan.append(
          isMonthGranularity ? '最高月份 ' : '最高單日 ',
          createEl('strong', '', peakInfo.shortLabel),
          isMonthGranularity ? ' · 點長條看該月明細' : ' · 點長條看當日明細',
        );
        els.analyticsTimeCallout.append(
          leftSpan,
          createEl('strong', 'tabular', formatTxRawAmount(model.txType, peakInfo.total)),
        );
      } else {
        leftSpan.textContent = isYear ? '年度尚無紀錄' : isCustom ? '此區間尚無紀錄' : '本月尚無紀錄';
        els.analyticsTimeCallout.appendChild(leftSpan);
      }
    }

    els.analyticsTimeBars.style.setProperty('--bar-count', String(Math.max(1, buckets.length)));
    els.analyticsTimeBars.classList.toggle('is-year-mode', isMonthGranularity);
    els.analyticsTimeBars.replaceChildren();

    for (const b of buckets) {
      const h = b.total > 0 ? Math.max(8, Math.round((b.total / safeMax) * 66)) : 3;
      const isSel = state.analyticsSelectedBucket === b.key;
      const isPeak = Boolean(peakKey && b.key === peakKey);
      const col = createEl(
        'button',
        `analytics-bar-col${b.total > 0 ? ' has-value' : ''}${isPeak ? ' is-peak' : ''}${isSel ? ' is-selected' : ''}`,
      );
      col.type = 'button';
      col.setAttribute('aria-label', `${b.fullLabel} ${formatTxRawAmount(model.txType, b.total)}`);
      col.setAttribute('aria-pressed', String(isSel));
      const rect = createEl('span', 'analytics-bar-rect');
      rect.style.height = `${h}px`;
      const tickText = isSel ? b.tick || String(b.num) : b.tick;
      const tick = createEl('span', 'analytics-bar-tick tabular', tickText);
      col.append(rect, tick);
      col.addEventListener('click', () => toggleAnalyticsFilter({ bucket: b.key }));
      els.analyticsTimeBars.appendChild(col);
    }
  }

  function renderAnalyticsTopMerchants(model) {
    if (!els.analyticsMerchantsList || !els.analyticsMerchantsTitle) return;
    const scopeNoun = model.scope === 'year' ? '全年' : '本月';
    const noun = model.txType === TX_TYPE.income ? '來源' : '消費店家';
    els.analyticsMerchantsTitle.textContent = model.selectedDimKey
      ? `${scopeNoun}「${model.selectedDimKey}」Top 5 ${noun}`
      : `${scopeNoun} Top 5 ${noun}`;
    els.analyticsMerchantsList.replaceChildren();

    if (model.topMerchants.length === 0) {
      const emptyLabel = model.selectedDimKey
        ? `${scopeNoun}「${model.selectedDimKey}」尚無${model.txType}排行`
        : `${scopeNoun}尚無${model.txType}排行`;
      els.analyticsMerchantsList.appendChild(createEl('div', 'empty-state', emptyLabel));
      return;
    }

    const maxTot = Math.max(1, model.topMerchants[0]?.total || 1);
    model.topMerchants.forEach((m, idx) => {
      const vis = getCategoryVisual(m.category);
      const isSel = state.analyticsSelectedMerchant === m.name;
      const row = createEl('button', `breakdown-row${isSel ? ' is-selected' : ''}`);
      row.type = 'button';
      row.appendChild(createEl('span', 'analytics-rank-num tabular', String(idx + 1)));
      row.appendChild(createCategoryBadgeEl(m.category, 30, 8));

      const info = createEl('div', 'breakdown-info');
      const top = createEl('div', 'breakdown-top');
      const main = createEl('span', 'breakdown-top-main');
      main.append(
        createEl('span', '', m.name),
        createEl('span', 'analytics-count-chip tabular', `${m.count} 次`),
      );
      top.append(main, createEl('span', 'tabular', formatTxRawAmount(model.txType, m.total)));

      const track = createEl('div', 'breakdown-track');
      const fill = createEl('div', 'breakdown-fill');
      fill.style.width = `${Math.max(6, Math.round((m.total / maxTot) * 100))}%`;
      fill.style.backgroundColor = vis.color;
      track.appendChild(fill);
      info.append(top, track);
      row.appendChild(info);
      row.addEventListener('click', () => toggleAnalyticsFilter({ merchant: m.name }));
      els.analyticsMerchantsList.appendChild(row);
    });
  }

  function renderAnalyticsDrilldown(model, transactions) {
    if (!els.analyticsDrilldownCollapsed || !els.analyticsDrilldownActive) return;
    const isYear = model.scope === 'year';
    if (els.analyticsDrilldownHint) {
      els.analyticsDrilldownHint.textContent = isYear
        ? '未套用圖表篩選（預設隱藏全年清單）'
        : '未套用圖表篩選（預設隱藏全月清單）';
    }
    if (els.analyticsShowAllBtn) {
      els.analyticsShowAllBtn.textContent = `檢視全部 ${transactions.length} 筆`;
      els.analyticsShowAllBtn.disabled = transactions.length === 0;
    }

    const hasFilter = Boolean(
      state.analyticsSelectedDim ||
        state.analyticsSelectedBucket ||
        state.analyticsSelectedMerchant ||
        state.analyticsSelectedTag,
    );
    const open = hasFilter || state.analyticsShowAll;
    els.analyticsDrilldownCollapsed.hidden = open;
    els.analyticsDrilldownActive.hidden = !open;
    if (!open) {
      els.analyticsFilterBanner.hidden = true;
      els.analyticsTxGroups.replaceChildren();
      if (els.analyticsExpandMoreWrap) els.analyticsExpandMoreWrap.hidden = true;
      return;
    }

    const filteredTxs = filterAnalyticsTransactions(transactions, {
      scope: model.scope,
      txType: model.txType,
      dimension: model.dimension,
      selectedDimKey: state.analyticsSelectedDim,
      selectedBucket: state.analyticsSelectedBucket,
      selectedMerchant: state.analyticsSelectedMerchant,
      selectedTag: state.analyticsSelectedTag,
    });

    let bannerLabel = `${isYear ? `${model.periodKey} 全年明細` : '全月明細'}（${filteredTxs.length} 筆）`;
    if (state.analyticsSelectedTag) {
      bannerLabel = `篩選標籤：${state.analyticsSelectedTag}（${filteredTxs.length} 筆）`;
    } else if (state.analyticsSelectedDim && state.analyticsSelectedMerchant) {
      bannerLabel = `篩選：${state.analyticsSelectedDim} · ${state.analyticsSelectedMerchant}（${filteredTxs.length} 筆）`;
    } else if (state.analyticsSelectedDim) {
      bannerLabel = `篩選：${state.analyticsSelectedDim}（${filteredTxs.length} 筆）`;
    } else if (state.analyticsSelectedBucket) {
      const bucketInfo = model.timeSeries.buckets.find((b) => b.key === state.analyticsSelectedBucket);
      const bucketText = bucketInfo ? bucketInfo.fullLabel : state.analyticsSelectedBucket;
      bannerLabel = `篩選：${bucketText}（${filteredTxs.length} 筆）`;
    } else if (state.analyticsSelectedMerchant) {
      bannerLabel = `篩選店家：${state.analyticsSelectedMerchant}（${filteredTxs.length} 筆）`;
    }

    els.analyticsFilterBanner.hidden = false;
    els.analyticsFilterBanner.replaceChildren();
    els.analyticsFilterBanner.appendChild(createEl('span', '', bannerLabel));
    const clearBtn = createEl('button', 'filter-clear-btn', '收合明細');
    clearBtn.type = 'button';
    clearBtn.addEventListener('click', () => {
      resetAnalyticsSelections();
      refreshAnalyticsOnly();
    });
    els.analyticsFilterBanner.appendChild(clearBtn);

    const visibleTxs = filteredTxs.slice(0, state.analyticsLimit);
    const remaining = filteredTxs.length - visibleTxs.length;
    renderTxGroupList(els.analyticsTxGroups, visibleTxs, '此篩選條件目前沒有明細');

    if (els.analyticsExpandMoreWrap && els.analyticsExpandMoreBtn) {
      if (remaining > 0) {
        els.analyticsExpandMoreWrap.hidden = false;
        els.analyticsExpandMoreBtn.textContent = `展開剩餘 ${remaining} 筆（共 ${filteredTxs.length} 筆）`;
      } else {
        els.analyticsExpandMoreWrap.hidden = true;
      }
    }
  }

  function renderAnalyticsView() {
    syncAnalyticsSegmentedUi();
    const { isYear, isCustom, customRange, selectedYear, currentView, prevView } =
      getAnalyticsViewData();
    const periodKey = isYear ? selectedYear : state.selectedMonth;
    const model = computeAnalyticsModel({
      scope: state.analyticsScope,
      periodKey,
      customStart: customRange ? customRange.startDate : '',
      customEnd: customRange ? customRange.endDate : '',
      txType: state.analyticsType,
      dimension: state.analyticsDim,
      selectedDimKey: state.analyticsSelectedDim,
      transactions: currentView.transactions,
      prevTransactions: prevView.transactions,
      todayIso: formatLocalDate(new Date()),
    });

    const dimLabelMap = { category: '分類', payment: '支付方式', ledger: '帳本' };
    if (els.analyticsDonutTitle) {
      els.analyticsDonutTitle.textContent = `${model.txType}${dimLabelMap[model.dimension]}佔比`;
    }
    const activeItem = state.analyticsSelectedDim
      ? model.breakdown.find((b) => b.key === state.analyticsSelectedDim) || null
      : null;
    if (els.breakdownHint) {
      els.breakdownHint.textContent = activeItem ? '再點一次取消篩選' : '點擊圖表或項目篩選';
    }

    const resolveSliceColor = (item, idx) =>
      getAnalyticsDimVisual(item.key, model.dimension, idx).color;
    const onToggleDim = (key) => toggleAnalyticsFilter({ dim: key });

    renderDonutSvg(
      els.donutSvg,
      model.breakdown,
      model.scopedTotal,
      state.analyticsSelectedDim,
      onToggleDim,
      resolveSliceColor,
    );

    const scopeNoun = isYear ? '全年總' : isCustom ? '區間總' : '本月總';
    els.donutCenterLabel.textContent = activeItem
      ? `${activeItem.key}（${activeItem.percentage}%）`
      : `${scopeNoun}${model.txType}`;
    els.donutCenterValue.textContent = formatTxRawAmount(
      model.txType,
      activeItem ? activeItem.amount : model.scopedTotal,
    );

    if (els.analyticsTopIncrease) {
      const ti = model.kpi.topIncrease;
      if (!ti) {
        els.analyticsTopIncrease.hidden = true;
        els.analyticsTopIncrease.onclick = null;
      } else {
        const periodWord = isYear ? '較去年' : isCustom ? '較前期' : '較上月';
        const isIncType = model.txType === TX_TYPE.income;
        const isMasked = isIncType ? state.privacy.hideIncome : state.privacy.hideExpense;
        const amtPart = isMasked ? MASKED_AMOUNT : `+${formatCompactCurrency(ti.deltaAmount)}`;
        const pctPart = ti.deltaPct !== null ? `（+${ti.deltaPct}%）` : '（新增）';
        const isSelected = state.analyticsSelectedDim === ti.key;
        els.analyticsTopIncrease.hidden = false;
        els.analyticsTopIncrease.className = `analytics-insight-pill tabular${
          isIncType ? ' is-good' : ' is-warn'
        }${isSelected ? ' is-selected' : ''}`;
        els.analyticsTopIncrease.textContent = `${periodWord}增幅最大：${ti.key} ${amtPart}${pctPart}`;
        els.analyticsTopIncrease.onclick = () => onToggleDim(ti.key);
      }
    }

    els.breakdownList.replaceChildren();
    if (model.breakdown.length === 0) {
      els.breakdownList.appendChild(
        createEl(
          'div',
          'empty-state',
          `${isYear ? '本年' : isCustom ? '此區間' : '本月'}尚無${model.txType}紀錄`,
        ),
      );
    } else {
      const isIncType = model.txType === TX_TYPE.income;
      model.breakdown.forEach((item, idx) => {
        const vis = getAnalyticsDimVisual(item.key, model.dimension, idx);
        const row = createEl(
          'button',
          `breakdown-row${state.analyticsSelectedDim === item.key ? ' is-selected' : ''}`,
        );
        row.type = 'button';
        row.appendChild(createAnalyticsDimBadgeEl(item.key, model.dimension, idx));

        const info = createEl('div', 'breakdown-info');
        const top = createEl('div', 'breakdown-top');
        const topMain = createEl('span', 'breakdown-top-main');
        topMain.appendChild(createEl('span', '', item.key));
        if (item.deltaPct !== null && item.deltaPct !== 0) {
          const isGood = isIncType ? item.deltaPct > 0 : item.deltaPct < 0;
          const sign = item.deltaPct > 0 ? '+' : '';
          topMain.appendChild(
            createEl(
              'span',
              `breakdown-delta tabular ${isGood ? 'is-good' : 'is-warn'}`,
              `${sign}${item.deltaPct}%`,
            ),
          );
        } else if (model.kpi.hasScopedBaseline && item.prevAmount === 0) {
          topMain.appendChild(createEl('span', 'breakdown-delta is-new', '新'));
        }
        top.appendChild(topMain);
        top.appendChild(
          createEl(
            'span',
            'tabular',
            `${formatTxRawAmount(model.txType, item.amount)}（${item.percentage}%）`,
          ),
        );
        const track = createEl('div', 'breakdown-track');
        const fill = createEl('div', 'breakdown-fill');
        fill.style.width = `${Math.max(item.percentage, 3)}%`;
        fill.style.backgroundColor = vis.color;
        track.appendChild(fill);
        info.append(top, track);
        row.appendChild(info);
        row.addEventListener('click', () => onToggleDim(item.key));
        els.breakdownList.appendChild(row);
      });
    }

    renderAnalyticsKpiGrid(model);
    renderAnalyticsTimeChart(model);
    renderAnalyticsTopMerchants(model);
    renderAnalyticsTagsCard(model);
    renderAnalyticsDrilldown(model, currentView.transactions);
  }

  function renderAnalyticsTagsCard(model) {
    if (!els.analyticsTagsCard || !els.analyticsTagsList) return;
    const tags = Array.isArray(model.tagSummary) ? model.tagSummary : [];
    if (tags.length === 0) {
      els.analyticsTagsCard.hidden = true;
      els.analyticsTagsList.replaceChildren();
      return;
    }
    els.analyticsTagsCard.hidden = false;
    els.analyticsTagsList.replaceChildren();
    const maxTagTotal = Math.max(1, ...tags.map((t) => t.total));
    for (const item of tags.slice(0, 8)) {
      const isSelected = state.analyticsSelectedTag === item.tag;
      const row = createEl('button', `breakdown-row${isSelected ? ' is-selected' : ''}`);
      row.type = 'button';
      const badge = createEl('span', 'tag-analytics-badge', '#');
      badge.setAttribute('aria-hidden', 'true');
      row.appendChild(badge);
      const info = createEl('div', 'breakdown-info');
      const top = createEl('div', 'breakdown-top');
      top.append(
        createEl('span', 'breakdown-top-main', `${item.tag} · ${item.count} 筆`),
        createEl('span', 'tabular', `${formatTxRawAmount(model.txType, item.total)}（${item.percentage}%）`),
      );
      const track = createEl('div', 'breakdown-track');
      const fill = createEl('div', 'breakdown-fill');
      fill.style.width = `${Math.max(4, Math.round((item.total / maxTagTotal) * 100))}%`;
      fill.style.backgroundColor = '#32ADE6';
      track.appendChild(fill);
      info.append(top, track);
      row.appendChild(info);
      row.addEventListener('click', () => toggleAnalyticsFilter({ tag: item.tag }));
      els.analyticsTagsList.appendChild(row);
    }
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
    const startVal = prev;
    const startTime = performance.now();
    const duration = 260;
    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + (targetValue - startVal) * eased);
      el.textContent = formatFn(val);
      if (t < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = formatFn(targetValue);
      }
    }
    window.requestAnimationFrame(step);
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
    if (els.ledgerPopover) els.ledgerPopover.hidden = !state.ledgerPopoverOpen;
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

    renderLedgerBudgetStrip(view);
    // 僅立即重繪目前可見分頁，其餘分頁標記為 dirty，於切頁或滑動時按需更新
    if (state.activeTab === 'ledger') {
      state.dirtyPages.ledger = false;
      renderTxGroupList(
        els.txGroups,
        view.transactions,
        '此月份尚無明細，點右下角「＋」開始記一筆',
        animateDirection !== 0,
      );
      state.dirtyPages.analytics = true;
      state.dirtyPages.budget = true;
    } else if (state.activeTab === 'analytics') {
      state.dirtyPages.analytics = false;
      renderAnalyticsView();
      state.dirtyPages.ledger = true;
      state.dirtyPages.budget = true;
    } else {
      state.dirtyPages.budget = false;
      renderBudgetView(view);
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
      triggerTransientClass(els.analyticsCard, dirCls, 300);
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
    if (target === 1 && prevPage !== 1) {
      triggerTransientClass(els.donutSvg, 'is-revealing', 520);
      if (state.analyticsScope === 'year') {
        void ensureAnalyticsYearSynced(state.selectedMonth.slice(0, 4));
      }
    }
    syncHeaderCollapse();
  }

  function switchTab(tab) {
    const idx = MAIN_TABS.indexOf(tab);
    goToPage(idx >= 0 ? idx : 0);
  }

  function getCurrentBudgetModel(view) {
    const catalogs = store.getCatalogs();
    return computeBudgetModel({
      month: state.selectedMonth,
      ledger: state.activeLedger,
      budgetConfig: store.getLedgerBudget(state.activeLedger, state.selectedMonth),
      expenseCategories: catalogs.expenseCategories,
      transactions: view.transactions,
      todayIso: formatLocalDate(new Date()),
    });
  }

  function renderLedgerBudgetStrip(view) {
    if (!els.ledgerBudgetStrip) return;
    const model = getCurrentBudgetModel(view);
    if (!model.hasBudget) {
      els.ledgerBudgetStrip.hidden = true;
      return;
    }
    els.ledgerBudgetStrip.hidden = false;
    if (els.ledgerBudgetLabel) {
      els.ledgerBudgetLabel.textContent = `本月預算 ${model.pct}%`;
    }
    if (els.ledgerBudgetText) {
      els.ledgerBudgetText.className = `tabular${
        model.severity === 'over' ? ' is-over' : model.severity === 'warn' ? ' is-warn' : ''
      }`;
      if (state.privacy.hideExpense) {
        els.ledgerBudgetText.textContent = model.remaining < 0 ? `超支 ${MASKED_AMOUNT}` : `剩 ${MASKED_AMOUNT}`;
      } else {
        els.ledgerBudgetText.textContent =
          model.remaining < 0
            ? `超支 NT$ ${formatCurrency(Math.abs(model.remaining))}`
            : `剩 NT$ ${formatCurrency(model.remaining)}`;
      }
    }
    if (els.ledgerBudgetFill) {
      els.ledgerBudgetFill.className = `budget-progress-fill is-${model.severity}`;
      els.ledgerBudgetFill.style.width = `${Math.max(0, Math.min(100, model.pct))}%`;
    }
  }

  function renderBudgetView(view = store.getMonthView(state.selectedMonth, state.activeLedger)) {
    if (!els.budgetHeroBody || !els.budgetCatList) return;
    const model = getCurrentBudgetModel(view);
    const hideAmt = state.privacy.hideExpense;
    const fmtAmt = (n) => (hideAmt ? MASKED_AMOUNT : `NT$ ${formatCurrency(Math.abs(n))}`);

    if (els.budgetHeroSource) {
      els.budgetHeroSource.textContent =
        model.totalSource === 'sum'
          ? '分類預算自動加總'
          : model.totalSource === 'explicit'
          ? `${state.activeLedger}`
          : '';
    }

    els.budgetHeroBody.replaceChildren();
    if (!model.hasBudget) {
      const wrap = createEl('div', 'budget-empty-wrap');
      wrap.appendChild(createEl('p', '', `尚未設定「${state.activeLedger}」${formatMonthPillLabel(state.selectedMonth)}的預算`));
      const cta = createEl('button', 'budget-edit-btn', '立即設定預算');
      cta.type = 'button';
      cta.addEventListener('click', openBudgetModal);
      wrap.appendChild(cta);
      els.budgetHeroBody.appendChild(wrap);
    } else {
      const amtRow = createEl('div', 'budget-hero-amounts');
      amtRow.append(
        createEl('strong', 'budget-hero-spent tabular', fmtAmt(model.totalSpent)),
        createEl('span', `budget-hero-pct tabular is-${model.severity}`, `${model.pct}%`),
      );
      const track = createEl('span', 'budget-progress-track');
      const fill = createEl('span', `budget-progress-fill is-${model.severity}`);
      fill.style.width = `${Math.max(0, Math.min(100, model.pct))}%`;
      track.appendChild(fill);

      const foot = createEl('div', 'budget-hero-foot');
      foot.appendChild(createEl('span', 'tabular', `上限 ${fmtAmt(model.totalLimit)}`));
      const remText =
        model.remaining < 0 ? `超支 ${fmtAmt(model.remaining)}` : `剩餘 ${fmtAmt(model.remaining)}`;
      foot.appendChild(
        createEl('span', `tabular${model.severity === 'over' ? ' is-over' : ''}`, remText),
      );
      els.budgetHeroBody.append(amtRow, track, foot);

      if (model.isCurrentMonth && model.remainingDays > 0) {
        const allowText =
          model.remaining > 0
            ? `本月剩 ${model.remainingDays} 天 · 日均可用 ${fmtAmt(model.dailyAllowance)}`
            : `本月剩 ${model.remainingDays} 天 · 已超出本月預算`;
        els.budgetHeroBody.appendChild(createEl('span', 'budget-hero-allowance tabular', allowText));
      }

      if (model.isCurrentMonth && model.projectedTotal > 0) {
        const forecastText =
          model.projectedDelta > 0
            ? `月底預估 ${fmtAmt(model.projectedTotal)} · 恐超支 ${fmtAmt(model.projectedDelta)}`
            : model.projectedSeverity === 'warn'
            ? `月底預估 ${fmtAmt(model.projectedTotal)} · 接近上限`
            : `月底預估 ${fmtAmt(model.projectedTotal)} · 進度安全`;
        els.budgetHeroBody.appendChild(
          createEl(
            'span',
            `budget-hero-forecast tabular is-${model.projectedSeverity}`,
            forecastText,
          ),
        );
      }
    }

    els.budgetCatList.replaceChildren();
    if (model.categories.length === 0) {
      els.budgetCatList.appendChild(
        createEl('div', 'empty-state', '尚無分類預算或本月支出紀錄'),
      );
      return;
    }

    for (const item of model.categories) {
      const wrap = createEl('div', 'budget-cat-item');
      const row = createEl('button', 'budget-cat-row');
      row.type = 'button';
      const isExpanded = state.budgetExpandedCat === item.category;
      row.setAttribute('aria-expanded', String(isExpanded));

      const top = createEl('div', 'budget-cat-top');
      const nameWrap = createEl('div', 'budget-cat-name-wrap');
      nameWrap.appendChild(createCategoryBadgeEl(item.category, 'sm'));
      nameWrap.appendChild(createEl('span', 'budget-cat-name', item.category));
      const amtText = item.hasLimit
        ? `${fmtAmt(item.spent)} / ${fmtAmt(item.limit)}`
        : fmtAmt(item.spent);
      top.append(nameWrap, createEl('span', 'budget-cat-amt tabular', amtText));
      row.appendChild(top);

      if (item.hasLimit) {
        const track = createEl('span', 'budget-progress-track is-thin');
        const fill = createEl('span', `budget-progress-fill is-${item.severity}`);
        fill.style.width = `${Math.max(0, Math.min(100, item.pct))}%`;
        track.appendChild(fill);
        row.appendChild(track);

        const sub = createEl('div', 'budget-cat-sub tabular');
        const statusCls =
          item.severity === 'over' ? 'is-over' : item.severity === 'warn' ? 'is-warn' : '';
        const statusText =
          item.remaining < 0
            ? `超支 ${fmtAmt(item.remaining)}`
            : `剩餘 ${fmtAmt(item.remaining)}`;
        sub.append(
          createEl('span', statusCls, `${item.pct}%`),
          createEl('span', statusCls, statusText),
        );
        row.appendChild(sub);
      } else {
        const sub = createEl('div', 'budget-cat-sub tabular');
        sub.append(createEl('span', '', '未設上限'), createEl('span', '', `${item.transactions.length} 筆`));
        row.appendChild(sub);
      }

      row.addEventListener('click', () => {
        state.budgetExpandedCat = isExpanded ? null : item.category;
        renderBudgetView(view);
      });
      wrap.appendChild(row);

      if (isExpanded && item.transactions.length > 0) {
        const txBox = createEl('div', 'budget-cat-txs');
        for (const tx of item.transactions.slice(0, 12)) {
          const txRow = createEl('div', 'budget-cat-tx-row');
          const label = tx.merchant ? `${tx.date.slice(5)} · ${tx.merchant}` : `${tx.date.slice(5)} · ${tx.category}`;
          txRow.append(
            createEl('span', '', label),
            createEl('span', 'tabular', formatExpenseAmount(tx.amount)),
          );
          txBox.appendChild(txRow);
        }
        wrap.appendChild(txBox);
      }
      els.budgetCatList.appendChild(wrap);
    }
  }

  function updateBudgetCatSumHint() {
    if (!els.budgetCatSumHint || !els.budgetCatInputs) return;
    let sum = 0;
    for (const input of els.budgetCatInputs.querySelectorAll('input[data-budget-cat]')) {
      const val = Math.max(0, Math.round(Number(input.value) || 0));
      sum += val;
    }
    els.budgetCatSumHint.textContent = sum > 0 ? `分類加總 NT$ ${formatCurrency(sum)}` : '未設定';
  }

  function readBudgetFormValues() {
    const monthlyTotal = Math.max(0, Math.round(Number(els.budgetTotalInput?.value) || 0));
    const categories = {};
    if (els.budgetCatInputs) {
      for (const input of els.budgetCatInputs.querySelectorAll('input[data-budget-cat]')) {
        const cat = input.dataset.budgetCat;
        const amt = Math.max(0, Math.round(Number(input.value) || 0));
        if (cat && amt > 0) categories[cat] = amt;
      }
    }
    return { monthlyTotal, categories };
  }

  function openBudgetModal() {
    if (!els.budgetModal || !els.budgetCatInputs) return;
    const catalogs = store.getCatalogs();
    const cfg = store.getLedgerBudget(state.activeLedger, state.selectedMonth);
    if (els.budgetModalTitle) {
      els.budgetModalTitle.textContent = `編輯 ${formatMonthPillLabel(state.selectedMonth)} 預算`;
    }
    if (els.budgetTotalInput) {
      els.budgetTotalInput.value = cfg.monthlyTotal > 0 ? String(cfg.monthlyTotal) : '';
    }
    els.budgetCatInputs.replaceChildren();
    for (const cat of catalogs.expenseCategories) {
      const row = createEl('label', 'budget-cat-input-row');
      const lbl = createEl('span', 'budget-cat-input-label');
      lbl.append(createCategoryBadgeEl(cat, 'sm'), createEl('span', '', cat));
      const input = createEl('input', 'text-input tabular');
      input.type = 'number';
      input.inputMode = 'numeric';
      input.min = '0';
      input.max = '99999999';
      input.step = '1';
      input.dataset.budgetCat = cat;
      input.placeholder = '不限';
      input.value = cfg.categories[cat] > 0 ? String(cfg.categories[cat]) : '';
      input.addEventListener('input', updateBudgetCatSumHint);
      row.append(lbl, input);
      els.budgetCatInputs.appendChild(row);
    }
    updateBudgetCatSumHint();
    if (els.budgetSheetPanel) els.budgetSheetPanel.style.transform = '';
    els.budgetModal.hidden = false;
  }

  function closeBudgetModal() {
    if (!els.budgetModal || els.budgetModal.hidden) return;
    els.budgetModal.hidden = true;
  }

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
      const catalogs = store.getCatalogs();
      state.sheetType = resolved;
      state.sheetCategory =
        resolved === TX_TYPE.income
          ? catalogs.incomeCategories[0] || INCOME_CATEGORIES[0]
          : catalogs.expenseCategories[0] || EXPENSE_CATEGORIES[0];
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
        const rawTxMonth = String(state.sheetDate || '').slice(0, 7);
        const todayMonth = formatLocalDate(new Date()).slice(0, 7);
        const txMonth = /^\d{4}-\d{2}$/.test(rawTxMonth) ? rawTxMonth : todayMonth;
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
    state.sheetCategory = catalogs.expenseCategories[0] || EXPENSE_CATEGORIES[0];
    state.sheetPayment = catalogs.paymentMethods.includes(lastPay)
      ? lastPay
      : catalogs.paymentMethods[0] || PAYMENT_METHODS[0];
    state.sheetCategoryTouched = false;
    state.sheetPaymentTouched = false;
    state.editorBudgetBase = null;
    state.sheetDate = formatLocalDate(new Date());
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
          if (!isLedgersTab && state.catalogTab !== 'paymentMethods') {
            left.appendChild(createCategoryBadgeEl(name, 22, 6));
          }
          left.appendChild(createEl('span', 'catalog-item-name', name));
        }
        const actions = createEl('div', 'catalog-item-actions');
        if (isPinnedMaster) {
          const badge = createEl('span', 'catalog-builtin-badge', '內建彙總');
          actions.appendChild(badge);
        } else {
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

  function renderSettingsSheet() {
    const cfg = store.getConfig();
    els.gasUrlInput.value = cfg.gasUrl;
    els.gasTokenInput.value = cfg.token;
    els.onboardingBanner.hidden = store.hasValidConfig();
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
      { showLedgerBadge: ledgerTarget === MASTER_LEDGER_NAME },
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
    resetAnalyticsSelections();
    renderAll({ animateDirection: dir, animateCurrency: true });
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
  async function runBackgroundSync() {
    const result = await syncEngine.syncPending();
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
      } else {
        res = isYearScope
          ? await syncEngine.refreshYear(targetYear)
          : await syncEngine.refreshMonth(state.selectedMonth);
        if (isYearScope && res.ok) {
          state.syncedYears.add(targetYear);
        }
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
        showToast(`已更新「${displayLabel} · ${amtText}」`);
      } else {
        store.addTransaction(payload);
        store.setLastPaymentMethod(state.sheetPayment);
        state.selectedMonth = payload.date.slice(0, 7);
        const targetPrefix =
          payload.ledger && payload.ledger !== state.activeLedger ? `至「${payload.ledger}」` : '';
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
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try {
            navigator.vibrate(15);
          } catch {
            // 安全忽略
          }
        }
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
          store.addCatalogItem(state.catalogTab, val);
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

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (
        state.sheetLedgerMenuOpen &&
        !e.target.closest('#sheet-ledger-dropdown')
      ) {
        closeSheetLedgerMenu();
      }
      if (
        state.ledgerPopoverOpen &&
        !e.target.closest('.ledger-switcher-wrap, #compact-ledger-btn, #ledger-popover')
      ) {
        closeLedgerPopover();
      }
      if (!document.querySelector('.tx-swipe-wrap.is-open')) return;
      if (e.target.closest('.tx-delete-underlay') || e.target.closest('.tx-swipe-wrap.is-open')) {
        return;
      }
      closeAllOpenSwipeRows();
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
    els.ledgerBudgetStrip.addEventListener('click', () => switchTab('budget'));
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
    renderAll();
    void swUpdater.checkForUpdate();
    void runBackgroundSync();
  });
  window.addEventListener('offline', renderAll);
  window.addEventListener('pagehide', flushPendingDeleteNow);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void swUpdater.checkForUpdate();
      void runBackgroundSync();
    }
  });
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

  if (els.checkUpdateBtn) {
    els.checkUpdateBtn.addEventListener('click', async () => {
      els.checkUpdateBtn.disabled = true;
      els.checkUpdateBtn.textContent = '檢查中…';
      try {
        const res = await swUpdater.checkForUpdate();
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

  els.appVersion.textContent = `SheetFlow v${APP_VERSION}`;
  runRecurringCheck({ showNotification: true });
  renderAll();
  goToPage(0, { animate: false });
  dismissSplashScreen();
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

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  initBrowserApp();
}
