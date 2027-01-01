/**
 * SheetFlow — 領域常數、資料驗證、格式工具、本地儲存與預算／週期純函式模組
 */

import {
  DEFAULT_GOOGLE_CLIENT_ID,
  DEFAULT_AUTH_PROXY_URL,
  DEFAULT_LEDGERS as SCHEMA_DEFAULT_LEDGERS,
  DEFAULT_EXPENSE_CATEGORIES as SCHEMA_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES as SCHEMA_INCOME_CATEGORIES,
  DEFAULT_PAYMENT_METHODS as SCHEMA_PAYMENT_METHODS,
  LEGACY_DEFAULT_SUBCATEGORIES,
  DEFAULT_SUBCATEGORIES,
  DEFAULT_CATEGORY_TAGS,
  DEFAULT_COMMON_TAGS,
  normalizeTagName,
  parseTagsField,
  serializeTagsField,
  extractSpreadsheetId,
  isValidGoogleClientId,
  isValidAuthProxyUrl,
  buildSpreadsheetUrl,
} from './config/sheetSchema.js';

export {
  DEFAULT_GOOGLE_CLIENT_ID,
  DEFAULT_AUTH_PROXY_URL,
  LEGACY_DEFAULT_SUBCATEGORIES,
  DEFAULT_SUBCATEGORIES,
  DEFAULT_CATEGORY_TAGS,
  DEFAULT_COMMON_TAGS,
  normalizeTagName,
  parseTagsField,
  serializeTagsField,
  extractSpreadsheetId,
  isValidGoogleClientId,
  isValidAuthProxyUrl,
  buildSpreadsheetUrl,
};

export const MASKED_AMOUNT = '****';

export const EXPENSE_CATEGORIES = SCHEMA_EXPENSE_CATEGORIES;

export const INCOME_CATEGORIES = SCHEMA_INCOME_CATEGORIES;

export const PAYMENT_METHODS = SCHEMA_PAYMENT_METHODS;

export const MASTER_LEDGER_NAME = '總帳本';
export const LEGACY_DAILY_LEDGER_NAME = '日常帳本';
export const DEFAULT_LEDGER_NAME = MASTER_LEDGER_NAME;
export const DEFAULT_LEDGERS = SCHEMA_DEFAULT_LEDGERS;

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

export const CUSTOM_BADGE_PALETTE = Object.freeze([
  '#3285D4',
  '#3EC06F',
  '#DA8E31',
  '#DC4768',
  '#A256D4',
  '#38A5BA',
  '#5A58C8',
  '#D65047',
]);

export const MUJI_CATEGORY_COLORS = Object.freeze({
  飲食: '#B86544',
  餐飲: '#B86544',
  交通: '#5A7388',
  居住日用: '#5E8068',
  居家: '#5E8068',
  日用: '#658684',
  運動娛樂: '#876E88',
  娛樂: '#876E88',
  個人打理: '#A66570',
  購物: '#A66570',
  醫療: '#B5625A',
  固定與其他: '#847D74',
  薪資: '#5E8068',
  獎金: '#A67332',
  投資: '#5A7388',
  副業: '#658684',
  其他: '#847D74',
});

export const MUJI_CUSTOM_BADGE_PALETTE = Object.freeze([
  '#B86544',
  '#5A7388',
  '#5E8068',
  '#658684',
  '#876E88',
  '#A66570',
  '#B5625A',
  '#847D74',
]);

export const CATEGORY_ICON_LIBRARY = Object.freeze({
  // 食 (4)
  utensils: {
    id: 'utensils',
    label: '餐飲',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
  },
  coffee: {
    id: 'coffee',
    label: '飲品咖啡',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>',
  },
  cake: {
    id: 'cake',
    label: '甜點下午茶',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/></svg>',
  },
  wine: {
    id: 'wine',
    label: '聚餐交際',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 22h8"/><path d="M12 15v7"/><path d="M7 2h10l-1 7a4 4 0 0 1-8 0L7 2z"/></svg>',
  },
  // 行 (5)
  bus: {
    id: 'bus',
    label: '交通',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16"/><path d="M8 20l2-3"/><path d="M16 20l-2-3"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/></svg>',
  },
  car: {
    id: 'car',
    label: '汽車停車',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>',
  },
  bike: {
    id: 'bike',
    label: '機車單車',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/></svg>',
  },
  fuel: {
    id: 'fuel',
    label: '油資',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 22V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M3 10h12"/><path d="M15 8h2a2 2 0 0 1 2 2v7a1 1 0 0 0 2 0v-5l-3-3"/><line x1="2" y1="22" x2="16" y2="22"/></svg>',
  },
  plane: {
    id: 'plane',
    label: '旅遊',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
  },
  // 住 (5)
  home: {
    id: 'home',
    label: '居家',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
  },
  bolt: {
    id: 'bolt',
    label: '電費',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg>',
  },
  droplet: {
    id: 'droplet',
    label: '水費',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
  },
  wifi: {
    id: 'wifi',
    label: '網路電信',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
  },
  wrench: {
    id: 'wrench',
    label: '修繕保養',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  },
  // 購／健 (7)
  cart: {
    id: 'cart',
    label: '超市採買',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.4 11.4a1.5 1.5 0 0 0 1.5 1.2h9.3a1.5 1.5 0 0 0 1.5-1.1L21 7H6"/></svg>',
  },
  bag: {
    id: 'bag',
    label: '購物',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  },
  shirt: {
    id: 'shirt',
    label: '服飾',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
  },
  sparkles: {
    id: 'sparkles',
    label: '美妝保養',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/><path d="M19 3v4"/><path d="M21 5h-4"/></svg>',
  },
  heart: {
    id: 'heart',
    label: '醫療健康',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-8.5-9A5 5 0 0 1 12 6a5 5 0 0 1 8.5 5c-1.5 4.5-8.5 9-8.5 9z"/></svg>',
  },
  pill: {
    id: 'pill',
    label: '藥品保健',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.5 20.5l10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>',
  },
  baby: {
    id: 'baby',
    label: '育兒',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="9.5" cy="10.5" r="0.8" fill="currentColor"/><circle cx="14.5" cy="10.5" r="0.8" fill="currentColor"/><path d="M9 15c.8.9 1.9 1.4 3 1.4s2.2-.5 3-1.4"/></svg>',
  },
  // 樂／學 (7)
  dumbbell: {
    id: 'dumbbell',
    label: '運動健身',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 6.5v11"/><path d="M17.5 6.5v11"/><path d="M3.5 9.5v5"/><path d="M20.5 9.5v5"/><line x1="6.5" y1="12" x2="17.5" y2="12"/></svg>',
  },
  ticket: {
    id: 'ticket',
    label: '娛樂票券',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6z"/></svg>',
  },
  gamepad: {
    id: 'gamepad',
    label: '遊戲',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><circle cx="15" cy="13" r="0.8" fill="currentColor"/><circle cx="17.5" cy="11" r="0.8" fill="currentColor"/><rect x="2" y="6" width="20" height="12" rx="4"/></svg>',
  },
  music: {
    id: 'music',
    label: '音樂串流',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  },
  paw: {
    id: 'paw',
    label: '寵物',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="9" r="1.8"/><circle cx="11.5" cy="5.5" r="1.8"/><circle cx="16.5" cy="7.5" r="1.8"/><path d="M12 11.5c-3 0-5.5 2.5-5.5 5a2.5 2.5 0 0 0 2.5 2.5c1 0 2-.5 3-.5s2 .5 3 .5a2.5 2.5 0 0 0 2.5-2.5c0-2.5-2.5-5-5.5-5z"/></svg>',
  },
  book: {
    id: 'book',
    label: '閱讀書籍',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  },
  graduation: {
    id: 'graduation',
    label: '進修課程',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/></svg>',
  },
  // 數／禮 (2)
  laptop: {
    id: 'laptop',
    label: '3C 數位',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
  },
  gift: {
    id: 'gift',
    label: '禮物',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8"/><path d="M12 8v12"/><path d="M12 8H7.5a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8z"/><path d="M12 8h4.5a2.5 2.5 0 0 0 0-5C13 3 12 8 12 8z"/></svg>',
  },
  // 財／收 (10)
  wallet: {
    id: 'wallet',
    label: '薪資',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h5"/></svg>',
  },
  award: {
    id: 'award',
    label: '獎金',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/></svg>',
  },
  trend: {
    id: 'trend',
    label: '投資',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/></svg>',
  },
  zap: {
    id: 'zap',
    label: '副業',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.7 0-2.5.9-2.5 2s.8 1.7 2.5 2 2.5.9 2.5 2-1 2-2.5 2c-1.2 0-2.1-.6-2.6-1.5"/><line x1="12" y1="6.5" x2="12" y2="17.5"/></svg>',
  },
  card: {
    id: 'card',
    label: '信用卡',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2.5"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
  },
  bank: {
    id: 'bank',
    label: '銀行轉帳',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10l9-6 9 6"/><line x1="4" y1="10" x2="20" y2="10"/><line x1="6" y1="10" x2="6" y2="18"/><line x1="10" y1="10" x2="10" y2="18"/><line x1="14" y1="10" x2="14" y2="18"/><line x1="18" y1="10" x2="18" y2="18"/><line x1="3" y1="20" x2="21" y2="20"/></svg>',
  },
  briefcase: {
    id: 'briefcase',
    label: '工作商務',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
  },
  repeat: {
    id: 'repeat',
    label: '訂閱',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 2 21 6 17 10"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><polyline points="7 22 3 18 7 14"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
  },
  piggy: {
    id: 'piggy',
    label: '儲蓄',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><circle cx="15" cy="11" r="1"/></svg>',
  },
  shield: {
    id: 'shield',
    label: '保險',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  },
  // 其他 (2)
  receipt: {
    id: 'receipt',
    label: '帳單稅費',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3h16v18l-3-2-2.5 2L12 19l-2.5 2L7 19l-3 2V3z"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="14" y2="12"/></svg>',
  },
  tag: {
    id: 'tag',
    label: '其他標籤',
    svg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
  },
});

export const DARK_MUJI_CATEGORY_COLORS = Object.freeze({
  飲食: '#D67248',
  餐飲: '#D67248',
  交通: '#4E8DC4',
  居住日用: '#4FB37C',
  居家: '#4FB37C',
  日用: '#4BA8A8',
  運動娛樂: '#9E6EC9',
  娛樂: '#9E6EC9',
  個人打理: '#D45D79',
  購物: '#D45D79',
  醫療: '#D95F59',
  固定與其他: '#848C99',
  薪資: '#4FB37C',
  獎金: '#DBA044',
  投資: '#4E8DC4',
  副業: '#4BA8A8',
  其他: '#848C99',
});

export const DARK_MUJI_CUSTOM_BADGE_PALETTE = Object.freeze([
  '#D67248',
  '#4E8DC4',
  '#4FB37C',
  '#4BA8A8',
  '#9E6EC9',
  '#D45D79',
  '#D95F59',
  '#848C99',
]);

export const CATEGORY_COLOR_PRESETS = Object.freeze([
  Object.freeze({ id: '1', label: '赤陶磚橘', light: '#B86544', dark: '#D67248', glass: '#DA8E31' }),
  Object.freeze({ id: '2', label: '霧藍灰', light: '#5A7388', dark: '#4E8DC4', glass: '#3285D4' }),
  Object.freeze({ id: '3', label: '鼠尾草綠', light: '#5E8068', dark: '#4FB37C', glass: '#3EC06F' }),
  Object.freeze({ id: '4', label: '青灰綠', light: '#658684', dark: '#4BA8A8', glass: '#38A5BA' }),
  Object.freeze({ id: '5', label: '藕荷灰紫', light: '#876E88', dark: '#9E6EC9', glass: '#A256D4' }),
  Object.freeze({ id: '6', label: '乾燥玫瑰', light: '#A66570', dark: '#D45D79', glass: '#DC4768' }),
  Object.freeze({ id: '7', label: '磚紅', light: '#B5625A', dark: '#D95F59', glass: '#D65047' }),
  Object.freeze({ id: '8', label: '暖石岩灰', light: '#847D74', dark: '#848C99', glass: '#80848E' }),
  Object.freeze({ id: '9', label: '暖赭琥珀', light: '#B58545', dark: '#DBA044', glass: '#E0A030' }),
  Object.freeze({ id: '10', label: '橄欖苔綠', light: '#7B855B', dark: '#7FB35C', glass: '#6AB04C' }),
  Object.freeze({ id: '11', label: '靛藍灰', light: '#636E8A', dark: '#6B7ED1', glass: '#5A58C8' }),
  Object.freeze({ id: '12', label: '暖可可棕', light: '#8C6A58', dark: '#B37C5E', glass: '#A47154' }),
]);

const CATEGORY_COLOR_PRESET_MAP = Object.freeze(
  Object.fromEntries(CATEGORY_COLOR_PRESETS.map((p) => [p.id, p])),
);

export function resolveCategoryColor(colorToken, theme = 'glass-flat') {
  const token = String(colorToken || '').trim();
  if (!token) return null;
  const preset = CATEGORY_COLOR_PRESET_MAP[token];
  if (preset) {
    if (theme === 'paper-dark') return preset.dark;
    if (theme === 'paper-light') return preset.light;
    return preset.glass;
  }
  if (/^#[0-9a-fA-F]{6}$/.test(token)) {
    return token.toUpperCase();
  }
  return null;
}

export function sanitizeCategoryVisualsMap(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result = {};
  let count = 0;
  for (const [rawKey, entry] of Object.entries(raw)) {
    if (count >= 80) break;
    const key = String(rawKey || '').trim().slice(0, 30);
    if (!key || !entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const clean = {};
    const iconId = String(entry.icon || '').trim();
    if (iconId && CATEGORY_ICON_LIBRARY[iconId]) {
      clean.icon = iconId;
    }
    const rawColor = String(entry.color || '').trim();
    if (CATEGORY_COLOR_PRESET_MAP[rawColor]) {
      clean.color = rawColor;
    } else if (/^#[0-9a-fA-F]{6}$/.test(rawColor)) {
      clean.color = rawColor.toUpperCase();
    }
    if (clean.icon || clean.color) {
      result[key] = clean;
      count += 1;
    }
  }
  return result;
}

export function getCategoryVisual(category, theme = 'glass-flat', customVisuals = null) {
  const name = String(category || '其他').trim();
  const isLight = theme === 'paper-light';
  const isDark = theme === 'paper-dark';
  let base;
  if (CATEGORY_VISUALS[name]) {
    base = isDark
      ? {
          color: DARK_MUJI_CATEGORY_COLORS[name] || CATEGORY_VISUALS[name].color,
          svg: CATEGORY_VISUALS[name].svg,
        }
      : isLight
      ? {
          color: MUJI_CATEGORY_COLORS[name] || CATEGORY_VISUALS[name].color,
          svg: CATEGORY_VISUALS[name].svg,
        }
      : CATEGORY_VISUALS[name];
  } else {
    let hash = 0;
    for (let i = 0; i < name.length; i += 1) {
      hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    }
    const palette = isDark
      ? DARK_MUJI_CUSTOM_BADGE_PALETTE
      : isLight
      ? MUJI_CUSTOM_BADGE_PALETTE
      : CUSTOM_BADGE_PALETTE;
    base = {
      color: palette[hash % palette.length],
      svg: CATEGORY_ICON_LIBRARY.tag.svg,
    };
  }
  const override = customVisuals && typeof customVisuals === 'object' ? customVisuals[name] : null;
  if (!override) return base;
  const customIcon = override.icon && CATEGORY_ICON_LIBRARY[override.icon]
    ? CATEGORY_ICON_LIBRARY[override.icon].svg
    : null;
  const customColor = override.color ? resolveCategoryColor(override.color, theme) : null;
  if (!customIcon && !customColor) return base;
  return {
    color: customColor || base.color,
    svg: customIcon || base.svg,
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

export const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

export function shiftIsoDays(isoDate, deltaDays) {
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
      if (item.type === TX_TYPE.income) dayIncome += item.amount;
      else if (item.type !== TX_TYPE.topup) dayExpense += item.amount;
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

export function resolveYearMonth(raw) {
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

export function shiftYearMonth(ym, delta) {
  const safeYm = resolveYearMonth(ym);
  const [yStr, mStr] = safeYm.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export const MAX_SKIPPED_RECURRING_IDS = 500;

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

export function sanitizeRecurringRules(list) {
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
      subcategory: typeof raw.subcategory === 'string' ? raw.subcategory.trim().slice(0, 20) : '',
      tags: parseTagsField(raw.tags),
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

export function sanitizeBudgetSnapshot(raw) {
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

export function hasBudgetSnapshotValues(snap) {
  return Boolean(
    snap && (snap.monthlyTotal > 0 || Object.keys(snap.categories || {}).length > 0),
  );
}

export function sanitizeBudgetsMap(raw) {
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

export function cloneBudgetsMap(map) {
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
    if (!tx || tx.type !== TX_TYPE.expense) continue;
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

export function getBudgetSeverity(spent, limit) {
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
    if (!tx || tx.type !== TX_TYPE.expense) continue;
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

export const SKIPPED_RECURRING_RETENTION_MONTHS = 24;

export function sanitizeSkippedRecurringIds(
  list,
  { todayIso = formatLocalDate(new Date()), retentionMonths = SKIPPED_RECURRING_RETENTION_MONTHS } = {},
) {
  if (!Array.isArray(list)) return [];
  const baseYm = /^\d{4}-\d{2}/.test(String(todayIso || ''))
    ? String(todayIso).slice(0, 7)
    : formatLocalDate(new Date()).slice(0, 7);
  const keepMonths = Math.max(1, Math.floor(Number(retentionMonths) || SKIPPED_RECURRING_RETENTION_MONTHS));
  const cutoffYm = shiftYearMonth(baseYm, -keepMonths);
  const cutoffYear = Number(cutoffYm.slice(0, 4));

  const seen = new Set();
  const res = [];
  for (const raw of list) {
    const clean = typeof raw === 'string' ? raw.trim().slice(0, 120) : '';
    if (!clean || !clean.startsWith('rec_') || seen.has(clean)) continue;
    const monthMatch = clean.match(/_(\d{4}-\d{2})$/);
    if (monthMatch && monthMatch[1] < cutoffYm) continue;
    if (!monthMatch) {
      const yearMatch = clean.match(/_(\d{4})$/);
      if (yearMatch && Number(yearMatch[1]) < cutoffYear) continue;
    }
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
export function computeRollingWindowCutoff(referenceDate, windowDays = MERCHANT_FREQ_WINDOW_DAYS) {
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
  topup: '儲值',
});

export function normalizeTxType(raw) {
  if (raw === TX_TYPE.income) return TX_TYPE.income;
  if (raw === TX_TYPE.topup) return TX_TYPE.topup;
  return TX_TYPE.expense;
}

export function sanitizeStoredValueCardsMap(raw, validPaymentMethods = null) {
  if (!isPlainObject(raw)) return {};
  const allowed = Array.isArray(validPaymentMethods) ? new Set(validPaymentMethods) : null;
  const out = {};
  for (const [key, val] of Object.entries(raw)) {
    const name = String(key || '').trim().slice(0, 30);
    if (!name || !isPlainObject(val)) continue;
    if (allowed && !allowed.has(name)) continue;
    const enabled = Boolean(val.enabled);
    const rawInit = Number(val.initialBalance);
    const initialBalance = Number.isFinite(rawInit)
      ? Math.max(-99999999, Math.min(99999999, Math.round(rawInit)))
      : 0;
    const rawLow = Number(val.lowBalanceThreshold);
    const lowBalanceThreshold = Number.isFinite(rawLow)
      ? Math.max(0, Math.min(99999999, Math.round(rawLow)))
      : 0;
    if (!enabled && initialBalance === 0 && lowBalanceThreshold === 0) continue;
    out[name] = { enabled, initialBalance, lowBalanceThreshold };
  }
  return out;
}

export function computeStoredValueCardBalance({
  paymentMethod,
  cardConfig = {},
  transactions = [],
} = {}) {
  const target = String(paymentMethod || '').trim();
  const initialBalance = Math.round(Number(cardConfig?.initialBalance) || 0);
  const lowBalanceThreshold = Math.max(0, Math.round(Number(cardConfig?.lowBalanceThreshold) || 0));
  let totalTopup = 0;
  let totalSpent = 0;
  let totalIncome = 0;

  if (target) {
    for (const tx of Array.isArray(transactions) ? transactions : []) {
      if (!tx || String(tx.paymentMethod || '').trim() !== target) continue;
      const amt = Math.max(0, Math.round(Number(tx.amount) || 0));
      if (tx.type === TX_TYPE.topup) {
        totalTopup += amt;
      } else if (tx.type === TX_TYPE.income) {
        totalIncome += amt;
      } else {
        totalSpent += amt;
      }
    }
  }

  const balance = initialBalance + totalTopup + totalIncome - totalSpent;
  return {
    paymentMethod: target,
    initialBalance,
    lowBalanceThreshold,
    totalTopup,
    totalSpent,
    totalIncome,
    balance,
    isLow: lowBalanceThreshold > 0 && balance <= lowBalanceThreshold,
  };
}

export function computeCalibratedInitialBalance({
  currentInitialBalance = 0,
  currentBalance = 0,
  targetBalance = 0,
} = {}) {
  const curInit = Math.round(Number(currentInitialBalance) || 0);
  const curBal = Math.round(Number(currentBalance) || 0);
  const target = Math.round(Number(targetBalance) || 0);
  return Math.max(-99999999, Math.min(99999999, curInit + (target - curBal)));
}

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
 * 驗證並正規化 Google OAuth + Sheets 連線設定。
 */
export function validateConfigInput(rawConfig) {
  const rawClientOverride =
    typeof rawConfig?.clientIdOverride === 'string' ? rawConfig.clientIdOverride.trim() : '';
  if (rawClientOverride && !isValidGoogleClientId(rawClientOverride)) {
    return {
      ok: false,
      error: 'INVALID_CLIENT_ID',
      message: 'Google OAuth Client ID 格式不正確（應以 .apps.googleusercontent.com 結尾）',
    };
  }

  const rawSheetInput =
    typeof rawConfig?.spreadsheetId === 'string' ? rawConfig.spreadsheetId.trim() : '';
  let cleanSheetId = '';
  if (rawSheetInput) {
    const extracted = extractSpreadsheetId(rawSheetInput);
    if (!extracted) {
      return {
        ok: false,
        error: 'INVALID_SPREADSHEET_ID',
        message: '請輸入有效的 Google Sheet ID 或試算表網址',
      };
    }
    cleanSheetId = extracted;
  }

  const rawProxyOverride =
    typeof rawConfig?.authProxyUrlOverride === 'string'
      ? rawConfig.authProxyUrlOverride.trim()
      : '';
  let cleanProxyUrl = '';
  if (rawProxyOverride) {
    const validProxy = isValidAuthProxyUrl(rawProxyOverride);
    if (!validProxy) {
      return {
        ok: false,
        error: 'INVALID_AUTH_PROXY_URL',
        message: 'Auth Proxy 網址須為有效的 HTTPS 網址',
      };
    }
    cleanProxyUrl = validProxy;
  }

  const spreadsheetTitle =
    typeof rawConfig?.spreadsheetTitle === 'string' ? rawConfig.spreadsheetTitle.trim().slice(0, 120) : '';
  const accountEmail =
    typeof rawConfig?.accountEmail === 'string' ? rawConfig.accountEmail.trim().slice(0, 120) : '';

  return {
    ok: true,
    config: {
      clientIdOverride: rawClientOverride,
      authProxyUrlOverride: cleanProxyUrl,
      spreadsheetId: cleanSheetId,
      spreadsheetTitle,
      accountEmail,
    },
  };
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
export function validateTransactionFields(
  {
    date,
    type,
    merchant = '',
    category,
    subcategory = '',
    amount,
    paymentMethod,
    note = '',
    ledger = '',
    tags = [],
  },
) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('交易日期格式須為 YYYY-MM-DD');
  }
  if (type !== TX_TYPE.expense && type !== TX_TYPE.income && type !== TX_TYPE.topup) {
    throw new Error('收支類型僅限支出、收入或儲值');
  }
  const cleanMerchant = typeof merchant === 'string' ? merchant.trim().slice(0, 60) : '';
  const cleanCategory = typeof category === 'string' ? category.trim().slice(0, 30) : '';
  if (!cleanCategory) {
    throw new Error('請選擇支出／收入分類');
  }
  const cleanSubcategory = typeof subcategory === 'string' ? subcategory.trim().slice(0, 30) : '';
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new Error('金額必須為大於或等於 0 的新台幣整數');
  }
  const cleanPayment = typeof paymentMethod === 'string' ? paymentMethod.trim().slice(0, 30) : '';
  if (!cleanPayment) {
    throw new Error('請選擇支付方式');
  }
  const cleanLedger = typeof ledger === 'string' ? ledger.trim().slice(0, 30) : '';
  const cleanTags = parseTagsField(tags);
  return {
    date,
    type,
    merchant: cleanMerchant,
    category: cleanCategory,
    subcategory: cleanSubcategory,
    amount,
    paymentMethod: cleanPayment,
    note: typeof note === 'string' ? note.trim().slice(0, 200) : '',
    ledger: cleanLedger,
    tags: cleanTags,
  };
}

export const STORAGE_KEYS = Object.freeze({
  config: 'sheetflow_config',
  queue: 'sheetflow_queue',
  remoteCache: 'sheetflow_remote_cache',
  prefs: 'sheetflow_prefs',
  catalogs: 'sheetflow_catalogs',
  merchants: 'sheetflow_merchants',
  renames: 'sheetflow_renames',
});

export const MAX_CATALOG_MERCHANTS = 400;
export const MAX_HIDDEN_MERCHANTS = 300;
export const MAX_MERCHANT_NOTE_KEYS = 250;
export const MAX_NOTES_PER_MERCHANT = 30;
export const MAX_MERCHANT_STATS = 500;

export function pruneMerchantStatsMap(map, maxEntries = MAX_MERCHANT_STATS) {
  if (!isPlainObject(map)) return {};
  const limit = Math.max(0, Math.trunc(Number(maxEntries) || 0));
  const entries = Object.entries(map).filter(([, info]) => isPlainObject(info));
  if (entries.length <= limit) return { ...map };
  entries.sort((a, b) => {
    const aAt = String(a[1].lastUsedAt || '');
    const bAt = String(b[1].lastUsedAt || '');
    const cmp = bAt.localeCompare(aAt);
    if (cmp !== 0) return cmp;
    return (Number(b[1].count) || 0) - (Number(a[1].count) || 0);
  });
  const pruned = {};
  for (let i = 0; i < limit; i += 1) {
    pruned[entries[i][0]] = entries[i][1];
  }
  return pruned;
}

export function sanitizeOptionalList(list, maxLen = 60, maxItems = Infinity) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const res = [];
  for (const raw of list) {
    const clean = typeof raw === 'string' ? raw.trim().slice(0, maxLen) : '';
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    res.push(clean);
    if (res.length >= maxItems) break;
  }
  return res;
}

export function sanitizeMerchantNotesMap(
  raw,
  { maxKeys = MAX_MERCHANT_NOTE_KEYS, maxPerKey = MAX_NOTES_PER_MERCHANT } = {},
) {
  if (!isPlainObject(raw)) return {};
  const result = {};
  let keyCount = 0;
  for (const [rawMerchant, rawNotes] of Object.entries(raw)) {
    if (keyCount >= maxKeys) break;
    const merchant = typeof rawMerchant === 'string' ? rawMerchant.trim().slice(0, 60) : '';
    if (!merchant) continue;
    const cleaned = sanitizeOptionalList(rawNotes, 200, maxPerKey);
    if (cleaned.length > 0) {
      result[merchant] = cleaned;
      keyCount += 1;
    }
  }
  return result;
}

export function cloneNotesMap(map) {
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
  const txTags = parseTagsField(tx.tags);
  const tagTokens = txTags.flatMap((t) => [t, `#${t}`]);
  const haystack = [
    tx.merchant,
    tx.note,
    tx.category,
    tx.subcategory,
    tx.paymentMethod,
    normalizeLedgerName(tx.ledger),
    tx.date,
    tx.type,
    amountPlain,
    amountFormatted,
    ...tagTokens,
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
  const safeType =
    txType === TX_TYPE.expense || txType === TX_TYPE.income || txType === TX_TYPE.topup
      ? txType
      : 'all';
  const targetLedger = normalizeLedgerName(ledger);
  const filterByLedger = Boolean(targetLedger && targetLedger !== MASTER_LEDGER_NAME);
  const matched = [];
  let totalExpense = 0;
  let totalIncome = 0;

  for (const tx of list) {
    if (!tx) continue;
    const normType = normalizeTxType(tx.type);
    if (safeType !== 'all' && normType !== safeType) continue;
    const normLedger = normalizeLedgerName(tx.ledger);
    if (filterByLedger && normLedger !== targetLedger) continue;
    if (!matchesTransactionSearch(tx, query)) continue;
    const amt = Math.max(0, Math.round(Number(tx.amount) || 0));
    const normalized = { ...tx, type: normType, amount: amt, ledger: normLedger };
    matched.push(normalized);
    if (normType === TX_TYPE.income) totalIncome += amt;
    else if (normType === TX_TYPE.expense) totalExpense += amt;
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

export function sanitizeLedgersList(list) {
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
export function sanitizeCatalogList(list, fallback) {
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

export function readJson(storage, key, fallback) {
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
  { maxMonths = MAX_REMOTE_CACHE_MONTHS, keepMonths = [], lruMonths = [] } = {},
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
  if (Array.isArray(lruMonths)) {
    for (const rawMk of lruMonths) {
      if (Object.keys(result).length >= limit) break;
      const mk = String(rawMk || '');
      if (!/^\d{4}-\d{2}$/.test(mk)) continue;
      if (Object.prototype.hasOwnProperty.call(cache, mk) && !Object.prototype.hasOwnProperty.call(result, mk)) {
        result[mk] = cache[mk];
      }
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

export function writeJson(storage, key, value, { onRemoteCachePruned } = {}) {
  const trySet = (val) => {
    storage.setItem(key, JSON.stringify(val));
  };
  try {
    trySet(value);
  } catch (err) {
    const isQuota =
      err &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22 ||
        err.code === 1014);
    if (!isQuota) throw err;

    if (key === STORAGE_KEYS.remoteCache && isPlainObject(value)) {
      const sourceKeys = Object.keys(value);
      for (const fallbackMax of [12, 6, 2, 0]) {
        try {
          const pruned = pruneRemoteCache(value, { maxMonths: fallbackMax });
          trySet(pruned);
          if (typeof onRemoteCachePruned === 'function') {
            const keptKeys = Object.keys(pruned);
            const keptSet = new Set(keptKeys);
            const droppedKeys = sourceKeys.filter((k) => !keptSet.has(k));
            onRemoteCachePruned({ keptKeys, droppedKeys, cleared: false });
          }
          return;
        } catch {
          // 繼續縮減快取月份重試
        }
      }
      storage.removeItem(STORAGE_KEYS.remoteCache);
      if (typeof onRemoteCachePruned === 'function') {
        onRemoteCachePruned({ keptKeys: [], droppedKeys: sourceKeys, cleared: true });
      }
      return;
    }

    // 寫入關鍵資料（佇列、設定、目錄）遇容量上限時，先淘汰最舊雲端快取再重試
    const existingCache = readJson(storage, STORAGE_KEYS.remoteCache, null);
    if (isPlainObject(existingCache)) {
      const sourceKeys = Object.keys(existingCache);
      for (const fallbackMax of [6, 2, 0]) {
        try {
          let keptKeys = [];
          let cleared = false;
          if (fallbackMax === 0) {
            storage.removeItem(STORAGE_KEYS.remoteCache);
            cleared = true;
          } else {
            const pruned = pruneRemoteCache(existingCache, { maxMonths: fallbackMax });
            keptKeys = Object.keys(pruned);
            storage.setItem(STORAGE_KEYS.remoteCache, JSON.stringify(pruned));
          }
          if (typeof onRemoteCachePruned === 'function') {
            const keptSet = new Set(keptKeys);
            const droppedKeys = cleared ? sourceKeys : sourceKeys.filter((k) => !keptSet.has(k));
            onRemoteCachePruned({ keptKeys, droppedKeys, cleared });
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

export function isPlainObject(value) {
  return typeof value === 'object' && value !== null && Array.isArray(value) === false;
}

/**
 * 計算明細頁「較上月同期 / 較上月」消費節奏對比徽章（F9，自然月）。
 */
export function computeLedgerPeriodComparison({
  selectedMonth = '',
  currentTransactions = [],
  prevTransactions = [],
  todayIso = formatLocalDate(new Date()),
} = {}) {
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? String(todayIso)
    : formatLocalDate(new Date());
  const cleanMonth = /^\d{4}-\d{2}$/.test(String(selectedMonth || ''))
    ? String(selectedMonth)
    : cleanToday.slice(0, 7);
  const todayMonth = cleanToday.slice(0, 7);
  if (cleanMonth > todayMonth) {
    return {
      hasComparison: false,
      deltaPct: null,
      deltaAmount: 0,
      isSamePeriod: false,
      trend: 'neutral',
      label: '',
    };
  }
  const prevMonth = shiftYearMonth(cleanMonth, -1);
  const isSamePeriod = cleanMonth === todayMonth;

  let prevCutoffIso = `${prevMonth}-31`;
  if (isSamePeriod) {
    const [py, pm] = prevMonth.split('-').map(Number);
    const prevLastDay = new Date(py, pm, 0).getDate();
    const todayDay = Math.max(1, Number(cleanToday.slice(8, 10)) || 1);
    prevCutoffIso = `${prevMonth}-${String(Math.min(todayDay, prevLastDay)).padStart(2, '0')}`;
  }

  let curExpense = 0;
  for (const tx of Array.isArray(currentTransactions) ? currentTransactions : []) {
    if (!tx || tx.type !== TX_TYPE.expense) continue;
    curExpense += Math.max(0, Math.round(Number(tx.amount) || 0));
  }
  let prevExpense = 0;
  for (const tx of Array.isArray(prevTransactions) ? prevTransactions : []) {
    if (!tx || tx.type !== TX_TYPE.expense) continue;
    if (isSamePeriod && String(tx.date || '') > prevCutoffIso) continue;
    prevExpense += Math.max(0, Math.round(Number(tx.amount) || 0));
  }

  if (prevExpense <= 0) {
    return {
      hasComparison: false,
      deltaPct: null,
      deltaAmount: 0,
      isSamePeriod,
      trend: 'neutral',
      label: '',
    };
  }

  const deltaAmount = curExpense - prevExpense;
  const deltaPct = Math.round((deltaAmount / prevExpense) * 100);
  const prefix = isSamePeriod ? '較上期同期' : '較上期';
  const absPctText = Math.abs(deltaPct) > 999 ? '999%+' : `${Math.abs(deltaPct)}%`;
  const sign = deltaPct > 0 ? '+' : deltaPct < 0 ? '-' : '';
  return {
    hasComparison: true,
    deltaPct,
    deltaAmount,
    isSamePeriod,
    trend: deltaAmount <= 0 ? 'good' : 'warn',
    label: `${prefix} ${sign}${absPctText}`,
  };
}

/**
 * 依目前檢視月份決定新增記帳的預設日期（U8）：
 * - 本月 → 今天
 * - 過去月份 → 該月最後一天（方便月底補帳）
 * - 未來月份 → 該月 1 號
 */
export function resolveDefaultCreateDate(selectedMonth, todayIso) {
  const today = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? String(todayIso)
    : formatLocalDate(new Date());
  const todayMonth = today.slice(0, 7);
  const sel = String(selectedMonth || '').trim();
  if (!/^\d{4}-\d{2}$/.test(sel) || sel === todayMonth) {
    return today;
  }
  if (sel < todayMonth) {
    const [y, m] = sel.split('-').map(Number);
    const lastDay = new Date(y, m, 0).getDate();
    return `${sel}-${String(lastDay).padStart(2, '0')}`;
  }
  return `${sel}-01`;
}

/**
 * 選出預算使用率最高的 Top N 分類（F8）。
 * 僅納入有設定預算上限的分類（hasLimit === true）。
 */
export function selectTopBudgetAlertCategories(budgetModel, limit = 3) {
  if (!budgetModel || !Array.isArray(budgetModel.categories)) return [];
  const cap = Math.max(0, Math.floor(Number(limit) || 0));
  if (cap === 0) return [];
  return budgetModel.categories
    .filter((item) => item && item.hasLimit === true)
    .slice()
    .sort((a, b) => {
      if ((b.pct || 0) !== (a.pct || 0)) return (b.pct || 0) - (a.pct || 0);
      if ((b.spent || 0) !== (a.spent || 0)) return (b.spent || 0) - (a.spent || 0);
      return (b.limit || 0) - (a.limit || 0);
    })
    .slice(0, cap);
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * 將交易清單轉為帶 UTF-8 BOM 的 RFC-4180 CSV（F4）。
 */
export function formatTransactionsToCsv(transactions) {
  const header = ['日期', '類型', '金額', '分類', '支付方式', '帳本', '店家', '備註', '同步狀態'];
  const rows = (Array.isArray(transactions) ? transactions : [])
    .filter(Boolean)
    .slice()
    .sort((a, b) => {
      const dateCmp = String(b.date || '').localeCompare(String(a.date || ''));
      if (dateCmp !== 0) return dateCmp;
      return String(b.id || '').localeCompare(String(a.id || ''));
    })
    .map((tx) => {
      const typeLabel =
        tx.type === TX_TYPE.income ? '收入' : tx.type === TX_TYPE.topup ? '儲值' : '支出';
      const syncLabel =
        tx.syncStatus === SYNC_STATUS.synced
          ? '已同步'
          : tx.syncStatus === SYNC_STATUS.failed
          ? '同步失敗'
          : '待同步';
      return [
        tx.date || '',
        typeLabel,
        Math.round(Number(tx.amount) || 0),
        tx.category || '',
        tx.paymentMethod || '',
        tx.ledger || MASTER_LEDGER_NAME,
        tx.merchant || '',
        tx.note || '',
        syncLabel,
      ]
        .map(escapeCsvCell)
        .join(',');
    });
  return `\uFEFF${[header.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}

/**
 * 解析明細多選批次操作的選取狀態（F7）：
 * - 僅當所有已選項目皆為「支出」或皆為「收入」時允許批次改分類。
 */
export function resolveBatchSelectionMeta(transactions, selectedIds) {
  const idSet =
    selectedIds instanceof Set
      ? selectedIds
      : new Set(Array.isArray(selectedIds) ? selectedIds : []);
  if (idSet.size === 0 || !Array.isArray(transactions) || transactions.length === 0) {
    return { count: 0, items: [], types: [], uniformType: null, canChangeCategory: false };
  }
  const items = transactions.filter((tx) => tx && idSet.has(tx.id));
  if (items.length === 0) {
    return { count: 0, items: [], types: [], uniformType: null, canChangeCategory: false };
  }
  const typeSet = new Set(
    items.map((tx) => (tx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense)),
  );
  const types = Array.from(typeSet);
  const uniformType = types.length === 1 ? types[0] : null;
  return {
    count: items.length,
    items,
    types,
    uniformType,
    canChangeCategory: uniformType !== null,
  };
}

/**
 * 解析 iOS 捷徑／PWA 桌面捷徑傳入之 URL Deep-Link 參數（F1）：
 * - 忽略純 safeArea 查詢
 * - 未指定 action 但帶 amount 或 merchant 時，推斷為 action: 'add'
 */
export function parseDeepLinkParams(search = '') {
  const raw = typeof search === 'string' ? search : '';
  if (!raw || raw === '?') return null;
  let params;
  try {
    params = new URLSearchParams(raw.startsWith('?') ? raw.slice(1) : raw);
  } catch {
    return null;
  }
  const rawAction = String(params.get('action') || '').trim().toLowerCase();
  const rawAmount = String(params.get('amount') || '').trim();
  const rawMerchant = String(params.get('merchant') || '').trim();

  let action = '';
  if (rawAction === 'add' || rawAction === 'templates' || rawAction === 'search') {
    action = rawAction;
  } else if (!rawAction && (rawAmount || rawMerchant)) {
    action = 'add';
  } else {
    return null;
  }

  if (action === 'templates') {
    return { action: 'templates' };
  }
  if (action === 'search') {
    const query = String(params.get('q') || params.get('query') || '').trim().slice(0, 100);
    return { action: 'search', query };
  }

  const cleanedAmountStr = rawAmount.replace(/NT\$/gi, '').replace(/[$,\s]/g, '');
  const parsedAmount = cleanedAmountStr ? Number(cleanedAmountStr) : NaN;
  const amount =
    Number.isFinite(parsedAmount) && parsedAmount > 0
      ? Math.min(99999999, Math.round(parsedAmount))
      : 0;
  const rawType = String(params.get('type') || '').trim().toLowerCase();
  const type = rawType === 'income' || rawType === '收入' ? TX_TYPE.income : TX_TYPE.expense;
  const rawDate = String(params.get('date') || '').trim();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '';

  return {
    action: 'add',
    amount,
    type,
    merchant: rawMerchant.slice(0, 60),
    category: String(params.get('category') || '').trim().slice(0, 30),
    payment: String(params.get('payment') || params.get('paymentMethod') || '').trim().slice(0, 30),
    ledger: String(params.get('ledger') || '').trim().slice(0, 30),
    note: String(params.get('note') || '').trim().slice(0, 200),
    date,
  };
}

/**
 * 將單筆支出總額展開為多筆各自獨立的分期交易負載（F3）：
 * - 餘數歸首期
 * - 後續期數依 resolveMonthlyOccurrenceDate 對齊月底
 * - 備註自動附加「分期 k/N」，必要時截斷原備註以確保完整保留分期標記於 200 字內
 */
export function buildInstallmentPayloads(baseDraft, { periods, startDate } = {}) {
  const safePeriods = Number(periods);
  if (!Number.isInteger(safePeriods) || safePeriods < 2 || safePeriods > 36) {
    throw new Error('分期期數須介於 2 至 36 期');
  }
  const totalAmount = Math.trunc(Number(baseDraft?.amount) || 0);
  if (totalAmount <= 0 || totalAmount < safePeriods) {
    throw new Error('總金額須大於或等於分期期數');
  }
  const resolvedStart = String(startDate || baseDraft?.date || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(resolvedStart)) {
    throw new Error('交易日期格式須為 YYYY-MM-DD');
  }
  const [startYear, startMonth, startDay] = resolvedStart.split('-').map(Number);
  const basePer = Math.floor(totalAmount / safePeriods);
  const remainder = totalAmount - basePer * safePeriods;
  const baseNote = typeof baseDraft?.note === 'string' ? baseDraft.note.trim() : '';

  const payloads = [];
  for (let i = 0; i < safePeriods; i += 1) {
    const totalMonths = startMonth - 1 + i;
    const targetYear = startYear + Math.floor(totalMonths / 12);
    const targetMonth = (totalMonths % 12) + 1;
    const occDate = resolveMonthlyOccurrenceDate(targetYear, targetMonth, startDay);
    const suffix = `分期 ${i + 1}/${safePeriods}`;
    let note = suffix;
    if (baseNote) {
      const sep = ' · ';
      const maxHead = Math.max(0, 200 - sep.length - suffix.length);
      note = maxHead > 0 ? `${baseNote.slice(0, maxHead)}${sep}${suffix}` : suffix;
    }
    const amount = i === 0 ? basePer + remainder : basePer;
    payloads.push(
      validateTransactionFields({
        date: occDate,
        type: baseDraft?.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense,
        merchant: baseDraft?.merchant || '',
        category: baseDraft?.category || '',
        amount,
        paymentMethod: baseDraft?.paymentMethod || '',
        note,
        ledger: baseDraft?.ledger || '',
      }),
    );
  }
  return payloads;
}

/**
 * AA 分帳／代墊試算（純現金流模型）：
 * - mode === 'aa'：自己這份採四捨五入（Math.round），備註附帶 AA 原總額/人數。
 * - mode === 'proxy'：帳上記實付總額，備註附帶 #代墊 與代墊差額（其餘人數）。
 */
export function computeSplitCalculation({
  totalAmount = 0,
  peopleCount = 2,
  mode = 'aa',
} = {}) {
  const safeTotal = Math.max(0, Math.round(Number(totalAmount) || 0));
  const safePeople = Math.max(2, Math.min(99, Math.trunc(Number(peopleCount) || 2)));
  const safeMode = mode === 'proxy' ? 'proxy' : 'aa';
  const perPerson = safeTotal > 0 ? Math.round(safeTotal / safePeople) : 0;
  const otherShare = Math.max(0, safeTotal - perPerson);
  const otherPeople = Math.max(1, safePeople - 1);

  if (safeMode === 'proxy') {
    return {
      mode: 'proxy',
      totalAmount: safeTotal,
      peopleCount: safePeople,
      perPerson,
      appliedAmount: safeTotal,
      otherShare,
      otherPeople,
      noteAddon:
        safeTotal > 0 ? `代墊 ${formatCurrency(otherShare)}（${otherPeople}人）` : '',
      tagToAdd: '#代墊',
    };
  }

  return {
    mode: 'aa',
    totalAmount: safeTotal,
    peopleCount: safePeople,
    perPerson,
    appliedAmount: perPerson,
    otherShare,
    otherPeople,
    noteAddon: safeTotal > 0 ? `AA ${formatCurrency(safeTotal)}/${safePeople}人` : '',
    tagToAdd: '',
  };
}

/**
 * 計算指定月份與帳本內「尚未到期且尚未入帳」的已啟用固定支出預告清單與總額。
 * 僅統計嚴格晚於 todayIso 的日期（過去月份回傳空陣列）。
 */
export function computeUpcomingRecurringSummary({
  rules = [],
  month = '',
  ledger = MASTER_LEDGER_NAME,
  transactions = [],
  skippedRecurringIds = [],
  todayIso = formatLocalDate(new Date()),
} = {}) {
  const cleanToday = /^\d{4}-\d{2}-\d{2}$/.test(String(todayIso || ''))
    ? String(todayIso)
    : formatLocalDate(new Date());
  const cleanMonth = /^\d{4}-\d{2}$/.test(String(month || ''))
    ? String(month)
    : cleanToday.slice(0, 7);
  const targetLedger = normalizeLedgerName(ledger);
  const [y, m] = cleanMonth.split('-').map(Number);

  if (cleanMonth < cleanToday.slice(0, 7)) {
    return { count: 0, totalAmount: 0, items: [] };
  }

  const existingIds = new Set(
    (Array.isArray(transactions) ? transactions : [])
      .map((tx) => String(tx?.id || '').trim())
      .filter(Boolean),
  );
  const skippedSet = new Set(
    (Array.isArray(skippedRecurringIds) ? skippedRecurringIds : [])
      .map((id) => String(id || '').trim())
      .filter(Boolean),
  );

  const items = [];
  for (const rule of Array.isArray(rules) ? rules : []) {
    if (!rule || rule.enabled === false) continue;
    if (rule.type === TX_TYPE.income) continue;
    const ruleLedger = normalizeLedgerName(rule.ledger);
    if (targetLedger !== MASTER_LEDGER_NAME && ruleLedger !== targetLedger) continue;

    const amount = Math.max(0, Math.round(Number(rule.amount) || 0));
    if (amount <= 0) continue;

    const isYearly = rule.frequency === 'yearly';
    if (isYearly) {
      const mo = Math.max(1, Math.min(12, Math.trunc(Number(rule.monthOfYear) || 1)));
      if (mo !== m) continue;
    }

    const dueDate = resolveMonthlyOccurrenceDate(y, m, rule.dayOfMonth || 1);
    if (dueDate <= cleanToday) continue;
    if (rule.startDate && /^\d{4}-\d{2}-\d{2}$/.test(String(rule.startDate)) && dueDate < rule.startDate) {
      continue;
    }

    const expectedId = isYearly ? `rec_${rule.id}_${y}` : `rec_${rule.id}_${cleanMonth}`;
    if (existingIds.has(expectedId) || skippedSet.has(expectedId)) continue;

    items.push({
      ruleId: String(rule.id || ''),
      title: String(rule.merchant || rule.category || '固定支出').trim(),
      category: String(rule.category || '固定與其他').trim(),
      amount,
      dueDate,
      dueDay: Number(dueDate.slice(8, 10)) || 1,
      ledger: ruleLedger,
    });
  }

  items.sort((a, b) => a.dueDate.localeCompare(b.dueDate) || b.amount - a.amount);
  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
  return { count: items.length, totalAmount, items };
}

/**
 * 計算本月安全可動用餘額（Safe-to-Spend = 本月剩餘預算 - 待扣固定支出）。
 */
export function computeSafeToSpend({
  budgetRemaining = 0,
  upcomingRecurringTotal = 0,
  hasBudget = false,
} = {}) {
  if (!hasBudget) return null;
  return Math.round((Number(budgetRemaining) || 0) - Math.max(0, Number(upcomingRecurringTotal) || 0));
}

/**
 * 帳本狀態、BYOC 設定與本機離線佇列管理模組。
 */

