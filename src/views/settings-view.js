/**
 * SheetFlow — 視圖層：設定頁、帳本／分類／店家管理、拖曳排序與固定收支規則
 */

import {
  TX_TYPE,
  MASTER_LEDGER_NAME,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  PAYMENT_METHODS,
  buildSpreadsheetUrl,
  formatLocalDate,
  shiftIsoDays,
  formatCurrency,
  formatDateDisplayLabel,
  getMaxDayForRecurringMonth,
  resolveMonthlyOccurrenceDate,
  computeNextRecurringOccurrenceDate,
  parseTagsField,
} from '../domain.js';
import {
  computeSettingsTabPage,
  computeSegmentedDragTarget,
} from '../gestures-and-motion.js';
import { closeAllOpenSwipeRows, attachVerticalListReorder } from './optics-and-gestures.js';
import { hasUsableAuthSession } from '../google-auth.js';

export function createSettingsView({ store, auth = null, state, els, helpers, actions, constants }) {
  let activeCatalogDragCancel = null;
  function cancelActiveCatalogDrag() {
    if (typeof activeCatalogDragCancel === 'function') {
      const fn = activeCatalogDragCancel;
      activeCatalogDragCancel = null;
      fn();
    }
  }

  const {
    CATALOG_TAB_ORDER,
    SETTINGS_TAB_ORDER,
  } = constants;
  const {
    createEl,
    createCategoryBadgeEl,
    getActiveTheme,
    getCategoryVisual,
  } = helpers;
  const {
    closeLedgerPopover,
    setStageDepth,
    showToast,
    openConfirmDialog,
    openCategoryVisualModal,
    runBackgroundSync,
    renderAll,
    renderEditorSheet,
    renderNoteHistoryChips,
    setEditorType,
  } = actions;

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

  function renderStoredValueCardSubView(paymentName) {
    if (els.catalogAddVisualBtn) els.catalogAddVisualBtn.hidden = true;
    const head = createEl('div', 'catalog-subview-head');
    const backBtn = createEl('button', 'catalog-subview-back', '‹ 返回支付');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => {
      state.selectedPaymentForStoredValue = null;
      renderCatalogManager();
    });
    const titleEl = createEl('span', 'catalog-subview-title', `${paymentName} · 儲值卡`);
    head.append(backBtn, titleEl);
    els.catalogItemsList.appendChild(head);

    const info = store.getStoredValueCardBalance(paymentName);
    const cardWrap = createEl('div', 'sv-settings-card');

    const toggleRow = createEl('label', 'sv-settings-toggle-row');
    const toggleText = createEl('div', 'sv-settings-toggle-text');
    toggleText.append(
      createEl('span', 'sv-settings-label', '啟用儲值卡模式'),
      createEl('span', 'sv-settings-sub', '儲值轉入不計入支出，消費自動扣減餘額'),
    );
    const toggleInput = createEl('input', 'ios-switch');
    toggleInput.type = 'checkbox';
    toggleInput.checked = Boolean(info.enabled);
    toggleRow.append(toggleText, toggleInput);
    cardWrap.appendChild(toggleRow);

    const fieldsBox = createEl('div', 'sv-settings-fields');
    fieldsBox.hidden = !info.enabled;

    const balBanner = createEl('div', `sv-settings-bal-banner${info.isLow ? ' is-low' : ''}`);
    const balVal = `${info.balance < 0 ? '-' : ''}NT$ ${formatCurrency(Math.abs(info.balance))}`;
    balBanner.append(
      createEl('span', 'sv-settings-bal-label', '目前推算餘額'),
      createEl('strong', 'sv-settings-bal-value tabular', balVal),
      createEl(
        'span',
        'sv-settings-bal-breakdown tabular',
        `初始 ${info.initialBalance < 0 ? '-' : ''}$${formatCurrency(Math.abs(info.initialBalance))} ＋ 儲值 $${formatCurrency(info.totalTopup)} － 消費 $${formatCurrency(info.totalSpent)}`,
      ),
    );
    fieldsBox.appendChild(balBanner);

    const initRow = createEl('div', 'sv-settings-field-row');
    const initInput = createEl('input', 'text-input sv-settings-input');
    initInput.type = 'number';
    initInput.inputMode = 'numeric';
    initInput.value = String(info.initialBalance || 0);
    initInput.placeholder = '0';
    initRow.append(createEl('span', 'sv-settings-field-label', '初始餘額（NT$）'), initInput);

    const lowRow = createEl('div', 'sv-settings-field-row');
    const lowInput = createEl('input', 'text-input sv-settings-input');
    lowInput.type = 'number';
    lowInput.inputMode = 'numeric';
    lowInput.min = '0';
    lowInput.value = String(info.lowBalanceThreshold || 0);
    lowInput.placeholder = '0（不提醒）';
    lowRow.append(createEl('span', 'sv-settings-field-label', '低餘額提醒門檻（NT$）'), lowInput);

    const saveBtn = createEl('button', 'ios-primary-btn sv-settings-save-btn', '儲存儲值卡設定');
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', () => {
      try {
        store.setStoredValueCardConfig(paymentName, {
          enabled: toggleInput.checked,
          initialBalance: Math.round(Number(initInput.value) || 0),
          lowBalanceThreshold: Math.max(0, Math.round(Number(lowInput.value) || 0)),
        });
        renderCatalogManager();
        renderAll();
        if (!els.editModal.hidden) renderEditorSheet();
        showToast(`已儲存「${paymentName}」儲值卡設定`);
        void runBackgroundSync();
      } catch (err) {
        showToast(err.message || '儲存失敗');
      }
    });

    const calBox = createEl('div', 'sv-settings-calibrate');
    calBox.appendChild(createEl('span', 'sv-settings-field-label', '一鍵校準目前餘額'));
    const calRow = createEl('div', 'sv-settings-cal-row');
    const calInput = createEl('input', 'text-input sv-settings-input');
    calInput.type = 'number';
    calInput.inputMode = 'numeric';
    calInput.placeholder = '輸入卡片實際餘額…';
    const calBtn = createEl('button', 'catalog-mini-btn', '校準');
    calBtn.type = 'button';
    calBtn.addEventListener('click', () => {
      if (String(calInput.value || '').trim() === '') {
        showToast('請輸入卡片實際餘額');
        return;
      }
      const target = Math.round(Number(calInput.value) || 0);
      try {
        store.calibrateStoredValueCardBalance(paymentName, target);
        renderCatalogManager();
        renderAll();
        if (!els.editModal.hidden) renderEditorSheet();
        showToast(`已將「${paymentName}」餘額校準為 NT$ ${formatCurrency(target)}`);
        void runBackgroundSync();
      } catch (err) {
        showToast(err.message || '校準失敗');
      }
    });
    calRow.append(calInput, calBtn);
    calBox.appendChild(calRow);

    toggleInput.addEventListener('change', () => {
      const nextEnabled = Boolean(toggleInput.checked);
      fieldsBox.hidden = !nextEnabled;
      try {
        store.setStoredValueCardConfig(paymentName, {
          enabled: nextEnabled,
          initialBalance: Math.round(Number(initInput.value) || 0),
          lowBalanceThreshold: Math.max(0, Math.round(Number(lowInput.value) || 0)),
        });
        renderAll();
        if (!els.editModal.hidden) renderEditorSheet();
        showToast(nextEnabled ? `已啟用「${paymentName}」儲值卡模式` : `已停用「${paymentName}」儲值卡模式`);
        void runBackgroundSync();
      } catch (err) {
        showToast(err.message || '更新失敗');
      }
    });

    fieldsBox.append(initRow, lowRow, saveBtn, calBox);
    cardWrap.appendChild(fieldsBox);
    els.catalogItemsList.appendChild(cardWrap);
  }

  function renderCategoryTagsSubView(scope) {
    const isCommon = scope === '__common__';
    const scopeTitle = isCommon ? '跨分類標籤' : `${scope} · 小分類`;
    if (els.catalogAddVisualBtn) els.catalogAddVisualBtn.hidden = true;
    if (els.catalogAddInput) {
      els.catalogAddInput.maxLength = 20;
      els.catalogAddInput.placeholder = isCommon
        ? '新增跨分類標籤名稱…'
        : `新增「${scope}」的小分類…`;
    }

    const head = createEl('div', 'catalog-subview-head');
    const backBtn = createEl('button', 'catalog-subview-back', '‹ 返回分類');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => {
      state.selectedCategoryForTags = null;
      state.editingTagName = null;
      renderCatalogManager();
    });
    const tags = isCommon ? store.getCommonTags() : store.getSubcategories(scope);
    const titleEl = createEl('span', 'catalog-subview-title', `${scopeTitle}（${tags.length}）`);
    head.append(backBtn, titleEl);
    els.catalogItemsList.appendChild(head);

    if (tags.length === 0) {
      els.catalogItemsList.appendChild(
        createEl(
          'div',
          'catalog-empty-hint',
          isCommon ? '尚未設定跨分類標籤，請由上方輸入框新增' : `「${scope}」尚無小分類，請由上方輸入框新增`,
        ),
      );
      return;
    }

    const applyTagReorder = (fromIndex, toIndex) => {
      if (fromIndex === toIndex) return;
      try {
        if (isCommon) store.reorderTag(scope, fromIndex, toIndex);
        else store.reorderSubcategory(scope, fromIndex, toIndex);
        renderCatalogManager();
        if (!els.editModal.hidden) renderEditorSheet();
        void runBackgroundSync();
      } catch (err) {
        showToast(err.message || '無法調整排序');
      }
    };

    for (let i = 0; i < tags.length; i += 1) {
      const tagName = tags[i];
      const row = createEl('div', 'catalog-item-row');
      row.dataset.catalogIdx = String(i);
      if (state.editingTagName === tagName) {
        const renameForm = createEl('form', 'catalog-item-left');
        const input = createEl('input', 'catalog-rename-input');
        input.type = 'text';
        input.value = tagName;
        input.maxLength = 20;
        input.setAttribute('aria-label', `重新命名 ${tagName}`);
        const saveBtn = createEl('button', 'catalog-mini-btn', '儲存');
        saveBtn.type = 'submit';
        const cancelBtn = createEl('button', 'catalog-mini-btn', '取消');
        cancelBtn.type = 'button';
        cancelBtn.addEventListener('click', () => {
          state.editingTagName = null;
          renderCatalogManager();
        });
        renameForm.addEventListener('submit', (e) => {
          e.preventDefault();
          try {
            if (isCommon) store.renameTag(scope, tagName, input.value);
            else store.renameSubcategory(scope, tagName, input.value);
            state.editingTagName = null;
            renderCatalogManager();
            renderAll();
            if (!els.editModal.hidden) renderEditorSheet();
            showToast(isCommon ? '已更新標籤名稱並同步套用至歷史明細' : '已更新小分類並同步套用至歷史明細');
            void runBackgroundSync();
          } catch (err) {
            showToast(err.message || '無法修改名稱');
          }
        });
        renameForm.append(input, saveBtn, cancelBtn);
        row.appendChild(renameForm);
      } else {
        const left = createEl('div', 'catalog-item-left');
        const handle = createEl('button', 'catalog-drag-handle');
        handle.type = 'button';
        handle.setAttribute('aria-label', `拖曳排序 ${tagName}`);
        handle.innerHTML =
          '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="2" y="3.5" width="12" height="1.6" rx="0.8"/><rect x="2" y="7.2" width="12" height="1.6" rx="0.8"/><rect x="2" y="10.9" width="12" height="1.6" rx="0.8"/></svg>';
        attachVerticalListReorder({
          handleEl: handle,
          rowEl: row,
          listEl: els.catalogItemsList,
          rowSelector: '.catalog-item-row[data-catalog-idx]',
          indexAttr: 'catalogIdx',
          fromIndex: i,
          autoScroll: false,
          onReorder: applyTagReorder,
          onRegisterCancel: (fn) => {
            activeCatalogDragCancel = fn;
          },
        });
        left.append(handle, createEl('span', 'catalog-item-name', tagName));

        const actions = createEl('div', 'catalog-item-actions');
        const editBtn = createEl('button', 'catalog-mini-btn', '改名');
        editBtn.type = 'button';
        editBtn.addEventListener('click', () => {
          state.editingTagName = tagName;
          renderCatalogManager();
        });
        const delBtn = createEl('button', 'catalog-mini-btn is-danger', '刪除');
        delBtn.type = 'button';
        delBtn.addEventListener('click', () => {
          try {
            if (isCommon) store.deleteTag(scope, tagName);
            else store.deleteSubcategory(scope, tagName);
            renderCatalogManager();
            if (!els.editModal.hidden) renderEditorSheet();
            showToast(isCommon ? `已刪除標籤「${tagName}」` : `已刪除小分類「${tagName}」`);
            void runBackgroundSync();
          } catch (err) {
            showToast(err.message || '無法刪除');
          }
        });
        actions.append(editBtn, delBtn);
        row.append(left, actions);
      }
      els.catalogItemsList.appendChild(row);
    }
  }

  function renderCatalogAddVisualPreview() {
    if (!els.catalogAddVisualBtn) return;
    const isCatTab =
      state.catalogTab === 'expenseCategories' || state.catalogTab === 'incomeCategories';
    els.catalogAddVisualBtn.hidden = !isCatTab;
    if (!isCatTab) return;
    const previewName = (els.catalogAddInput?.value || '').trim() || '新分類';
    const pending = state.pendingNewCategoryVisual || { icon: '', color: '' };
    const tempVisuals =
      pending.icon || pending.color
        ? {
            [previewName]: {
              ...(pending.icon ? { icon: pending.icon } : {}),
              ...(pending.color ? { color: pending.color } : {}),
            },
          }
        : null;
    const vis = getCategoryVisual(previewName, getActiveTheme(), tempVisuals);
    els.catalogAddVisualBtn.style.backgroundColor = vis.color;
    els.catalogAddVisualBtn.style.setProperty('--badge-color', vis.color);
    els.catalogAddVisualBtn.innerHTML = vis.svg;
  }

  /* ===== Settings Sheet & Custom Catalog Manager ===== */
  function renderCatalogManager() {
    cancelActiveCatalogDrag();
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
    const isPaymentsTab = state.catalogTab === 'paymentMethods';
    const isCategoryTabTop =
      state.catalogTab === 'expenseCategories' || state.catalogTab === 'incomeCategories';
    renderCatalogAddVisualPreview();
    els.catalogItemsList.replaceChildren();
    if (isMerchantsTab && state.selectedMerchantForNotes) {
      renderMerchantNotesSubView(state.selectedMerchantForNotes);
      return;
    }
    if (isCategoryTabTop && state.selectedCategoryForTags) {
      renderCategoryTagsSubView(state.selectedCategoryForTags);
      return;
    }
    if (isPaymentsTab && state.selectedPaymentForStoredValue) {
      renderStoredValueCardSubView(state.selectedPaymentForStoredValue);
      return;
    }
    if (isPaymentsTab) {
      els.catalogItemsList.appendChild(
        createEl(
          'div',
          'catalog-usage-hint',
          '點支付方式可啟用「儲值卡模式」與校準餘額 · 拖曳 ≡ 排序',
        ),
      );
    }

    if (isCategoryTabTop) {
      const commonCount = store.getCommonTags().length;
      const commonBar = createEl('div', 'catalog-common-tags-bar');
      const commonInfo = createEl('div', 'catalog-common-tags-info');
      commonInfo.append(
        createEl('span', 'catalog-common-tags-title', `跨分類標籤（${commonCount}）`),
        createEl('span', 'catalog-common-tags-desc', '多選事件／屬性標籤，例如：報帳、代墊、旅遊'),
      );
      const commonBtn = createEl('button', 'catalog-mini-btn', '管理 ›');
      commonBtn.type = 'button';
      commonBtn.addEventListener('click', () => {
        state.selectedCategoryForTags = '__common__';
        state.editingCatalogName = null;
        state.editingTagName = null;
        renderCatalogManager();
      });
      commonBar.append(commonInfo, commonBtn);
      els.catalogItemsList.appendChild(commonBar);
      els.catalogItemsList.appendChild(
        createEl(
          'div',
          'catalog-usage-hint',
          '點圖示自訂外觀 · 點分類管理小分類 · 拖曳 ≡ 排序',
        ),
      );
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
    const merchantNoteCountsMap =
      isMerchantsTab && typeof store.getMerchantNoteCountsMap === 'function'
        ? store.getMerchantNoteCountsMap()
        : null;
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
          attachVerticalListReorder({
            handleEl: handle,
            rowEl: row,
            listEl: els.catalogItemsList,
            rowSelector: '.catalog-item-row[data-catalog-idx]',
            indexAttr: 'catalogIdx',
            fromIndex: i,
            autoScroll: false,
            onReorder: applyCatalogReorder,
            onRegisterCancel: (fn) => {
              activeCatalogDragCancel = fn;
            },
          });
          left.appendChild(handle);
        }
        if (isMerchantsTab) {
          const trigger = createEl('button', 'catalog-merchant-trigger');
          trigger.type = 'button';
          trigger.setAttribute('aria-label', `管理 ${name} 歷史備註`);
          trigger.appendChild(createEl('span', 'catalog-item-name', name));
          const noteCount = merchantNoteCountsMap
            ? merchantNoteCountsMap[name] || 0
            : store.getMerchantNoteSuggestions(name, Infinity).length;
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
          const isCategoryTab = !isLedgersTab && state.catalogTab !== 'paymentMethods';
          if (isCategoryTab) {
            const iconBtn = createEl('button', 'catalog-icon-trigger');
            iconBtn.type = 'button';
            iconBtn.setAttribute('aria-label', `自定義 ${name} 圖示與顏色`);
            iconBtn.title = '點此自定義圖示與顏色';
            iconBtn.appendChild(createCategoryBadgeEl(name, 28, 8, catalogs.categoryVisuals));
            iconBtn.addEventListener('click', () => openCategoryVisualModal(name));
            left.appendChild(iconBtn);

            const subCount = store.getSubcategories(name).length;
            const catTrigger = createEl('button', 'catalog-category-trigger');
            catTrigger.type = 'button';
            catTrigger.setAttribute('aria-label', `管理「${name}」小分類（目前 ${subCount} 個）`);
            catTrigger.append(
              createEl('span', 'catalog-item-name', name),
              createEl(
                'span',
                'catalog-tag-sublabel',
                subCount > 0 ? `${subCount} 個小分類 ›` : '設定小分類 ›',
              ),
            );
            catTrigger.addEventListener('click', () => {
              state.selectedCategoryForTags = name;
              state.editingCatalogName = null;
              state.editingTagName = null;
              renderCatalogManager();
            });
            left.appendChild(catTrigger);
          } else if (isPaymentsTab) {
            const svInfo =
              typeof store.getStoredValueCardBalance === 'function'
                ? store.getStoredValueCardBalance(name)
                : { enabled: false, balance: 0, isLow: false };
            const payTrigger = createEl('button', 'catalog-category-trigger');
            payTrigger.type = 'button';
            payTrigger.setAttribute('aria-label', `設定「${name}」儲值卡`);
            const subLabel = svInfo.enabled
              ? `儲值卡 · 餘 ${svInfo.balance < 0 ? '-' : ''}NT$ ${formatCurrency(Math.abs(svInfo.balance))} ›`
              : '設定儲值卡 ›';
            const subEl = createEl(
              'span',
              `catalog-tag-sublabel${svInfo.enabled ? (svInfo.isLow ? ' is-sv-low' : ' is-sv-active') : ''}`,
              subLabel,
            );
            payTrigger.append(createEl('span', 'catalog-item-name', name), subEl);
            payTrigger.addEventListener('click', () => {
              state.selectedPaymentForStoredValue = name;
              state.editingCatalogName = null;
              renderCatalogManager();
            });
            left.appendChild(payTrigger);
          } else {
            left.appendChild(createEl('span', 'catalog-item-name', name));
          }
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

      let remappedTplCount = 0;
      let remappedTplTarget = '';
      if (isMerchantsTab) {
        store.deleteMerchantHistory(name);
        if (state.selectedMerchantForNotes === name) {
          state.selectedMerchantForNotes = null;
          state.editingMerchantNote = null;
        }
      } else {
        if (!isLedgersTab) {
          const preCatalogs = store.getCatalogs();
          const remainingList = (preCatalogs[kind] || []).filter((item) => item !== name);
          remappedTplTarget = remainingList[0] || '';
          remappedTplCount = (preCatalogs.quickTemplates || []).filter((t) => {
            if (kind === 'expenseCategories') return t.type !== TX_TYPE.income && t.category === name;
            if (kind === 'incomeCategories') return t.type === TX_TYPE.income && t.category === name;
            if (kind === 'paymentMethods') return t.paymentMethod === name;
            return false;
          }).length;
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
          : remappedTplCount > 0 && remappedTplTarget
          ? `已刪除「${name}」，並將 ${remappedTplCount} 個常用範本改指向「${remappedTplTarget}」`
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
      state.pendingNewCategoryVisual = { icon: '', color: '' };
      state.editingCatalogName = null;
      state.selectedMerchantForNotes = null;
      state.editingMerchantNote = null;
      state.selectedCategoryForTags = null;
      state.editingTagName = null;
      state.selectedPaymentForStoredValue = null;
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
      const blocked = e.target.closest('button, input, a, .catalog-drag-handle, .segmented');
      if (blocked && !blocked.classList.contains('catalog-merchant-trigger')) return;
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
        if (Math.abs(dy) > 9 && Math.abs(dy) >= Math.abs(dx) * 0.85) {
          aborted = true;
          active = false;
          return;
        }
        if (Math.abs(dx) < 18 || Math.abs(dx) <= Math.abs(dy) * 1.35) return;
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
    const categoryVisuals = store.getCatalogs().categoryVisuals;
    for (const rule of rules) {
      const row = createEl('div', `recurring-rule-row${rule.enabled === false ? ' is-paused' : ''}`);
      const trigger = createEl('button', 'recurring-rule-trigger');
      trigger.type = 'button';
      trigger.appendChild(createCategoryBadgeEl(rule.category, 32, 9, categoryVisuals));

      const main = createEl('div', 'recurring-rule-main');
      const titleRow = createEl('div', 'recurring-rule-title-row');
      titleRow.appendChild(createEl('span', 'recurring-rule-name', rule.merchant || rule.category));
      titleRow.appendChild(createEl('span', 'recurring-schedule-chip', formatRecurringScheduleLabel(rule)));

      const nextDate = computeNextRecurringOccurrenceDate(rule, today);
      const statusText = rule.enabled === false ? '已暫停' : `下次 ${nextDate.slice(5).replace('-', '/')}`;
      const catLabel = rule.subcategory ? `${rule.category} · ${rule.subcategory}` : rule.category;
      const metaParts = [catLabel, rule.paymentMethod];
      const ruleTags = parseTagsField(rule.tags);
      if (ruleTags.length > 0) metaParts.push(ruleTags.join('、'));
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
      if (state.recurringFormCategory !== v) {
        state.recurringFormCategory = v;
        state.recurringFormSubcategory = '';
      }
    });

    const subcatRow =
      els.recurringSubcatRow ||
      (typeof document !== 'undefined' && typeof document.getElementById === 'function'
        ? document.getElementById('recurring-subcat-row')
        : null);
    const subcatPills =
      els.recurringSubcatPills ||
      (typeof document !== 'undefined' && typeof document.getElementById === 'function'
        ? document.getElementById('recurring-subcat-pills')
        : null);
    const subcats =
      typeof store.getSubcategories === 'function'
        ? store.getSubcategories(state.recurringFormCategory)
        : [];
    if (state.recurringFormSubcategory && !subcats.includes(state.recurringFormSubcategory)) {
      state.recurringFormSubcategory = '';
    }
    if (subcatRow) subcatRow.hidden = subcats.length === 0;
    if (subcatPills) {
      subcatPills.replaceChildren();
      for (const sub of subcats) {
        const active = state.recurringFormSubcategory === sub;
        const btn = createEl('button', `recurring-pill${active ? ' is-active' : ''}`, sub);
        btn.type = 'button';
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(active));
        btn.addEventListener('click', () => {
          state.recurringFormSubcategory = active ? '' : sub;
          renderRecurringFormPills();
        });
        subcatPills.appendChild(btn);
      }
    }

    const tagsRow =
      els.recurringTagsRow ||
      (typeof document !== 'undefined' && typeof document.getElementById === 'function'
        ? document.getElementById('recurring-tags-row')
        : null);
    const tagsPills =
      els.recurringTagsPills ||
      (typeof document !== 'undefined' && typeof document.getElementById === 'function'
        ? document.getElementById('recurring-tags-pills')
        : null);
    const commonTags =
      typeof store.getCommonTags === 'function'
        ? store.getCommonTags()
        : Array.isArray(catalogs.commonTags)
          ? catalogs.commonTags
          : [];
    const selectedTags = parseTagsField(state.recurringFormTags);
    state.recurringFormTags = selectedTags;
    if (tagsRow) tagsRow.hidden = commonTags.length === 0;
    if (tagsPills) {
      tagsPills.replaceChildren();
      for (const tag of commonTags) {
        const active = selectedTags.includes(tag);
        const btn = createEl('button', `recurring-pill${active ? ' is-active' : ''}`, tag);
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(active));
        btn.addEventListener('click', () => {
          state.recurringFormTags = active
            ? selectedTags.filter((t) => t !== tag)
            : [...selectedTags, tag];
          renderRecurringFormPills();
        });
        tagsPills.appendChild(btn);
      }
    }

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
    const hasPrefillStart = Boolean(!state.editingRecurringRule && state.recurringPrefillStartDate);
    const passedCurrent =
      !state.editingRecurringRule && !hasPrefillStart && currentPeriodDate < today;
    if (els.recurringIncludeCurrentWrap) {
      els.recurringIncludeCurrentWrap.hidden = !passedCurrent;
    }
    if (els.recurringIncludeCurrentLabel && passedCurrent) {
      els.recurringIncludeCurrentLabel.textContent = isYearly
        ? `今年 ${currentPeriodDate} 已過，立即補記今年一筆`
        : `本月 ${currentPeriodDate} 已過，立即補記本月一筆`;
    }

    const previewStart = hasPrefillStart
      ? state.recurringPrefillStartDate
      : passedCurrent && els.recurringIncludeCurrent?.checked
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

  function openRecurringModal(rule = null, { prefillFromTx = null } = {}) {
    if (!els.recurringModal) return;
    const catalogs = store.getCatalogs();
    const today = formatLocalDate(new Date());
    const [, todayM, todayD] = today.split('-').map(Number);
    const src = rule || prefillFromTx || null;
    const isPrefillNew = Boolean(!rule && prefillFromTx);

    state.editingRecurringRule = rule;
    if (isPrefillNew) {
      const txDate =
        typeof prefillFromTx.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(prefillFromTx.date)
          ? prefillFromTx.date
          : today;
      state.recurringPrefillStartDate = shiftIsoDays(txDate, 1);
      const [, txM, txD] = txDate.split('-').map(Number);
      state.recurringFormType =
        prefillFromTx.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
      state.recurringFormFreq = 'monthly';
      state.recurringFormCategory =
        prefillFromTx.category || catalogs.expenseCategories[0] || EXPENSE_CATEGORIES[0];
      state.recurringFormSubcategory = String(prefillFromTx.subcategory || '').trim();
      state.recurringFormTags = parseTagsField(prefillFromTx.tags);
      state.recurringFormPayment =
        prefillFromTx.paymentMethod ||
        store.getLastPaymentMethod() ||
        catalogs.paymentMethods[0] ||
        PAYMENT_METHODS[0];
      state.recurringFormLedger = prefillFromTx.ledger || state.activeLedger;

      if (els.recurringModalTitle) els.recurringModalTitle.textContent = '設為固定收支';
      if (els.recurringAmountInput) {
        els.recurringAmountInput.value =
          Number(prefillFromTx.amount) > 0 ? String(Math.round(Number(prefillFromTx.amount))) : '';
      }
      if (els.recurringMonthInput) els.recurringMonthInput.value = String(txM || todayM);
      if (els.recurringDayInput) els.recurringDayInput.value = String(txD || todayD);
    } else {
      state.recurringPrefillStartDate = null;
      state.recurringFormType = src ? src.type : TX_TYPE.expense;
      state.recurringFormFreq = rule ? rule.frequency : 'monthly';
      state.recurringFormCategory = rule
        ? rule.category
        : catalogs.expenseCategories[0] || EXPENSE_CATEGORIES[0];
      state.recurringFormSubcategory = rule ? String(rule.subcategory || '').trim() : '';
      state.recurringFormTags = rule ? parseTagsField(rule.tags) : [];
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
    }

    if (els.recurringMerchantInput) els.recurringMerchantInput.value = src ? src.merchant || '' : '';
    if (els.recurringNoteInput) els.recurringNoteInput.value = src ? src.note || '' : '';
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
    state.recurringPrefillStartDate = null;
    els.recurringModal.hidden = true;
  }

  function renderSettingsSheet() {
    const cfg = store.getConfig();
    const hasSheet = Boolean(cfg.spreadsheetId);
    const hasToken = hasUsableAuthSession(auth, false);
    const isExpired = hasSheet && (!hasToken || state.needsReauth);
    const isMissing = Boolean(state.sheetMissing);

    if (els.onboardingBanner) {
      els.onboardingBanner.hidden = hasSheet;
    }
    if (els.googleAuthDot) {
      els.googleAuthDot.classList.remove('is-ok', 'is-warn', 'is-danger');
      if (isMissing) {
        els.googleAuthDot.classList.add('is-danger');
      } else if (hasSheet && hasToken && !state.needsReauth) {
        els.googleAuthDot.classList.add('is-ok');
      } else if (isExpired) {
        els.googleAuthDot.classList.add('is-warn');
      }
    }
    if (els.googleAuthStatusTitle) {
      if (isMissing) {
        els.googleAuthStatusTitle.textContent = '找不到原本的 Google 試算表';
      } else if (hasSheet && hasToken && !state.needsReauth) {
        els.googleAuthStatusTitle.textContent = '已連結 Google 帳號';
      } else if (isExpired) {
        els.googleAuthStatusTitle.textContent = 'Google 授權已過期';
      } else {
        els.googleAuthStatusTitle.textContent = '尚未連結 Google 帳號';
      }
    }
    if (els.googleAuthAccountMeta) {
      if (isMissing) {
        els.googleAuthAccountMeta.textContent = '試算表可能已被刪除，可點下方按鈕重新建立新試算表';
      } else if (hasSheet) {
        const sheetLabel = cfg.spreadsheetTitle || 'SheetFlow 記帳本';
        const parts = [];
        if (cfg.accountEmail) parts.push(cfg.accountEmail);
        parts.push(sheetLabel);
        els.googleAuthAccountMeta.textContent = parts.join(' · ');
      } else {
        els.googleAuthAccountMeta.textContent = '資料僅同步至你自己的 Google Sheet';
      }
    }
    if (els.googleConnectBtn) {
      if (isMissing) {
        els.googleConnectBtn.textContent = '重新連結 Google 帳號';
      } else if (isExpired) {
        els.googleConnectBtn.textContent = '一鍵重新連結 Google 帳號';
      } else if (hasSheet && hasToken) {
        els.googleConnectBtn.textContent = '切換 / 重新授權 Google 帳號';
      } else {
        els.googleConnectBtn.textContent = '連結 Google 帳號';
      }
    }
    if (els.recreateSheetBtn) {
      els.recreateSheetBtn.hidden = !isMissing;
    }
    if (els.googleSheetActions) {
      els.googleSheetActions.hidden = !hasSheet;
    }
    if (els.openSheetLink) {
      const sheetUrl = hasSheet ? buildSpreadsheetUrl(cfg.spreadsheetId) : '#';
      els.openSheetLink.href = sheetUrl;
      if (els.openSheetLink.setAttribute) {
        els.openSheetLink.setAttribute('href', sheetUrl);
      }
    }
    if (els.googleClientIdInput) {
      els.googleClientIdInput.value = cfg.clientIdOverride || '';
    }
    if (els.googleAuthProxyInput) {
      els.googleAuthProxyInput.value = cfg.authProxyUrlOverride || '';
    }
    if (els.googleSpreadsheetIdInput) {
      els.googleSpreadsheetIdInput.value = cfg.spreadsheetId || '';
    }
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
    cancelActiveCatalogDrag();
    closeRecurringModal();
    state.editingCatalogName = null;
    state.selectedMerchantForNotes = null;
    state.editingMerchantNote = null;
    els.settingsModal.hidden = true;
    if (els.editModal.hidden && (!els.searchModal || els.searchModal.hidden)) {
      setStageDepth(false);
    }
  }

  return {
    renderMerchantNotesSubView,
    renderCatalogAddVisualPreview,
    renderCatalogManager,
    setCatalogTabByIndex,
    setSegmentedThumbPreview,
    bindSegmentedDrag,
    setSettingsPagerProgress,
    setSettingsTab,
    bindSettingsPagerSwipe,
    bindEditorTypeSwipe,
    formatRecurringScheduleLabel,
    runRecurringCheck,
    renderRecurringManager,
    renderRecurringFormPills,
    updateRecurringFormHints,
    openRecurringModal,
    closeRecurringModal,
    renderSettingsSheet,
    openSettingsSheet,
    closeSettingsSheet,
  };
}
