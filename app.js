/**
 * SheetFlow 核心領域模型、同步引擎與 iOS PWA 介面控制器。
 * 純 ES6+ 零依賴模組，直接相容靜態託管與 Node 測試環境。
 */

export const APP_VERSION = '0.11.0.4';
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
    color: '#FF9500',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  },
  餐飲: {
    color: '#FF9500',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  },
  交通: {
    color: '#007AFF',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16"/><path d="M8 20l2-3"/><path d="M16 20l-2-3"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/></svg>',
  },
  居住日用: {
    color: '#34C759',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
  },
  居家: {
    color: '#34C759',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
  },
  日用: {
    color: '#30B0C7',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h14l-1.5 9h-11L5 10z"/><path d="M9 10l3-5 3 5"/></svg>',
  },
  運動娛樂: {
    color: '#AF52DE',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6z"/></svg>',
  },
  娛樂: {
    color: '#AF52DE',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6z"/></svg>',
  },
  個人打理: {
    color: '#FF2D55',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  },
  購物: {
    color: '#FF2D55',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  },
  醫療: {
    color: '#FF3B30',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-8.5-9A5 5 0 0 1 12 6a5 5 0 0 1 8.5 5c-1.5 4.5-8.5 9-8.5 9z"/></svg>',
  },
  固定與其他: {
    color: '#8E8E93',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18"/><path d="M8 15h4"/></svg>',
  },
  薪資: {
    color: '#34C759',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h5"/></svg>',
  },
  獎金: {
    color: '#FF9500',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8"/><path d="M12 8v12"/></svg>',
  },
  投資: {
    color: '#5856D6',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/></svg>',
  },
  副業: {
    color: '#30B0C7',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg>',
  },
  其他: {
    color: '#8E8E93',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/></svg>',
  },
});

const CUSTOM_BADGE_PALETTE = Object.freeze([
  '#007AFF',
  '#34C759',
  '#FF9500',
  '#FF2D55',
  '#AF52DE',
  '#30B0C7',
  '#5856D6',
  '#FF3B30',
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
      if (date === todayIso) label = `今天 · ${m}月${d}日（週${w}）`;
      else if (date === yesterdayIso) label = `昨天 · ${m}月${d}日（週${w}）`;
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
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error('金額必須為大於 0 的新台幣整數');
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
      if (currentInput !== '') {
        tokens.push(currentInput, op);
        currentInput = '';
      } else if (tokens.length >= 2) {
        tokens[tokens.length - 1] = op;
      }
    },
    backspace() {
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
      tokens = [];
      currentInput = '0';
    },
    setValue(amount) {
      const n = Number.isFinite(amount) ? Math.max(0, Math.trunc(amount)) : 0;
      tokens = [];
      currentInput = String(n).slice(0, MAX_DIGITS);
    },
    evaluate() {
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

  function forEachEffectiveTransaction(visitor, { month = '' } = {}) {
    const queue = readQueue();
    const queueById = new Map(queue.map((item) => [item.id, item]));
    const cache = readRemoteCache();
    const rowSets = month
      ? [Array.isArray(cache[month]) ? cache[month] : []]
      : Object.values(cache);

    for (const rows of rowSets) {
      if (!Array.isArray(rows)) continue;
      for (const row of rows) {
        if (!row || queueById.has(row.id)) continue;
        if (month && String(row.date || '').slice(0, 7) !== month) continue;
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
      if (item.op === QUEUE_OP.delete) continue;
      if (month && String(item.date || '').slice(0, 7) !== month) continue;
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

  function recordMerchant(name) {
    const clean = typeof name === 'string' ? name.trim().slice(0, 60) : '';
    if (!clean) return;
    const raw = readJson(storage, STORAGE_KEYS.merchants, {});
    const map = isPlainObject(raw) ? { ...raw } : {};
    const prev = isPlainObject(map[clean]) ? map[clean] : { count: 0, lastUsedAt: '' };
    map[clean] = { count: (Number(prev.count) || 0) + 1, lastUsedAt: clock() };
    writeJson(storage, STORAGE_KEYS.merchants, map);

    const catalogs = getCatalogs();
    if (catalogs.hiddenMerchants.includes(clean)) {
      catalogs.hiddenMerchants = catalogs.hiddenMerchants.filter((m) => m !== clean);
      if (!catalogs.merchants.includes(clean)) {
        catalogs.merchants = [clean, ...catalogs.merchants];
      }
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
    catalogs.updatedAt = clock();
    catalogs.dirty = true;
    return saveCatalogsState(catalogs);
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
    recordMerchant(valid.merchant);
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
      recordMerchant(valid.merchant);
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
    recordMerchant(valid.merchant);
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
    return { ...normalized };
  }

  function applyRemoteMonth(month, remoteRows) {
    if (!/^\d{4}-\d{2}$/.test(String(month || ''))) return;
    const catalogs = getCatalogs();
    const pendingRenames = getPendingRenames();
    const list = Array.isArray(remoteRows) ? remoteRows : [];
    const normalized = [];
    const remoteIds = new Set();

    for (const row of list) {
      if (!isPlainObject(row) || !row.id) continue;
      const id = String(row.id);
      remoteIds.add(id);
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
      normalized.push(entry);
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

  function getMonthView(month, ledger = null) {
    const rawTarget = typeof ledger === 'string' && ledger.trim() ? ledger.trim() : '';
    const targetLedger = rawTarget ? normalizeLedgerName(rawTarget) : '';
    const filterBySubLedger = Boolean(targetLedger && targetLedger !== MASTER_LEDGER_NAME);
    const visible = [];
    const allQueue = forEachEffectiveTransaction(
      (tx) => {
        if (filterBySubLedger && tx.ledger !== targetLedger) return;
        visible.push(tx);
      },
      { month },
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
      month,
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

    const syncRes = await syncPending();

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
          view: store.getMonthView(month),
        };
      }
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

  return {
    testConnection,
    syncPending,
    syncSettings,
    checkLedgerUsage,
    refreshMonth,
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
 * 依水平拖曳距離、視窗寬度與手勢速度判定橫向分頁目標（鉗制於 0 與 1）。
 */
export function computeSwipeTargetPage({ currentPage = 0, deltaX = 0, viewportWidth = 390, velocityX = 0 }) {
  const current = currentPage >= 1 ? 1 : 0;
  const width = Math.max(1, Number(viewportWidth) || 390);
  const ratio = deltaX / width;

  if (current === 0) {
    return deltaX < 0 && (ratio <= -0.22 || velocityX <= -0.35) ? 1 : 0;
  }
  return deltaX > 0 && (ratio >= 0.22 || velocityX >= 0.35) ? 0 : 1;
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
 * 推進 App Store iOS 26 液態水滴切換的阻尼彈簧物理狀態。
 */
export function stepDropletSpring(phys, dt = 1 / 60) {
  const stepDt = Math.min(0.032, Math.max(0.004, Number(dt) || 1 / 60));
  let x = Number(phys.x) || 0;
  let vx = Number(phys.vx) || 0;
  let swell = Math.max(0, Number(phys.swell) || 0);
  let vSwell = Number(phys.vSwell) || 0;
  const targetX = Number(phys.targetX) || 0;
  const dragTargetX = Number(phys.dragTargetX) || 0;
  const targetSwell = Number(phys.targetSwell) || 0;
  const dragging = Boolean(phys.dragging);

  const fx = dragging
    ? (dragTargetX - x) * 340 - vx * 24
    : (targetX - x) * 115 - vx * 16.5;
  vx += fx * stepDt;
  x += vx * stepDt;

  const speed = Math.abs(vx);
  const desiredSwell = dragging
    ? 1
    : Math.min(1, Math.max(targetSwell, speed * 0.55));
  const fs = (desiredSwell - swell) * 155 - vSwell * 17;
  vSwell += fs * stepDt;
  swell = Math.max(0, swell + vSwell * stepDt);

  const settled =
    !dragging &&
    Math.abs(targetX - x) < 0.0015 &&
    Math.abs(vx) < 0.004 &&
    Math.abs(desiredSwell - swell) < 0.004 &&
    Math.abs(vSwell) < 0.004;

  if (settled) {
    return {
      ...phys,
      x: targetX,
      vx: 0,
      swell: 0,
      vSwell: 0,
      settled: true,
    };
  }

  return {
    ...phys,
    x,
    vx,
    swell,
    vSwell,
    settled: false,
  };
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

function attachSheetDrag(grabEl, panelEl, onDismiss, onProgress = null) {
  if (!grabEl || !panelEl) return;
  let startY = 0;
  let dy = 0;
  let active = false;

  grabEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, .segmented')) return;
    startY = e.clientY;
    dy = 0;
    active = true;
    panelEl.style.transition = 'none';
    if (typeof grabEl.setPointerCapture === 'function') {
      try {
        grabEl.setPointerCapture(e.pointerId);
      } catch {
        // 測試或部分瀏覽器不支援 pointer capture 時安全忽略
      }
    }
  });

  grabEl.addEventListener('pointermove', (e) => {
    if (!active) return;
    dy = Math.max(0, e.clientY - startY);
    panelEl.style.transform = `translateY(${dy}px)`;
    if (onProgress) {
      const ratio = Math.min(1, dy / 260);
      onProgress(ratio);
    }
  });

  const finish = () => {
    if (!active) return;
    active = false;
    panelEl.style.transition = '';
    if (dy > 85) {
      if (onProgress) onProgress(null);
      onDismiss();
    } else {
      panelEl.style.transform = '';
      if (onProgress) onProgress(null);
    }
  };

  grabEl.addEventListener('pointerup', finish);
  grabEl.addEventListener('pointercancel', finish);
}

/**
 * 計算交易列左滑展開「刪除」按鈕之位移（嚴格限制於 [-actionWidth, 0]，不直接滑到底刪除）。
 */
export function computeSwipeRevealState({ deltaX = 0, wasOpen = false, actionWidth = 92 }) {
  const width = Math.max(1, Number(actionWidth) || 92);
  const base = wasOpen ? -width : 0;
  const offset = Math.max(-width, Math.min(0, base + (Number(deltaX) || 0)));
  const snappedOffset = offset <= -Math.round(width * 0.48) ? -width : 0;
  return {
    offset,
    snappedOffset,
    isOpen: snappedOffset < 0,
  };
}

function closeAllOpenSwipeRows(exceptWrap = null) {
  if (typeof document === 'undefined') return;
  for (const wrap of document.querySelectorAll('.tx-swipe-wrap.is-open')) {
    if (exceptWrap && wrap === exceptWrap) continue;
    wrap.classList.remove('is-open', 'is-swiping');
    const fg = wrap.querySelector('.tx-row-fg');
    if (fg) fg.style.transform = 'translateX(0)';
  }
}

function bindSwipeRow(wrapEl, fgEl) {
  const ACTION_WIDTH = 92;
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let wasOpen = false;
  let dragging = false;
  let lockedVertical = false;
  let moved = false;

  fgEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    startX = e.clientX;
    startY = e.clientY;
    wasOpen = wrapEl.classList.contains('is-open') || fgEl.style.transform.includes(`-${ACTION_WIDTH}`);
    currentX = wasOpen ? -ACTION_WIDTH : 0;
    dragging = true;
    lockedVertical = false;
    moved = false;
  });

  fgEl.addEventListener('pointermove', (e) => {
    if (!dragging || lockedVertical) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) {
      lockedVertical = true;
      dragging = false;
      return;
    }
    if (!wasOpen && dx > 6 && !moved) {
      lockedVertical = true;
      dragging = false;
      return;
    }
    if (Math.abs(dx) > 6) {
      if (!moved) {
        moved = true;
        wrapEl.classList.add('is-swiping');
        fgEl.classList.add('is-dragging');
        closeAllOpenSwipeRows(wrapEl);
      }
      currentX = computeSwipeRevealState({ deltaX: dx, wasOpen, actionWidth: ACTION_WIDTH }).offset;
      fgEl.style.transform = `translateX(${currentX}px)`;
    }
  });

  const finish = () => {
    if (!dragging) return;
    dragging = false;
    wrapEl.classList.remove('is-swiping');
    fgEl.classList.remove('is-dragging');
    if (!moved) return;

    fgEl.dataset.justSwiped = '1';
    window.setTimeout(() => {
      delete fgEl.dataset.justSwiped;
    }, 80);

    const { snappedOffset, isOpen } = computeSwipeRevealState({
      deltaX: currentX - (wasOpen ? -ACTION_WIDTH : 0),
      wasOpen,
      actionWidth: ACTION_WIDTH,
    });
    wrapEl.classList.toggle('is-open', isOpen);
    fgEl.style.transform = isOpen ? `translateX(${snappedOffset}px)` : 'translateX(0)';
  };

  fgEl.addEventListener('pointerup', finish);
  fgEl.addEventListener('pointercancel', finish);
}

function renderDonutSvg(svgEl, breakdown, totalExpense, selectedCategory, onToggleCategory) {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  svgEl.replaceChildren();

  if (!breakdown.length || totalExpense <= 0) {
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
  for (const item of breakdown) {
    const vis = getCategoryVisual(item.category);
    const segLen = (item.amount / totalExpense) * circumference;
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', '94');
    circle.setAttribute('cy', '94');
    circle.setAttribute('r', String(radius));
    circle.setAttribute('stroke', vis.color);
    circle.setAttribute('stroke-dasharray', `${Math.max(2, segLen - 2)} ${circumference}`);
    circle.setAttribute('stroke-dashoffset', String(-offset));
    const selected = selectedCategory === item.category;
    const dimmed = Boolean(selectedCategory && !selected);
    circle.setAttribute(
      'class',
      `donut-seg${selected ? ' is-selected' : ''}${dimmed ? ' is-dimmed' : ''}`,
    );
    circle.addEventListener('click', () => onToggleCategory(item.category));
    svgEl.appendChild(circle);
    offset += segLen;
  }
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

  const state = {
    activeTab: 'ledger', // 'ledger' | 'analytics'
    currentPage: 0,
    selectedMonth: formatLocalDate(new Date()).slice(0, 7),
    activeLedger: store.getActiveLedger(),
    ledgerPopoverOpen: false,
    filterCategory: null,
    ledgerFilterCategory: '',
    ledgerFilterPayment: '',
    catalogTab: 'ledgers',
    editingCatalogName: null,
    settingsTabIndex: 0,
    privacy: store.getPrivacyPrefs(),
    isSyncing: false,
    editingTx: null,
    sheetType: TX_TYPE.expense,
    sheetLedger: store.getActiveLedger(),
    sheetLedgerMenuOpen: false,
    sheetCategory: EXPENSE_CATEGORIES[0],
    sheetPayment: store.getLastPaymentMethod(),
    sheetDate: formatLocalDate(new Date()),
    sheetNote: '',
    calendarMonth: formatLocalDate(new Date()).slice(0, 7),
    toastTimer: null,
    pendingDeleteFlush: null,
    suppressTabClick: false,
    suppressHeaderClick: false,
    lastDisplayedAmounts: { expense: null, income: null, balance: null },
  };

  const els = {
    appStage: document.getElementById('app-stage'),
    topHeader: document.getElementById('top-header'),
    monthPill: document.getElementById('month-pill'),
    monthLabel: document.getElementById('month-label'),
    monthPicker: document.getElementById('month-picker'),
    syncNowBtn: document.getElementById('sync-now-btn'),
    syncPillText: document.getElementById('sync-pill-text'),
    openSettingsBtn: document.getElementById('open-settings-btn'),
    ledgerSwitcherBtn: document.getElementById('ledger-switcher-btn'),
    headerTitle: document.getElementById('header-title'),
    ledgerPopover: document.getElementById('ledger-popover'),
    recordsCount: document.getElementById('records-count'),
    pagerViewport: document.getElementById('pager-viewport'),
    pagerTrack: document.getElementById('pager-track'),
    recordsStatusBanner: document.getElementById('records-status-banner'),
    ledgerSummaryStrip: document.getElementById('ledger-summary-strip'),
    ledgerCatFilters: document.getElementById('ledger-cat-filters'),
    ledgerPayFilters: document.getElementById('ledger-pay-filters'),
    ledgerFilterSummary: document.getElementById('ledger-filter-summary'),
    viewLedger: document.getElementById('view-ledger'),
    viewAnalytics: document.getElementById('view-analytics'),
    analyticsCard: document.getElementById('analytics-card'),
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
    glassTabRest: document.getElementById('glass-tab-rest'),
    glassTabLens: document.getElementById('glass-tab-lens'),
    tabBtns: Array.from(document.querySelectorAll('.glass-tab-btn')),
    tabInners: Array.from(document.querySelectorAll('.glass-tab-btn .tab-inner')),
    navQueueBadge: document.getElementById('nav-queue-badge'),
    openCreateBtn: document.getElementById('open-create-btn'),
    editModal: document.getElementById('edit-modal'),
    editSheetPanel: document.getElementById('edit-sheet-panel'),
    editSheetGrab: document.getElementById('edit-sheet-grab'),
    editCancelBtn: document.getElementById('edit-cancel-btn'),
    editModalTitle: document.getElementById('edit-modal-title'),
    editTypeSeg: document.getElementById('edit-type-seg'),
    editSegmentBtns: Array.from(document.querySelectorAll('.edit-segment-btn')),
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
    noteModal: document.getElementById('note-modal'),
    noteCancelBtn: document.getElementById('note-cancel-btn'),
    noteDoneBtn: document.getElementById('note-done-btn'),
    noteClearBtn: document.getElementById('note-clear-btn'),
    noteCharCount: document.getElementById('note-char-count'),
    editNote: document.getElementById('edit-note'),
    dateModal: document.getElementById('date-modal'),
    calPrevMonthBtn: document.getElementById('cal-prev-month-btn'),
    calNextMonthBtn: document.getElementById('cal-next-month-btn'),
    calMonthTitle: document.getElementById('cal-month-title'),
    calDaysGrid: document.getElementById('cal-days-grid'),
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

  function renderTxGroupList(container, transactions, emptyMessage, animateStagger = false) {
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
      const rightParts = [];
      if (group.dayExpense > 0) rightParts.push(`支出 ${formatExpenseAmount(group.dayExpense)}`);
      if (group.dayIncome > 0) rightParts.push(`收入 ${formatIncomeAmount(group.dayIncome)}`);
      header.appendChild(createEl('span', 'tabular', rightParts.join(' · ')));
      section.appendChild(header);

      const card = createEl('div', 'inset-card');
      for (const tx of group.items) {
        const wrap = createEl('div', 'tx-swipe-wrap');
        const delUnderlay = createEl('button', 'tx-delete-underlay');
        delUnderlay.type = 'button';
        delUnderlay.setAttribute(
          'aria-label',
          `刪除 ${tx.merchant || tx.category} ${formatTxRawAmount(tx.type, tx.amount)}`,
        );
        delUnderlay.innerHTML =
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg><span>刪除</span>';
        delUnderlay.addEventListener('click', () => handleDeleteWithUndo(tx));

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
        if (state.activeLedger === MASTER_LEDGER_NAME && tx.ledger && tx.ledger !== MASTER_LEDGER_NAME) {
          titleLine.appendChild(createEl('span', 'tx-ledger-chip', tx.ledger));
        }
        main.appendChild(titleLine);
        if (tx.note) {
          main.appendChild(createEl('span', 'tx-note', tx.note));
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
            wrap.classList.remove('is-open');
            fg.style.transform = 'translateX(0)';
            return;
          }
          openEditSheet(tx);
        });
        bindSwipeRow(wrap, fg);

        wrap.append(delUnderlay, fg);
        card.appendChild(wrap);
      }
      section.appendChild(card);
      container.appendChild(section);
    });
  }

  function toggleCategoryFilter(category) {
    state.filterCategory = state.filterCategory === category ? null : category;
    renderAnalyticsView(store.getMonthView(state.selectedMonth, state.activeLedger));
  }

  function renderAnalyticsView(view) {
    const activeCat = state.filterCategory
      ? view.expenseBreakdown.find((b) => b.category === state.filterCategory)
      : null;

    els.breakdownHint.textContent = state.filterCategory ? '再點一次取消篩選' : '點擊分類篩選明細';
    renderDonutSvg(
      els.donutSvg,
      view.expenseBreakdown,
      view.totalExpense,
      state.filterCategory,
      toggleCategoryFilter,
    );

    els.donutCenterLabel.textContent = activeCat
      ? `${activeCat.category}（${activeCat.percentage}%）`
      : '本月總支出';
    els.donutCenterValue.textContent = formatExpenseAmount(
      activeCat ? activeCat.amount : view.totalExpense,
    );

    els.breakdownList.replaceChildren();
    if (view.expenseBreakdown.length === 0) {
      els.breakdownList.appendChild(createEl('div', 'empty-state', '本月尚無支出紀錄'));
    } else {
      for (const item of view.expenseBreakdown) {
        const vis = getCategoryVisual(item.category);
        const row = createEl(
          'button',
          `breakdown-row${state.filterCategory === item.category ? ' is-selected' : ''}`,
        );
        row.type = 'button';
        row.appendChild(createCategoryBadgeEl(item.category, 30, 8));

        const info = createEl('div', 'breakdown-info');
        const top = createEl('div', 'breakdown-top');
        top.appendChild(createEl('span', '', item.category));
        top.appendChild(
          createEl(
            'span',
            'tabular',
            `${formatExpenseAmount(item.amount)}（${item.percentage}%）`,
          ),
        );
        const track = createEl('div', 'breakdown-track');
        const fill = createEl('div', 'breakdown-fill');
        fill.style.width = `${Math.max(item.percentage, 3)}%`;
        fill.style.backgroundColor = vis.color;
        track.appendChild(fill);
        info.append(top, track);
        row.appendChild(info);
        row.addEventListener('click', () => toggleCategoryFilter(item.category));
        els.breakdownList.appendChild(row);
      }
    }

    els.analyticsFilterBanner.replaceChildren();
    if (state.filterCategory) {
      els.analyticsFilterBanner.hidden = false;
      els.analyticsFilterBanner.appendChild(
        createEl('span', '', `已篩選分類：${state.filterCategory}（支出）`),
      );
      const clearBtn = createEl('button', 'filter-clear-btn', '顯示全部');
      clearBtn.type = 'button';
      clearBtn.addEventListener('click', () => {
        state.filterCategory = null;
        renderAnalyticsView(view);
      });
      els.analyticsFilterBanner.appendChild(clearBtn);
    } else {
      els.analyticsFilterBanner.hidden = true;
    }

    const filteredTxs = state.filterCategory
      ? view.transactions.filter(
          (t) => t.type === TX_TYPE.expense && t.category === state.filterCategory,
        )
      : view.transactions;
    renderTxGroupList(els.analyticsTxGroups, filteredTxs, '此分類目前沒有明細');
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

  function renderLedgerFilterBar(view, filteredTxs) {
    if (!els.ledgerCatFilters || !els.ledgerPayFilters || !els.ledgerFilterSummary) return;

    const catalogs = store.getCatalogs();
    const catSet = new Set([
      ...catalogs.expenseCategories,
      ...catalogs.incomeCategories,
      ...view.transactions.map((t) => t.category).filter(Boolean),
    ]);
    const paySet = new Set([
      ...catalogs.paymentMethods,
      ...view.transactions.map((t) => t.paymentMethod).filter(Boolean),
    ]);

    els.ledgerCatFilters.replaceChildren();
    const catOptions = [{ value: '', label: '全部分類' }].concat(
      Array.from(catSet).map((c) => ({ value: c, label: c })),
    );
    for (const opt of catOptions) {
      const active = state.ledgerFilterCategory === opt.value;
      const btn = createEl('button', `filter-chip${active ? ' is-active' : ''}`, opt.label);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        state.ledgerFilterCategory =
          opt.value && state.ledgerFilterCategory === opt.value ? '' : opt.value;
        renderAll();
      });
      els.ledgerCatFilters.appendChild(btn);
    }

    els.ledgerPayFilters.replaceChildren();
    const payOptions = [{ value: '', label: '全部方式' }].concat(
      Array.from(paySet).map((p) => ({ value: p, label: p })),
    );
    for (const opt of payOptions) {
      const active = state.ledgerFilterPayment === opt.value;
      const btn = createEl('button', `filter-chip${active ? ' is-active' : ''}`, opt.label);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        state.ledgerFilterPayment =
          opt.value && state.ledgerFilterPayment === opt.value ? '' : opt.value;
        renderAll();
      });
      els.ledgerPayFilters.appendChild(btn);
    }

    const isFiltered = Boolean(state.ledgerFilterCategory || state.ledgerFilterPayment);
    els.ledgerFilterSummary.replaceChildren();
    if (!isFiltered) {
      els.ledgerFilterSummary.hidden = true;
      return;
    }

    els.ledgerFilterSummary.hidden = false;
    const parts = [];
    if (state.ledgerFilterCategory) parts.push(`分類：${state.ledgerFilterCategory}`);
    if (state.ledgerFilterPayment) parts.push(`方式：${state.ledgerFilterPayment}`);
    const filteredExp = filteredTxs
      .filter((t) => t.type !== TX_TYPE.income)
      .reduce((sum, t) => sum + t.amount, 0);
    const filteredInc = filteredTxs
      .filter((t) => t.type === TX_TYPE.income)
      .reduce((sum, t) => sum + t.amount, 0);
    const amountParts = [];
    if (filteredExp > 0 || filteredInc === 0) {
      amountParts.push(`支出 ${formatExpenseAmount(filteredExp)}`);
    }
    if (filteredInc > 0) {
      amountParts.push(`收入 ${formatIncomeAmount(filteredInc)}`);
    }
    els.ledgerFilterSummary.appendChild(
      createEl(
        'span',
        '',
        `篩選（${parts.join(' · ')}）：${filteredTxs.length} 筆 · ${amountParts.join(' · ')}`,
      ),
    );
    const resetBtn = createEl('button', 'filter-clear-btn', '清除');
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', () => {
      state.ledgerFilterCategory = '';
      state.ledgerFilterPayment = '';
      renderAll();
    });
    els.ledgerFilterSummary.appendChild(resetBtn);
  }

  function updateRecordsCountLabel(view, filteredCount, isLedgerFiltered) {
    els.recordsCount.textContent =
      state.activeTab === 'analytics'
        ? '支出分布'
        : isLedgerFiltered
        ? `篩選 ${filteredCount} / ${view.transactions.length} 筆`
        : `共 ${view.transactions.length} 筆`;
  }

  function closeLedgerPopover() {
    if (!state.ledgerPopoverOpen) return;
    state.ledgerPopoverOpen = false;
    if (els.ledgerPopover) els.ledgerPopover.hidden = true;
    if (els.ledgerSwitcherBtn) els.ledgerSwitcherBtn.setAttribute('aria-expanded', 'false');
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
          state.filterCategory = null;
          state.ledgerFilterCategory = '';
          state.ledgerFilterPayment = '';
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

  function renderAll({ animateDirection = 0, animateCurrency = false, revealDonut = false } = {}) {
    state.activeLedger = store.getActiveLedger();
    const view = store.getMonthView(state.selectedMonth, state.activeLedger);
    const isLedgerFiltered = Boolean(state.ledgerFilterCategory || state.ledgerFilterPayment);
    const filteredLedgerTxs = isLedgerFiltered
      ? filterTransactions(view.transactions, {
          category: state.ledgerFilterCategory || null,
          paymentMethod: state.ledgerFilterPayment || null,
        })
      : view.transactions;

    els.monthLabel.textContent = formatMonthPillLabel(state.selectedMonth);
    els.monthPicker.value = state.selectedMonth;
    els.headerTitle.textContent = state.activeLedger;
    renderLedgerPopover();
    updateRecordsCountLabel(view, filteredLedgerTxs.length, isLedgerFiltered);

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
    renderLedgerFilterBar(view, filteredLedgerTxs);

    // 雙頁並排保持最新狀態，支援即時跟手橫向滑動預覽下一頁
    renderTxGroupList(
      els.txGroups,
      filteredLedgerTxs,
      isLedgerFiltered
        ? '沒有符合此篩選條件的明細'
        : '此月份尚無明細，點右下角「＋」開始記一筆',
      animateDirection !== 0,
    );
    renderAnalyticsView(view);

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
    dragging: false,
    lastNow: 0,
    raf: 0,
    pulseTimer: 0,
  };

  function paintDroplet() {
    if (!els.glassTabs || !els.glassTabLens) return;
    const pct = (dropletPhys.x * 100).toFixed(3);
    const speedStretch = Math.min(0.14, Math.abs(dropletPhys.vx) * 0.025);
    const sx = 1 + dropletPhys.swell * 0.09 + speedStretch;
    const sy = 1 + dropletPhys.swell * 0.24 - speedStretch * 0.14;

    if (els.glassTabRest) {
      els.glassTabRest.style.transform = `translate3d(${pct}%, 0, 0)`;
      els.glassTabRest.style.opacity = Math.max(0, 1 - dropletPhys.swell * 1.4).toFixed(3);
    }
    els.glassTabLens.style.transform = `translate3d(${pct}%, 0, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    els.glassTabLens.style.opacity = Math.min(1, Math.max(0, dropletPhys.swell * 1.45)).toFixed(3);
    for (let i = 0; i < els.tabInners.length; i += 1) {
      const inner = els.tabInners[i];
      const prox = Math.max(0, 1 - Math.abs(dropletPhys.x - i) * 1.45);
      inner.style.setProperty('--mag', (1 + prox * (0.03 + dropletPhys.swell * 0.06)).toFixed(4));
      inner.style.setProperty('--lum', (1 + prox * (0.04 + dropletPhys.swell * 0.08)).toFixed(3));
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
    paintDroplet();
    if (!next.settled) {
      dropletPhys.raf = window.requestAnimationFrame(stepDropletLoop);
    } else {
      dropletPhys.lastNow = 0;
    }
  }

  function kickDroplet(pulseSwell) {
    if (prefersReducedMotion()) {
      dropletPhys.x = dropletPhys.dragging ? dropletPhys.dragTargetX : dropletPhys.targetX;
      dropletPhys.vx = 0;
      dropletPhys.swell = 0;
      dropletPhys.vSwell = 0;
      paintDroplet();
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
      }, 240);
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
    const clampedLens = Math.max(0, Math.min(1, progress));
    const clampedTrack = Math.max(-0.18, Math.min(1.18, progress));
    if (els.pagerTrack) {
      els.pagerTrack.classList.toggle('is-dragging', dragging);
      els.pagerTrack.style.transform = `translate3d(${(-50 * clampedTrack).toFixed(3)}%, 0, 0)`;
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
    const target = pageIndex >= 1 ? 1 : 0;
    const prevPage = state.currentPage;
    state.currentPage = target;
    state.activeTab = target === 1 ? 'analytics' : 'ledger';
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
      dropletPhys.x = target;
      dropletPhys.vx = 0;
      dropletPhys.swell = 0;
      dropletPhys.vSwell = 0;
      paintDroplet();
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
    const isLedgerFiltered = Boolean(state.ledgerFilterCategory || state.ledgerFilterPayment);
    const filteredCount = isLedgerFiltered
      ? filterTransactions(view.transactions, {
          category: state.ledgerFilterCategory || null,
          paymentMethod: state.ledgerFilterPayment || null,
        }).length
      : view.transactions.length;
    updateRecordsCountLabel(view, filteredCount, isLedgerFiltered);
    if (target === 1 && prevPage !== 1) {
      triggerTransientClass(els.donutSvg, 'is-revealing', 520);
    }
  }

  function switchTab(tab) {
    goToPage(tab === 'analytics' ? 1 : 0);
  }

  function handleDeleteWithUndo(tx) {
    flushPendingDeleteNow();
    const prevQueueItem = store.getQueue().find((q) => q.id === tx.id) || null;
    const res = store.queueDeleteTransaction(tx.id);
    if (res.coalesced === 'noop') return;

    renderAll();
    const shouldSync = res.coalesced !== 'discarded';
    const flushTimer = window.setTimeout(() => {
      state.pendingDeleteFlush = null;
      if (shouldSync) void runBackgroundSync();
    }, 4000);
    state.pendingDeleteFlush = { timer: flushTimer, shouldSync };

    const label = tx.merchant ? `${tx.merchant} · ${tx.category}` : tx.category;
    showToast(`已刪除「${label} · ${formatTxRawAmount(tx.type, tx.amount)}」`, () => {
      window.clearTimeout(flushTimer);
      state.pendingDeleteFlush = null;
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
    const scopedSuggestions = store.getMerchantSuggestions({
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
        if (els.editMerchant) {
          els.editMerchant.value = toggleMerchantChipValue(els.editMerchant.value, name);
          els.editError.hidden = true;
        }
        renderMerchantChips();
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
      const preview = formatNotePreview(state.sheetNote);
      els.editNotePreview.textContent = preview || '備註（選填，點此輸入多行說明）';
      els.editNoteTrigger.classList.toggle('is-placeholder', !preview);
    }

    const prevCalcText = els.calcValue.textContent;
    const nextCalcText = calc.formatDisplay();
    els.calcExpr.textContent = calc.getExpression();
    els.calcValue.textContent = nextCalcText;
    if (prevCalcText !== nextCalcText) {
      triggerTransientClass(els.calcValue, 'is-pop', 160);
    }

    els.calcSubmitBtn.textContent = '✓';
    els.calcSubmitBtn.disabled = !calc.hasOperator() && calc.getValue() <= 0;
  }

  function setStageDepth(open) {
    if (!els.appStage) return;
    els.appStage.style.transform = '';
    els.appStage.style.borderRadius = '';
    els.appStage.style.filter = '';
    els.appStage.classList.toggle('is-sheet-open', open);
  }

  function interpolateStageDepth(dismissRatio) {
    if (!els.appStage || prefersReducedMotion()) return;
    if (dismissRatio === null) {
      els.appStage.style.transition = '';
      els.appStage.style.transform = '';
      els.appStage.style.borderRadius = '';
      els.appStage.style.filter = '';
      return;
    }
    els.appStage.style.transition = 'none';
    const scale = 0.945 + 0.055 * dismissRatio;
    const ty = 8 * (1 - dismissRatio);
    const radius = 26 * (1 - dismissRatio);
    const bright = 0.86 + 0.14 * dismissRatio;
    els.appStage.style.transform = `scale(${scale.toFixed(4)}) translateY(${ty.toFixed(2)}px)`;
    els.appStage.style.borderRadius = `${radius.toFixed(1)}px`;
    els.appStage.style.filter = `brightness(${bright.toFixed(3)})`;
  }

  function updateNoteCharCount() {
    if (!els.noteCharCount || !els.editNote) return;
    const maxLen = els.editNote.maxLength > 0 ? els.editNote.maxLength : 200;
    els.noteCharCount.textContent = `${els.editNote.value.length} / ${maxLen}`;
  }

  function openNoteModal() {
    if (!els.noteModal || !els.editNote) return;
    closeSheetLedgerMenu();
    els.editNote.value = state.sheetNote;
    updateNoteCharCount();
    els.noteModal.hidden = false;
    // 須於使用者點擊同步堆疊內呼叫 focus()，iOS Safari 才會自動彈出虛擬鍵盤
    els.editNote.focus();
    const len = els.editNote.value.length;
    if (typeof els.editNote.setSelectionRange === 'function') {
      els.editNote.setSelectionRange(len, len);
    }
  }

  function closeNoteModal(save = false) {
    if (!els.noteModal || els.noteModal.hidden) return;
    if (save && els.editNote) {
      state.sheetNote = els.editNote.value;
      renderEditorSheet();
    } else if (els.editNote) {
      els.editNote.value = state.sheetNote;
    }
    els.noteModal.hidden = true;
  }

  function selectCalendarDate(isoDate) {
    state.sheetDate = isoDate;
    state.calendarMonth = resolveYearMonth(isoDate);
    renderCalendarModal();
    renderEditorSheet();
  }

  function renderCalendarModal() {
    if (!els.calDaysGrid || !els.calMonthTitle) return;
    const grid = buildCalendarMonthGrid(state.calendarMonth);
    const today = formatLocalDate(new Date());
    els.calMonthTitle.textContent = grid.label;
    els.calDaysGrid.replaceChildren();

    for (const cell of grid.cells) {
      const classes = ['cal-day-btn'];
      if (!cell.inCurrentMonth) classes.push('is-outside');
      if (cell.date === today) classes.push('is-today');
      if (cell.date === state.sheetDate) classes.push('is-selected');
      const btn = createEl('button', classes.join(' '), String(cell.day));
      btn.type = 'button';
      btn.dataset.calDate = cell.date;
      btn.setAttribute('aria-label', formatDateDisplayLabel(cell.date));
      btn.setAttribute('aria-pressed', String(cell.date === state.sheetDate));
      btn.addEventListener('click', () => selectCalendarDate(cell.date));
      els.calDaysGrid.appendChild(btn);
    }
  }

  function openDateModal() {
    if (!els.dateModal) return;
    closeSheetLedgerMenu();
    state.calendarMonth = resolveYearMonth(state.sheetDate);
    renderCalendarModal();
    if (els.editDateBtn) els.editDateBtn.setAttribute('aria-expanded', 'true');
    els.dateModal.hidden = false;
  }

  function closeDateModal() {
    if (!els.dateModal || els.dateModal.hidden) return;
    els.dateModal.hidden = true;
    if (els.editDateBtn) els.editDateBtn.setAttribute('aria-expanded', 'false');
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
    state.sheetDate = formatLocalDate(new Date());
    calc.clear();
    presentEditorSheet('', '');
  }

  function openEditSheet(tx) {
    closeLedgerPopover();
    closeSheetLedgerMenu();
    state.editingTx = tx;
    state.sheetLedger = tx.ledger ? normalizeLedgerName(tx.ledger) : state.activeLedger;
    state.sheetType = tx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    state.sheetCategory = tx.category;
    state.sheetPayment = tx.paymentMethod;
    state.sheetDate = tx.date || formatLocalDate(new Date());
    calc.setValue(tx.amount);
    presentEditorSheet(tx.merchant || '', tx.note || '');
  }

  function closeEditSheet() {
    closeNoteModal(false);
    closeDateModal();
    closeSheetLedgerMenu();
    state.editingTx = null;
    els.editModal.hidden = true;
    els.editError.hidden = true;
    if (els.settingsModal.hidden) setStageDepth(false);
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
    els.catalogItemsList.replaceChildren();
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
            } else if (state.catalogTab === 'expenseCategories') {
              if (state.filterCategory === name) state.filterCategory = trimmedNext;
              if (state.ledgerFilterCategory === name) state.ledgerFilterCategory = trimmedNext;
              if (state.sheetType === TX_TYPE.expense && state.sheetCategory === name) {
                state.sheetCategory = trimmedNext;
              }
            } else if (state.catalogTab === 'incomeCategories') {
              if (state.ledgerFilterCategory === name) state.ledgerFilterCategory = trimmedNext;
              if (state.sheetType === TX_TYPE.income && state.sheetCategory === name) {
                state.sheetCategory = trimmedNext;
              }
            } else if (state.catalogTab === 'paymentMethods') {
              if (state.ledgerFilterPayment === name) state.ledgerFilterPayment = trimmedNext;
              if (state.sheetPayment === name) state.sheetPayment = trimmedNext;
            } else if (isMerchantsTab && els.editMerchant && els.editMerchant.value.trim() === name) {
              els.editMerchant.value = trimmedNext;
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
        if (!isMerchantsTab && !isLedgersTab && state.catalogTab !== 'paymentMethods') {
          left.appendChild(createCategoryBadgeEl(name, 22, 6));
        }
        left.appendChild(createEl('span', 'catalog-item-name', name));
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
    try {
      if (isMerchantsTab) {
        store.deleteMerchantHistory(name);
      } else {
        if (isLedgersTab) {
          const hasLocalTxs = store.hasLedgerTransactions(name);
          const confirmed = await openConfirmDialog({
            title: `刪除帳本「${name}」？`,
            message: hasLocalTxs
              ? `刪除後，「${name}」原本的紀錄將一併搬移至「${MASTER_LEDGER_NAME}」，確定要刪除嗎？`
              : `確定要刪除帳本「${name}」嗎？若其他月份尚有紀錄，將一併搬移至「${MASTER_LEDGER_NAME}」。`,
            confirmLabel: '刪除並搬移',
            danger: true,
          });
          if (!confirmed) return;
        }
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
    setSegmentedThumbPreview(
      els.settingsTabSeg,
      Math.max(0, Math.min(2, progress)),
      dragging,
    );
    if (!els.settingsPagerTrack) return;
    const clamped = Math.max(-0.15, Math.min(2.15, progress));
    els.settingsPagerTrack.classList.toggle('is-dragging', dragging);
    els.settingsPagerTrack.style.transform = `translate3d(${((-100 / 3) * clamped).toFixed(4)}%, 0, 0)`;
  }

  function setSettingsTab(index, { animate = true } = {}) {
    if (els.settingsPagerViewport && els.settingsPagerViewport.scrollLeft !== 0) {
      els.settingsPagerViewport.scrollLeft = 0;
    }
    const target = Math.max(0, Math.min(2, Math.round(Number(index) || 0)));
    state.settingsTabIndex = target;
    if (els.settingsTabSeg) {
      els.settingsTabSeg.dataset.index = String(target);
    }
    const tabKeys = ['connection', 'catalogs', 'about'];
    const activeKey = tabKeys[target];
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

  function renderSettingsSheet() {
    const cfg = store.getConfig();
    els.gasUrlInput.value = cfg.gasUrl;
    els.gasTokenInput.value = cfg.token;
    els.onboardingBanner.hidden = store.hasValidConfig();
    renderCatalogManager();
  }

  function openSettingsSheet(forcedTabIndex = null) {
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    state.editingCatalogName = null;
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
    els.settingsModal.hidden = true;
    if (els.editModal.hidden) setStageDepth(false);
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
      const halfW = Math.max(48, els.glassTabs.clientWidth / 2);
      return Math.max(0, Math.min(1, anchorPage + (clientX - startX) / halfW));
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
      const progress = calcTabProgress(lastX);
      let target = progress >= 0.5 ? 1 : 0;
      if (vx >= 0.3) target = 1;
      else if (vx <= -0.3) target = 0;
      goToPage(target);
      window.setTimeout(() => {
        state.suppressTabClick = false;
      }, 90);
    };

    els.glassTabs.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const pressedBtn = e.target.closest('.glass-tab-btn');
      const rect = els.glassTabs.getBoundingClientRect();
      const pressedTab = pressedBtn
        ? pressedBtn.dataset.tab === 'analytics'
          ? 1
          : 0
        : e.clientX - rect.left >= rect.width / 2
        ? 1
        : 0;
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
      if (e.target.closest('button, input, a, .donut-seg, .filter-chip-row')) return;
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

      const width = Math.max(200, els.pagerViewport.clientWidth || 390);
      let progress = state.currentPage - dx / width;
      if (progress < 0) progress *= 0.25;
      else if (progress > 1) progress = 1 + (progress - 1) * 0.25;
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
      });
      goToPage(target);
    };

    els.pagerViewport.addEventListener('pointerup', finish);
    els.pagerViewport.addEventListener('pointercancel', finish);
  }

  function changeMonth(nextMonth) {
    const dir = computeMonthSlideDirection(state.selectedMonth, nextMonth);
    if (dir === 0) return;
    state.selectedMonth = nextMonth;
    state.filterCategory = null;
    state.ledgerFilterCategory = '';
    state.ledgerFilterPayment = '';
    renderAll({ animateDirection: dir, animateCurrency: true });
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
      if (els.monthPill) els.monthPill.style.transform = '';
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
      if (els.monthPill) els.monthPill.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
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
          changeMonth(shiftYearMonth(state.selectedMonth, dir));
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
      const res = await syncEngine.refreshMonth(state.selectedMonth);
      renderAll();
      showToast(res.ok ? '已同步最新帳本' : res.message || '同步未完成');
    } finally {
      state.isSyncing = false;
      updateStatusIndicators();
    }
  }

  /* ===== Event Wiring ===== */
  for (const btn of els.tabBtns) {
    btn.addEventListener('click', () => {
      if (state.suppressTabClick) return;
      switchTab(btn.dataset.tab);
    });
  }
  els.openCreateBtn.addEventListener('click', openCreateSheet);
  els.openSettingsBtn.addEventListener('click', () => openSettingsSheet());
  els.settingsDoneBtn.addEventListener('click', closeSettingsSheet);
  els.settingsModal.addEventListener('click', (e) => {
    if (e.target === els.settingsModal) closeSettingsSheet();
  });

  if (els.ledgerSwitcherBtn) {
    els.ledgerSwitcherBtn.addEventListener('click', () => {
      if (state.suppressHeaderClick) return;
      state.ledgerPopoverOpen = !state.ledgerPopoverOpen;
      if (els.ledgerPopover) els.ledgerPopover.hidden = !state.ledgerPopoverOpen;
      els.ledgerSwitcherBtn.setAttribute('aria-expanded', String(state.ledgerPopoverOpen));
    });
  }

  const syncMonthPicker = () => {
    if (/^\d{4}-\d{2}$/.test(els.monthPicker.value)) {
      changeMonth(els.monthPicker.value);
    } else {
      els.monthPicker.value = state.selectedMonth;
    }
  };
  els.monthPicker.addEventListener('change', syncMonthPicker);
  els.monthPicker.addEventListener('blur', syncMonthPicker);
  els.syncNowBtn.addEventListener('click', () => void triggerFullSync());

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
    });
  }

  if (els.editDateBtn) {
    els.editDateBtn.addEventListener('click', openDateModal);
  }
  if (els.calPrevMonthBtn) {
    els.calPrevMonthBtn.addEventListener('click', () => {
      state.calendarMonth = shiftYearMonth(state.calendarMonth, -1);
      renderCalendarModal();
    });
  }
  if (els.calNextMonthBtn) {
    els.calNextMonthBtn.addEventListener('click', () => {
      state.calendarMonth = shiftYearMonth(state.calendarMonth, 1);
      renderCalendarModal();
    });
  }
  if (els.calTodayBtn) {
    els.calTodayBtn.addEventListener('click', () => selectCalendarDate(formatLocalDate(new Date())));
  }
  if (els.calDoneBtn) {
    els.calDoneBtn.addEventListener('click', closeDateModal);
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
    els.editNote.addEventListener('input', updateNoteCharCount);
  }
  if (els.noteClearBtn && els.editNote) {
    els.noteClearBtn.addEventListener('click', () => {
      els.editNote.value = '';
      updateNoteCharCount();
      els.editNote.focus();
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
      if (e.target === els.noteModal) closeNoteModal(false);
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
    renderEditorSheet();
  });

  els.editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (calc.hasOperator()) {
      calc.evaluate();
      renderEditorSheet();
      return;
    }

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

    closeEditSheet();
    renderAll();
    void runBackgroundSync();
  });

  if (els.sheetLedgerBtn) {
    els.sheetLedgerBtn.addEventListener('click', () => {
      setSheetLedgerMenuOpen(!state.sheetLedgerMenuOpen);
    });
  }

  els.editCancelBtn.addEventListener('click', closeEditSheet);
  els.editDeleteBtn.addEventListener('click', () => {
    if (!state.editingTx) return;
    const target = state.editingTx;
    closeEditSheet();
    handleDeleteWithUndo(target);
  });
  els.editRevertBtn.addEventListener('click', () => {
    if (!state.editingTx) return;
    store.discardQueueItem(state.editingTx.id);
    closeEditSheet();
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
    else if (els.noteModal && !els.noteModal.hidden) closeNoteModal(false);
    else if (els.dateModal && !els.dateModal.hidden) closeDateModal();
    else if (state.sheetLedgerMenuOpen) closeSheetLedgerMenu();
    else if (state.ledgerPopoverOpen) closeLedgerPopover();
    else if (!els.editModal.hidden) closeEditSheet();
    else if (!els.settingsModal.hidden) closeSettingsSheet();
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

  els.clearConfigBtn.addEventListener('click', () => {
    store.clearConfig();
    els.connectionResult.hidden = true;
    renderSettingsSheet();
    renderAll();
    showToast('已清除本機連線設定');
  });

  for (const btn of els.settingsTabBtns) {
    btn.addEventListener('click', () => {
      const tabOrder = ['connection', 'catalogs', 'about'];
      const idx = tabOrder.indexOf(btn.dataset.settingsTab);
      if (idx >= 0) setSettingsTab(idx);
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
        const name = els.catalogAddInput ? els.catalogAddInput.value : '';
        if (state.catalogTab === 'merchants') {
          store.addMerchantHistory(name);
        } else {
          store.addCatalogItem(state.catalogTab, name);
        }
        if (els.catalogAddInput) els.catalogAddInput.value = '';
        renderCatalogManager();
        renderAll();
        if (!els.editModal.hidden) renderEditorSheet();
        showToast(`已新增「${name.trim()}」`);
        void runBackgroundSync();
      } catch (err) {
        showToast(err.message || '無法新增項目');
      }
    });
  }

  attachSheetDrag(els.editSheetGrab, els.editSheetPanel, closeEditSheet, interpolateStageDepth);
  attachSheetDrag(
    els.settingsSheetGrab,
    els.settingsSheetPanel,
    closeSettingsSheet,
    interpolateStageDepth,
  );
  bindGlassTabDrag();
  bindPagerSwipe();
  bindTopHeaderSwipe();
  bindSettingsPagerSwipe();
  bindEditorTypeSwipe();
  bindSegmentedDrag(els.editTypeSeg, {
    count: 2,
    getIndex: () => (state.sheetType === TX_TYPE.income ? 1 : 0),
    onSelect: (idx) => setEditorType(idx === 1 ? TX_TYPE.income : TX_TYPE.expense),
  });
  bindSegmentedDrag(els.settingsTabSeg, {
    count: 3,
    getIndex: () => state.settingsTabIndex,
    onProgress: (progress, dragging) => {
      if (dragging) setSettingsPagerProgress(progress, true);
    },
    onSelect: (idx) => setSettingsTab(idx),
  });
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
        !e.target.closest('.ledger-switcher-wrap')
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
    els.viewLedger.addEventListener('scroll', () => closeAllOpenSwipeRows(), { passive: true });
  }
  if (els.viewAnalytics) {
    els.viewAnalytics.addEventListener('scroll', () => closeAllOpenSwipeRows(), { passive: true });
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

  els.appVersion.textContent = `SheetFlow v${APP_VERSION}`;
  renderAll();
  goToPage(0, { animate: false });

  if (!store.hasValidConfig()) {
    openSettingsSheet();
  } else if (navigator.onLine !== false) {
    void runBackgroundSync();
  }
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  initBrowserApp();
}
