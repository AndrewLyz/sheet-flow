/**
 * SheetFlow — 備註 #標籤、快速範本、複製草稿與左滑物理計算模組（純函式 / 無 DOM 依賴）
 */

import {
  TX_TYPE,
  SYNC_STATUS,
  MASTER_LEDGER_NAME,
  isPlainObject,
  normalizeLedgerName,
  formatLocalDate,
} from './domain.js';
import {
  normalizeTagName,
  parseTagsField,
  serializeTagsField,
} from './config/sheetSchema.js';

export { normalizeTagName, parseTagsField, serializeTagsField };

const DEFAULT_EXPENSE_CAT_FALLBACK = '飲食';
const DEFAULT_PAYMENT_FALLBACK = '現金';

const NOTE_TAG_REGEX = /#([^\s#.,;:!?，。；：！？、()（）[\]{}]+)/g;
const SINGLE_TAG_REGEX = /^#([^\s#.,;:!?，。；：！？、()（）[\]{}]+)$/;
export const DEFAULT_QUICK_TAGS = ['#報帳', '#代墊', '#旅遊', '#聚餐'];

const DEFAULT_SETTLE_TARGET_MAP = Object.freeze({
  '#報帳': '#已報帳',
  '#代墊': '#已結清',
  報帳: '已報帳',
  代墊: '已結清',
});

/**
 * 合併交易之獨立 `tags` 欄位與歷史備註中的 `#標籤`，回傳去重保序的純文字標籤陣列（不含 `#` 前綴）。
 */
export function getTransactionTags(tx) {
  if (!tx) return [];
  const seen = new Set();
  const out = [];
  for (const t of parseTagsField(tx.tags)) {
    if (!seen.has(t)) {
      seen.add(t);
      out.push(t);
    }
  }
  for (const legacy of extractNoteTags(tx.note)) {
    const clean = normalizeTagName(legacy);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

/**
 * 在標籤陣列中切換指定標籤（已存在則移除，不存在則附加）。
 */
export function toggleTagInList(tags = [], rawTag = '') {
  const clean = normalizeTagName(rawTag);
  const current = parseTagsField(tags);
  if (!clean) return current;
  if (current.includes(clean)) {
    return current.filter((t) => t !== clean);
  }
  return [...current, clean];
}

/**
 * 依來源標籤回傳智慧預帶的結清目標標籤。
 */
export function resolveDefaultSettleTargetTag(sourceTag) {
  const raw = String(sourceTag || '').trim();
  if (!raw) return '';
  if (DEFAULT_SETTLE_TARGET_MAP[raw]) return DEFAULT_SETTLE_TARGET_MAP[raw];
  const clean = normalizeTagName(raw);
  return DEFAULT_SETTLE_TARGET_MAP[clean] || '';
}

/**
 * 若搜尋字串剛好為單一合法 `#標籤`，回傳正規化後的 `#標籤`，否則回傳 `null`。
 */
export function extractSingleFilterTag(query) {
  const trimmed = String(query || '').trim();
  if (!trimmed) return null;
  const match = SINGLE_TAG_REGEX.exec(trimmed);
  return match ? `#${match[1]}` : null;
}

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
 * 將備註中的 `sourceTag` 替換為 `targetTag`（若 `targetTag` 為空則移除；若目標標籤已存在則避免重複）。
 */
export function replaceNoteTag(note, sourceTag, targetTag = '') {
  const current = String(note || '');
  const cleanSrc = String(sourceTag || '').trim().replace(/^#*/, '');
  if (!cleanSrc || !current.includes('#')) return current;
  const srcToken = `#${cleanSrc}`;
  const rawTarget = String(targetTag || '').trim().replace(/^#*/, '');
  const targetToken = rawTarget ? `#${rawTarget.replace(/[\s#.,;:!?，。；：！？、()（）[\]{}]+/g, '')}` : '';
  if (targetToken === srcToken) return current;

  const existing = extractNoteTags(current);
  if (!existing.includes(srcToken)) return current;

  const effectiveReplacement = targetToken && !existing.includes(targetToken) ? targetToken : '';
  let replacedOnce = false;

  const next = current
    .split('\n')
    .map((line) => {
      NOTE_TAG_REGEX.lastIndex = 0;
      return line
        .replace(NOTE_TAG_REGEX, (fullMatch) => {
          if (fullMatch !== srcToken) return fullMatch;
          if (effectiveReplacement && !replacedOnce) {
            replacedOnce = true;
            return effectiveReplacement;
          }
          return '';
        })
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
    })
    .filter((line, idx, arr) => line.length > 0 || (idx > 0 && idx < arr.length - 1))
    .join('\n')
    .trim();

  return next;
}

/**
 * 將篩選後的交易清單格式化為適合 LINE / 文字貼上的明細摘要。
 */
export function formatFilteredTransactionsForShare(
  transactions = [],
  { title = '', truncated = false } = {},
) {
  const rows = (Array.isArray(transactions) ? transactions : [])
    .filter(Boolean)
    .slice()
    .sort((a, b) => {
      const dateCmp = String(a.date || '').localeCompare(String(b.date || ''));
      if (dateCmp !== 0) return dateCmp;
      const createdCmp = String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
      if (createdCmp !== 0) return createdCmp;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });

  const years = new Set(
    rows
      .map((tx) => String(tx.date || '').slice(0, 4))
      .filter((y) => /^\d{4}$/.test(y)),
  );
  const multiYear = years.size > 1;
  const header = `【${title || `篩選明細（${rows.length} 筆）`}】`;
  let totalExpense = 0;
  let totalIncome = 0;

  const fmtAmt = (val) => Math.max(0, Math.round(Number(val) || 0)).toLocaleString('en-US');
  const lines = rows.map((tx) => {
    const rawDate = String(tx.date || '').slice(0, 10);
    const dateLabel = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? multiYear
        ? rawDate.replace(/-/g, '/')
        : rawDate.slice(5).replace('-', '/')
      : rawDate || '--/--';
    const isIncome = tx.type === TX_TYPE.income;
    const amt = Math.max(0, Math.round(Number(tx.amount) || 0));
    if (isIncome) totalIncome += amt;
    else totalExpense += amt;
    const merchant = String(tx.merchant || '').trim();
    const category = String(tx.category || '').trim() || DEFAULT_EXPENSE_CAT_FALLBACK;
    const label = merchant ? `${merchant}（${category}）` : category;
    const cleanNote = stripNoteTags(tx.note).replace(/\s+/g, ' ').trim();
    const sign = isIncome ? '+' : '-';
    return `${dateLabel} ${label} ${sign}NT$ ${fmtAmt(amt)}${cleanNote ? `｜${cleanNote}` : ''}`;
  });

  const footerParts = [];
  if (totalExpense > 0 || totalIncome === 0) {
    footerParts.push(`支出合計 NT$ ${fmtAmt(totalExpense)}`);
  }
  if (totalIncome > 0) {
    footerParts.push(`收入合計 NT$ ${fmtAmt(totalIncome)}`);
  }
  if (totalExpense > 0 && totalIncome > 0) {
    const net = totalIncome - totalExpense;
    const netSign = net > 0 ? '+' : net < 0 ? '-' : '';
    footerParts.push(`結餘 ${netSign}NT$ ${fmtAmt(Math.abs(net))}`);
  }

  let output = `${header}\n${lines.join('\n')}\n──────────\n${footerParts.join(' · ')}（共 ${rows.length} 筆）`;
  if (truncated) {
    output += `\n（註：僅含目前已載入的前 ${rows.length} 筆）`;
  }
  return output;
}

/**
 * 彙整交易清單內所有標籤（合併獨立 tags 與歷史備註 #標籤）的筆數與收支金額。
 */
export function collectNoteTagsSummary(transactions = []) {
  const map = new Map();
  for (const tx of Array.isArray(transactions) ? transactions : []) {
    if (!tx) continue;
    const tags = getTransactionTags(tx);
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
        : DEFAULT_PAYMENT_FALLBACK;
    const amount = Math.max(0, Math.round(Number(raw.amount) || 0));
    const tags = parseTagsField(raw.tags);
    const subcategory =
      typeof raw.subcategory === 'string' ? raw.subcategory.trim().slice(0, 30) : '';
    result.push({
      id,
      name: name.slice(0, 40),
      type,
      ledger,
      category,
      subcategory,
      paymentMethod,
      merchant,
      note,
      tags,
      amount,
    });
    if (result.length >= MAX_QUICK_TEMPLATES) break;
  }
  return result;
}

/**
 * 依核心欄位（不含日期）比對目前編輯器內容是否已存在於常用範本清單。
 */
export function findMatchingQuickTemplate(templates, draft) {
  if (!Array.isArray(templates) || !isPlainObject(draft)) return null;
  const dType = draft.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
  const dLedger = draft.ledger ? normalizeLedgerName(draft.ledger) : MASTER_LEDGER_NAME;
  const dCategory = String(draft.category || '').trim();
  const dSubcategory = String(draft.subcategory || '').trim();
  const dPayment = String(draft.paymentMethod || '').trim();
  const dMerchant = String(draft.merchant || '').trim();
  const dNote = String(draft.note || '').trim();
  const dTags = parseTagsField(draft.tags).join(',');
  const dAmount = Math.max(0, Math.round(Number(draft.amount) || 0));
  for (const tpl of templates) {
    if (!tpl) continue;
    const tType = tpl.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    const tLedger = tpl.ledger ? normalizeLedgerName(tpl.ledger) : MASTER_LEDGER_NAME;
    const tCategory = String(tpl.category || '').trim();
    const tSubcategory = String(tpl.subcategory || '').trim();
    const tPayment = String(tpl.paymentMethod || '').trim();
    const tMerchant = String(tpl.merchant || '').trim();
    const tNote = String(tpl.note || '').trim();
    const tTags = parseTagsField(tpl.tags).join(',');
    const tAmount = Math.max(0, Math.round(Number(tpl.amount) || 0));
    if (
      tType === dType &&
      tLedger === dLedger &&
      tCategory === dCategory &&
      tSubcategory === dSubcategory &&
      tPayment === dPayment &&
      tMerchant === dMerchant &&
      tNote === dNote &&
      tTags === dTags &&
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
  tags = [],
} = {}) {
  const numAmt = Math.max(0, Number(amount) || 0);
  if (numAmt > 0) return true;
  if (String(expression || '').trim().length > 0) return true;
  if (String(merchant || '').trim().length > 0) return true;
  if (String(note || '').trim().length > 0) return true;
  if (Array.isArray(tags) && tags.length > 0) return true;
  return false;
}

/**
 * 依既有交易建立今日的新增草稿（保留收支、帳本、分類、付款方式、店家、備註、標籤與金額）。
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
    category: String(tx.category || '').trim() || DEFAULT_EXPENSE_CAT_FALLBACK,
    subcategory: String(tx.subcategory || '').trim(),
    paymentMethod: String(tx.paymentMethod || '').trim() || DEFAULT_PAYMENT_FALLBACK,
    merchant: String(tx.merchant || ''),
    note: stripNoteTags(tx.note),
    tags: getTransactionTags(tx),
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
