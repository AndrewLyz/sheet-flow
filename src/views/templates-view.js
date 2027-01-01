/**
 * SheetFlow — 視圖層：常用快速記帳範本浮層與拖曳排序
 */

import {
  TX_TYPE,
  MASTER_LEDGER_NAME,
  formatLocalDate,
  normalizeLedgerName,
  formatNotePreview,
} from '../domain.js';
import {
  getTransactionTags,
  stripNoteTags,
  MAX_QUICK_TEMPLATES,
  findMatchingQuickTemplate,
} from '../tags-and-templates.js';
import {
  closeAllOpenSwipeRows,
  attachVerticalListReorder,
} from './optics-and-gestures.js';

export function createTemplatesView({ store, calc, state, els, helpers, actions }) {
  const {
    createEl,
    createCategoryBadgeEl,
    formatExpenseAmount,
    formatIncomeAmount,
    formatTxRawAmount,
    triggerTransientClass,
  } = helpers;
  const {
    closeLedgerPopover,
    closeSheetLedgerMenu,
    presentEditorSheet,
    flushPendingTemplateNow,
    renderAll,
    runBackgroundSync,
    openConfirmDialog,
    showToast,
    openCreateSheet,
    getCurrentEditorTemplateDraft,
    syncTemplateStarUi,
  } = actions;

  let activeQuickTplDragCancel = null;

  function cancelActiveQuickTplDrag() {
    if (typeof activeQuickTplDragCancel === 'function') {
      const fn = activeQuickTplDragCancel;
      activeQuickTplDragCancel = null;
      fn();
    }
  }

  function closeQuickTemplatesPopover() {
    cancelActiveQuickTplDrag();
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
    state.editingTemplateId = tpl.id;
    state.sheetLedger = tpl.ledger ? normalizeLedgerName(tpl.ledger) : state.activeLedger;
    state.sheetType = tpl.type === TX_TYPE.income ? TX_TYPE.income : TX_TYPE.expense;
    state.sheetCategory = tpl.category;
    state.sheetCategoryByType = {
      [TX_TYPE.expense]:
        state.sheetType === TX_TYPE.expense ? tpl.category : store.getLastCategory(TX_TYPE.expense),
      [TX_TYPE.income]:
        state.sheetType === TX_TYPE.income ? tpl.category : store.getLastCategory(TX_TYPE.income),
    };
    state.sheetCategoryTouchedByType = {
      [TX_TYPE.expense]: true,
      [TX_TYPE.income]: true,
    };
    state.sheetPayment = tpl.paymentMethod;
    state.sheetCategoryTouched = true;
    state.sheetPaymentTouched = true;
    state.sheetTagsTouched = true;
    state.editorBudgetBase = null;
    state.sheetDate = formatLocalDate(new Date());
    calc.setValue(tpl.amount, { replaceOnDigit: true });
    presentEditorSheet(tpl.merchant || '', stripNoteTags(tpl.note || ''), getTransactionTags(tpl), {
      keypadOpen: !(Number(tpl.amount) > 0),
      subcategory: tpl.subcategory || '',
    });
  }

  function renderQuickTemplatesPopover() {
    if (!els.quickTemplatesList) return;
    cancelActiveQuickTplDrag();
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

    const categoryVisuals = store.getCatalogs().categoryVisuals;
    const canReorder = list.length >= 2;
    for (let tplIdx = 0; tplIdx < list.length; tplIdx += 1) {
      const tpl = list[tplIdx];
      const row = createEl('div', 'quick-tpl-row');
      row.dataset.tplIdx = String(tplIdx);
      const mainBtn = createEl('button', 'quick-tpl-main');
      mainBtn.type = 'button';
      mainBtn.appendChild(createCategoryBadgeEl(tpl.category, 32, 9, categoryVisuals));
      const meta = createEl('div', 'quick-tpl-meta');
      meta.appendChild(createEl('span', 'quick-tpl-name', tpl.name));
      const subParts = [tpl.category, tpl.paymentMethod];
      if (tpl.ledger && tpl.ledger !== MASTER_LEDGER_NAME) subParts.push(tpl.ledger);
      meta.appendChild(createEl('span', 'quick-tpl-sub', subParts.join(' · ')));
      const noteTags = getTransactionTags(tpl);
      const cleanNote = formatNotePreview(stripNoteTags(tpl.note));
      if (cleanNote || noteTags.length > 0) {
        const noteRow = createEl('div', 'quick-tpl-note-row');
        if (cleanNote) {
          noteRow.appendChild(createEl('span', 'quick-tpl-note', cleanNote));
        }
        if (noteTags.length > 0) {
          const tagsWrap = createEl('span', 'quick-tpl-tags');
          for (const tag of noteTags.slice(0, 3)) {
            tagsWrap.appendChild(createEl('span', 'tx-tag-chip', tag));
          }
          if (noteTags.length > 3) {
            tagsWrap.appendChild(createEl('span', 'tx-tag-chip', `+${noteTags.length - 3}`));
          }
          noteRow.appendChild(tagsWrap);
        }
        meta.appendChild(noteRow);
      }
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
        if (els.quickTemplatesList?.classList.contains('is-reordering')) return;
        if (tpl.amount <= 0) {
          openTemplateInEditor(tpl);
          return;
        }
        closeQuickTemplatesPopover();
        flushPendingTemplateNow();
        const created = store.addTransaction(
          {
            date: formatLocalDate(new Date()),
            type: tpl.type,
            ledger: tpl.ledger,
            category: tpl.category,
            subcategory: tpl.subcategory || '',
            paymentMethod: tpl.paymentMethod,
            merchant: tpl.merchant,
            note: stripNoteTags(tpl.note),
            tags: getTransactionTags(tpl),
            amount: tpl.amount,
          },
          { holdUntil: Date.now() + 4500 },
        );
        state.lastAddedTxId = created.id;
        state.selectedMonth = created.date.slice(0, 7);
        const targetPrefix =
          created.ledger && created.ledger !== state.activeLedger ? `至「${created.ledger}」` : '';
        renderAll();
        const flushTimer = window.setTimeout(() => {
          state.pendingTemplateFlush = null;
          if (typeof store.releaseQueueHold === 'function') {
            store.releaseQueueHold([created.id]);
          }
          void runBackgroundSync();
        }, 4000);
        state.pendingTemplateFlush = { timer: flushTimer, id: created.id };
        showToast(
          `已快速記帳${targetPrefix}「${tpl.name} · ${formatTxRawAmount(tpl.type, tpl.amount)}」`,
          () => {
            window.clearTimeout(flushTimer);
            state.pendingTemplateFlush = null;
            store.discardQueueItem(created.id);
            renderAll();
          },
        );
      });

      const actionsWrap = createEl('div', 'quick-tpl-actions');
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
        void runBackgroundSync();
      });
      actionsWrap.append(editBtn, delBtn);

      if (canReorder) {
        const handle = createEl('button', 'quick-tpl-drag-handle');
        handle.type = 'button';
        handle.setAttribute('aria-label', `拖曳排序範本 ${tpl.name}`);
        handle.innerHTML =
          '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="2" y="3.5" width="12" height="1.6" rx="0.8"/><rect x="2" y="7.2" width="12" height="1.6" rx="0.8"/><rect x="2" y="10.9" width="12" height="1.6" rx="0.8"/></svg>';
        attachVerticalListReorder({
          handleEl: handle,
          rowEl: row,
          listEl: els.quickTemplatesList,
          rowSelector: '.quick-tpl-row[data-tpl-idx]',
          indexAttr: 'tplIdx',
          fromIndex: tplIdx,
          autoScroll: true,
          onReorder: (fromIdx, toIdx) => {
            const savedScrollTop = els.quickTemplatesList.scrollTop;
            if (store.reorderQuickTemplate(fromIdx, toIdx)) {
              renderQuickTemplatesPopover();
              if (els.quickTemplatesList) els.quickTemplatesList.scrollTop = savedScrollTop;
              void runBackgroundSync();
            }
          },
          onRegisterCancel: (fn) => {
            activeQuickTplDragCancel = fn;
          },
        });
        row.append(handle, mainBtn, actionsWrap);
      } else {
        row.append(mainBtn, actionsWrap);
      }
      els.quickTemplatesList.appendChild(row);
    }
  }

  function openQuickTemplatesPopover() {
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    renderQuickTemplatesPopover();
    if (els.quickTemplatesBackdrop) els.quickTemplatesBackdrop.hidden = false;
  }

  function bindEvents() {
    if (els.openCreateBtn) {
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
        if (els.quickTemplatesList?.classList.contains('is-reordering')) return;
        if (e.target === els.quickTemplatesBackdrop) closeQuickTemplatesPopover();
      });
    }
    if (els.editSaveTemplateBtn) {
      els.editSaveTemplateBtn.addEventListener('click', () => {
        const draft = getCurrentEditorTemplateDraft();
        const allTemplates = store.getCatalogs().quickTemplates;
        const existing = findMatchingQuickTemplate(allTemplates, draft);
        if (existing) {
          const removed = { ...existing };
          store.deleteQuickTemplate(existing.id);
          if (state.editingTemplateId === removed.id) state.editingTemplateId = null;
          syncTemplateStarUi();
          void runBackgroundSync();
          showToast(`已移除常用範本「${removed.name}」`, () => {
            try {
              store.saveQuickTemplate(removed);
              syncTemplateStarUi();
              void runBackgroundSync();
            } catch (err) {
              showToast(err.message || '無法復原常用範本');
            }
          });
          return;
        }
        if (state.editingTemplateId) {
          const editingTpl = allTemplates.find((t) => t.id === state.editingTemplateId);
          if (editingTpl) {
            const updated = store.saveQuickTemplate({ ...draft, id: editingTpl.id });
            if (updated) {
              syncTemplateStarUi();
              triggerTransientClass(els.editSaveTemplateBtn, 'is-pop', 220);
              showToast(`已更新常用範本「${updated.name}」`);
              void runBackgroundSync();
            }
            return;
          }
        }
        try {
          const tpl = store.saveQuickTemplate(draft);
          if (tpl) {
            syncTemplateStarUi();
            triggerTransientClass(els.editSaveTemplateBtn, 'is-pop', 220);
            showToast(`已存為常用範本「${tpl.name}」（長按 ＋ 快速呼叫）`);
            void runBackgroundSync();
          }
        } catch (err) {
          showToast(err.message || '無法儲存常用範本');
        }
      });
    }
  }

  return {
    cancelActiveQuickTplDrag,
    closeQuickTemplatesPopover,
    openTemplateInEditor,
    renderQuickTemplatesPopover,
    openQuickTemplatesPopover,
    bindEvents,
  };
}
