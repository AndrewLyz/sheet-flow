/**
 * SheetFlow — 視圖層：記一筆／編輯表單、計算機預算提示、自訂月曆與備註彈窗
 */

import {
  TX_TYPE,
  normalizeTxType,
  SYNC_STATUS,
  QUEUE_OP,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  MASTER_LEDGER_NAME,
  normalizeLedgerName,
  normalizeTagName,
  parseTagsField,
  formatLocalDate,
  formatCurrency,
  formatDateDisplayLabel,
  formatNotePreview,
  resolveYearMonth,
  shiftYearMonth,
  resolveDefaultCreateDate,
  buildCalendarMonthGrid,
  buildCalendarYearRange,
  resolveCalendarYearMonthSelection,
  computeYearListScrollTop,
  computeCategoryBudgetRemaining,
  formatEditorBudgetHint,
  toggleMerchantChipValue,
} from '../domain.js';
import {
  DEFAULT_QUICK_TAGS,
  getTransactionTags,
  toggleTagInList,
  extractNoteTags,
  stripNoteTags,
  toggleNoteTag,
  findMatchingQuickTemplate,
  hasUnsavedCreateDraft,
  buildDuplicateDraft,
} from '../tags-and-templates.js';
import { prefersReducedMotion, triggerHaptic } from '../gestures-and-motion.js';
import { closeAllOpenSwipeRows } from './optics-and-gestures.js';

export function createEditorView({ store, calc, state, els, helpers, actions }) {
  const {
    createEl,
    createCssCategoryBadgeEl,
    triggerTransientClass,
  } = helpers;
  const {
    closeLedgerPopover,
    showToast,
    openConfirmDialog,
    renderCatalogManager,
    runBackgroundSync,
    applyAnalyticsCustomRange,
    syncOutsideLedgerShield,
  } = actions;

  function syncScrollFade(el, axis, cls) {
    if (!el || !el.classList) return;
    if (axis === 'x') {
      const hasMore = (el.scrollWidth || 0) - (el.clientWidth || 0) - (el.scrollLeft || 0) > 4;
      el.classList.toggle(cls, hasMore);
    } else {
      const hasMore = (el.scrollHeight || 0) - (el.clientHeight || 0) - (el.scrollTop || 0) > 4;
      el.classList.toggle(cls, hasMore);
    }
  }

  function scheduleScrollFadeSync(el, axis, cls) {
    if (!el || !el.classList) return;
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => syncScrollFade(el, axis, cls));
    } else {
      syncScrollFade(el, axis, cls);
    }
  }

  const boundScrollFadeEls = new WeakSet();
  function bindScrollFadeOnce(el, axis, cls) {
    if (!el || typeof el.addEventListener !== 'function' || boundScrollFadeEls.has(el)) return;
    boundScrollFadeEls.add(el);
    el.addEventListener('scroll', () => syncScrollFade(el, axis, cls), { passive: true });
  }

  function renderMerchantChips() {
    if (!els.merchantChips) return;
    els.merchantChips.replaceChildren();
    const currentVal = String(els.editMerchant?.value || '').trim();
    const queryLower = currentVal.toLowerCase();
    const showCrossCategory = !state.editingTx && !state.sheetCategoryTouched;
    let scopedSuggestions = [];
    let displayList;
    if (queryLower) {
      const allSuggestions = store.getMerchantSuggestions(Infinity);
      displayList = allSuggestions
        .filter((name) => name.toLowerCase().includes(queryLower))
        .slice(0, 8);
    } else {
      scopedSuggestions = showCrossCategory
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
      displayList = scopedSuggestions.slice(0, 8);
    }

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
            if (!state.sheetSubcategory && defaults.subcategory) {
              state.sheetSubcategory = defaults.subcategory;
              appliedParts.push(defaults.subcategory);
            }
            if (!state.sheetPaymentTouched && defaults.paymentMethod && defaults.paymentMethod !== state.sheetPayment) {
              state.sheetPayment = defaults.paymentMethod;
              appliedParts.push(defaults.paymentMethod);
            }
            if (
              !state.sheetTagsTouched &&
              Array.isArray(defaults.tags) &&
              defaults.tags.length > 0
            ) {
              state.sheetTags = defaults.tags.slice();
              appliedParts.push(defaults.tags.join('、'));
            }
            if (appliedParts.length > 0) {
              showToast(`已自動帶入「${appliedParts.join(' · ')}」`);
              collapseKeypadIfAmountEntered();
              renderEditorSheet();
              els.sheetCatGrid
                ?.querySelector('.sheet-cat-btn.is-active')
                ?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
              return;
            }
          }
          if (collapseKeypadIfAmountEntered()) {
            renderEditorSheet();
            return;
          }
        }
        renderMerchantChips();
        renderEditorRowSummaries();
        syncTemplateStarUi();
      });
      els.merchantChips.appendChild(btn);
    }
  }

  const qId = (id) =>
    typeof document !== 'undefined' && typeof document.getElementById === 'function'
      ? document.getElementById(id)
      : null;
  const getRowEls = () => ({
    catBtn: els.editorRowCatBtn || qId('editor-row-cat-btn'),
    catVal: els.editorRowCatVal || qId('editor-row-cat-val'),
    catPanel: els.editorPanelCat || qId('editor-panel-cat'),
    tagsBtn: els.editorRowTagsBtn || qId('editor-row-tags-btn'),
    tagsVal: els.editorRowTagsVal || qId('editor-row-tags-val'),
    tagsPanel: els.editorPanelTags || qId('editor-panel-tags'),
    merchantBtn: els.editorRowMerchantBtn || qId('editor-row-merchant-btn'),
    merchantVal: els.editorRowMerchantVal || qId('editor-row-merchant-val'),
    merchantPanel: els.editorPanelMerchant || qId('editor-panel-merchant'),
    paymentBtn: els.editorRowPaymentBtn || qId('editor-row-payment-btn'),
    paymentVal: els.editorRowPaymentVal || qId('editor-row-payment-val'),
    paymentPanel: els.editorPanelPayment || qId('editor-panel-payment'),
  });

  function syncAccordionUi() {
    const activeRow = state.editorExpandedRow || null;
    const r = getRowEls();
    const pairs = [
      ['category', r.catBtn, r.catPanel],
      ['tags', r.tagsBtn, r.tagsPanel],
      ['merchant', r.merchantBtn, r.merchantPanel],
      ['payment', r.paymentBtn, r.paymentPanel],
      ['ledger', els.sheetLedgerBtn, els.sheetLedgerMenu],
    ];
    for (const [key, btn, panel] of pairs) {
      const open = activeRow === key;
      if (panel) {
        panel.hidden = false;
        panel.setAttribute?.('aria-hidden', String(!open));
        if ('inert' in panel) panel.inert = !open;
      }
      if (btn) {
        btn.setAttribute('aria-expanded', String(open));
        btn.closest?.('.editor-list-item')?.classList?.toggle('is-expanded', open);
      }
    }
    state.sheetLedgerMenuOpen = activeRow === 'ledger';
    if (typeof syncOutsideLedgerShield === 'function') {
      syncOutsideLedgerShield();
    }
  }

  function setEditorExpandedRow(rowKey, { collapseKeypad = true } = {}) {
    const nextRow = rowKey || null;
    state.editorExpandedRow = nextRow;
    if (nextRow && collapseKeypad && state.editorKeypadOpen) {
      if (calc.getValue() >= 0 && calc.hasOperator()) {
        calc.evaluate();
        renderCalcAndBudgetHint();
      }
      setEditorKeypadOpen(false);
    }
    syncAccordionUi();
    if (nextRow) {
      const r = getRowEls();
      const targetBtn =
        nextRow === 'category'
          ? r.catBtn
          : nextRow === 'tags'
            ? r.tagsBtn
            : nextRow === 'merchant'
              ? r.merchantBtn
              : nextRow === 'payment'
                ? r.paymentBtn
                : nextRow === 'ledger'
                  ? els.sheetLedgerBtn
                  : null;
      targetBtn?.closest?.('.editor-list-item')?.scrollIntoView?.({
        block: 'nearest',
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  }

  function setSheetLedgerMenuOpen(open) {
    setEditorExpandedRow(open ? 'ledger' : null, { collapseKeypad: Boolean(open) });
  }

  function closeSheetLedgerMenu() {
    if (state.editorExpandedRow === 'ledger' || state.sheetLedgerMenuOpen) {
      setEditorExpandedRow(null, { collapseKeypad: false });
    }
  }

  function getStoredValueBalanceMap() {
    const map = new Map();
    if (typeof store.getAllStoredValueCardBalances !== 'function') return map;
    for (const item of store.getAllStoredValueCardBalances()) {
      map.set(item.paymentMethod, item);
    }
    return map;
  }

  function buildTopupSourceOptions(catalogs, targetCard) {
    const base = ['銀行轉帳', '現金', '信用卡'];
    const extras = (catalogs.paymentMethods || []).filter(
      (pm) => pm !== targetCard && !base.includes(pm),
    );
    return Array.from(new Set([...base, ...extras]));
  }

  function renderEditorRowSummaries() {
    const r = getRowEls();
    const isTopup = state.sheetType === TX_TYPE.topup;
    const svMap = getStoredValueBalanceMap();
    if (r.catVal) {
      r.catVal.replaceChildren();
      if (!isTopup) {
        r.catVal.appendChild(createCssCategoryBadgeEl(state.sheetCategory));
      }
      const catText =
        !isTopup && state.sheetSubcategory
          ? `${state.sheetCategory} · ${state.sheetSubcategory}`
          : state.sheetCategory || '';
      r.catVal.appendChild(createEl('span', '', catText));
    }
    if (r.tagsVal) {
      r.tagsVal.replaceChildren();
      const selected = Array.isArray(state.sheetTags) ? state.sheetTags : [];
      if (selected.length === 0) {
        r.tagsVal.classList.add('is-placeholder');
        r.tagsVal.textContent = '選填';
      } else {
        r.tagsVal.classList.remove('is-placeholder');
        for (const tag of selected.slice(0, 3)) {
          r.tagsVal.appendChild(createEl('span', 'editor-row-tag-pill', tag));
        }
        if (selected.length > 3) {
          r.tagsVal.appendChild(
            createEl('span', 'editor-row-tag-pill', `+${selected.length - 3}`),
          );
        }
      }
    }
    if (r.merchantVal) {
      const m = String(els.editMerchant?.value || '').trim();
      r.merchantVal.textContent = m || '選填';
      r.merchantVal.classList.toggle('is-placeholder', !m);
    }
    if (r.paymentVal) {
      const pm = state.sheetPayment || '';
      const sv = svMap.get(pm);
      if (sv) {
        const balStr = `${sv.balance < 0 ? '-' : ''}NT$ ${formatCurrency(Math.abs(sv.balance))}`;
        r.paymentVal.textContent = `${pm} · 餘 ${balStr}`;
      } else {
        r.paymentVal.textContent = pm;
      }
    }
  }

  function setEditorType(nextType) {
    const resolved = normalizeTxType(nextType);
    if (resolved !== state.sheetType) {
      if (!state.sheetCategoryByType) state.sheetCategoryByType = {};
      if (!state.sheetCategoryTouchedByType) state.sheetCategoryTouchedByType = {};
      state.sheetCategoryByType[state.sheetType] = state.sheetCategory;
      state.sheetCategoryTouchedByType[state.sheetType] = Boolean(state.sheetCategoryTouched);
      state.sheetType = resolved;
      if (resolved === TX_TYPE.topup) {
        const enabledCards =
          typeof store.getEnabledStoredValueCards === 'function'
            ? store.getEnabledStoredValueCards()
            : [];
        if (
          enabledCards.length > 0 &&
          !enabledCards.some((c) => c.paymentMethod === state.sheetPayment)
        ) {
          state.sheetPayment = enabledCards[0].paymentMethod;
        }
        state.sheetCategory = state.sheetCategoryByType[resolved] || '銀行轉帳';
        if (state.editorExpandedRow === 'tags' || state.editorExpandedRow === 'merchant') {
          state.editorExpandedRow = null;
        }
      } else {
        state.sheetCategory = state.sheetCategoryByType[resolved] || store.getLastCategory(resolved);
      }
      if (!state.editingTx) {
        state.sheetCategoryTouched = Boolean(state.sheetCategoryTouchedByType[resolved]);
      }
    }
    renderEditorSheet();
  }

  function collapseKeypadIfAmountEntered() {
    if (!state.editorKeypadOpen) return false;
    const val = calc.getValue();
    if (val < 0) return false;
    if (val === 0 && !calc.hasOperator()) return false;
    if (calc.hasOperator()) {
      calc.evaluate();
      renderCalcAndBudgetHint();
    }
    setEditorKeypadOpen(false);
    triggerHaptic('selection');
    return true;
  }

  function setEditorKeypadOpen(open) {
    const isOpen = Boolean(open);
    state.editorKeypadOpen = isOpen;
    const isEdit = Boolean(state.editingTx);
    if (els.editSheetPanel?.classList) {
      els.editSheetPanel.classList.toggle('is-keypad-collapsed', !isOpen);
    }
    if (els.calcKeypad) els.calcKeypad.hidden = !isOpen;
    if (els.editorBottomBar) els.editorBottomBar.hidden = isOpen;
    if (els.calcDisplay?.classList) {
      els.calcDisplay.classList.toggle('is-clickable', !isOpen);
    }
    if (els.calcExpandHint) els.calcExpandHint.hidden = isOpen;
    if (els.editSaveBtnTop) els.editSaveBtnTop.hidden = !isOpen;
    if (els.editSaveMoreBtn) els.editSaveMoreBtn.hidden = isEdit || !isOpen;
    if (els.editSaveBtnBottom) {
      els.editSaveBtnBottom.textContent = isEdit ? '儲存變更' : '儲存記帳';
    }
    if (els.editSaveMoreBtnBottom) {
      els.editSaveMoreBtnBottom.hidden = isEdit;
    }
  }

  function renderSheetSubcatPicker() {
    const subSec = qId('sheet-subcat-section');
    const subChips = qId('sheet-subcat-chips');
    const subAddRow = qId('sheet-subcat-add-row');
    const subAddInput = qId('sheet-subcat-add-input');
    if (!subSec || !subChips) return;
    const isTopup = state.sheetType === TX_TYPE.topup;
    subSec.hidden = isTopup;
    if (isTopup) return;
    subChips.replaceChildren();
    const subs =
      typeof store.getSubcategories === 'function'
        ? store.getSubcategories(state.sheetCategory)
        : [];
    const currentSub = String(state.sheetSubcategory || '').trim();
    const list = currentSub && !subs.includes(currentSub) ? [...subs, currentSub] : subs;
    for (const sub of list) {
      const active = sub === currentSub;
      const btn = createEl('button', `sheet-tag-chip${active ? ' is-active' : ''}`, sub);
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(active));
      btn.addEventListener('click', () => {
        state.sheetSubcategory = active ? '' : sub;
        renderSheetSubcatPicker();
        renderEditorRowSummaries();
        if (!active) {
          setEditorExpandedRow('tags', { collapseKeypad: false });
        }
      });
      subChips.appendChild(btn);
    }
    const addBtn = createEl('button', 'sheet-tag-chip sheet-tag-add-btn', '＋ 新增小分類');
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => {
      if (!subAddRow || !subAddInput) return;
      subAddRow.hidden = false;
      subAddInput.value = '';
      subAddInput.focus({ preventScroll: true });
    });
    subChips.appendChild(addBtn);
  }

  function renderSheetTagPicker() {
    if (!els.sheetTagChips) return;
    els.sheetTagChips.replaceChildren();
    const commonTags =
      typeof store.getCommonTags === 'function' ? store.getCommonTags() : [];
    const selectedList = Array.isArray(state.sheetTags) ? state.sheetTags : [];
    const selectedSet = new Set(selectedList);

    const orderedTags = Array.from(new Set([...commonTags, ...selectedList]));
    for (const tag of orderedTags) {
      const active = selectedSet.has(tag);
      const cls = `sheet-tag-chip${active ? ' is-active' : ''}`;
      const btn = createEl('button', cls, tag);
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(active));
      btn.addEventListener('click', () => {
        state.sheetTags = toggleTagInList(state.sheetTags, tag);
        state.sheetTagsTouched = true;
        renderSheetTagPicker();
        renderEditorRowSummaries();
      });
      els.sheetTagChips.appendChild(btn);
    }

    const addBtn = createEl('button', 'sheet-tag-chip sheet-tag-add-btn', '＋ 新增標籤');
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => {
      if (!els.sheetTagAddRow || !els.sheetTagAddInput) return;
      els.sheetTagAddRow.hidden = false;
      els.sheetTagAddInput.value = '';
      els.sheetTagAddInput.focus({ preventScroll: true });
    });
    els.sheetTagChips.appendChild(addBtn);
  }

  function renderEditorSheet() {
    const isEdit = Boolean(state.editingTx);
    els.editModalTitle.textContent = isEdit ? '編輯記帳紀錄' : '記一筆';
    if (els.editDuplicateBtn) els.editDuplicateBtn.hidden = !isEdit;
    els.editDeleteBtn.hidden = !isEdit;
    els.editRevertBtn.hidden = !(isEdit && state.editingTx?.op === QUEUE_OP.update);
    setEditorKeypadOpen(state.editorKeypadOpen !== false);

    const enabledCards =
      typeof store.getEnabledStoredValueCards === 'function'
        ? store.getEnabledStoredValueCards()
        : [];
    const isTopup = state.sheetType === TX_TYPE.topup;
    const hasTopupTab = enabledCards.length > 0 || isTopup;
    if (els.editTypeSeg) {
      els.editTypeSeg.style?.setProperty?.('--seg-count', hasTopupTab ? '3' : '2');
      els.editTypeSeg.dataset.index =
        state.sheetType === TX_TYPE.topup ? '2' : state.sheetType === TX_TYPE.income ? '1' : '0';
    }
    for (const btn of els.editSegmentBtns) {
      if (btn.dataset.editType === TX_TYPE.topup) {
        btn.hidden = !hasTopupTab;
      }
      const active = btn.dataset.editType === state.sheetType;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }

    const r = getRowEls();
    const catLabelEl = r.catBtn?.querySelector?.('.editor-row-label');
    if (catLabelEl) catLabelEl.textContent = isTopup ? '轉入來源' : '分類';
    const payLabelEl = r.paymentBtn?.querySelector?.('.editor-row-label');
    if (payLabelEl) payLabelEl.textContent = isTopup ? '儲值至' : '支付';
    const tagsItemEl = r.tagsBtn?.closest?.('.editor-list-item');
    if (tagsItemEl) tagsItemEl.hidden = isTopup;
    const merchantItemEl = r.merchantBtn?.closest?.('.editor-list-item');
    if (merchantItemEl) merchantItemEl.hidden = isTopup;
    if (els.editSaveTemplateBtn) els.editSaveTemplateBtn.hidden = isTopup;

    const catalogs = store.getCatalogs();
    const svMap = getStoredValueBalanceMap();

    const basePayments = isTopup
      ? enabledCards.map((c) => c.paymentMethod)
      : catalogs.paymentMethods;
    const payments = basePayments.slice();
    if (state.sheetPayment && !payments.includes(state.sheetPayment)) {
      if (state.editingTx || (isTopup && payments.length === 0)) {
        payments.push(state.sheetPayment);
      } else if (payments.length > 0) {
        state.sheetPayment = payments[0];
      }
    } else if (!payments.includes(state.sheetPayment) && payments.length > 0) {
      state.sheetPayment = payments[0];
    }

    const baseCategories = isTopup
      ? buildTopupSourceOptions(catalogs, state.sheetPayment)
      : state.sheetType === TX_TYPE.income
        ? catalogs.incomeCategories
        : catalogs.expenseCategories;
    const categories = baseCategories.slice();
    if (state.editingTx && state.sheetCategory && !categories.includes(state.sheetCategory)) {
      categories.push(state.sheetCategory);
    } else if (!categories.includes(state.sheetCategory)) {
      state.sheetCategory = categories[0];
    }

    els.sheetCatGrid.replaceChildren();
    bindScrollFadeOnce(els.sheetCatGrid, 'y', 'has-more-rows');
    if (els.sheetCatGrid.classList) {
      els.sheetCatGrid.classList.toggle('has-more-rows', categories.length > 8);
    }
    for (const cat of categories) {
      const isLegacy = !baseCategories.includes(cat);
      const btn = createEl(
        'button',
        `sheet-cat-btn${isTopup ? ' is-topup-src' : ''}${cat === state.sheetCategory ? ' is-active' : ''}`,
      );
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(cat === state.sheetCategory));
      if (!isTopup) {
        btn.appendChild(createCssCategoryBadgeEl(cat));
      }
      btn.appendChild(createEl('span', '', isLegacy ? `${cat} (舊)` : cat));
      btn.addEventListener('click', () => {
        const changedCat = state.sheetCategory !== cat;
        state.sheetCategory = cat;
        if (changedCat && !isTopup) {
          const nextSubs =
            typeof store.getSubcategories === 'function' ? store.getSubcategories(cat) : [];
          if (!nextSubs.includes(state.sheetSubcategory)) {
            state.sheetSubcategory = '';
          }
        }
        state.sheetCategoryTouched = true;
        state.editCategoryExplicitlySelected = true;
        if (!state.sheetCategoryByType) state.sheetCategoryByType = {};
        if (!state.sheetCategoryTouchedByType) state.sheetCategoryTouchedByType = {};
        state.sheetCategoryByType[state.sheetType] = cat;
        state.sheetCategoryTouchedByType[state.sheetType] = true;
        renderEditorSheet();
        if (isTopup) {
          setEditorExpandedRow(null, { collapseKeypad: false });
        }
      });
      els.sheetCatGrid.appendChild(btn);
    }

    els.sheetPaymentPills.replaceChildren();
    for (const method of payments) {
      const isLegacy = !basePayments.includes(method);
      const selected = method === state.sheetPayment;
      const sv = svMap.get(method);
      const balSuffix = sv
        ? ` · $${formatCurrency(sv.balance)}`
        : '';
      const label = `${isLegacy ? `${method} (舊)` : method}${balSuffix}`;
      const btn = createEl(
        'button',
        `ios-pill${selected ? ' is-active' : ''}${sv?.isLow ? ' is-low-bal' : ''}`,
        label,
      );
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(selected));
      btn.addEventListener('click', () => {
        state.sheetPayment = method;
        state.sheetPaymentTouched = true;
        renderEditorSheet();
        setEditorExpandedRow(null, { collapseKeypad: false });
      });
      els.sheetPaymentPills.appendChild(btn);
    }
    bindScrollFadeOnce(els.sheetPaymentPills, 'x', 'has-scroll-right');
    scheduleScrollFadeSync(els.sheetCatGrid, 'y', 'has-more-rows');
    scheduleScrollFadeSync(els.sheetPaymentPills, 'x', 'has-scroll-right');

    const isSingleLedger =
      catalogs.ledgers.length <= 1 &&
      (!state.sheetLedger || state.sheetLedger === MASTER_LEDGER_NAME);
    const showQuickDate = Boolean(!state.editingTx && els.sheetQuickDateBtn);
    if (els.sheetQuickDateBtn) {
      els.sheetQuickDateBtn.hidden = !showQuickDate;
      if (showQuickDate) {
        const todayIso = formatLocalDate(new Date());
        const isToday = state.sheetDate === todayIso;
        els.sheetQuickDateBtn.textContent = isToday ? '昨天' : '今天';
        els.sheetQuickDateBtn.classList.toggle('is-yesterday', !isToday);
        els.sheetQuickDateBtn.setAttribute('aria-label', isToday ? '切換日期為昨天' : '切換日期為今天');
      }
    }
    if (els.sheetLedgerDropdown) {
      els.sheetLedgerDropdown.hidden = Boolean(isSingleLedger && showQuickDate);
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
      els.sheetLedgerBtn.disabled = Boolean(isSingleLedger);
      if (isSingleLedger && state.editorExpandedRow === 'ledger') {
        state.editorExpandedRow = null;
      }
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
          setEditorExpandedRow(null, { collapseKeypad: false });
          renderEditorSheet();
        });
        els.sheetLedgerMenu.appendChild(opt);
      }
    }

    renderMerchantChips();
    renderSheetSubcatPicker();
    renderSheetTagPicker();
    renderEditorRowSummaries();
    syncAccordionUi();
    if (els.editDateLabel) {
      els.editDateLabel.textContent = formatDateDisplayLabel(state.sheetDate);
    }
    if (els.editNoteTrigger && els.editNotePreview) {
      const cleanPreview = formatNotePreview(stripNoteTags(state.sheetNote));
      els.editNotePreview.hidden = false;
      els.editNotePreview.textContent = cleanPreview || '選填';
      els.editNoteTrigger.classList.toggle('is-placeholder', !cleanPreview);
    }

    if (els.editSplitBtn) {
      els.editSplitBtn.hidden = Boolean(state.editingTx || state.sheetType !== TX_TYPE.expense);
    }
    if (els.editInstallmentBtn) {
      els.editInstallmentBtn.hidden = Boolean(state.editingTx || state.sheetType !== TX_TYPE.expense);
    }
    if (els.editToRecurringBtn) {
      els.editToRecurringBtn.hidden = !state.editingTx;
    }

    renderCalcAndBudgetHint();
  }

  function renderCalcAndBudgetHint() {
    const prevCalcText = els.calcValue.textContent;
    const nextCalcText = calc.formatDisplay();
    els.calcExpr.textContent = calc.getExpression();
    els.calcValue.textContent = nextCalcText;
    if (els.calcValue.classList && typeof calc.isPendingReplace === 'function') {
      els.calcValue.classList.toggle('is-pending-replace', calc.isPendingReplace());
    }
    if (prevCalcText !== nextCalcText) {
      triggerTransientClass(els.calcValue, 'is-pop', 160);
    }

    if (els.calcTripleZeroBtn) {
      const decimalMode = Boolean(calc.hasOperator());
      els.calcTripleZeroBtn.textContent = decimalMode ? '.' : '000';
      if (els.calcTripleZeroBtn.dataset) {
        els.calcTripleZeroBtn.dataset.adaptiveMode = decimalMode ? 'decimal' : '000';
      }
      els.calcTripleZeroBtn.setAttribute('aria-label', decimalMode ? '小數點' : '三個零');
      els.calcTripleZeroBtn.classList?.toggle('is-multi-zero', !decimalMode);
    }

    if (els.editBudgetHint) {
      if (state.sheetType === TX_TYPE.topup && state.sheetPayment) {
        const curInfo =
          typeof store.getStoredValueCardBalance === 'function'
            ? store.getStoredValueCardBalance(state.sheetPayment)
            : null;
        if (curInfo) {
          const pendingAmt = Math.max(0, Math.round(Number(calc.getValue()) || 0));
          const prevSameCardAmt =
            state.editingTx &&
            state.editingTx.type === TX_TYPE.topup &&
            state.editingTx.paymentMethod === state.sheetPayment
              ? Math.max(0, Math.round(Number(state.editingTx.amount) || 0))
              : 0;
          const afterBal = curInfo.balance - prevSameCardAmt + pendingAmt;
          els.editBudgetHint.hidden = false;
          els.editBudgetHint.className = 'edit-budget-hint tabular is-topup';
          els.editBudgetHint.textContent = `儲值後餘 ${afterBal < 0 ? '-' : ''}NT$ ${formatCurrency(Math.abs(afterBal))}`;
        } else {
          els.editBudgetHint.hidden = true;
        }
      } else if (state.sheetType !== TX_TYPE.expense || !state.sheetCategory) {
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
    els.calcSubmitBtn.disabled = false;
    syncTemplateStarUi();
  }

  function getCurrentEditorTemplateDraft() {
    return {
      type: state.sheetType,
      ledger: state.sheetLedger,
      category: state.sheetCategory,
      subcategory: state.sheetSubcategory || '',
      paymentMethod: state.sheetPayment,
      merchant: String(els.editMerchant?.value || '').trim(),
      note: String(state.sheetNote || '').trim(),
      tags: parseTagsField(state.sheetTags),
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
    if (!open) {
      els.appStage.scrollLeft = 0;
      if (els.appStage.parentElement) els.appStage.parentElement.scrollLeft = 0;
      if (els.pagerViewport) els.pagerViewport.scrollLeft = 0;
      if (document.documentElement) document.documentElement.scrollLeft = 0;
      if (document.body) document.body.scrollLeft = 0;
    }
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

  function syncNoteChipActiveStates() {
    const rawVal = els.editNote?.value || '';
    const currentTags = new Set(extractNoteTags(rawVal));
    if (els.noteTagChips && els.noteTagChips.children) {
      for (const el of els.noteTagChips.children) {
        if (el?.dataset?.tag && el.classList) {
          el.classList.toggle('is-active', currentTags.has(el.dataset.tag));
        }
      }
    }
    const currentTrimmed = String(rawVal).trim();
    if (els.noteHistoryChips && els.noteHistoryChips.children) {
      for (const el of els.noteHistoryChips.children) {
        if (el?.dataset?.note !== undefined && el.classList) {
          el.classList.toggle('is-active', currentTrimmed === el.dataset.note);
        }
      }
    }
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
      btn.dataset.tag = tag;
      btn.addEventListener('click', () => {
        if (!els.editNote) return;
        const nextVal = toggleNoteTag(els.editNote.value, tag);
        els.editNote.value = nextVal;
        state.sheetNote = nextVal;
        updateNoteCharCount();
        syncNoteChipActiveStates();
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
      btn.dataset.note = note;
      btn.addEventListener('click', () => {
        if (!els.editNote) return;
        const nextVal = toggleMerchantChipValue(els.editNote.value, note);
        els.editNote.value = nextVal;
        state.sheetNote = nextVal;
        const snap = state.noteCalcSnapshot;
        const snapshotWasZero =
          !snap ||
          ((!Array.isArray(snap.tokens) || snap.tokens.length === 0) &&
            (snap.currentInput === '' || snap.currentInput === '0'));
        if (!state.editingTx && snapshotWasZero) {
          if (nextVal) {
            const lastAmt = store.getLatestMerchantNoteAmount(merchant, nextVal);
            if (lastAmt !== null) {
              calc.setValue(lastAmt, { replaceOnDigit: true });
            }
          } else if (snap) {
            calc.restoreSnapshot(snap);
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
    bindScrollFadeOnce(els.noteHistoryChips, 'y', 'has-scroll-bottom');
    scheduleScrollFadeSync(els.noteHistoryChips, 'y', 'has-scroll-bottom');
  }

  function openNoteModal() {
    if (!els.noteModal || !els.editNote) return;
    setEditorExpandedRow(null, { collapseKeypad: false });
    if (state.editorKeypadOpen) setEditorKeypadOpen(false);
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
    if (els.calYesterdayBtn) {
      els.calYesterdayBtn.hidden = isPeriodContext;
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
    setEditorExpandedRow(null, { collapseKeypad: false });
    if (state.editorKeypadOpen) setEditorKeypadOpen(false);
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

  let closeSheetTimer = 0;

  function presentEditorSheet(merchant, note, tags = [], { keypadOpen = true, subcategory = '' } = {}) {
    if (closeSheetTimer) {
      window.clearTimeout(closeSheetTimer);
      closeSheetTimer = 0;
    }
    els.editSheetPanel?.classList?.remove('is-closing');
    state.calendarMonth = resolveYearMonth(state.sheetDate);
    state.sheetNote = note;
    state.sheetTags = parseTagsField(tags);
    state.sheetSubcategory = String(subcategory || '').trim();
    state.editorKeypadOpen = Boolean(keypadOpen);
    state.editorExpandedRow = null;
    if (els.sheetTagAddRow) els.sheetTagAddRow.hidden = true;
    const subAddRow = qId('sheet-subcat-add-row');
    if (subAddRow) subAddRow.hidden = true;
    if (els.sheetTagAddInput) els.sheetTagAddInput.value = '';
    if (els.editMerchant) els.editMerchant.value = merchant;
    if (els.editNote) els.editNote.value = note;
    els.editError.hidden = true;
    els.editSheetPanel.style.transform = '';
    els.editModal.hidden = false;
    setStageDepth(true);
    renderEditorSheet();
  }

  function openTopUpSheet(targetCardName = '') {
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeSheetLedgerMenu();
    const enabledCards =
      typeof store.getEnabledStoredValueCards === 'function'
        ? store.getEnabledStoredValueCards()
        : [];
    const targetCard =
      (targetCardName && enabledCards.some((c) => c.paymentMethod === targetCardName)
        ? targetCardName
        : enabledCards[0]?.paymentMethod) || store.getLastPaymentMethod();
    state.editingTx = null;
    state.editingTemplateId = null;
    state.sheetLedger = state.activeLedger;
    state.sheetType = TX_TYPE.topup;
    state.sheetCategory = '銀行轉帳';
    state.sheetCategoryByType = {
      [TX_TYPE.expense]: store.getLastCategory(TX_TYPE.expense),
      [TX_TYPE.income]: store.getLastCategory(TX_TYPE.income),
      [TX_TYPE.topup]: '銀行轉帳',
    };
    state.sheetCategoryTouchedByType = {
      [TX_TYPE.expense]: false,
      [TX_TYPE.income]: false,
      [TX_TYPE.topup]: true,
    };
    state.sheetPayment = targetCard;
    state.sheetCategoryTouched = true;
    state.sheetPaymentTouched = true;
    state.sheetTagsTouched = false;
    state.editorBudgetBase = null;
    state.sheetDate = resolveDefaultCreateDate(state.selectedMonth, formatLocalDate(new Date()));
    calc.clear();
    presentEditorSheet('', '', [], { keypadOpen: true });
  }

  function openCreateSheet() {
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeSheetLedgerMenu();
    const catalogs = store.getCatalogs();
    const lastPay = store.getLastPaymentMethod();
    const lastExpenseCat = store.getLastCategory(TX_TYPE.expense);
    const lastIncomeCat = store.getLastCategory(TX_TYPE.income);
    state.editingTx = null;
    state.editingTemplateId = null;
    state.sheetLedger = state.activeLedger;
    state.sheetType = TX_TYPE.expense;
    state.sheetCategory = lastExpenseCat;
    state.sheetCategoryByType = {
      [TX_TYPE.expense]: lastExpenseCat,
      [TX_TYPE.income]: lastIncomeCat,
    };
    state.sheetCategoryTouchedByType = {
      [TX_TYPE.expense]: false,
      [TX_TYPE.income]: false,
    };
    state.sheetPayment = catalogs.paymentMethods.includes(lastPay)
      ? lastPay
      : catalogs.paymentMethods[0] || PAYMENT_METHODS[0];
    state.sheetCategoryTouched = false;
    state.sheetPaymentTouched = false;
    state.sheetTagsTouched = false;
    state.editorBudgetBase = null;
    state.sheetDate = resolveDefaultCreateDate(state.selectedMonth, formatLocalDate(new Date()));
    calc.clear();
    presentEditorSheet('', '', [], { keypadOpen: true });
  }

  function openQuickAddFromParams(params = {}) {
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeSheetLedgerMenu();
    const catalogs = store.getCatalogs();
    const type = params.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    const merchant = typeof params.merchant === 'string' ? params.merchant.trim().slice(0, 60) : '';
    const note = typeof params.note === 'string' ? params.note.trim().slice(0, 200) : '';
    const amount = Number.isFinite(Number(params.amount)) ? Math.max(0, Math.round(Number(params.amount))) : 0;
    const ledger =
      params.ledger && catalogs.ledgers.includes(params.ledger)
        ? params.ledger
        : state.activeLedger;

    const defaults = merchant && typeof store.getLatestMerchantDefaults === 'function'
      ? store.getLatestMerchantDefaults(merchant)
      : null;

    const catList = type === TX_TYPE.income ? catalogs.incomeCategories : catalogs.expenseCategories;
    const fallbackLastCat = store.getLastCategory(type);
    const inferredCat =
      defaults && defaults.type === type && catList.includes(defaults.category)
        ? defaults.category
        : fallbackLastCat;
    const category =
      params.category && catList.includes(params.category)
        ? params.category
        : catList.includes(inferredCat)
        ? inferredCat
        : catList[0] || fallbackLastCat;

    const rawPay = params.payment || params.paymentMethod || '';
    const lastPay = store.getLastPaymentMethod();
    const inferredPay =
      defaults && catalogs.paymentMethods.includes(defaults.paymentMethod)
        ? defaults.paymentMethod
        : lastPay;
    const paymentMethod =
      rawPay && catalogs.paymentMethods.includes(rawPay)
        ? rawPay
        : catalogs.paymentMethods.includes(inferredPay)
        ? inferredPay
        : catalogs.paymentMethods[0] || PAYMENT_METHODS[0];

    const date =
      typeof params.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
        ? params.date
        : resolveDefaultCreateDate(state.selectedMonth, formatLocalDate(new Date()));

    state.editingTx = null;
    state.editingTemplateId = null;
    state.sheetLedger = ledger;
    state.sheetType = type;
    state.sheetCategory = category;
    state.sheetCategoryByType = {
      [TX_TYPE.expense]:
        type === TX_TYPE.expense ? category : store.getLastCategory(TX_TYPE.expense),
      [TX_TYPE.income]:
        type === TX_TYPE.income ? category : store.getLastCategory(TX_TYPE.income),
    };
    state.sheetCategoryTouchedByType = {
      [TX_TYPE.expense]: type === TX_TYPE.expense && Boolean(params.category),
      [TX_TYPE.income]: type === TX_TYPE.income && Boolean(params.category),
    };
    state.sheetPayment = paymentMethod;
    state.sheetCategoryTouched = Boolean(params.category);
    state.sheetPaymentTouched = Boolean(rawPay);
    state.sheetTagsTouched = Array.isArray(params.tags) && params.tags.length > 0;
    state.editorBudgetBase = null;
    state.sheetDate = date;
    if (amount > 0) {
      calc.setValue(amount, { replaceOnDigit: true });
    } else {
      calc.clear();
    }
    presentEditorSheet(merchant, note, params.tags || [], { keypadOpen: true });
  }

  function openDuplicateSheet(tx) {
    const draft = buildDuplicateDraft(tx);
    if (!draft) return;
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeSheetLedgerMenu();
    state.editingTx = null;
    state.editingTemplateId = null;
    state.sheetLedger = draft.ledger;
    state.sheetType = draft.type;
    state.sheetCategory = draft.category;
    state.sheetCategoryByType = {
      [TX_TYPE.expense]:
        draft.type === TX_TYPE.expense ? draft.category : store.getLastCategory(TX_TYPE.expense),
      [TX_TYPE.income]:
        draft.type === TX_TYPE.income ? draft.category : store.getLastCategory(TX_TYPE.income),
    };
    state.sheetCategoryTouchedByType = {
      [TX_TYPE.expense]: draft.type === TX_TYPE.expense,
      [TX_TYPE.income]: draft.type === TX_TYPE.income,
    };
    state.sheetPayment = draft.paymentMethod;
    state.sheetCategoryTouched = true;
    state.sheetPaymentTouched = true;
    state.sheetTagsTouched = true;
    state.editorBudgetBase = null;
    state.sheetDate = draft.date;
    calc.setValue(draft.amount, { replaceOnDigit: true });
    presentEditorSheet(draft.merchant, draft.note, draft.tags || [], {
      keypadOpen: true,
      subcategory: draft.subcategory || '',
    });
    showToast('已複製為今日新紀錄');
  }

  function openEditSheet(tx) {
    closeLedgerPopover();
    closeSheetLedgerMenu();
    if (tx.syncStatus === SYNC_STATUS.synced) {
      store.ensureRemoteTransactionCached(tx);
    }
    state.editingTx = tx;
    state.editingTemplateId = null;
    state.sheetLedger = tx.ledger ? normalizeLedgerName(tx.ledger) : state.activeLedger;
    state.sheetType = normalizeTxType(tx.type);
    state.sheetCategory = tx.category;
    state.sheetCategoryByType = {
      [TX_TYPE.expense]:
        state.sheetType === TX_TYPE.expense ? tx.category : store.getLastCategory(TX_TYPE.expense),
      [TX_TYPE.income]:
        state.sheetType === TX_TYPE.income ? tx.category : store.getLastCategory(TX_TYPE.income),
    };
    state.sheetCategoryTouchedByType = {
      [TX_TYPE.expense]: true,
      [TX_TYPE.income]: true,
    };
    state.sheetPayment = tx.paymentMethod;
    state.sheetCategoryTouched = true;
    state.editCategoryExplicitlySelected = false;
    state.sheetPaymentTouched = true;
    state.sheetTagsTouched = true;
    state.editorBudgetBase = null;
    state.sheetDate = tx.date || formatLocalDate(new Date());
    calc.setValue(tx.amount, { replaceOnDigit: true });
    presentEditorSheet(tx.merchant || '', stripNoteTags(tx.note || ''), getTransactionTags(tx), {
      keypadOpen: false,
      subcategory: tx.subcategory || '',
    });
  }

  function openRestoredDraftSheet(draft) {
    if (!draft) return;
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeSheetLedgerMenu();
    state.editingTx = draft.editingTx || null;
    state.editingTemplateId = null;
    state.sheetLedger = draft.ledger;
    state.sheetType = draft.type;
    state.sheetCategory = draft.category;
    state.sheetCategoryByType = {
      [TX_TYPE.expense]:
        draft.type === TX_TYPE.expense ? draft.category : store.getLastCategory(TX_TYPE.expense),
      [TX_TYPE.income]:
        draft.type === TX_TYPE.income ? draft.category : store.getLastCategory(TX_TYPE.income),
    };
    state.sheetCategoryTouchedByType = {
      [TX_TYPE.expense]: draft.type === TX_TYPE.expense ? Boolean(draft.categoryTouched) : false,
      [TX_TYPE.income]: draft.type === TX_TYPE.income ? Boolean(draft.categoryTouched) : false,
    };
    state.sheetPayment = draft.paymentMethod;
    state.sheetCategoryTouched = Boolean(draft.categoryTouched);
    state.sheetPaymentTouched = Boolean(draft.paymentTouched);
    state.editorBudgetBase = null;
    state.sheetDate = draft.date;
    calc.restoreSnapshot(draft.calcSnapshot);
    presentEditorSheet(draft.merchant, draft.note, draft.tags || [], {
      keypadOpen: draft.keypadOpen !== false,
      subcategory: draft.subcategory || '',
    });
  }

  function closeEditSheet(opts = {}) {
    const preserveDraft = opts?.preserveDraft !== false && !opts?.skipDraftUndo;
    const isModalOpen = !els.editModal.hidden;
    const prevEditingTx = state.editingTx;
    const wasCreate = !prevEditingTx && isModalOpen;
    const currentMerchant = String(els.editMerchant?.value || '');
    const currentNote = String(state.sheetNote || '');
    const currentExpr = calc.getExpression();
    const currentAmt = calc.getValue();
    const currentTags = parseTagsField(state.sheetTags);
    const hasDirtyCreate =
      wasCreate &&
      hasUnsavedCreateDraft({
        amount: currentAmt,
        merchant: currentMerchant,
        note: currentNote,
        expression: currentExpr,
        tags: currentTags,
      });
    const prevTags = prevEditingTx ? getTransactionTags(prevEditingTx) : [];
    const tagsChanged =
      currentTags.length !== prevTags.length ||
      currentTags.some((t, idx) => t !== prevTags[idx]);
    const hasDirtyEdit = Boolean(
      prevEditingTx &&
        isModalOpen &&
        (state.sheetLedger !== normalizeLedgerName(prevEditingTx.ledger) ||
          state.sheetType !== normalizeTxType(prevEditingTx.type) ||
          state.sheetCategory !== prevEditingTx.category ||
          String(state.sheetSubcategory || '').trim() !== String(prevEditingTx.subcategory || '').trim() ||
          state.sheetPayment !== prevEditingTx.paymentMethod ||
          state.sheetDate !== (prevEditingTx.date || '') ||
          currentMerchant.trim() !== String(prevEditingTx.merchant || '').trim() ||
          currentNote !== stripNoteTags(String(prevEditingTx.note || '')) ||
          tagsChanged ||
          currentAmt !== Math.round(Number(prevEditingTx.amount) || 0) ||
          Boolean(currentExpr)),
    );
    const shouldOfferUndo = preserveDraft && (hasDirtyCreate || hasDirtyEdit);
    const draftSnapshot = shouldOfferUndo
      ? {
          editingTx: prevEditingTx || null,
          ledger: state.sheetLedger,
          type: state.sheetType,
          category: state.sheetCategory,
          subcategory: String(state.sheetSubcategory || '').trim(),
          paymentMethod: state.sheetPayment,
          categoryTouched: state.sheetCategoryTouched,
          paymentTouched: state.sheetPaymentTouched,
          date: state.sheetDate,
          merchant: currentMerchant,
          note: currentNote,
          tags: currentTags,
          keypadOpen: state.editorKeypadOpen !== false,
          calcSnapshot: calc.getSnapshot(),
        }
      : null;

    closeNoteModal(false);
    closeDateModal();
    closeSheetLedgerMenu();
    state.editingTx = null;
    state.editingTemplateId = null;
    els.editError.hidden = true;
    els.editSheetPanel?.classList?.remove('is-native-kbd-open');
    if (closeSheetTimer) {
      window.clearTimeout(closeSheetTimer);
      closeSheetTimer = 0;
    }
    const shouldAnimate = Boolean(opts?.animate && !prefersReducedMotion() && els.editSheetPanel);
    const finishHide = () => {
      closeSheetTimer = 0;
      els.editSheetPanel?.classList?.remove('is-closing');
      els.editModal.hidden = true;
      if (els.settingsModal.hidden && (!els.searchModal || els.searchModal.hidden) && (!els.queueModal || els.queueModal.hidden)) {
        setStageDepth(false);
      }
    };
    if (shouldAnimate) {
      els.editSheetPanel.classList.add('is-closing');
      closeSheetTimer = window.setTimeout(finishHide, 190);
    } else {
      finishHide();
    }
    if (draftSnapshot) {
      const toastMsg = draftSnapshot.editingTx ? '已放棄未儲存的修改' : '已關閉未儲存的草稿';
      showToast(toastMsg, () => openRestoredDraftSheet(draftSnapshot));
    }
  }

  function bindEditorTagAndKeypadEvents({ onQuickSubmit = null } = {}) {
    if (els.calcDisplay) {
      const expandKeypadFromDisplay = () => {
        if (state.editorKeypadOpen) return;
        setEditorExpandedRow(null, { collapseKeypad: false });
        setEditorKeypadOpen(true);
        triggerHaptic('selection');
      };
      els.calcDisplay.addEventListener('click', expandKeypadFromDisplay);
      els.calcDisplay.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          expandKeypadFromDisplay();
        }
      });
    }

    if (els.editReopenKeypadBtn) {
      els.editReopenKeypadBtn.addEventListener('click', () => {
        setEditorExpandedRow(null, { collapseKeypad: false });
        setEditorKeypadOpen(true);
        triggerHaptic('selection');
      });
    }

    const r = getRowEls();
    const rowToggleMap = [
      ['category', r.catBtn],
      ['tags', r.tagsBtn],
      ['merchant', r.merchantBtn],
      ['payment', r.paymentBtn],
    ];
    for (const [key, btn] of rowToggleMap) {
      if (!btn) continue;
      btn.addEventListener('click', () => {
        const next = state.editorExpandedRow === key ? null : key;
        setEditorExpandedRow(next, { collapseKeypad: Boolean(next) });
        triggerHaptic('selection');
      });
    }

    if (els.editMerchant) {
      els.editMerchant.addEventListener('focus', () => {
        els.editSheetPanel?.classList?.add('is-native-kbd-open');
      });
      els.editMerchant.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          els.editMerchant.blur();
        }
      });
      els.editMerchant.addEventListener('blur', () => {
        const restoreAfterNativeKbd = () => {
          els.editSheetPanel?.classList?.remove('is-native-kbd-open');
          if (els.editModal.hidden) return;
          if (calc.getValue() > 0) {
            setEditorKeypadOpen(false);
          } else if (!state.editingTx) {
            setEditorKeypadOpen(true);
          }
        };
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(restoreAfterNativeKbd);
        } else {
          restoreAfterNativeKbd();
        }
      });
    }

    if (els.calcSubmitBtn && typeof onQuickSubmit === 'function') {
      let longPressTimer = null;
      let suppressNextClick = false;
      const clearTimer = () => {
        if (longPressTimer !== null) {
          window.clearTimeout(longPressTimer);
          longPressTimer = null;
        }
        els.calcSubmitBtn.classList.remove('is-long-press');
      };
      els.calcSubmitBtn.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        if (els.calcSubmitBtn.disabled) return;
        suppressNextClick = false;
        clearTimer();
        longPressTimer = window.setTimeout(() => {
          longPressTimer = null;
          suppressNextClick = true;
          els.calcSubmitBtn.classList.add('is-long-press');
          triggerHaptic('medium');
          onQuickSubmit();
          window.setTimeout(() => {
            els.calcSubmitBtn.classList.remove('is-long-press');
          }, 160);
        }, 420);
      });
      els.calcSubmitBtn.addEventListener('pointerup', clearTimer);
      els.calcSubmitBtn.addEventListener('pointercancel', clearTimer);
      els.calcSubmitBtn.addEventListener('pointerleave', clearTimer);
      els.calcSubmitBtn.addEventListener(
        'click',
        (e) => {
          if (suppressNextClick) {
            suppressNextClick = false;
            e.preventDefault();
            e.stopPropagation();
          }
        },
        true,
      );
    }

    const handleInlineTagAdd = () => {
      if (!els.sheetTagAddInput) return;
      const clean = normalizeTagName(els.sheetTagAddInput.value);
      if (!clean) {
        els.sheetTagAddInput.focus();
        return;
      }
      try {
        store.addTag('__common__', clean);
      } catch {
        // 若已存在同名通用標籤，仍直接勾選套用
      }
      const cur = Array.isArray(state.sheetTags) ? state.sheetTags : [];
      if (!cur.includes(clean)) {
        state.sheetTags = [...cur, clean];
      }
      state.sheetTagsTouched = true;
      els.sheetTagAddInput.value = '';
      if (els.sheetTagAddRow) els.sheetTagAddRow.hidden = true;
      renderSheetTagPicker();
      renderEditorRowSummaries();
      triggerHaptic('selection');
      void runBackgroundSync();
    };

    const subAddInput = qId('sheet-subcat-add-input');
    const subAddConfirm = qId('sheet-subcat-add-confirm');
    const subAddCancel = qId('sheet-subcat-add-cancel');
    const subAddRow = qId('sheet-subcat-add-row');
    const handleInlineSubcatAdd = () => {
      if (!subAddInput) return;
      const clean = normalizeTagName(subAddInput.value);
      if (!clean) {
        subAddInput.focus();
        return;
      }
      try {
        store.addSubcategory(state.sheetCategory, clean);
      } catch {
        // 若該大分類已存在同名小分類，直接選取
      }
      state.sheetSubcategory = clean;
      subAddInput.value = '';
      if (subAddRow) subAddRow.hidden = true;
      renderSheetSubcatPicker();
      renderEditorRowSummaries();
      setEditorExpandedRow('tags', { collapseKeypad: false });
      triggerHaptic('selection');
      void runBackgroundSync();
    };
    subAddConfirm?.addEventListener('click', handleInlineSubcatAdd);
    subAddCancel?.addEventListener('click', () => {
      if (subAddInput) subAddInput.value = '';
      if (subAddRow) subAddRow.hidden = true;
    });
    subAddInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleInlineSubcatAdd();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        subAddInput.value = '';
        if (subAddRow) subAddRow.hidden = true;
      }
    });

    if (els.sheetTagAddConfirm) {
      els.sheetTagAddConfirm.addEventListener('click', handleInlineTagAdd);
    }
    if (els.sheetTagAddCancel) {
      els.sheetTagAddCancel.addEventListener('click', () => {
        if (els.sheetTagAddInput) els.sheetTagAddInput.value = '';
        if (els.sheetTagAddRow) els.sheetTagAddRow.hidden = true;
      });
    }
    if (els.sheetTagAddInput) {
      els.sheetTagAddInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleInlineTagAdd();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          els.sheetTagAddInput.value = '';
          if (els.sheetTagAddRow) els.sheetTagAddRow.hidden = true;
        }
      });
    }
  }

  return {
    renderMerchantChips,
    setEditorKeypadOpen,
    setEditorExpandedRow,
    renderEditorRowSummaries,
    renderSheetTagPicker,
    bindEditorTagAndKeypadEvents,
    setSheetLedgerMenuOpen,
    closeSheetLedgerMenu,
    setEditorType,
    renderEditorSheet,
    renderCalcAndBudgetHint,
    getCurrentEditorTemplateDraft,
    syncTemplateStarUi,
    setStageDepth,
    interpolateStageDepth,
    updateNoteCharCount,
    syncNoteChipActiveStates,
    renderNoteTagChips,
    renderNoteHistoryChips,
    openNoteModal,
    closeNoteModal,
    selectCalendarDate,
    renderCalendarModal,
    openAnalyticsDateModal,
    openDateModal,
    openPeriodModal,
    closeDateModal,
    presentEditorSheet,
    openCreateSheet,
    openTopUpSheet,
    openQuickAddFromParams,
    openDuplicateSheet,
    openEditSheet,
    openRestoredDraftSheet,
    closeEditSheet,
  };
}
