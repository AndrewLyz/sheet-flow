/**
 * SheetFlow — 視圖層：全域搜尋（本機即時篩選 + 雲端合併與跳轉月份）
 */

import { TX_TYPE, MASTER_LEDGER_NAME } from '../domain.js';
import { extractSingleFilterTag } from '../tags-and-templates.js';

export function createSearchView({ store, syncEngine, state, els, helpers, actions }) {
  const {
    createEl,
    formatExpenseAmount,
    formatIncomeAmount,
    renderTxGroupList,
  } = helpers;
  const {
    closeAllOpenSwipeRows,
    closeLedgerPopover,
    setStageDepth,
    changeMonth,
    goToPage,
    renderAll,
    onCopyFilteredList,
    onExportFilteredCsv,
    onOpenTagSettle,
  } = actions;
  let activeSearchAbort = null;

  function abortActiveCloudSearch() {
    if (activeSearchAbort) {
      activeSearchAbort.abort();
      activeSearchAbort = null;
    }
  }

  function syncSearchUi() {
    if (els.searchTypeSeg) {
      const idx = Math.max(0, ['all', TX_TYPE.expense, TX_TYPE.income].indexOf(state.searchType));
      els.searchTypeSeg.dataset.index = String(idx);
      for (const btn of els.searchTypeBtns) {
        const active = btn.dataset.searchType === state.searchType;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      }
    }
    if (els.searchLedgerToggleBtn) {
      const isAll = state.searchLedgerScope === 'all' || state.activeLedger === MASTER_LEDGER_NAME;
      const lockedMaster = state.activeLedger === MASTER_LEDGER_NAME;
      els.searchLedgerToggleBtn.disabled = lockedMaster;
      els.searchLedgerToggleBtn.classList.toggle('is-all-ledgers', !lockedMaster && state.searchLedgerScope === 'all');
      els.searchLedgerToggleBtn.setAttribute('aria-pressed', String(!lockedMaster && state.searchLedgerScope === 'all'));
      els.searchLedgerToggleBtn.textContent = lockedMaster
        ? `帳本：${MASTER_LEDGER_NAME}`
        : state.searchLedgerScope === 'all'
        ? '範圍：全部帳本'
        : `帳本：${state.activeLedger}`;
      if (!isAll) {
        els.searchLedgerToggleBtn.title = '點擊切換至全部帳本';
      }
    }
    if (els.searchClearBtn) {
      els.searchClearBtn.hidden = !String(state.searchQuery || '').trim();
    }
  }

  function renderSearchQuickChips() {
    if (els.searchTagSection && els.searchTagChips) {
      els.searchTagChips.replaceChildren();
      const tagSummary = store.getAllNoteTagsSummary().slice(0, 10);
      if (tagSummary.length === 0) {
        els.searchTagSection.hidden = true;
      } else {
        els.searchTagSection.hidden = false;
        for (const item of tagSummary) {
          const btn = createEl('button', 'tag-quick-chip', `${item.tag} (${item.count})`);
          btn.type = 'button';
          btn.addEventListener('click', () => {
            setSearchQuery(item.tag, { focus: true });
          });
          els.searchTagChips.appendChild(btn);
        }
      }
    }
    if (!els.searchQuickChips) return;
    els.searchQuickChips.replaceChildren();
    const suggestions = store.getMerchantSuggestions(12);
    if (suggestions.length === 0) {
      els.searchQuickChips.appendChild(
        createEl('span', 'merchant-chip-hint', '目前尚無常用店家紀錄，可直接輸入關鍵字搜尋'),
      );
      return;
    }
    for (const name of suggestions) {
      const btn = createEl('button', 'merchant-chip', name);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        setSearchQuery(name, { focus: true });
      });
      els.searchQuickChips.appendChild(btn);
    }
  }

  function updateSearchCloudBadge(hasCloudRows) {
    if (!els.searchCloudStatus) return;
    els.searchCloudStatus.classList.remove('is-loading', 'is-cloud', 'is-warn');
    els.searchCloudStatus.hidden = false;
    switch (state.searchCloudStatus) {
      case 'loading':
        els.searchCloudStatus.classList.add('is-loading');
        els.searchCloudStatus.textContent = '搜尋雲端中…';
        break;
      case 'cloud':
        els.searchCloudStatus.classList.add('is-cloud');
        els.searchCloudStatus.textContent = state.searchCloudTruncated ? '雲端前 200 筆＋本機' : '已合併雲端';
        break;
      case 'offline':
        els.searchCloudStatus.textContent = '離線 · 僅本機';
        break;
      case 'unconfigured':
        els.searchCloudStatus.textContent = '未連線 · 僅本機';
        break;
      case 'outdated':
        els.searchCloudStatus.classList.add('is-warn');
        els.searchCloudStatus.textContent = 'GAS 需更新 · 僅本機';
        break;
      case 'error':
        els.searchCloudStatus.classList.add('is-warn');
        els.searchCloudStatus.textContent = hasCloudRows ? '雲端部分完成' : '雲端失敗 · 僅本機';
        break;
      default:
        els.searchCloudStatus.hidden = true;
        break;
    }
  }

  function renderSearchResults() {
    if (!els.searchResultsList) return;
    syncSearchUi();
    const trimmed = String(state.searchQuery || '').trim();
    if (!trimmed) {
      if (els.searchQuickSection) els.searchQuickSection.hidden = false;
      if (els.searchSummaryBar) els.searchSummaryBar.hidden = true;
      renderSearchQuickChips();
      els.searchResultsList.replaceChildren();
      const emptyCard = createEl('div', 'inset-card');
      emptyCard.appendChild(
        createEl('div', 'empty-state', '輸入店家、備註、分類、帳本或金額，即時搜尋本機與雲端紀錄'),
      );
      els.searchResultsList.appendChild(emptyCard);
      return;
    }

    if (els.searchQuickSection) els.searchQuickSection.hidden = true;
    const ledgerTarget =
      state.searchLedgerScope === 'all' || state.activeLedger === MASTER_LEDGER_NAME
        ? MASTER_LEDGER_NAME
        : state.activeLedger;
    const hasMatchingCloud = Boolean(
      state.searchCloudRows && state.searchCloudQuery === trimmed,
    );
    const result = hasMatchingCloud
      ? store.mergeCloudSearchResults(state.searchCloudRows, {
          query: trimmed,
          txType: state.searchType,
          ledger: ledgerTarget,
        })
      : store.searchLocalTransactions({
          query: trimmed,
          txType: state.searchType,
          ledger: ledgerTarget,
        });

    if (els.searchSummaryBar && els.searchSummaryText) {
      els.searchSummaryBar.hidden = false;
      const parts = [`符合 ${result.count} 筆`];
      if (result.totalExpense > 0 || state.searchType === TX_TYPE.expense) {
        parts.push(`支出 ${formatExpenseAmount(result.totalExpense)}`);
      }
      if (result.totalIncome > 0 || state.searchType === TX_TYPE.income) {
        parts.push(`收入 ${formatIncomeAmount(result.totalIncome)}`);
      }
      els.searchSummaryText.textContent = parts.join(' · ');
      updateSearchCloudBadge(hasMatchingCloud);
    }

    if (els.searchSummaryActions) {
      els.searchSummaryActions.replaceChildren();
      const hasRows = result.transactions.length > 0;
      const singleTag = extractSingleFilterTag(trimmed);
      const canSettle = Boolean(hasRows && singleTag && typeof onOpenTagSettle === 'function');
      const canCopy = Boolean(hasRows && typeof onCopyFilteredList === 'function');
      const canCsv = Boolean(hasRows && typeof onExportFilteredCsv === 'function');
      if (!canSettle && !canCopy && !canCsv) {
        els.searchSummaryActions.hidden = true;
      } else {
        els.searchSummaryActions.hidden = false;
        const shareTitle = `搜尋：${trimmed}`;
        if (canSettle) {
          const settleBtn = createEl('button', 'search-action-btn is-settle', '結清／換標籤');
          settleBtn.type = 'button';
          settleBtn.addEventListener('click', () => {
            onOpenTagSettle({
              sourceTag: singleTag,
              transactions: result.transactions,
              source: 'search',
              truncated: Boolean(state.searchCloudTruncated),
            });
          });
          els.searchSummaryActions.appendChild(settleBtn);
        }
        if (canCopy) {
          const copyBtn = createEl('button', 'search-action-btn', '複製清單');
          copyBtn.type = 'button';
          copyBtn.addEventListener('click', () => {
            void onCopyFilteredList({
              title: shareTitle,
              transactions: result.transactions,
              truncated: Boolean(state.searchCloudTruncated),
            });
          });
          els.searchSummaryActions.appendChild(copyBtn);
        }
        if (canCsv) {
          const csvBtn = createEl('button', 'search-action-btn', '匯出 CSV');
          csvBtn.type = 'button';
          csvBtn.addEventListener('click', () => {
            void onExportFilteredCsv({
              filenameBase: shareTitle,
              transactions: result.transactions,
              truncated: Boolean(state.searchCloudTruncated),
            });
          });
          els.searchSummaryActions.appendChild(csvBtn);
        }
      }
    }

    renderTxGroupList(
      els.searchResultsList,
      result.transactions,
      `找不到符合「${trimmed}」的紀錄`,
      false,
      {
        showLedgerBadge: ledgerTarget === MASTER_LEDGER_NAME,
        onJumpMonth(targetMonth) {
          closeSearchSheet();
          goToPage(0, { animate: false });
          if (state.selectedMonth !== targetMonth) {
            changeMonth(targetMonth);
          } else {
            renderAll();
          }
        },
      },
    );
  }

  function setSearchQuery(nextQuery, { focus = false } = {}) {
    state.searchQuery = String(nextQuery || '');
    if (els.searchInput && els.searchInput.value !== state.searchQuery) {
      els.searchInput.value = state.searchQuery;
    }
    const trimmed = state.searchQuery.trim();
    if (!trimmed) {
      window.clearTimeout(state.searchDebounceTimer);
      abortActiveCloudSearch();
      state.searchRequestSeq += 1;
      state.searchCloudRows = null;
      state.searchCloudQuery = '';
      state.searchCloudStatus = 'idle';
      state.searchCloudTruncated = false;
      renderSearchResults();
      if (focus && els.searchInput) els.searchInput.focus({ preventScroll: true });
      return;
    }

    if (state.searchCloudQuery !== trimmed) {
      state.searchCloudRows = null;
      state.searchCloudTruncated = false;
    }
    scheduleCloudSearch(trimmed, { render: false });
    renderSearchResults();
    if (focus && els.searchInput) els.searchInput.focus({ preventScroll: true });
  }

  function scheduleCloudSearch(trimmedQuery, { render = true } = {}) {
    window.clearTimeout(state.searchDebounceTimer);
    abortActiveCloudSearch();
    if (!trimmedQuery) return;
    if (!navigator.onLine) {
      state.searchCloudStatus = 'offline';
      if (render) renderSearchResults();
      return;
    }
    if (!store.hasValidConfig()) {
      state.searchCloudStatus = 'unconfigured';
      if (render) renderSearchResults();
      return;
    }

    const reqSeq = ++state.searchRequestSeq;
    state.searchCloudStatus = 'loading';
    if (render) renderSearchResults();

    state.searchDebounceTimer = window.setTimeout(async () => {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      activeSearchAbort = controller;
      const res = await syncEngine.searchCloud({
        query: trimmedQuery,
        limit: 200,
        signal: controller ? controller.signal : null,
      });
      if (activeSearchAbort === controller) {
        activeSearchAbort = null;
      }
      if (res.aborted) return;
      if (reqSeq !== state.searchRequestSeq) return;
      if (!els.searchModal || els.searchModal.hidden) return;
      if (String(state.searchQuery || '').trim() !== trimmedQuery) return;

      if (res.ok) {
        state.searchCloudRows = res.transactions;
        state.searchCloudQuery = trimmedQuery;
        state.searchCloudTruncated = Boolean(res.truncated);
        state.searchCloudStatus = 'cloud';
      } else if (res.offline) {
        state.searchCloudStatus = 'offline';
      } else if (res.unconfigured) {
        state.searchCloudStatus = 'unconfigured';
      } else if (res.error === 'OUTDATED_GAS') {
        state.searchCloudStatus = 'outdated';
      } else {
        state.searchCloudStatus = 'error';
      }
      renderSearchResults();
    }, 320);
  }

  function openSearchSheet() {
    if (!els.searchModal) return;
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    state.searchLedgerScope = state.activeLedger === MASTER_LEDGER_NAME ? 'all' : 'current';
    els.searchSheetPanel.style.transform = '';
    els.searchModal.hidden = false;
    setStageDepth(true);
    renderSearchResults();
    if (els.searchInput) {
      els.searchInput.value = state.searchQuery;
      els.searchInput.focus({ preventScroll: true });
    }
    const trimmed = String(state.searchQuery || '').trim();
    if (trimmed && state.searchCloudQuery !== trimmed) {
      scheduleCloudSearch(trimmed);
    }
  }

  function closeSearchSheet() {
    if (!els.searchModal || els.searchModal.hidden) return;
    window.clearTimeout(state.searchDebounceTimer);
    abortActiveCloudSearch();
    state.searchRequestSeq += 1;
    state.searchQuery = '';
    state.searchCloudRows = null;
    state.searchCloudQuery = '';
    state.searchCloudStatus = 'idle';
    state.searchCloudTruncated = false;
    if (els.searchInput) els.searchInput.value = '';
    els.searchModal.hidden = true;
    if (els.searchInput && typeof els.searchInput.blur === 'function') {
      els.searchInput.blur();
    }
    if (els.editModal.hidden && els.settingsModal.hidden) {
      setStageDepth(false);
    }
  }

  return {
    syncUi: syncSearchUi,
    renderQuickChips: renderSearchQuickChips,
    renderResults: renderSearchResults,
    setQuery: setSearchQuery,
    open: openSearchSheet,
    close: closeSearchSheet,
  };
}
