/**
 * SheetFlow — 視圖層：輔助彈窗集合（分類視覺自訂、分期展開、#標籤結清與清單複製／CSV 匯出）
 */

import {
  TX_TYPE,
  SYNC_STATUS,
  MASTER_LEDGER_NAME,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  CATEGORY_ICON_LIBRARY,
  CATEGORY_COLOR_PRESETS,
  resolveCategoryColor,
  getCategoryVisual,
  formatLocalDate,
  formatCurrency,
  formatTransactionsToCsv,
  buildInstallmentPayloads,
  computeSplitCalculation,
  normalizeTagName,
  parseTagsField,
} from '../domain.js';
import {
  getTransactionTags,
  extractSingleFilterTag,
  resolveDefaultSettleTargetTag,
  replaceNoteTag,
  formatFilteredTransactionsForShare,
} from '../tags-and-templates.js';
import { triggerHaptic } from '../gestures-and-motion.js';

export function createModalsView({ store, syncEngine, calc, state, els, helpers, actions }) {
  const {
    createEl,
    getActiveTheme,
    formatExpenseAmount,
    formatIncomeAmount,
  } = helpers;
  const {
    showToast,
    openConfirmDialog,
    renderCatalogAddVisualPreview,
    renderCatalogManager,
    renderAll,
    renderEditorSheet,
    renderCalcAndBudgetHint,
    closeEditSheet,
    openRecurringModal,
    renderSearchResults,
    setStageDepth,
    runBackgroundSync,
  } = actions;

  function triggerFileDownload(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ===== Category Visual Customizer Modal ===== */
  let catVisTargetName = '';
  let catVisDraftIcon = '';
  let catVisDraftColor = '';
  let catVisMode = 'edit'; // 'edit' | 'create'

  function updateCatVisPreview() {
    if (!els.catVisPreviewBadge || !catVisTargetName) return;
    const tempVisuals =
      catVisDraftIcon || catVisDraftColor
        ? {
            [catVisTargetName]: {
              ...(catVisDraftIcon ? { icon: catVisDraftIcon } : {}),
              ...(catVisDraftColor ? { color: catVisDraftColor } : {}),
            },
          }
        : null;
    const vis = getCategoryVisual(catVisTargetName, getActiveTheme(), tempVisuals);
    els.catVisPreviewBadge.style.backgroundColor = vis.color;
    els.catVisPreviewBadge.style.setProperty('--badge-color', vis.color);
    els.catVisPreviewBadge.innerHTML = vis.svg;
  }

  function renderCategoryVisualModal() {
    if (!els.catVisColorGrid || !els.catVisIconGrid || !catVisTargetName) return;
    if (els.catVisTitle) els.catVisTitle.textContent = `自定義「${catVisTargetName}」`;
    updateCatVisPreview();

    const activeTheme = getActiveTheme();
    const currentVis = getCategoryVisual(
      catVisTargetName,
      activeTheme,
      catVisDraftIcon || catVisDraftColor
        ? {
            [catVisTargetName]: {
              ...(catVisDraftIcon ? { icon: catVisDraftIcon } : {}),
              ...(catVisDraftColor ? { color: catVisDraftColor } : {}),
            },
          }
        : null,
    );
    const effectiveIcon =
      catVisDraftIcon ||
      Object.values(CATEGORY_ICON_LIBRARY).find((it) => it.svg === currentVis.svg)?.id ||
      '';
    const currentHexUpper = String(currentVis.color || '').toUpperCase();
    const effectiveColor =
      catVisDraftColor ||
      CATEGORY_COLOR_PRESETS.find(
        (p) => String(resolveCategoryColor(p.id, activeTheme) || '').toUpperCase() === currentHexUpper,
      )?.id ||
      '';

    els.catVisColorGrid.replaceChildren();
    for (const preset of CATEGORY_COLOR_PRESETS) {
      const hex = resolveCategoryColor(preset.id, activeTheme);
      const selected = effectiveColor === preset.id;
      const btn = createEl('button', `cat-vis-swatch${selected ? ' is-selected' : ''}`);
      btn.type = 'button';
      btn.style.backgroundColor = hex;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(selected));
      btn.setAttribute('aria-label', preset.label);
      btn.title = preset.label;
      btn.addEventListener('click', () => {
        catVisDraftColor = preset.id;
        renderCategoryVisualModal();
      });
      els.catVisColorGrid.appendChild(btn);
    }

    const isCustomHex = /^#[0-9a-fA-F]{6}$/.test(catVisDraftColor);
    const customWrap = createEl(
      'label',
      `cat-vis-swatch is-custom${isCustomHex ? ' is-selected' : ''}`,
    );
    customWrap.title = '自訂顏色';
    if (isCustomHex) customWrap.style.backgroundColor = catVisDraftColor;
    const colorInput = document.createElement('input');
    colorInput.id = 'cat-vis-custom-color';
    colorInput.type = 'color';
    colorInput.setAttribute('aria-label', '自訂顏色');
    const previewHex = getCategoryVisual(
      catVisTargetName,
      activeTheme,
      catVisDraftColor ? { [catVisTargetName]: { color: catVisDraftColor } } : null,
    ).color;
    colorInput.value = /^#[0-9a-fA-F]{6}$/.test(previewHex) ? previewHex : '#5A7388';
    colorInput.addEventListener('input', () => {
      catVisDraftColor = colorInput.value.toUpperCase();
      customWrap.style.backgroundColor = catVisDraftColor;
      customWrap.classList.add('is-selected');
      for (const s of els.catVisColorGrid.querySelectorAll('.cat-vis-swatch:not(.is-custom)')) {
        s.classList.remove('is-selected');
        s.setAttribute('aria-checked', 'false');
      }
      updateCatVisPreview();
    });
    customWrap.appendChild(colorInput);
    const plusMark = createEl('span', 'cat-vis-custom-plus', '+');
    plusMark.setAttribute('aria-hidden', 'true');
    customWrap.appendChild(plusMark);
    els.catVisColorGrid.appendChild(customWrap);

    els.catVisIconGrid.replaceChildren();
    for (const item of Object.values(CATEGORY_ICON_LIBRARY)) {
      const selected = effectiveIcon === item.id;
      const btn = createEl('button', `cat-vis-icon-btn${selected ? ' is-selected' : ''}`);
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(selected));
      btn.setAttribute('aria-label', item.label);
      btn.title = item.label;
      btn.innerHTML = item.svg;
      btn.addEventListener('click', () => {
        catVisDraftIcon = item.id;
        renderCategoryVisualModal();
      });
      els.catVisIconGrid.appendChild(btn);
    }
  }

  function openCategoryVisualModal(categoryName, mode = 'edit') {
    if (!els.catVisModal || !categoryName) return;
    catVisMode = mode === 'create' ? 'create' : 'edit';
    catVisTargetName = categoryName;
    const existing =
      catVisMode === 'create'
        ? state.pendingNewCategoryVisual || {}
        : store.getCatalogs().categoryVisuals?.[categoryName] || {};
    catVisDraftIcon = existing.icon || '';
    catVisDraftColor = existing.color || '';
    renderCategoryVisualModal();
    els.catVisModal.hidden = false;
  }

  function closeCategoryVisualModal() {
    if (!els.catVisModal) return;
    els.catVisModal.hidden = true;
    catVisTargetName = '';
    catVisMode = 'edit';
  }

  function isCategoryVisualOpen() {
    return Boolean(els.catVisModal && !els.catVisModal.hidden);
  }

  /* ===== Installment Expansion Modal ===== */
  function closeInstallmentModal() {
    if (!els.installmentModal) return;
    els.installmentModal.hidden = true;
    if (els.installmentError) els.installmentError.hidden = true;
  }

  function renderInstallmentPreview() {
    if (!els.installmentModal || !els.installmentPreview) return;
    const totalAmt = Math.max(0, calc.getValue());
    if (els.installmentTotalLabel) {
      els.installmentTotalLabel.textContent = `NT$ ${formatCurrency(totalAmt)}`;
    }
    const rawPeriods = Math.trunc(Number(els.installmentPeriodsInput?.value) || 0);
    if (els.installmentChips) {
      for (const chip of els.installmentChips.querySelectorAll('[data-inst-periods]')) {
        chip.classList.toggle('is-active', Number(chip.dataset.instPeriods) === rawPeriods);
      }
    }
    if (els.installmentError) els.installmentError.hidden = true;
    try {
      const payloads = buildInstallmentPayloads(
        {
          date: state.sheetDate,
          type: state.sheetType,
          merchant: els.editMerchant ? els.editMerchant.value : '',
          category: state.sheetCategory,
          amount: totalAmt,
          paymentMethod: state.sheetPayment,
          note: state.sheetNote,
          ledger: state.sheetLedger,
        },
        { periods: rawPeriods, startDate: state.sheetDate },
      );
      const first = payloads[0];
      const rest = payloads[1] || first;
      const last = payloads[payloads.length - 1];
      const amtDesc =
        first.amount === rest.amount
          ? `每期 <strong>NT$ ${formatCurrency(first.amount)}</strong>`
          : `首期 <strong>NT$ ${formatCurrency(first.amount)}</strong>，第 2–${payloads.length} 期每期 <strong>NT$ ${formatCurrency(rest.amount)}</strong>`;
      els.installmentPreview.replaceChildren();
      const line1 = createEl('div', '');
      line1.innerHTML = `將展開 <strong>${payloads.length} 筆</strong>獨立支出：${amtDesc}`;
      const line2 = createEl(
        'div',
        '',
        `期間：${first.date} ～ ${last.date}（自動標記「分期 1/${payloads.length}」…）`,
      );
      els.installmentPreview.append(line1, line2);
      if (els.installmentApplyBtn) els.installmentApplyBtn.disabled = false;
    } catch (err) {
      els.installmentPreview.textContent = err.message || '請確認總金額與分期期數';
      if (els.installmentApplyBtn) els.installmentApplyBtn.disabled = true;
    }
  }

  function openInstallmentModal() {
    if (!els.installmentModal || state.editingTx || state.sheetType !== TX_TYPE.expense) return;
    if (calc.hasOperator()) {
      calc.evaluate();
      renderCalcAndBudgetHint();
    }
    const amt = calc.getValue();
    if (amt < 2) {
      els.editError.hidden = false;
      els.editError.textContent = '請先輸入大於或等於 2 的消費總額再使用分期展開';
      triggerHaptic('warning');
      return;
    }
    els.editError.hidden = true;
    if (els.installmentPeriodsInput) els.installmentPeriodsInput.value = '3';
    els.installmentModal.hidden = false;
    renderInstallmentPreview();
  }

  /* ===== AA Split / Proxy-Pay Calculator Modal ===== */
  let splitMode = 'aa';

  function closeSplitModal() {
    if (!els.splitModal) return;
    els.splitModal.hidden = true;
    if (els.splitError) els.splitError.hidden = true;
  }

  function renderSplitPreview() {
    if (!els.splitModal || !els.splitPreview) return;
    const totalAmt = Math.max(0, Math.round(Number(els.splitTotalInput?.value) || 0));
    const rawPeople = Math.trunc(Number(els.splitPeopleInput?.value) || 0);
    if (els.splitModeBtns) {
      for (const btn of els.splitModeBtns.querySelectorAll('[data-split-mode]')) {
        const active = btn.dataset.splitMode === splitMode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      }
    }
    if (els.splitPeopleChips) {
      for (const chip of els.splitPeopleChips.querySelectorAll('[data-split-people]')) {
        chip.classList.toggle('is-active', Number(chip.dataset.splitPeople) === rawPeople);
      }
    }
    if (els.splitError) els.splitError.hidden = true;
    if (totalAmt < 2 || rawPeople < 2 || rawPeople > 99) {
      els.splitPreview.textContent = '請輸入總額（>= 2）與人數（2–99 人）';
      if (els.splitApplyBtn) els.splitApplyBtn.disabled = true;
      return;
    }
    const res = computeSplitCalculation({
      totalAmount: totalAmt,
      peopleCount: rawPeople,
      mode: splitMode,
    });
    els.splitPreview.replaceChildren();
    const line1 = createEl('div', '');
    const line2 = createEl('div', '');
    if (res.mode === 'proxy') {
      line1.innerHTML = `實付總額 <strong>NT$ ${formatCurrency(res.appliedAmount)}</strong>（每人約 NT$ ${formatCurrency(res.perPerson)}）`;
      line2.textContent = `套用後將自動在備註加上「${res.tagToAdd} ${res.noteAddon}」`;
    } else {
      line1.innerHTML = `自己這份 <strong>NT$ ${formatCurrency(res.appliedAmount)}</strong>（總額 NT$ ${formatCurrency(res.totalAmount)} ÷ ${res.peopleCount} 人）`;
      line2.textContent = `套用後將回填計算機並在備註加上「${res.noteAddon}」`;
    }
    els.splitPreview.append(line1, line2);
    if (els.splitApplyBtn) els.splitApplyBtn.disabled = res.appliedAmount < 1;
  }

  function openSplitModal() {
    if (!els.splitModal || state.editingTx || state.sheetType !== TX_TYPE.expense) return;
    if (calc.hasOperator()) {
      calc.evaluate();
      renderCalcAndBudgetHint();
    }
    const amt = calc.getValue();
    splitMode = 'aa';
    if (els.splitTotalInput) els.splitTotalInput.value = amt > 0 ? String(amt) : '';
    if (els.splitPeopleInput) els.splitPeopleInput.value = '2';
    els.splitModal.hidden = false;
    renderSplitPreview();
    if (els.splitTotalInput && amt <= 0) {
      els.splitTotalInput.focus({ preventScroll: true });
    }
  }

  /* ===== F2: Filtered List Copy / CSV & #Tag Settle / Replace ===== */
  async function copyTextToClipboard(text) {
    const content = String(text || '');
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(content);
        return true;
      } catch {
        // Fallback to textarea copy below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = content;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  async function confirmPrivacyMaskExportIfNeeded(transactions, actionLabel) {
    const rows = Array.isArray(transactions) ? transactions : [];
    const hasExpense = rows.some((tx) => tx && tx.type !== TX_TYPE.income);
    const hasIncome = rows.some((tx) => tx && tx.type === TX_TYPE.income);
    const maskedAffected =
      (hasExpense && state.privacy.hideExpense) || (hasIncome && state.privacy.hideIncome);
    if (!maskedAffected) return true;
    return openConfirmDialog({
      title: `目前為金額隱藏模式`,
      message: `確定要${actionLabel}實際金額嗎？（不會輸出 **** 遮罩）`,
      confirmLabel: actionLabel,
      danger: false,
    });
  }

  function sanitizeExportFilenamePart(raw) {
    return (
      String(raw || 'filtered')
        .replace(/[\\/:*?"<>|#\s]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'filtered'
    );
  }

  async function handleCopyFilteredList({ title = '', transactions = [], truncated = false } = {}) {
    const rows = Array.isArray(transactions) ? transactions.filter(Boolean) : [];
    if (rows.length === 0) {
      showToast('目前沒有可複製的紀錄');
      return;
    }
    const ok = await confirmPrivacyMaskExportIfNeeded(rows, '複製');
    if (!ok) return;
    const text = formatFilteredTransactionsForShare(rows, { title, truncated });
    const copied = await copyTextToClipboard(text);
    if (!copied) {
      showToast('複製失敗，請改用匯出 CSV');
      return;
    }
    triggerHaptic('success');
    const note = truncated ? '（僅含目前已載入）' : '';
    showToast(`已複製 ${rows.length} 筆清單${note}`);
  }

  async function handleExportFilteredCsv({ filenameBase = 'filtered', transactions = [], truncated = false } = {}) {
    const rows = Array.isArray(transactions) ? transactions.filter(Boolean) : [];
    if (rows.length === 0) {
      showToast('目前沒有可匯出的紀錄');
      return;
    }
    const ok = await confirmPrivacyMaskExportIfNeeded(rows, '匯出');
    if (!ok) return;
    const csv = formatTransactionsToCsv(rows);
    const safePart = sanitizeExportFilenamePart(filenameBase);
    triggerFileDownload(`SheetFlow-${safePart}.csv`, csv, 'text/csv;charset=utf-8;');
    triggerHaptic('success');
    const note = truncated ? '（僅含目前已載入）' : '';
    showToast(`已匯出 ${rows.length} 筆 CSV${note}`);
  }

  let activeTagSettleCtx = null;

  function renderTagSettlePillGroup(container, items, selectedValue, onSelect) {
    if (!container) return;
    container.replaceChildren();
    for (const item of items) {
      const btn = createEl('button', `ios-pill${item === selectedValue ? ' is-active' : ''}`, item);
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(item === selectedValue));
      btn.addEventListener('click', () => onSelect(item));
      container.appendChild(btn);
    }
  }

  function renderTagSettleIncomeOptions() {
    if (!activeTagSettleCtx) return;
    const catalogs = store.getCatalogs();
    const incCats = catalogs.incomeCategories.length > 0 ? catalogs.incomeCategories : INCOME_CATEGORIES;
    if (!incCats.includes(activeTagSettleCtx.incomeCategory)) {
      activeTagSettleCtx.incomeCategory = incCats.includes('其他') ? '其他' : incCats[0];
    }
    const pays = catalogs.paymentMethods.length > 0 ? catalogs.paymentMethods : PAYMENT_METHODS;
    if (!pays.includes(activeTagSettleCtx.incomePayment)) {
      activeTagSettleCtx.incomePayment = pays[0];
    }
    const ledgers = catalogs.ledgers.length > 0 ? catalogs.ledgers : [MASTER_LEDGER_NAME];
    if (!ledgers.includes(activeTagSettleCtx.incomeLedger)) {
      activeTagSettleCtx.incomeLedger = MASTER_LEDGER_NAME;
    }
    renderTagSettlePillGroup(
      els.tagSettleIncomeCats,
      incCats,
      activeTagSettleCtx.incomeCategory,
      (val) => {
        if (!activeTagSettleCtx) return;
        activeTagSettleCtx.incomeCategory = val;
        renderTagSettleIncomeOptions();
      },
    );
    renderTagSettlePillGroup(
      els.tagSettleIncomePayments,
      pays,
      activeTagSettleCtx.incomePayment,
      (val) => {
        if (!activeTagSettleCtx) return;
        activeTagSettleCtx.incomePayment = val;
        renderTagSettleIncomeOptions();
      },
    );
    if (els.tagSettleIncomeLedgerWrap) {
      els.tagSettleIncomeLedgerWrap.hidden = ledgers.length <= 1;
    }
    renderTagSettlePillGroup(
      els.tagSettleIncomeLedgers,
      ledgers,
      activeTagSettleCtx.incomeLedger,
      (val) => {
        if (!activeTagSettleCtx) return;
        activeTagSettleCtx.incomeLedger = val;
        renderTagSettleIncomeOptions();
      },
    );
  }

  function closeTagSettleModal() {
    if (!els.tagSettleModal || els.tagSettleModal.hidden) return;
    els.tagSettleModal.hidden = true;
    if (els.tagSettlePanel) els.tagSettlePanel.style.transform = '';
    activeTagSettleCtx = null;
    if (
      els.settingsModal.hidden &&
      els.editModal.hidden &&
      (!els.searchModal || els.searchModal.hidden) &&
      (!els.queueModal || els.queueModal.hidden)
    ) {
      setStageDepth(false);
    }
  }

  function openTagSettleModal({ sourceTag, transactions = [], source = 'analytics', truncated = false } = {}) {
    if (!els.tagSettleModal) return;
    const cleanSource = normalizeTagName(sourceTag);
    const rows = Array.isArray(transactions) ? transactions.filter(Boolean) : [];
    if (!cleanSource || rows.length === 0) return;

    let totalExpense = 0;
    let totalIncome = 0;
    for (const tx of rows) {
      const amt = Math.max(0, Math.round(Number(tx.amount) || 0));
      if (tx.type === TX_TYPE.income) totalIncome += amt;
      else totalExpense += amt;
    }
    const defaultTarget = normalizeTagName(resolveDefaultSettleTargetTag(cleanSource));
    const catalogs = store.getCatalogs();
    const defaultCat = catalogs.incomeCategories.includes('其他')
      ? '其他'
      : catalogs.incomeCategories[0] || INCOME_CATEGORIES[0];
    const lastPay = store.getLastPaymentMethod();
    const defaultPay = catalogs.paymentMethods.includes(lastPay)
      ? lastPay
      : catalogs.paymentMethods[0] || PAYMENT_METHODS[0];

    activeTagSettleCtx = {
      sourceTag: cleanSource,
      transactions: rows.slice(),
      source,
      truncated: Boolean(truncated),
      incomeCategory: defaultCat,
      incomePayment: defaultPay,
      incomeLedger: state.activeLedger,
    };

    if (els.tagSettleTitle) {
      els.tagSettleTitle.textContent = `${cleanSource} 結清／換標籤`;
    }
    if (els.tagSettleSummary) {
      const parts = [`共 ${rows.length} 筆`];
      if (totalExpense > 0) parts.push(`支出 ${formatExpenseAmount(totalExpense)}`);
      if (totalIncome > 0) parts.push(`收入 ${formatIncomeAmount(totalIncome)}`);
      els.tagSettleSummary.textContent = `${cleanSource} · ${parts.join(' · ')}`;
    }
    if (els.tagSettleTruncatedWarn) {
      els.tagSettleTruncatedWarn.hidden = !truncated;
    }
    if (els.tagSettleTargetInput) {
      els.tagSettleTargetInput.value = defaultTarget;
    }
    if (els.tagSettleIncomeToggle) {
      els.tagSettleIncomeToggle.checked = false;
    }
    if (els.tagSettleIncomeFields) {
      els.tagSettleIncomeFields.hidden = true;
    }
    if (els.tagSettleIncomeDate) {
      els.tagSettleIncomeDate.value = formatLocalDate(new Date());
    }
    if (els.tagSettleIncomeAmount) {
      els.tagSettleIncomeAmount.value = totalExpense > 0 ? String(totalExpense) : '';
    }
    if (els.tagSettleIncomeNote) {
      els.tagSettleIncomeNote.value = `${cleanSource}結清（${rows.length} 筆）`;
    }
    if (els.tagSettleError) {
      els.tagSettleError.hidden = true;
      els.tagSettleError.textContent = '';
    }
    if (els.tagSettleQuickChips) {
      for (const btn of els.tagSettleQuickChips.querySelectorAll('[data-settle-chip]')) {
        btn.classList.toggle('is-active', normalizeTagName(btn.dataset.settleChip) === defaultTarget);
      }
    }
    renderTagSettleIncomeOptions();
    if (els.tagSettlePanel) els.tagSettlePanel.style.transform = '';
    els.tagSettleModal.hidden = false;
    setStageDepth(true);
  }

  function bindTagSettleModal() {
    if (!els.tagSettleModal) return;
    const syncQuickChipActive = () => {
      if (!els.tagSettleQuickChips || !els.tagSettleTargetInput) return;
      const normalized = normalizeTagName(els.tagSettleTargetInput.value);
      for (const btn of els.tagSettleQuickChips.querySelectorAll('[data-settle-chip]')) {
        btn.classList.toggle('is-active', normalizeTagName(btn.dataset.settleChip) === normalized);
      }
    };
    const showSettleError = (msg) => {
      if (!els.tagSettleError) return;
      els.tagSettleError.hidden = !msg;
      els.tagSettleError.textContent = msg || '';
    };

    els.tagSettleCancelBtn?.addEventListener('click', () => closeTagSettleModal());
    els.tagSettleModal.addEventListener('click', (e) => {
      if (e.target === els.tagSettleModal) closeTagSettleModal();
    });
    if (els.tagSettleQuickChips && els.tagSettleTargetInput) {
      els.tagSettleQuickChips.addEventListener('click', (e) => {
        const chip = e.target?.closest?.('[data-settle-chip]');
        if (!chip) return;
        const cleanChip = normalizeTagName(chip.dataset.settleChip || '');
        els.tagSettleTargetInput.value = cleanChip;
        syncQuickChipActive();
        showSettleError('');
        if (activeTagSettleCtx && els.tagSettleIncomeNote) {
          els.tagSettleIncomeNote.value = `${activeTagSettleCtx.sourceTag}結清（${activeTagSettleCtx.transactions.length} 筆）`;
        }
      });
    }
    els.tagSettleTargetInput?.addEventListener('input', () => {
      syncQuickChipActive();
      showSettleError('');
    });
    els.tagSettleIncomeToggle?.addEventListener('change', () => {
      if (els.tagSettleIncomeFields) {
        els.tagSettleIncomeFields.hidden = !els.tagSettleIncomeToggle.checked;
      }
      showSettleError('');
    });
    els.tagSettleApplyBtn?.addEventListener('click', () => {
      if (!activeTagSettleCtx) return;
      const { sourceTag, transactions, source, incomeCategory, incomePayment, incomeLedger } =
        activeTagSettleCtx;
      const rawTarget = String(els.tagSettleTargetInput?.value || '').trim();
      let normalizedTarget = '';
      if (rawTarget) {
        const stripped = rawTarget.replace(/^#*/, '');
        const checked = extractSingleFilterTag(`#${stripped}`);
        if (!checked) {
          showSettleError('目標標籤不可包含空白或標點符號');
          return;
        }
        normalizedTarget = normalizeTagName(checked);
        if (normalizedTarget === sourceTag) {
          showSettleError('目標標籤不可與原標籤相同');
          return;
        }
      }

      const shouldAddIncome = Boolean(els.tagSettleIncomeToggle?.checked);
      let incomePayload = null;
      if (shouldAddIncome) {
        const amt = Math.round(Number(els.tagSettleIncomeAmount?.value) || 0);
        const dateStr = String(els.tagSettleIncomeDate?.value || '').trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          showSettleError('請選擇有效的入帳日期');
          return;
        }
        if (!Number.isFinite(amt) || amt <= 0) {
          showSettleError('請輸入大於 0 的入帳金額');
          return;
        }
        incomePayload = {
          date: dateStr,
          type: TX_TYPE.income,
          category: incomeCategory,
          amount: amt,
          paymentMethod: incomePayment,
          merchant: '',
          note: String(els.tagSettleIncomeNote?.value || '').trim().slice(0, 200),
          tags: normalizedTarget ? [normalizedTarget] : [],
          ledger: incomeLedger || state.activeLedger,
        };
      }

      const editEntries = [];
      for (const tx of transactions) {
        const curAllTags = getTransactionTags(tx);
        if (!curAllTags.includes(sourceTag)) continue;
        const nextNote = replaceNoteTag(tx.note, `#${sourceTag}`, '');
        const nextTags = parseTagsField(
          curAllTags
            .map((t) => (t === sourceTag ? normalizedTarget : t))
            .filter(Boolean),
        );
        const prevTags = parseTagsField(tx.tags);
        const tagsChanged =
          nextTags.length !== prevTags.length ||
          nextTags.some((t, i) => t !== prevTags[i]);
        if (!tagsChanged && nextNote === String(tx.note || '')) continue;
        editEntries.push({
          id: tx.id,
          remoteTx: tx.syncStatus === SYNC_STATUS.synced ? tx : null,
          fields: {
            date: tx.date,
            type: tx.type,
            category: tx.category,
            amount: tx.amount,
            paymentMethod: tx.paymentMethod,
            merchant: tx.merchant || '',
            note: nextNote,
            tags: nextTags,
            ledger: tx.ledger || MASTER_LEDGER_NAME,
          },
        });
      }
      const batchRes = store.queueBatchEdits(editEntries);
      const updatedCount = batchRes.updated;
      const skippedCount = batchRes.skipped.length;

      if (incomePayload) {
        try {
          store.addTransaction(incomePayload);
        } catch (err) {
          showSettleError(err.message || '新增對應收入失敗');
          return;
        }
      }

      closeTagSettleModal();
      if (source === 'analytics') {
        state.analyticsSelectedTag = null;
      }
      renderAll();
      if (els.searchModal && !els.searchModal.hidden) {
        renderSearchResults();
      }
      triggerHaptic('success');
      const actionDesc = normalizedTarget
        ? `${sourceTag} → ${normalizedTarget}`
        : `移除 ${sourceTag}`;
      const incomeSuffix = incomePayload ? '，並已新增對應收入' : '';
      const skipSuffix = skippedCount > 0 ? `（略過 ${skippedCount} 筆）` : '';
      showToast(`已更新 ${updatedCount} 筆（${actionDesc}）${incomeSuffix}${skipSuffix}`);
      void runBackgroundSync();
    });
  }

  function bindEvents() {
    if (els.catVisCancelBtn) els.catVisCancelBtn.addEventListener('click', closeCategoryVisualModal);
    if (els.catVisModal) {
      els.catVisModal.addEventListener('click', (e) => {
        if (e.target === els.catVisModal) closeCategoryVisualModal();
      });
    }
    if (els.catVisResetBtn) {
      els.catVisResetBtn.addEventListener('click', () => {
        if (!catVisTargetName) return;
        catVisDraftIcon = '';
        catVisDraftColor = '';
        renderCategoryVisualModal();
      });
    }
    if (els.catVisSaveBtn) {
      els.catVisSaveBtn.addEventListener('click', () => {
        if (!catVisTargetName) return;
        const isDefaultDraft = !catVisDraftIcon && !catVisDraftColor;
        if (catVisMode === 'create') {
          state.pendingNewCategoryVisual = {
            icon: catVisDraftIcon,
            color: catVisDraftColor,
          };
          closeCategoryVisualModal();
          renderCatalogAddVisualPreview();
          showToast(
            isDefaultDraft
              ? '已選用預設圖示與顏色'
              : '已套用新分類圖示與顏色，按「新增」儲存',
          );
          return;
        }
        const savedName = catVisTargetName;
        if (isDefaultDraft) {
          store.resetCategoryVisual(savedName);
        } else {
          store.setCategoryVisual(savedName, {
            icon: catVisDraftIcon,
            color: catVisDraftColor,
          });
        }
        closeCategoryVisualModal();
        renderCatalogManager();
        renderAll();
        if (!els.editModal.hidden) renderEditorSheet();
        showToast(
          isDefaultDraft
            ? `已還原「${savedName}」預設圖示與顏色`
            : `已更新「${savedName}」圖示與顏色`,
        );
        void runBackgroundSync();
      });
    }

    if (els.editSplitBtn) {
      els.editSplitBtn.addEventListener('click', openSplitModal);
    }
    if (els.splitCancelBtn) {
      els.splitCancelBtn.addEventListener('click', closeSplitModal);
    }
    if (els.splitModal) {
      els.splitModal.addEventListener('click', (e) => {
        if (e.target === els.splitModal) closeSplitModal();
      });
    }
    if (els.splitModeBtns) {
      els.splitModeBtns.addEventListener('click', (e) => {
        const btn = e.target?.closest?.('[data-split-mode]');
        if (!btn) return;
        splitMode = btn.dataset.splitMode === 'proxy' ? 'proxy' : 'aa';
        triggerHaptic('selection');
        renderSplitPreview();
      });
    }
    if (els.splitPeopleChips && els.splitPeopleInput) {
      els.splitPeopleChips.addEventListener('click', (e) => {
        const chip = e.target?.closest?.('[data-split-people]');
        if (!chip) return;
        els.splitPeopleInput.value = chip.dataset.splitPeople || '2';
        triggerHaptic('selection');
        renderSplitPreview();
      });
    }
    if (els.splitTotalInput) {
      els.splitTotalInput.addEventListener('input', renderSplitPreview);
    }
    if (els.splitPeopleInput) {
      els.splitPeopleInput.addEventListener('input', renderSplitPreview);
    }
    if (els.splitApplyBtn) {
      els.splitApplyBtn.addEventListener('click', () => {
        if (els.splitError) els.splitError.hidden = true;
        const totalAmt = Math.max(0, Math.round(Number(els.splitTotalInput?.value) || 0));
        const rawPeople = Math.trunc(Number(els.splitPeopleInput?.value) || 0);
        if (totalAmt < 2 || rawPeople < 2 || rawPeople > 99) {
          if (els.splitError) {
            els.splitError.textContent = '請輸入有效總額（>= 2）與人數（2–99 人）';
            els.splitError.hidden = false;
          }
          return;
        }
        const res = computeSplitCalculation({
          totalAmount: totalAmt,
          peopleCount: rawPeople,
          mode: splitMode,
        });
        calc.setValue(res.appliedAmount);
        const existingNote = String(state.sheetNote || '').trim();
        const parts = [];
        if (existingNote) parts.push(existingNote);
        if (res.noteAddon && !existingNote.includes(res.noteAddon)) {
          parts.push(res.noteAddon);
        }
        state.sheetNote = parts.join(' ').trim().slice(0, 200);
        if (res.tagToAdd) {
          const cleanTag = normalizeTagName(res.tagToAdd);
          const curTags = Array.isArray(state.sheetTags) ? state.sheetTags : [];
          if (cleanTag && !curTags.includes(cleanTag)) {
            state.sheetTags = [...curTags, cleanTag];
          }
        }
        closeSplitModal();
        renderCalcAndBudgetHint();
        renderEditorSheet();
        triggerHaptic('success');
        showToast(
          res.mode === 'proxy'
            ? `已套用代墊 NT$ ${formatCurrency(res.appliedAmount)} 並加上「代墊」標籤`
            : `已套用 AA 自付 NT$ ${formatCurrency(res.appliedAmount)}`,
        );
      });
    }

    if (els.editInstallmentBtn) {
      els.editInstallmentBtn.addEventListener('click', openInstallmentModal);
    }
    if (els.installmentCancelBtn) {
      els.installmentCancelBtn.addEventListener('click', closeInstallmentModal);
    }
    if (els.installmentModal) {
      els.installmentModal.addEventListener('click', (e) => {
        if (e.target === els.installmentModal) closeInstallmentModal();
      });
    }
    if (els.installmentChips && els.installmentPeriodsInput) {
      els.installmentChips.addEventListener('click', (e) => {
        const chip = e.target?.closest?.('[data-inst-periods]');
        if (!chip) return;
        els.installmentPeriodsInput.value = chip.dataset.instPeriods || '3';
        triggerHaptic('selection');
        renderInstallmentPreview();
      });
    }
    if (els.installmentPeriodsInput) {
      els.installmentPeriodsInput.addEventListener('input', renderInstallmentPreview);
    }
    if (els.installmentApplyBtn) {
      els.installmentApplyBtn.addEventListener('click', () => {
        if (els.installmentError) els.installmentError.hidden = true;
        const rawPeriods = Math.trunc(Number(els.installmentPeriodsInput?.value) || 0);
        try {
          const payloads = buildInstallmentPayloads(
            {
              date: state.sheetDate,
              type: TX_TYPE.expense,
              merchant: els.editMerchant ? els.editMerchant.value : '',
              category: state.sheetCategory,
              amount: calc.getValue(),
              paymentMethod: state.sheetPayment,
              note: state.sheetNote,
              ledger: state.sheetLedger,
            },
            { periods: rawPeriods, startDate: state.sheetDate },
          );
          store.addTransactionsBatch(payloads);
          closeInstallmentModal();
          closeEditSheet({ skipDraftUndo: true });
          renderAll();
          triggerHaptic('success');
          showToast(
            `已展開建立 ${payloads.length} 期分期支出（首期 NT$ ${formatCurrency(payloads[0].amount)}）`,
          );
          void runBackgroundSync();
        } catch (err) {
          if (els.installmentError) {
            els.installmentError.textContent = err.message || '無法展開分期支出';
            els.installmentError.hidden = false;
          }
        }
      });
    }

    if (els.editToRecurringBtn) {
      els.editToRecurringBtn.addEventListener('click', () => {
        if (!state.editingTx) return;
        if (calc.hasOperator()) {
          calc.evaluate();
          renderCalcAndBudgetHint();
        }
        const prefillFromTx = {
          date: state.sheetDate || state.editingTx.date || formatLocalDate(new Date()),
          type: state.sheetType,
          category: state.sheetCategory,
          subcategory: state.sheetSubcategory || '',
          tags: parseTagsField(state.sheetTags),
          amount: calc.getValue() > 0 ? calc.getValue() : Number(state.editingTx.amount) || 0,
          paymentMethod: state.sheetPayment,
          ledger: state.sheetLedger,
          merchant: els.editMerchant ? els.editMerchant.value : state.editingTx.merchant || '',
          note: state.sheetNote,
        };
        closeEditSheet({ skipDraftUndo: true });
        openRecurringModal(null, { prefillFromTx });
        triggerHaptic('selection');
      });
    }

    if (els.exportCsvMonthBtn) {
      els.exportCsvMonthBtn.addEventListener('click', () => {
        const view = store.getMonthView(state.selectedMonth, state.activeLedger);
        const txs = view.transactions || [];
        if (txs.length === 0) {
          showToast('本月尚無紀錄可匯出');
          return;
        }
        const csv = formatTransactionsToCsv(txs);
        triggerFileDownload(`SheetFlow-${state.selectedMonth}.csv`, csv, 'text/csv;charset=utf-8;');
        triggerHaptic('success');
        showToast(`已匯出本月 ${txs.length} 筆 CSV`);
      });
    }

    if (els.exportCsvYearBtn) {
      els.exportCsvYearBtn.addEventListener('click', async () => {
        const year = state.selectedMonth.slice(0, 4);
        const btn = els.exportCsvYearBtn;
        const prevText = btn.textContent;
        if (store.hasValidConfig() && !state.syncedYears.has(year)) {
          btn.disabled = true;
          btn.textContent = '載入年度中…';
          try {
            const yrRes = await syncEngine.refreshYear(year);
            if (yrRes.ok) state.syncedYears.add(year);
          } catch {
            // 離線或失敗時仍以本機快取匯出
          } finally {
            btn.disabled = false;
            btn.textContent = prevText;
          }
        }
        const view = store.getYearView(year, state.activeLedger);
        const txs = view.transactions || [];
        if (txs.length === 0) {
          showToast(`${year} 年尚無紀錄可匯出`);
          return;
        }
        const csv = formatTransactionsToCsv(txs);
        triggerFileDownload(`SheetFlow-${year}.csv`, csv, 'text/csv;charset=utf-8;');
        triggerHaptic('success');
        showToast(`已匯出 ${year} 年 ${txs.length} 筆 CSV`);
      });
    }

    bindTagSettleModal();
  }

  return {
    openCategoryVisualModal,
    closeCategoryVisualModal,
    isCategoryVisualOpen,
    closeInstallmentModal,
    openInstallmentModal,
    renderInstallmentPreview,
    closeSplitModal,
    openSplitModal,
    renderSplitPreview,
    handleCopyFilteredList,
    handleExportFilteredCsv,
    openTagSettleModal,
    closeTagSettleModal,
    bindEvents,
  };
}
