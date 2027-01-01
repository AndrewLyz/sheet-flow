/**
 * SheetFlow — 單一欄位 Schema 與 Google OAuth 2.0 預設設定檔（Single Source of Truth）
 *
 * 所有分頁名稱、欄位名稱、型別、預設順序與讀寫對應皆由此處統一定義。
 * 未來新增欄位只需修改此檔並 push 至 GitHub Pages，App 連線時會自動在右側補齊缺少的標題列。
 */

export const DEFAULT_GOOGLE_CLIENT_ID =
  '1017268170341-4j0cvvos6rrcv7akq8vb7mrno26qd1oe.apps.googleusercontent.com';

// 部署 Cloudflare Worker（worker/src/index.js）後填入正式網址即可啟用長期靜默續期；
// 留空時會自動降級為純前端 1 小時 Token Client 模式。
export const DEFAULT_AUTH_PROXY_URL =
  'https://sheetflow-auth-proxy.acvin731102.workers.dev';

export const GOOGLE_OAUTH_SCOPES = Object.freeze([
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/userinfo.email',
]);

export const REQUIRED_GOOGLE_SCOPES = Object.freeze([
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
]);

export const DEFAULT_SPREADSHEET_TITLE = 'SheetFlow 記帳本';

export const DEFAULT_LEDGERS = Object.freeze(['總帳本']);

export const DEFAULT_EXPENSE_CATEGORIES = Object.freeze([
  '飲食',
  '運動娛樂',
  '交通',
  '居住日用',
  '個人打理',
  '固定與其他',
]);

export const DEFAULT_INCOME_CATEGORIES = Object.freeze([
  '薪資',
  '獎金',
  '投資',
  '副業',
  '其他',
]);

export const DEFAULT_PAYMENT_METHODS = Object.freeze([
  '現金',
  '信用卡',
  '轉帳',
  '數位扣款',
]);

export const LEGACY_DEFAULT_SUBCATEGORIES = Object.freeze({
  飲食: Object.freeze(['早餐', '午餐', '晚餐', '飲料', '聚餐']),
  交通: Object.freeze(['通勤', '計程車', '加油', '停車']),
  居住日用: Object.freeze(['日用品', '水電瓦斯', '房租']),
  運動娛樂: Object.freeze(['運動', '電影', '訂閱']),
  個人打理: Object.freeze(['服飾', '理髮', '保養']),
  固定與其他: Object.freeze(['電信', '保險', '雜支']),
});

export const DEFAULT_SUBCATEGORIES = Object.freeze({
  飲食: Object.freeze(['早餐', '午餐', '晚餐', '飲料點心']),
  運動娛樂: Object.freeze(['運動健身', '聚會活動', '遊戲影音', '旅遊']),
  交通: Object.freeze(['加油', '大眾運輸', '停車過路', '計程車']),
  居住日用: Object.freeze(['房租', '水電網路', '日用品', '家電修繕']),
  個人打理: Object.freeze(['服飾鞋包', '理髮美容', '醫療保健']),
  固定與其他: Object.freeze(['保險稅金', '訂閱服務', '紅白包', '其他']),
  薪資: Object.freeze(['月薪', '加班費']),
  獎金: Object.freeze(['年終', '績效']),
  投資: Object.freeze(['股息', '資本利得']),
  副業: Object.freeze(['接案', '兼職']),
  其他: Object.freeze(['退款', '紅包']),
});

export const DEFAULT_CATEGORY_TAGS = DEFAULT_SUBCATEGORIES;

export const DEFAULT_COMMON_TAGS = Object.freeze(['報帳', '代墊', '旅遊']);

export const SHEET_SCHEMA = Object.freeze({
  transactions: Object.freeze({
    title: 'Transactions',
    columns: Object.freeze([
      Object.freeze({ key: 'id', header: 'ID', type: 'string', required: true }),
      Object.freeze({ key: 'date', header: '日期', type: 'date', required: true }),
      Object.freeze({ key: 'type', header: '類型', type: 'string', required: true }),
      Object.freeze({ key: 'category', header: '分類', type: 'string', required: true }),
      Object.freeze({ key: 'amount', header: '金額', type: 'number', required: true }),
      Object.freeze({ key: 'paymentMethod', header: '付款方式', type: 'string', required: true }),
      Object.freeze({ key: 'note', header: '備註', type: 'string', required: false }),
      Object.freeze({ key: 'syncedAt', header: '同步時間', type: 'datetime', required: false }),
      Object.freeze({ key: 'merchant', header: '店家／對象', type: 'string', required: false }),
      Object.freeze({ key: 'ledger', header: '帳本', type: 'string', required: false }),
      Object.freeze({ key: 'tags', header: '標籤', type: 'string', required: false }),
      Object.freeze({ key: 'subcategory', header: '小分類', type: 'string', required: false }),
    ]),
  }),
  settings: Object.freeze({
    title: 'Settings',
    columns: Object.freeze([
      Object.freeze({ key: 'key', header: 'Key', type: 'string', required: true }),
      Object.freeze({ key: 'value', header: 'Value', type: 'json', required: false }),
      Object.freeze({ key: 'updatedAt', header: 'UpdatedAt', type: 'datetime', required: false }),
    ]),
  }),
});

/**
 * 將 0-based 欄位索引轉換為 A1 欄名（0 -> 'A', 25 -> 'Z', 26 -> 'AA'）。
 */
export function columnIndexToA1(zeroBasedIndex) {
  let n = Math.max(0, Math.floor(Number(zeroBasedIndex) || 0));
  let label = '';
  do {
    label = String.fromCharCode(65 + (n % 26)) + label;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return label;
}

/**
 * 由標題列建立「標題名稱 -> 0-based 欄索引」對照表（重複標題以最左側為準）。
 */
export function buildHeaderIndexMap(headerRow = []) {
  const map = new Map();
  if (!Array.isArray(headerRow)) return map;
  for (let i = 0; i < headerRow.length; i += 1) {
    const label = String(headerRow[i] ?? '').trim();
    if (label && !map.has(label)) {
      map.set(label, i);
    }
  }
  return map;
}

/**
 * 比對分頁既有第 1 列與 schema 欄位：保留既有欄位與順序，僅在右側補上缺少的欄位標題。
 */
export function computeMissingSchemaColumns(headerRow = [], schemaColumns = []) {
  const raw = Array.isArray(headerRow) ? headerRow : [];
  let lastNonEmpty = -1;
  const trimmed = raw.map((cell, idx) => {
    const val = String(cell ?? '').trim();
    if (val) lastNonEmpty = idx;
    return val;
  });
  const existingHeaders = lastNonEmpty >= 0 ? trimmed.slice(0, lastNonEmpty + 1) : [];
  const headerMap = buildHeaderIndexMap(existingHeaders);
  const missingColumns = [];
  for (const col of Array.isArray(schemaColumns) ? schemaColumns : []) {
    if (!col?.header) continue;
    if (!headerMap.has(col.header)) {
      missingColumns.push(col);
    }
  }
  const startColIndex = existingHeaders.length;
  const nextHeaderRow = [...existingHeaders, ...missingColumns.map((c) => c.header)];
  return {
    existingHeaders,
    missingColumns,
    nextHeaderRow,
    startColIndex,
    needsWrite: missingColumns.length > 0,
  };
}

/**
 * 防止 Google Sheets 公式注入（以 =, +, -, @, \t, \r 開頭的文字前綴單引號）。
 */
export function sanitizeCellValue(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function unescapeFormulaCell(value) {
  const str = String(value ?? '');
  if (str.length >= 2 && str[0] === "'" && /^[=+\-@\t\r]/.test(str[1])) {
    return str.slice(1);
  }
  return str;
}

/**
 * 正規化 Google Sheets 日期儲存格（支援 YYYY-MM-DD、YYYY/M/D、ISO 時間戳與 Sheets 序號）。
 */
export function normalizeSheetDateValue(raw) {
  if (raw === null || raw === undefined || raw === '') return '';
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 1000 && raw < 200000) {
    // Google Sheets / Excel epoch: 1899-12-30 UTC
    const utcMs = Math.round((raw - 25569) * 86400 * 1000);
    const d = new Date(utcMs);
    if (!Number.isNaN(d.getTime())) {
      const y = d.getUTCFullYear();
      const m = String(d.getUTCMonth() + 1).padStart(2, '0');
      const day = String(d.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
  }
  const str = String(raw).trim();
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(str);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  }
  const slashMatch = /^(\d{4})\/(\d{1,2})\/(\d{1,2})/.exec(str);
  if (slashMatch) {
    return `${slashMatch[1]}-${slashMatch[2].padStart(2, '0')}-${slashMatch[3].padStart(2, '0')}`;
  }
  return str;
}

function parseSheetNumber(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : 0;
  }
  const cleaned = String(raw ?? '')
    .replace(/NT\$|\$|,|，|\s+/gi, '')
    .trim();
  if (!cleaned) return 0;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

/**
 * 嚴格依照標題名稱（而非固定欄索引）將單列儲存格陣列解析為物件。
 */
export function parseRowByHeader(rowValues = [], headerMap = new Map(), schemaColumns = []) {
  const row = Array.isArray(rowValues) ? rowValues : [];
  const obj = {};
  for (const col of Array.isArray(schemaColumns) ? schemaColumns : []) {
    const idx = headerMap.get(col.header);
    const raw = idx === undefined ? undefined : row[idx];
    if (col.type === 'number') {
      obj[col.key] = parseSheetNumber(raw);
    } else if (col.type === 'date') {
      obj[col.key] = normalizeSheetDateValue(raw);
    } else {
      obj[col.key] = raw === null || raw === undefined ? '' : unescapeFormulaCell(raw);
    }
  }
  return obj;
}

/**
 * 嚴格依照標題名稱（而非固定欄索引）將物件序列化為列陣列。
 * 若提供 existingRowValues，會完整保留使用者自訂的額外欄位內容。
 */
export function serializeRecordByHeader(
  record = {},
  headerRow = [],
  schemaColumns = [],
  existingRowValues = [],
) {
  const headers = Array.isArray(headerRow) ? headerRow : [];
  const existing = Array.isArray(existingRowValues) ? existingRowValues : [];
  const headerMap = buildHeaderIndexMap(headers);
  const length = Math.max(headers.length, existing.length);
  const out = new Array(length);
  for (let i = 0; i < length; i += 1) {
    out[i] = i < existing.length && existing[i] !== undefined ? existing[i] : '';
  }
  for (const col of Array.isArray(schemaColumns) ? schemaColumns : []) {
    const idx = headerMap.get(col.header);
    if (idx === undefined) continue;
    const val = record[col.key];
    if (col.type === 'number') {
      const n = Number(val);
      out[idx] = Number.isFinite(n) ? Math.round(n) : 0;
    } else if (col.type === 'json') {
      out[idx] = val === null || val === undefined ? '' : String(val);
    } else {
      out[idx] = sanitizeCellValue(val);
    }
  }
  return out;
}

/**
 * 由純 ID 或完整 Google Sheets 網址擷取 spreadsheetId。
 */
export function extractSpreadsheetId(input) {
  const raw = typeof input === 'string' ? input.trim() : '';
  if (!raw) return null;
  const urlMatch = /\/spreadsheets\/d\/([a-zA-Z0-9-_]{10,128})/.exec(raw);
  if (urlMatch) return urlMatch[1];
  if (/^[a-zA-Z0-9-_]{16,128}$/.test(raw)) return raw;
  return null;
}

/**
 * 驗證 Google OAuth 2.0 Web Client ID 格式（嚴禁放入 Client Secret）。
 */
export function isValidGoogleClientId(input) {
  const raw = typeof input === 'string' ? input.trim() : '';
  if (!raw) return false;
  return /^[a-zA-Z0-9._-]+\.apps\.googleusercontent\.com$/.test(raw);
}

/**
 * 驗證 OAuth Refresh Proxy 網址（允許 HTTPS 或本機 localhost / 127.0.0.1 HTTP 開發測試）。
 */
export function isValidAuthProxyUrl(input) {
  const raw = typeof input === 'string' ? input.trim() : '';
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    const isHttps = parsed.protocol === 'https:';
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (!isHttps && !isLocalHttp) return null;
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/g, '');
  } catch {
    return null;
  }
}

/**
 * 正規化單一標籤名稱（移除前導 # 與不合法分隔符號，上限 20 字元）。
 */
export function normalizeTagName(raw) {
  const cleaned = String(raw ?? '')
    .trim()
    .replace(/^#+/, '')
    .replace(/[\s#.,;:!?，。；：！？、()（）[\]{}]+/g, '')
    .slice(0, 20);
  return cleaned;
}

/**
 * 解析獨立標籤欄位（支援陣列或逗號／空白分隔字串）為去重保序之純文字標籤陣列。
 */
export function parseTagsField(raw) {
  const items = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
    ? raw.split(/[,，、\s]+/)
    : [];
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const tag = normalizeTagName(item);
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    out.push(tag);
  }
  return out;
}

/**
 * 將標籤陣列序列化為 Google Sheet 單格儲存字串（以 ", " 分隔）。
 */
export function serializeTagsField(tags) {
  return parseTagsField(tags).join(', ');
}

/**
 * 組合使用者 Google Sheet 檢視網址。
 */
export function buildSpreadsheetUrl(spreadsheetId) {
  const id = String(spreadsheetId || '').trim();
  if (!id) return '';
  return `https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/edit`;
}
