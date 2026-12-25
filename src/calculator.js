/**
 * SheetFlow — 計算機與金額鍵盤狀態機模組（純函式 / 無 DOM 依賴）
 */

function formatCurrencyLocal(amount) {
  const safe = Math.round(Number(amount) || 0);
  return safe.toLocaleString('en-US');
}

/**
 * 支援四則運算的 iOS 5 欄計算機數字鍵盤狀態機（先乘除後加減、除以 0 安全防呆、上限 8 位數、新台幣整數）。
 */
export function createCalculatorKeypad() {
  const MAX_DIGITS = 8;
  const MAX_FRACTION_DIGITS = 3;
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
    const first = Number.parseFloat(all[0]);
    const addSub = [Number.isFinite(first) ? first : 0];
    for (let i = 1; i < all.length; i += 2) {
      const op = all[i];
      const rhs = all[i + 1];
      if (rhs === undefined) break;
      const parsed = Number.parseFloat(rhs);
      const val = Number.isFinite(parsed) ? parsed : 0;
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
      if (currentInput.includes('.')) {
        const frac = currentInput.split('.')[1] || '';
        const rem = MAX_FRACTION_DIGITS - frac.length;
        if (rem <= 0) return;
        currentInput += ch.length <= rem ? ch : ch.slice(0, rem);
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
    pressDecimal() {
      if (pendingReplace) {
        pendingReplace = false;
        currentInput = '0.';
        return;
      }
      if (currentInput === '') {
        currentInput = '0.';
        return;
      }
      if (currentInput.includes('.')) return;
      currentInput += '.';
    },
    pressOperator(op) {
      if (!ALLOWED_OPS.has(op)) return;
      pendingReplace = false;
      if (currentInput !== '') {
        const cleanOperand = currentInput.endsWith('.')
          ? currentInput.slice(0, -1) || '0'
          : currentInput;
        tokens.push(cleanOperand, op);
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
      const result = Math.max(0, Math.min(MAX_VALUE, computeRawValue()));
      tokens = [];
      currentInput = String(result);
      pendingReplace = true;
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
      if (tokens.length === 0 && currentInput.includes('.')) {
        const [intPart = '0', fracPart = ''] = currentInput.split('.');
        return `${formatCurrencyLocal(Number.parseInt(intPart, 10) || 0)}.${fracPart}`;
      }
      return formatCurrencyLocal(computeRawValue());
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
      return formatCurrencyLocal(Number.parseInt(buffer, 10) || 0);
    },
  };
}
