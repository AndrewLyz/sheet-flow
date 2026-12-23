/**
 * SheetFlow — 財務分析引擎（月/年/自訂區間 KPI、多維度佔比、時間趨勢、Top 5 與 #標籤彙總）
 */

import { extractNoteTags } from './tags-and-templates.js';

const MASKED_AMOUNT_REF = '****';
const TX_TYPE_REF = Object.freeze({
  expense: '支出',
  income: '收入',
});

function formatLocalDateFallback(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeLedgerNameFallback(rawLedger) {
  const clean = String(rawLedger || '').trim().slice(0, 30);
  if (!clean || clean === '日常帳本') return '總帳本';
  return clean;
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
    return { text: MASKED_AMOUNT_REF, cls: '', masked: true };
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
  if (rate < -999) {
    return { text: '<-999%', cls: 'is-warn', masked: false };
  }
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
    return normalizeLedgerNameFallback(tx?.ledger);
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
    : formatLocalDateFallback(new Date());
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
  todayIso = formatLocalDateFallback(new Date()),
) {
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? String(todayIso)
    : formatLocalDateFallback(new Date());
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
export function resolveCustomRangePreset(preset, todayIso = formatLocalDateFallback(new Date())) {
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? String(todayIso)
    : formatLocalDateFallback(new Date());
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
  txType = TX_TYPE_REF.expense,
  dimension = 'category',
  selectedDimKey = null,
  transactions = [],
  prevTransactions = [],
  todayIso = formatLocalDateFallback(new Date()),
  billingStartDay = 1,
} = {}) {
  const safeScope = scope === 'year' ? 'year' : scope === 'custom' ? 'custom' : 'month';
  const safeType = txType === TX_TYPE_REF.income ? TX_TYPE_REF.income : TX_TYPE_REF.expense;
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
    if (tx.type === TX_TYPE_REF.income) {
      totalIncome += amt;
    } else {
      totalExpense += amt;
    }
    if ((tx.type === TX_TYPE_REF.income ? TX_TYPE_REF.income : TX_TYPE_REF.expense) === safeType) {
      scopedList.push({ ...tx, amount: amt });
    }
  }

  let prevExpense = 0;
  for (const tx of prevList) {
    if (!tx || tx.type === TX_TYPE_REF.income) continue;
    prevExpense += Math.max(0, Math.round(Number(tx.amount) || 0));
  }

  const scopedTotal = safeType === TX_TYPE_REF.income ? totalIncome : totalExpense;

  // Elapsed denominator
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? todayIso
    : formatLocalDateFallback(new Date());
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

  const safeBillingDay = Math.max(1, Math.min(28, Math.floor(Number(billingStartDay) || 1)));
  let cycleStartDate = '';
  let cycleEndDate = '';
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
  } else if (safeBillingDay > 1) {
    const [yNum, mNum] = cleanMonth.split('-').map(Number);
    const prevY = mNum === 1 ? yNum - 1 : yNum;
    const prevM = mNum === 1 ? 12 : mNum - 1;
    cycleStartDate = `${prevY}-${String(prevM).padStart(2, '0')}-${String(safeBillingDay).padStart(2, '0')}`;
    cycleEndDate = `${cleanMonth}-${String(safeBillingDay - 1).padStart(2, '0')}`;
    const totalDays =
      Math.round((parseIsoDateUtc(cycleEndDate) - parseIsoDateUtc(cycleStartDate)) / 86400000) + 1;
    const isCurrentMonth = cleanToday >= cycleStartDate && cleanToday <= cycleEndDate;
    const daysElapsed = isCurrentMonth
      ? Math.max(
          1,
          Math.min(
            totalDays,
            Math.round((parseIsoDateUtc(cleanToday) - parseIsoDateUtc(cycleStartDate)) / 86400000) +
              1,
          ),
        )
      : totalDays;
    monthBucketCount = daysElapsed;
    avgDivisor = daysElapsed;
    avgSubtitle = isCurrentMonth ? `已累積 ${daysElapsed} 天` : `共 ${daysElapsed} 天`;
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
    if ((tx.type === TX_TYPE_REF.income ? TX_TYPE_REF.income : TX_TYPE_REF.expense) !== safeType) continue;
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
    const tickStep = Math.max(5, Math.ceil(customRange.dayCount / 6));
    for (let i = 0; i < customRange.dayCount; i += 1) {
      const key = shiftIsoDate(customRange.startDate, i);
      const mNum = Number(key.slice(5, 7));
      const dNum = Number(key.slice(8, 10));
      const agg = bucketTotals.get(key) || { total: 0, count: 0 };
      buckets.push({
        key,
        num: dNum,
        tick: i === 0 || i % tickStep === 0 ? String(dNum) : '',
        shortLabel: `${mNum}/${dNum}`,
        fullLabel: `${mNum}月${dNum}日`,
        total: agg.total,
        count: agg.count,
      });
    }
  } else if (safeBillingDay > 1 && cycleStartDate) {
    for (let i = 0; i < monthBucketCount; i += 1) {
      const key = shiftIsoDate(cycleStartDate, i);
      const mNum = Number(key.slice(5, 7));
      const dNum = Number(key.slice(8, 10));
      const agg = bucketTotals.get(key) || { total: 0, count: 0 };
      buckets.push({
        key,
        num: dNum,
        tick: i === 0 || i % 5 === 0 ? String(dNum) : '',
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
    txType = TX_TYPE_REF.expense,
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

  const safeType = txType === TX_TYPE_REF.income ? TX_TYPE_REF.income : TX_TYPE_REF.expense;
  return list.filter((tx) => {
    if (!tx) return false;
    const type = tx.type === TX_TYPE_REF.income ? TX_TYPE_REF.income : TX_TYPE_REF.expense;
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
