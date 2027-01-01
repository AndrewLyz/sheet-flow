/**
 * SheetFlow — 視圖層：主帳本清單、隱私切換、狀態橫幅、帳本選單、同期對比與批次操作
 */

import {
  TX_TYPE,
  SYNC_STATUS,
  MASTER_LEDGER_NAME,
  formatLocalDate,
  formatCurrency,
  groupTransactionsByDate,
  computeLedgerPeriodComparison,
  shiftYearMonth,
  resolveBatchSelectionMeta,
  normalizeLedgerName,
  normalizeTagName,
  parseTagsField,
} from '../domain.js';
import { getTransactionTags, extractNoteTags, stripNoteTags, replaceNoteTag } from '../tags-and-templates.js';
import { getTransactionSyncBadge, triggerHaptic } from '../gestures-and-motion.js';
import { hasUsableAuthSession } from '../google-auth.js';
import { bindSwipeRow, closeAllOpenSwipeRows } from './optics-and-gestures.js';

const LEDGER_EYE_OPEN_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>';
const LEDGER_EYE_OFF_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.4 18.4 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.9 10.9 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

export function createLedgerView({ store, auth = null, state, els, helpers, actions }) {
  const {
    createEl,
    createCategoryBadgeEl,
    formatExpenseAmount,
    formatIncomeAmount,
    formatTxSignedAmount,
    formatTxRawAmount,
  } = helpers;
  const {
    closeLedgerPopover,
    openSettingsSheet,
    resetAnalyticsSelections,
    renderAll,
    runBackgroundSync,
    openDuplicateSheet,
    openTopUpSheet,
    confirmAndDeleteTransaction,
    openEditSheet,
    openConfirmDialog,
    flushPendingDeleteNow,
    openUntaggedTriage,
    onExportFilteredCsv,
    reconnectGoogle,
    recreateSpreadsheet,
    showToast,
  } = actions;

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
      item.el.innerHTML = item.hidden ? LEDGER_EYE_OFF_SVG : LEDGER_EYE_OPEN_SVG;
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
      const bannerActions = createEl('div', 'banner-actions');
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
      bannerActions.append(retryBtn, cancelBtn);
      els.recordsStatusBanner.appendChild(bannerActions);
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
      const bannerActions = createEl('div', 'banner-actions');
      const retryAllBtn = createEl('button', 'banner-btn', '全部重試');
      retryAllBtn.type = 'button';
      retryAllBtn.addEventListener('click', () => {
        store.retryAllFailed();
        renderAll();
        void runBackgroundSync();
      });
      bannerActions.appendChild(retryAllBtn);
      els.recordsStatusBanner.appendChild(bannerActions);
      return;
    }

    const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    const tokenValid = hasUsableAuthSession(auth, true);
    if (!store.hasValidConfig()) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.appendChild(
        createEl('span', '', '尚未連結 Google 帳號，目前暫存於本機；連結後自動建立專屬試算表同步。'),
      );
      const bannerActions = createEl('div', 'banner-actions');
      const connectBtn = createEl('button', 'banner-btn', '連結 Google');
      connectBtn.type = 'button';
      connectBtn.addEventListener('click', () => openSettingsSheet(0));
      bannerActions.appendChild(connectBtn);
      els.recordsStatusBanner.appendChild(bannerActions);
    } else if (state.sheetMissing) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.classList.add('is-danger-banner');
      els.recordsStatusBanner.appendChild(
        createEl('span', '', '找不到原本的 Google 試算表（可能已被刪除）。'),
      );
      const bannerActions = createEl('div', 'banner-actions');
      const recreateBtn = createEl('button', 'banner-btn', '重新建立');
      recreateBtn.type = 'button';
      recreateBtn.addEventListener('click', () => {
        if (typeof recreateSpreadsheet === 'function') {
          recreateSpreadsheet();
        } else {
          openSettingsSheet(0);
        }
      });
      bannerActions.appendChild(recreateBtn);
      els.recordsStatusBanner.appendChild(bannerActions);
    } else if (!isOnline) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.textContent =
        view.pendingDeletesCount > 0
          ? `離線快取中，另有 ${view.pendingDeletesCount} 筆刪除將於恢復連線後自動同步。`
          : '離線快取中，新增、編輯與刪除將於連線恢復後自動同步。';
    } else if (state.needsReauth || !tokenValid) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.appendChild(
        createEl('span', '', 'Google 授權已過期，目前顯示本機快取（仍可離線記帳）。'),
      );
      const bannerActions = createEl('div', 'banner-actions');
      const reauthBtn = createEl('button', 'banner-btn', '一鍵重新連結');
      reauthBtn.type = 'button';
      reauthBtn.addEventListener('click', () => {
        if (typeof reconnectGoogle === 'function') {
          reconnectGoogle();
        } else {
          openSettingsSheet(0);
        }
      });
      bannerActions.appendChild(reauthBtn);
      els.recordsStatusBanner.appendChild(bannerActions);
    } else if (view.pendingDeletesCount > 0) {
      els.recordsStatusBanner.hidden = false;
      els.recordsStatusBanner.textContent = `有 ${view.pendingDeletesCount} 筆刪除作業待同步至 Google Sheets。`;
    } else {
      els.recordsStatusBanner.hidden = true;
    }
  }

  function isSameQuickFilter(a, b) {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return a.kind === b.kind && a.value === b.value;
  }

  function applyQuickFilter(transactions) {
    const list = Array.isArray(transactions) ? transactions : [];
    const filter = state.ledgerQuickFilter;
    if (!filter || !filter.kind || !filter.value) return list;
    if (filter.kind === 'type') {
      return list.filter((tx) => tx.type === filter.value);
    }
    if (filter.kind === 'tag') {
      const targetTag = normalizeTagName(filter.value);
      return list.filter((tx) => getTransactionTags(tx).includes(targetTag));
    }
    if (filter.kind === 'payment') {
      return list.filter((tx) => String(tx?.paymentMethod || '') === filter.value);
    }
    return list;
  }

  function buildQuickFilterOptions(transactions) {
    const list = Array.isArray(transactions) ? transactions : [];
    const tagCounts = new Map();
    const payCounts = new Map();
    for (const tx of list) {
      for (const tag of getTransactionTags(tx)) {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      }
      const pm = String(tx?.paymentMethod || '').trim();
      if (pm) {
        payCounts.set(pm, (payCounts.get(pm) || 0) + 1);
      }
    }
    const untaggedCount = tagCounts.get('待分類') || 0;
    const options = [{ label: '全部', filter: null }];
    if (untaggedCount > 0) {
      options.push({
        label: `待分類 (${untaggedCount})`,
        filter: { kind: 'tag', value: '待分類' },
        isTriage: true,
      });
    }
    options.push(
      { label: '支出', filter: { kind: 'type', value: TX_TYPE.expense } },
      { label: '收入', filter: { kind: 'type', value: TX_TYPE.income } },
    );
    const topTags = Array.from(tagCounts.entries())
      .filter(([tag]) => tag !== '待分類')
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-Hant'))
      .slice(0, 3);
    for (const [tag] of topTags) {
      options.push({ label: tag, filter: { kind: 'tag', value: tag } });
    }
    const topPayments = Array.from(payCounts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-Hant'))
      .slice(0, 3);
    for (const [pm] of topPayments) {
      options.push({ label: pm, filter: { kind: 'payment', value: pm } });
    }
    return options;
  }

  function renderStoredValueStrip() {
    const stripEl =
      els.storedValueStrip ||
      (typeof document !== 'undefined' && typeof document.getElementById === 'function'
        ? document.getElementById('stored-value-strip')
        : null);
    if (!stripEl) return;
    const cards =
      typeof store.getAllStoredValueCardBalances === 'function'
        ? store.getAllStoredValueCardBalances()
        : [];
    stripEl.replaceChildren();
    if (cards.length === 0) {
      stripEl.hidden = true;
      return;
    }
    stripEl.hidden = false;
    const hideAll = Boolean(state.privacy?.hideExpense && state.privacy?.hideIncome);
    for (const card of cards) {
      const isFiltered =
        state.ledgerQuickFilter?.kind === 'payment' &&
        state.ledgerQuickFilter?.value === card.paymentMethod;
      const chip = createEl(
        'div',
        `sv-card-chip${card.isLow ? ' is-low' : ''}${isFiltered ? ' is-active' : ''}`,
      );
      const mainBtn = createEl('button', 'sv-card-main');
      mainBtn.type = 'button';
      mainBtn.setAttribute('aria-pressed', String(isFiltered));
      const balText = hideAll
        ? 'NT$ ••••'
        : `${card.balance < 0 ? '-' : ''}NT$ ${formatCurrency(Math.abs(card.balance))}`;
      mainBtn.append(
        createEl('span', 'sv-card-name', card.paymentMethod),
        createEl('span', 'sv-card-bal tabular', balText),
      );
      mainBtn.addEventListener('click', () => {
        state.ledgerQuickFilter = isFiltered
          ? null
          : { kind: 'payment', value: card.paymentMethod };
        triggerHaptic('selection');
        renderAll();
      });
      const addBtn = createEl('button', 'sv-card-topup-btn', '＋');
      addBtn.type = 'button';
      addBtn.setAttribute('aria-label', `儲值至 ${card.paymentMethod}`);
      addBtn.title = `儲值至 ${card.paymentMethod}`;
      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof openTopUpSheet === 'function') {
          openTopUpSheet(card.paymentMethod);
        }
      });
      chip.append(mainBtn, addBtn);
      stripEl.appendChild(chip);
    }
  }

  function renderQuickFilterBar(view) {
    renderStoredValueStrip();
    const list = Array.isArray(view?.transactions) ? view.transactions : [];
    if (list.length === 0) {
      state.ledgerQuickFilter = null;
      if (els.ledgerQuickFilterBar) {
        els.ledgerQuickFilterBar.replaceChildren();
        els.ledgerQuickFilterBar.hidden = true;
      }
      if (els.ledgerQuickFilterStatus) {
        els.ledgerQuickFilterStatus.replaceChildren();
        els.ledgerQuickFilterStatus.hidden = true;
      }
      return [];
    }
    const options = buildQuickFilterOptions(list);
    if (
      state.ledgerQuickFilter &&
      !options.some((opt) => isSameQuickFilter(opt.filter, state.ledgerQuickFilter))
    ) {
      state.ledgerQuickFilter = null;
    }
    const filtered = applyQuickFilter(list);
    if (els.ledgerQuickFilterBar) {
      els.ledgerQuickFilterBar.replaceChildren();
      els.ledgerQuickFilterBar.hidden = false;
      for (const opt of options) {
        const active = isSameQuickFilter(opt.filter, state.ledgerQuickFilter);
        const btn = createEl(
          'button',
          `ledger-filter-chip${active ? ' is-active' : ''}${
            opt.filter?.kind === 'tag' ? ' is-tag' : ''
          }${opt.isTriage ? ' is-triage' : ''}`,
          opt.label,
        );
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(active));
        btn.addEventListener('click', () => {
          triggerHaptic('selection');
          state.ledgerQuickFilter = active || !opt.filter ? null : opt.filter;
          if (state.batchMode) {
            const nextIds = new Set(applyQuickFilter(list).map((t) => t.id));
            for (const id of Array.from(state.batchSelectedIds)) {
              if (!nextIds.has(id)) state.batchSelectedIds.delete(id);
            }
          }
          renderAll();
        });
        els.ledgerQuickFilterBar.appendChild(btn);
      }
    }
    if (els.ledgerQuickFilterStatus) {
      els.ledgerQuickFilterStatus.replaceChildren();
      if (!state.ledgerQuickFilter) {
        els.ledgerQuickFilterStatus.hidden = true;
      } else {
        els.ledgerQuickFilterStatus.hidden = false;
        els.ledgerQuickFilterStatus.appendChild(
          createEl(
            'span',
            'ledger-filter-status-text tabular',
            `已篩選 ${filtered.length} 筆 · ${formatQuickFilterSubtotal(filtered)}`,
          ),
        );
        const actionsWrap = createEl('div', 'ledger-filter-status-actions');
        if (typeof onExportFilteredCsv === 'function') {
          const csvBtn = createEl('button', 'ledger-filter-action-btn', '匯出 CSV');
          csvBtn.type = 'button';
          csvBtn.disabled = filtered.length === 0;
          csvBtn.addEventListener('click', () => {
            onExportFilteredCsv({
              filenameBase: `${state.selectedMonth}-${state.ledgerQuickFilter.value}`,
              transactions: filtered,
              truncated: false,
            });
          });
          actionsWrap.appendChild(csvBtn);
        }
        const clearBtn = createEl('button', 'ledger-filter-action-btn is-clear', '清除');
        clearBtn.type = 'button';
        clearBtn.addEventListener('click', () => {
          triggerHaptic('selection');
          state.ledgerQuickFilter = null;
          renderAll();
        });
        actionsWrap.appendChild(clearBtn);
        els.ledgerQuickFilterStatus.appendChild(actionsWrap);
      }
    }
    return filtered;
  }

  function formatQuickFilterSubtotal(filteredList) {
    let exp = 0;
    let inc = 0;
    for (const tx of filteredList) {
      if (tx.type === TX_TYPE.income) inc += tx.amount;
      else exp += tx.amount;
    }
    const filter = state.ledgerQuickFilter;
    if (filter?.kind === 'type' && filter.value === TX_TYPE.income) {
      return formatIncomeAmount(inc);
    }
    if (filter?.kind === 'type' && filter.value === TX_TYPE.expense) {
      return formatExpenseAmount(exp);
    }
    if (inc === 0) return formatExpenseAmount(exp);
    if (exp === 0) return formatIncomeAmount(inc);
    return `支出 ${formatExpenseAmount(exp)}`;
  }

  function updateRecordsCountLabel(view = null, filteredList = null) {
    const txList = Array.isArray(view?.transactions) ? view.transactions : [];
    if (state.activeTab === 'analytics') {
      els.recordsCount.textContent =
        state.analyticsScope === 'year'
          ? '年度分析'
          : state.analyticsScope === 'custom'
          ? '區間分析'
          : '本月分析';
    } else if (state.activeTab === 'budget') {
      els.recordsCount.textContent = '預算管理';
    } else {
      els.recordsCount.textContent = `共 ${txList.length} 筆`;
    }
    if (els.ledgerBatchToggleBtn) {
      const visibleCount =
        state.activeTab !== 'ledger'
          ? 0
          : state.ledgerQuickFilter && Array.isArray(filteredList)
          ? filteredList.length
          : state.ledgerQuickFilter
          ? applyQuickFilter(txList).length
          : txList.length;
      const showBtn = state.activeTab === 'ledger' && visibleCount > 0 && !state.batchMode;
      els.ledgerBatchToggleBtn.hidden = !showBtn;
      els.ledgerBatchToggleBtn.textContent = '多選';
    }
  }

  function updateBatchActionBar() {
    if (!els.batchActionBar) return;
    const view = store.getMonthView(state.selectedMonth, state.activeLedger);
    const scopedTxs = applyQuickFilter(view.transactions);
    const totalIds = scopedTxs.map((t) => t.id);
    const selectedCount = totalIds.filter((id) => state.batchSelectedIds.has(id)).length;
    if (els.batchCountLabel) {
      els.batchCountLabel.textContent = `已選 ${selectedCount} 筆`;
    }
    if (els.batchSelectAllBtn) {
      const allSelected = totalIds.length > 0 && selectedCount === totalIds.length;
      els.batchSelectAllBtn.textContent = allSelected ? '取消全選' : '全選';
    }
    const meta = resolveBatchSelectionMeta(scopedTxs, state.batchSelectedIds);
    if (els.batchCategoryBtn) {
      els.batchCategoryBtn.disabled = meta.count === 0 || !meta.canChangeCategory;
    }
    if (els.batchLedgerBtn) {
      els.batchLedgerBtn.disabled = meta.count === 0;
    }
    if (els.batchDeleteBtn) {
      els.batchDeleteBtn.disabled = meta.count === 0;
    }
    if (els.ledgerBatchToggleBtn) {
      els.ledgerBatchToggleBtn.hidden =
        state.activeTab !== 'ledger' || totalIds.length === 0 || state.batchMode;
    }
  }

  function closeBatchPickerModal() {
    if (!els.batchPickerModal) return;
    els.batchPickerModal.hidden = true;
    state.batchPickerKind = null;
    state.batchPickerDraftValue = '';
    if (els.batchPickerApplyBtn) els.batchPickerApplyBtn.disabled = true;
  }

  function enterBatchMode(initialTxId = null) {
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    state.batchMode = true;
    state.batchSelectedIds = new Set(initialTxId ? [initialTxId] : []);
    if (els.bottomDock) els.bottomDock.classList.add('is-batch-mode');
    if (els.batchActionBar) els.batchActionBar.hidden = false;
    updateBatchActionBar();
    renderAll();
  }

  function exitBatchMode() {
    if (!state.batchMode && state.batchSelectedIds.size === 0) return;
    state.batchMode = false;
    state.batchSelectedIds.clear();
    closeBatchPickerModal();
    if (els.bottomDock) els.bottomDock.classList.remove('is-batch-mode');
    if (els.batchActionBar) els.batchActionBar.hidden = true;
    renderAll();
  }

  const lastRenderCacheByContainer = new WeakMap();

  function buildTxListSignature(
    groups,
    { isBatchMode, showLedgerBadge, hasJumpMonth, activeLedger, hideExpense, hideIncome, visualsKey },
  ) {
    const parts = [
      isBatchMode ? 'B1' : 'B0',
      showLedgerBadge ? 'L1' : 'L0',
      hasJumpMonth ? 'J1' : 'J0',
      hideExpense ? 'HE1' : 'HE0',
      hideIncome ? 'HI1' : 'HI0',
      activeLedger || '',
      visualsKey || '',
    ];
    for (const g of groups) {
      parts.push(`#${g.date}|${g.label}|${g.dayExpense}|${g.dayIncome}`);
      for (const tx of g.items) {
        parts.push(
          [
            tx.id,
            tx.type,
            tx.category,
            tx.subcategory || '',
            tx.merchant || '',
            tx.amount,
            tx.paymentMethod || '',
            tx.note || '',
            getTransactionTags(tx).join(','),
            tx.ledger || '',
          ].join('\u001f'),
        );
      }
    }
    return parts.join('\u001e');
  }

  function renderTxSkeleton(container, count = 4) {
    lastRenderCacheByContainer.delete(container);
    container.replaceChildren();
    const section = createEl('section', 'day-group tx-skeleton-group');
    section.setAttribute('aria-busy', 'true');
    section.setAttribute('aria-label', '正在載入雲端明細');

    const header = createEl('div', 'day-header tx-skeleton-header');
    header.append(
      createEl('span', 'tx-skeleton-bar is-date'),
      createEl('span', 'tx-skeleton-bar is-subtotal'),
    );
    section.appendChild(header);

    const card = createEl('div', 'tx-card-stack');
    for (let i = 0; i < count; i += 1) {
      const row = createEl('div', 'tx-skeleton-row');
      const avatar = createEl('span', 'tx-skeleton-avatar');
      const main = createEl('div', 'tx-skeleton-main');
      main.append(
        createEl('span', `tx-skeleton-bar is-title${i % 2 === 1 ? ' is-short' : ''}`),
        createEl('span', `tx-skeleton-bar is-sub${i % 2 === 0 ? ' is-short' : ''}`),
      );
      const amt = createEl('span', 'tx-skeleton-bar is-amt');
      row.append(avatar, main, amt);
      card.appendChild(row);
    }
    section.appendChild(card);
    container.appendChild(section);
  }

  function renderTxGroupList(
    container,
    transactions,
    emptyMessage,
    animateStagger = false,
    { showLedgerBadge = false, onJumpMonth = null, enableBatchSelect = false, loading = false } = {},
  ) {
    const groups = groupTransactionsByDate(transactions, formatLocalDate(new Date()));
    const isLoadingSkeleton =
      Boolean(loading) ||
      (container === els.txGroups &&
        Boolean(state.loadingMonth) &&
        state.loadingMonth === state.selectedMonth &&
        groups.length === 0);

    if (isLoadingSkeleton) {
      renderTxSkeleton(container, 4);
      return;
    }

    if (groups.length === 0) {
      lastRenderCacheByContainer.delete(container);
      container.replaceChildren();
      const card = createEl('div', 'inset-card');
      card.appendChild(createEl('div', 'empty-state', emptyMessage));
      container.appendChild(card);
      return;
    }

    const isBatchMode = Boolean(enableBatchSelect && state.batchMode);
    const categoryVisuals = store.getCatalogs().categoryVisuals;
    const sig = buildTxListSignature(groups, {
      isBatchMode,
      showLedgerBadge: Boolean(showLedgerBadge),
      hasJumpMonth: typeof onJumpMonth === 'function',
      activeLedger: state.activeLedger,
      hideExpense: Boolean(state.privacy?.hideExpense),
      hideIncome: Boolean(state.privacy?.hideIncome),
      visualsKey: categoryVisuals ? JSON.stringify(categoryVisuals) : '',
    });
    const cached = lastRenderCacheByContainer.get(container);
    const canPatchInPlace =
      Boolean(cached) &&
      cached.sig === sig &&
      !animateStagger &&
      !state.lastAddedTxId &&
      (container.children?.length || container.childNodes?.length || 0) > 0;

    if (canPatchInPlace) {
      let allMatched = true;
      for (const group of groups) {
        for (const tx of group.items) {
          const entry = cached.rowsById.get(tx.id);
          if (!entry) {
            allMatched = false;
            break;
          }
          if (entry.syncStatus !== tx.syncStatus) {
            if (entry.syncTagEl) {
              if (typeof entry.syncTagEl.remove === 'function') {
                entry.syncTagEl.remove();
              } else if (entry.syncTagEl.parentNode) {
                entry.syncTagEl.parentNode.removeChild(entry.syncTagEl);
              }
            }
            const tagMeta = getTransactionSyncBadge(tx.syncStatus);
            if (tagMeta) {
              const tag = createEl('span', `tx-sync-tag${tagMeta.cls}`);
              tag.appendChild(createEl('span', 'tx-sync-dot'));
              tag.appendChild(document.createTextNode(tagMeta.label));
              entry.rightEl.appendChild(tag);
              entry.syncTagEl = tag;
            } else {
              entry.syncTagEl = null;
            }
            entry.syncStatus = tx.syncStatus;
          }
          if (isBatchMode) {
            const checked = state.batchSelectedIds.has(tx.id);
            entry.fgEl.classList.toggle('is-batch-selected', checked);
            if (entry.checkEl) entry.checkEl.classList.toggle('is-checked', checked);
          }
        }
        if (!allMatched) break;
      }
      if (allMatched) return;
    }

    container.replaceChildren();
    const rowsById = new Map();
    const frag =
      typeof document.createDocumentFragment === 'function' ? document.createDocumentFragment() : null;

    groups.forEach((group, groupIndex) => {
      const section = createEl('section', `day-group${animateStagger ? ' is-entering' : ''}`);
      if (animateStagger) {
        section.style.setProperty('--stagger', String(Math.min(groupIndex, 5)));
      }
      const header = createEl('div', 'day-header');
      if (typeof onJumpMonth === 'function' && /^\d{4}-\d{2}-\d{2}$/.test(group.date || '')) {
        const targetMonth = group.date.slice(0, 7);
        const monthNum = Number(targetMonth.slice(5, 7));
        const leftWrap = createEl('span', 'day-header-left');
        leftWrap.appendChild(createEl('span', 'day-header-date', group.label));
        const jumpBtn = createEl('button', 'day-jump-month-btn', `跳至 ${monthNum}月 ↗`);
        jumpBtn.type = 'button';
        jumpBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          onJumpMonth(targetMonth);
        });
        leftWrap.appendChild(jumpBtn);
        header.appendChild(leftWrap);
      } else {
        header.appendChild(createEl('span', '', group.label));
      }
      const hasExpense = group.items.some((tx) => tx.type === TX_TYPE.expense);
      const hasIncome = group.items.some((tx) => tx.type === TX_TYPE.income);
      const rightParts = [];
      if (group.dayExpense > 0 || (hasExpense && !hasIncome)) {
        rightParts.push(`支出 ${formatExpenseAmount(group.dayExpense)}`);
      }
      if (group.dayIncome > 0 || (hasIncome && !hasExpense)) {
        rightParts.push(`收入 ${formatIncomeAmount(group.dayIncome)}`);
      }
      if (rightParts.length === 0) {
        if (hasExpense) rightParts.push(`支出 ${formatExpenseAmount(0)}`);
        if (hasIncome) rightParts.push(`收入 ${formatIncomeAmount(0)}`);
      }
      header.appendChild(createEl('span', 'tabular', rightParts.join(' · ')));
      section.appendChild(header);

      const card = createEl('div', 'tx-card-stack');
      let dupContentTpl = null;
      let delContentTpl = null;
      if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
        dupContentTpl = document.createElement('template');
        dupContentTpl.innerHTML =
          '<span class="tx-swipe-circle" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></span><span class="tx-swipe-label">複製</span>';
        delContentTpl = document.createElement('template');
        delContentTpl.innerHTML =
          '<span class="tx-swipe-circle" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></span><span class="tx-swipe-label">刪除</span>';
      }
      for (const tx of group.items) {
        const wrap = createEl('div', 'tx-swipe-wrap');
        const swipeActions = createEl('div', 'tx-swipe-actions');

        const dupBtn = createEl('button', 'tx-swipe-btn is-duplicate');
        dupBtn.type = 'button';
        dupBtn.setAttribute(
          'aria-label',
          `複製 ${tx.merchant || tx.category} ${formatTxRawAmount(tx.type, tx.amount)}`,
        );
        if (dupContentTpl && dupContentTpl.content) {
          dupBtn.appendChild(dupContentTpl.content.cloneNode(true));
        } else {
          dupBtn.innerHTML =
            '<span class="tx-swipe-circle" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></span><span class="tx-swipe-label">複製</span>';
        }
        dupBtn.addEventListener('click', () => {
          closeAllOpenSwipeRows();
          openDuplicateSheet(tx);
        });

        const delBtn = createEl('button', 'tx-swipe-btn is-delete');
        delBtn.type = 'button';
        delBtn.setAttribute(
          'aria-label',
          `刪除 ${tx.merchant || tx.category} ${formatTxRawAmount(tx.type, tx.amount)}`,
        );
        if (delContentTpl && delContentTpl.content) {
          delBtn.appendChild(delContentTpl.content.cloneNode(true));
        } else {
          delBtn.innerHTML =
            '<span class="tx-swipe-circle" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></span><span class="tx-swipe-label">刪除</span>';
        }
        delBtn.addEventListener('click', () =>
          void confirmAndDeleteTransaction(tx, { fromSwipeRow: true }),
        );
        swipeActions.append(dupBtn, delBtn);

        const isBatchRow = enableBatchSelect && state.batchMode;
        const isBatchSelected = isBatchRow && state.batchSelectedIds.has(tx.id);
        const isJustAdded = Boolean(state.lastAddedTxId && tx.id === state.lastAddedTxId);
        if (isJustAdded) state.lastAddedTxId = null;
        const fg = createEl(
          'div',
          `tx-row-fg${isBatchSelected ? ' is-batch-selected' : ''}${isJustAdded ? ' is-just-added' : ''}`,
        );
        fg.dataset.txId = tx.id;
        let checkEl = null;
        if (isBatchRow) {
          checkEl = createEl('span', `tx-batch-check${isBatchSelected ? ' is-checked' : ''}`);
          checkEl.setAttribute('aria-hidden', 'true');
          fg.appendChild(checkEl);
        }
        const isTopup = tx.type === TX_TYPE.topup;
        if (isTopup) {
          const topupBadge = createEl('span', 'tx-topup-badge', '儲');
          topupBadge.setAttribute('aria-hidden', 'true');
          fg.appendChild(topupBadge);
        } else {
          fg.appendChild(createCategoryBadgeEl(tx.category, 36, 10, categoryVisuals));
        }

        const main = createEl('div', 'tx-main');
        const titleLine = createEl('div', 'tx-title-line');
        const catDisplay = tx.subcategory ? `${tx.category} · ${tx.subcategory}` : tx.category;
        if (isTopup) {
          titleLine.appendChild(
            createEl('span', 'tx-merchant', `${tx.category || '轉帳'} → ${tx.paymentMethod}`),
          );
          titleLine.appendChild(createEl('span', 'tx-topup-chip', '儲值'));
        } else if (tx.merchant) {
          titleLine.appendChild(createEl('span', 'tx-merchant', tx.merchant));
          titleLine.appendChild(createEl('span', 'tx-cat-chip', catDisplay));
          titleLine.appendChild(createEl('span', 'tx-pay-chip', tx.paymentMethod));
        } else {
          titleLine.appendChild(createEl('span', 'tx-merchant', catDisplay));
          titleLine.appendChild(createEl('span', 'tx-pay-chip', tx.paymentMethod));
        }
        if (
          (showLedgerBadge || state.activeLedger === MASTER_LEDGER_NAME) &&
          tx.ledger &&
          tx.ledger !== MASTER_LEDGER_NAME
        ) {
          titleLine.appendChild(createEl('span', 'tx-ledger-chip', tx.ledger));
        }
        main.appendChild(titleLine);
        const cleanNote = tx.note ? stripNoteTags(tx.note) : '';
        const tags = getTransactionTags(tx);
        if (cleanNote) {
          main.appendChild(createEl('span', 'tx-note', cleanNote));
        }
        if (tags.length > 0) {
          const tagRow = createEl('div', 'tx-tag-row');
          for (const tag of tags.slice(0, 4)) {
            tagRow.appendChild(createEl('span', 'tx-tag-chip', tag));
          }
          main.appendChild(tagRow);
        }
        fg.appendChild(main);

        const right = createEl('div', 'tx-right');
        const isInc = tx.type === TX_TYPE.income;
        const amt = createEl(
          'span',
          `tx-amt tabular${isTopup ? ' is-topup' : isInc ? ' is-income' : ''}`,
          formatTxSignedAmount(tx),
        );
        right.appendChild(amt);
        const tagMeta = getTransactionSyncBadge(tx.syncStatus);
        let syncTagEl = null;
        if (tagMeta) {
          const tag = createEl('span', `tx-sync-tag${tagMeta.cls}`);
          tag.appendChild(createEl('span', 'tx-sync-dot'));
          tag.appendChild(document.createTextNode(tagMeta.label));
          right.appendChild(tag);
          syncTagEl = tag;
        }
        fg.appendChild(right);
        rowsById.set(tx.id, {
          fgEl: fg,
          rightEl: right,
          checkEl,
          syncTagEl,
          syncStatus: tx.syncStatus,
        });

        fg.addEventListener('click', () => {
          if (fg.dataset.justLongPressed) {
            delete fg.dataset.justLongPressed;
            return;
          }
          if (isBatchRow) {
            triggerHaptic('selection');
            if (state.batchSelectedIds.has(tx.id)) {
              state.batchSelectedIds.delete(tx.id);
            } else {
              state.batchSelectedIds.add(tx.id);
            }
            const checked = state.batchSelectedIds.has(tx.id);
            fg.classList.toggle('is-batch-selected', checked);
            const checkEl = fg.querySelector('.tx-batch-check');
            if (checkEl) checkEl.classList.toggle('is-checked', checked);
            updateBatchActionBar();
            return;
          }
          if (fg.dataset.justSwiped) return;
          if (wrap.classList.contains('is-open')) {
            closeAllOpenSwipeRows();
            return;
          }
          openEditSheet(tx);
        });
        if (!isBatchRow) {
          bindSwipeRow(wrap, fg);
          if (enableBatchSelect) {
            let lpTimer = null;
            let lpStartX = 0;
            let lpStartY = 0;
            const cancelLp = () => {
              if (lpTimer) {
                window.clearTimeout(lpTimer);
                lpTimer = null;
              }
            };
            fg.addEventListener('pointerdown', (e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              lpStartX = e.clientX;
              lpStartY = e.clientY;
              cancelLp();
              lpTimer = window.setTimeout(() => {
                lpTimer = null;
                if (wrap.classList.contains('is-open')) return;
                fg.dataset.justLongPressed = '1';
                triggerHaptic('selection');
                enterBatchMode(tx.id);
              }, 450);
            });
            fg.addEventListener('pointermove', (e) => {
              if (!lpTimer) return;
              if (Math.hypot(e.clientX - lpStartX, e.clientY - lpStartY) > 10) {
                cancelLp();
              }
            });
            fg.addEventListener('pointerup', cancelLp);
            fg.addEventListener('pointercancel', cancelLp);
            fg.addEventListener('pointerleave', cancelLp);
          }
        }

        wrap.append(swipeActions, fg);
        card.appendChild(wrap);
      }
      section.appendChild(card);
      if (frag) frag.appendChild(section);
      else container.appendChild(section);
    });
    if (frag) container.replaceChildren(frag);
    lastRenderCacheByContainer.set(container, { sig, rowsById });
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
          state.ledgerBudgetExpanded = false;
          state.ledgerQuickFilter = null;
          exitBatchMode();
          resetAnalyticsSelections();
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

  function renderLedgerPaceBadge(view) {
    if (!els.ledgerPaceBadge) return;
    if (state.privacy.hideExpense) {
      els.ledgerPaceBadge.hidden = true;
      return;
    }
    const prevMonth = shiftYearMonth(state.selectedMonth, -1);
    const prevView = store.getMonthView(prevMonth, state.activeLedger);
    const cmp = computeLedgerPeriodComparison({
      selectedMonth: state.selectedMonth,
      currentTransactions: view.transactions,
      prevTransactions: prevView.transactions,
      todayIso: formatLocalDate(new Date()),
    });
    if (cmp.hasComparison) {
      els.ledgerPaceBadge.hidden = false;
      els.ledgerPaceBadge.textContent = cmp.label;
      els.ledgerPaceBadge.className = `ledger-pace-badge tabular is-${cmp.trend}`;
    } else {
      els.ledgerPaceBadge.hidden = true;
    }
  }

  function openBatchPickerModal(kind, uniformType = TX_TYPE.expense) {
    if (!els.batchPickerModal || !els.batchPickerList) return;
    state.batchPickerKind = kind;
    state.batchPickerDraftValue = '';
    if (els.batchPickerApplyBtn) els.batchPickerApplyBtn.disabled = true;
    const catalogs = store.getCatalogs();
    els.batchPickerList.replaceChildren();
    const selectDraft = (val, btnEl) => {
      state.batchPickerDraftValue = val;
      for (const el of els.batchPickerList.querySelectorAll('.batch-picker-item')) {
        el.classList.toggle('is-selected', el === btnEl);
      }
      if (els.batchPickerApplyBtn) els.batchPickerApplyBtn.disabled = false;
      triggerHaptic('selection');
    };
    if (kind === 'category') {
      if (els.batchPickerTitle) {
        els.batchPickerTitle.textContent =
          uniformType === TX_TYPE.income ? '批次變更收入分類' : '批次變更支出分類';
      }
      const list =
        uniformType === TX_TYPE.income ? catalogs.incomeCategories : catalogs.expenseCategories;
      for (const cat of list) {
        const btn = createEl('button', 'batch-picker-item');
        btn.type = 'button';
        btn.appendChild(createCategoryBadgeEl(cat, 26, 7, catalogs.categoryVisuals));
        btn.appendChild(createEl('span', '', cat));
        btn.addEventListener('click', () => selectDraft(cat, btn));
        els.batchPickerList.appendChild(btn);
      }
    } else if (kind === 'ledger') {
      if (els.batchPickerTitle) els.batchPickerTitle.textContent = '批次移動至帳本';
      for (const ledgerName of catalogs.ledgers) {
        const btn = createEl('button', 'batch-picker-item');
        btn.type = 'button';
        btn.appendChild(createEl('span', '', ledgerName));
        btn.addEventListener('click', () => selectDraft(ledgerName, btn));
        els.batchPickerList.appendChild(btn);
      }
    }
    els.batchPickerModal.hidden = false;
  }

  function bindBatchEvents() {
    if (els.ledgerBatchToggleBtn) {
      els.ledgerBatchToggleBtn.addEventListener('click', () => {
        triggerHaptic('selection');
        if (state.batchMode) {
          exitBatchMode();
        } else {
          enterBatchMode();
        }
      });
    }

    if (els.batchDoneBtn) {
      els.batchDoneBtn.addEventListener('click', () => {
        triggerHaptic('selection');
        exitBatchMode();
      });
    }

    if (els.batchSelectAllBtn) {
      els.batchSelectAllBtn.addEventListener('click', () => {
        const view = store.getMonthView(state.selectedMonth, state.activeLedger);
        const scopedTxs = applyQuickFilter(view.transactions);
        const ids = scopedTxs.map((t) => t.id);
        const allSelected = ids.length > 0 && ids.every((id) => state.batchSelectedIds.has(id));
        state.batchSelectedIds = allSelected ? new Set() : new Set(ids);
        triggerHaptic('selection');
        updateBatchActionBar();
        if (els.txGroups) {
          renderTxGroupList(els.txGroups, scopedTxs, '', false, { enableBatchSelect: true });
        } else {
          renderAll();
        }
      });
    }

    if (els.batchPickerApplyBtn) {
      els.batchPickerApplyBtn.addEventListener('click', () => {
        const kind = state.batchPickerKind;
        const targetVal = state.batchPickerDraftValue;
        if (!kind || !targetVal) return;
        const view = store.getMonthView(state.selectedMonth, state.activeLedger);
        const meta = resolveBatchSelectionMeta(
          applyQuickFilter(view.transactions),
          state.batchSelectedIds,
        );
        if (meta.count === 0) {
          closeBatchPickerModal();
          return;
        }
        let cleanedUntaggedCount = 0;
        const editEntries = meta.items.map((tx) => {
          let nextNote = tx.note || '';
          let nextTags = parseTagsField(tx.tags);
          let removedUntagged = false;
          if (kind === 'category') {
            if (nextTags.includes('待分類')) {
              nextTags = nextTags.filter((t) => t !== '待分類');
              removedUntagged = true;
            }
            if (extractNoteTags(nextNote).includes('#待分類')) {
              nextNote = replaceNoteTag(nextNote, '#待分類', '');
              removedUntagged = true;
            }
            if (removedUntagged) cleanedUntaggedCount += 1;
          }
          return {
            id: tx.id,
            remoteTx: tx.syncStatus === SYNC_STATUS.synced ? tx : null,
            fields: {
              date: tx.date,
              type: tx.type,
              merchant: tx.merchant || '',
              category: kind === 'category' ? targetVal : tx.category,
              amount: tx.amount,
              paymentMethod: tx.paymentMethod,
              note: nextNote,
              tags: nextTags,
              ledger:
                kind === 'ledger'
                  ? targetVal
                  : tx.ledger
                  ? normalizeLedgerName(tx.ledger)
                  : state.activeLedger,
            },
          };
        });
        store.queueBatchEdits(editEntries);
        closeBatchPickerModal();
        exitBatchMode();
        triggerHaptic('success');
        showToast(
          kind === 'category'
            ? cleanedUntaggedCount > 0
              ? `已將 ${meta.count} 筆分類改為「${targetVal}」並移除「待分類」`
              : `已將 ${meta.count} 筆分類改為「${targetVal}」`
            : `已將 ${meta.count} 筆移至「${targetVal}」`,
        );
        void runBackgroundSync();
      });
    }

    if (els.batchPickerCancelBtn) {
      els.batchPickerCancelBtn.addEventListener('click', closeBatchPickerModal);
    }
    if (els.batchPickerModal) {
      els.batchPickerModal.addEventListener('click', (e) => {
        if (e.target === els.batchPickerModal) closeBatchPickerModal();
      });
    }

    if (els.batchCategoryBtn) {
      els.batchCategoryBtn.addEventListener('click', () => {
        const view = store.getMonthView(state.selectedMonth, state.activeLedger);
        const meta = resolveBatchSelectionMeta(view.transactions, state.batchSelectedIds);
        if (meta.count === 0) {
          showToast('請先勾選紀錄');
          return;
        }
        if (!meta.canChangeCategory) {
          showToast('請僅勾選同類型（全支出或全收入）再批次改分類');
          return;
        }
        openBatchPickerModal('category', meta.uniformType);
      });
    }

    if (els.batchLedgerBtn) {
      els.batchLedgerBtn.addEventListener('click', () => {
        const view = store.getMonthView(state.selectedMonth, state.activeLedger);
        const meta = resolveBatchSelectionMeta(view.transactions, state.batchSelectedIds);
        if (meta.count === 0) {
          showToast('請先勾選紀錄');
          return;
        }
        openBatchPickerModal('ledger');
      });
    }

    if (els.batchDeleteBtn) {
      els.batchDeleteBtn.addEventListener('click', async () => {
        const view = store.getMonthView(state.selectedMonth, state.activeLedger);
        const meta = resolveBatchSelectionMeta(
          applyQuickFilter(view.transactions),
          state.batchSelectedIds,
        );
        if (meta.count === 0) {
          showToast('請先勾選紀錄');
          return;
        }
        const confirmed = await openConfirmDialog({
          title: '批次刪除紀錄？',
          message: `確定刪除已選的 ${meta.count} 筆紀錄嗎？`,
          confirmLabel: '刪除',
          danger: true,
        });
        if (!confirmed) return;
        flushPendingDeleteNow();
        const holdUntil = Date.now() + 4500;
        const cloudRowsById = new Map();
        if (Array.isArray(state.searchCloudRows)) {
          for (const r of state.searchCloudRows) {
            if (r && r.id) cloudRowsById.set(r.id, r);
          }
        }
        const deleteEntries = meta.items.map((tx) => ({
          id: tx.id,
          remoteTx: tx.syncStatus === SYNC_STATUS.synced ? tx : null,
        }));
        const batchRes = store.queueBatchDeletes(deleteEntries, { holdUntil });
        const undoRecords = [];
        const removedCloudIds = new Set();
        let shouldSync = false;
        for (const res of batchRes.results) {
          if (res.coalesced === 'noop') continue;
          if (res.coalesced !== 'discarded' || String(res.id).startsWith('rec_')) {
            shouldSync = true;
          }
          const removedCloudRow = cloudRowsById.get(res.id) || null;
          if (removedCloudRow) removedCloudIds.add(res.id);
          undoRecords.push({
            id: res.id,
            prevQueueItem: res.prevQueueItem || null,
            removedCloudRow,
          });
        }
        if (removedCloudIds.size > 0 && Array.isArray(state.searchCloudRows)) {
          state.searchCloudRows = state.searchCloudRows.filter((r) => !removedCloudIds.has(r.id));
        }
        if (undoRecords.length === 0) return;
        exitBatchMode();
        triggerHaptic('warning');
        const queuedIds = undoRecords.map((rec) => rec.id);
        const flushTimer = window.setTimeout(() => {
          state.pendingDeleteFlush = null;
          if (typeof store.releaseQueueHold === 'function') {
            store.releaseQueueHold(queuedIds);
          }
          if (shouldSync) void runBackgroundSync();
        }, 4000);
        state.pendingDeleteFlush = { ids: queuedIds, timer: flushTimer, shouldSync };
        showToast(`已刪除 ${undoRecords.length} 筆紀錄`, () => {
          window.clearTimeout(flushTimer);
          state.pendingDeleteFlush = null;
          const restoredCloudRows = [];
          for (const rec of undoRecords) {
            if (rec.removedCloudRow) restoredCloudRows.push(rec.removedCloudRow);
            if (rec.prevQueueItem) {
              store.restoreQueueItem(rec.prevQueueItem);
            } else {
              store.discardQueueItem(rec.id);
            }
          }
          if (restoredCloudRows.length > 0 && Array.isArray(state.searchCloudRows)) {
            state.searchCloudRows = [...state.searchCloudRows, ...restoredCloudRows];
          }
          renderAll();
        });
      });
    }
  }

  return {
    renderPrivacyButtons,
    renderStatusBanner,
    applyQuickFilter,
    renderQuickFilterBar,
    renderTxGroupList,
    updateRecordsCountLabel,
    renderLedgerPopover,
    renderLedgerPaceBadge,
    updateBatchActionBar,
    closeBatchPickerModal,
    enterBatchMode,
    exitBatchMode,
    openBatchPickerModal,
    bindBatchEvents,
  };
}
