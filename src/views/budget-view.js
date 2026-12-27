/**
 * SheetFlow — 視圖層：明細頁預算條（含 Top 3 警戒展開）、預算分頁與預算編輯彈窗
 */

import {
  MASKED_AMOUNT,
  formatLocalDate,
  formatCurrency,
  computeBudgetModel,
  computeUpcomingRecurringSummary,
  computeSafeToSpend,
  selectTopBudgetAlertCategories,
  getCategoryVisual,
} from '../domain.js';

export function createBudgetView({ store, state, els, helpers, actions }) {
  const {
    createEl,
    createCategoryBadgeEl,
    getActiveTheme,
    formatExpenseAmount,
    formatMonthPillLabel,
    formatLedgerPaceHint,
    animateRollNumber,
    triggerTransientClass,
    rollLastMap,
  } = helpers;
  const { switchTab, openEditSheet } = actions;

  function getCurrentBudgetModel(view) {
    const catalogs = store.getCatalogs();
    return computeBudgetModel({
      month: state.selectedMonth,
      ledger: state.activeLedger,
      budgetConfig: store.getLedgerBudget(state.activeLedger, state.selectedMonth),
      expenseCategories: catalogs.expenseCategories,
      transactions: view.transactions,
      todayIso: formatLocalDate(new Date()),
    });
  }

  function getUpcomingRecurringForMonth(view) {
    const catalogs = store.getCatalogs();
    const rules =
      typeof store.getRecurringRules === 'function'
        ? store.getRecurringRules()
        : Array.isArray(catalogs.recurringRules)
        ? catalogs.recurringRules
        : [];
    return computeUpcomingRecurringSummary({
      rules,
      month: state.selectedMonth,
      ledger: state.activeLedger,
      transactions: view.transactions,
      skippedRecurringIds: catalogs.skippedRecurringIds || [],
      todayIso: formatLocalDate(new Date()),
    });
  }

  function renderLedgerBudgetStrip(view, { animate = false } = {}) {
    if (!els.ledgerBudgetStrip) return;
    const model = getCurrentBudgetModel(view);
    if (!model.hasBudget) {
      els.ledgerBudgetStrip.hidden = true;
      state.ledgerBudgetExpanded = false;
      state.ledgerBudgetHasAlerts = false;
      if (els.ledgerBudgetDrawer) els.ledgerBudgetDrawer.hidden = true;
      return;
    }
    els.ledgerBudgetStrip.hidden = false;
    const topAlerts = selectTopBudgetAlertCategories(model, 3);
    const upcoming = getUpcomingRecurringForMonth(view);
    const safeToSpend = computeSafeToSpend({
      budgetRemaining: model.remaining,
      upcomingRecurringTotal: upcoming.totalAmount,
      hasBudget: model.hasBudget,
    });
    state.ledgerBudgetHasAlerts = topAlerts.length > 0 || upcoming.count > 0;
    if (!state.ledgerBudgetHasAlerts) {
      state.ledgerBudgetExpanded = false;
    }
    els.ledgerBudgetStrip.classList.toggle('is-expanded', state.ledgerBudgetExpanded);
    els.ledgerBudgetStrip.setAttribute('aria-expanded', String(state.ledgerBudgetExpanded));
    if (els.ledgerBudgetChevron) {
      els.ledgerBudgetChevron.hidden = !state.ledgerBudgetHasAlerts;
    }
    const paceHint = formatLedgerPaceHint({
      hasBudget: true,
      remaining: model.remaining,
      totalExpense: view.totalExpense,
      selectedMonth: state.selectedMonth,
      todayIso: formatLocalDate(new Date()),
      hideExpense: state.privacy.hideExpense,
    });
    if (els.ledgerBudgetLabel) {
      els.ledgerBudgetLabel.textContent = paceHint
        ? `本月預算 ${model.pct}% · ${paceHint}`
        : `本月預算 ${model.pct}%`;
    }
    if (els.ledgerBudgetText) {
      els.ledgerBudgetText.className = `tabular${
        model.severity === 'over' ? ' is-over' : model.severity === 'warn' ? ' is-warn' : ''
      }`;
      if (state.privacy.hideExpense) {
        els.ledgerBudgetText.textContent = model.remaining < 0 ? `超支 ${MASKED_AMOUNT}` : `剩 ${MASKED_AMOUNT}`;
      } else {
        els.ledgerBudgetText.textContent =
          model.remaining < 0
            ? `超支 NT$ ${formatCurrency(Math.abs(model.remaining))}`
            : `剩 NT$ ${formatCurrency(model.remaining)}`;
      }
    }
    if (els.ledgerBudgetFill) {
      els.ledgerBudgetFill.className = `budget-progress-fill is-${model.severity}`;
      els.ledgerBudgetFill.style.width = `${Math.max(0, Math.min(100, model.pct))}%`;
      if (animate) {
        triggerTransientClass(els.ledgerBudgetFill, 'is-animated', 520);
      }
    }
    if (els.ledgerBudgetDrawer) {
      if (!state.ledgerBudgetExpanded || !state.ledgerBudgetHasAlerts) {
        els.ledgerBudgetDrawer.hidden = true;
        els.ledgerBudgetDrawer.replaceChildren();
      } else {
        const activeTheme = getActiveTheme();
        const catVisuals = store.getCatalogs().categoryVisuals;
        els.ledgerBudgetDrawer.replaceChildren();
        for (const item of topAlerts) {
          const row = createEl('button', 'ledger-budget-alert-row');
          row.type = 'button';
          row.addEventListener('click', () => switchTab('budget'));

          const head = createEl('div', 'ledger-budget-alert-head');
          const left = createEl('span', 'ledger-budget-alert-left');
          const vis = getCategoryVisual(item.category, activeTheme, catVisuals);
          const badge = createEl('span', 'ledger-budget-alert-badge');
          badge.style.backgroundColor = vis.color;
          badge.style.setProperty('--badge-color', vis.color);
          badge.innerHTML = vis.svg;
          left.appendChild(badge);
          left.appendChild(createEl('span', 'ledger-budget-alert-name', item.category));
          left.appendChild(createEl('span', 'ledger-budget-alert-pct tabular', `${item.pct}%`));

          const remText = state.privacy.hideExpense
            ? item.remaining < 0
              ? `超支 ${MASKED_AMOUNT}`
              : `剩 ${MASKED_AMOUNT}`
            : item.remaining < 0
            ? `超支 $${formatCurrency(Math.abs(item.remaining))}`
            : `剩 $${formatCurrency(item.remaining)}`;
          const rem = createEl(
            'span',
            `ledger-budget-alert-rem tabular${
              item.severity === 'over' ? ' is-over' : item.severity === 'warn' ? ' is-warn' : ''
            }`,
            remText,
          );
          head.append(left, rem);

          const track = createEl('span', 'budget-progress-track is-thin');
          const fill = createEl('span', `budget-progress-fill is-${item.severity}`);
          fill.style.width = `${Math.max(0, Math.min(100, item.pct))}%`;
          track.appendChild(fill);

          row.append(head, track);
          els.ledgerBudgetDrawer.appendChild(row);
        }
        if (upcoming.count > 0) {
          const fmtCompact = (n) =>
            state.privacy.hideExpense ? MASKED_AMOUNT : `NT$ ${formatCurrency(Math.abs(n))}`;
          const upRow = createEl('button', 'ledger-upcoming-row');
          upRow.type = 'button';
          upRow.addEventListener('click', () => switchTab('budget'));
          upRow.appendChild(
            createEl('span', 'tabular', `待扣固定支出 ${upcoming.count} 筆 · ${fmtCompact(upcoming.totalAmount)}`),
          );
          if (safeToSpend !== null) {
            const safeLabel =
              safeToSpend < 0
                ? `安全可動用 -${fmtCompact(safeToSpend)}`
                : `安全可動用 ${fmtCompact(safeToSpend)}`;
            upRow.appendChild(
              createEl(
                'strong',
                `tabular${safeToSpend < 0 ? ' is-over' : ' is-ok'}`,
                safeLabel,
              ),
            );
          }
          els.ledgerBudgetDrawer.appendChild(upRow);
        }
        const manageBtn = createEl('button', 'ledger-budget-manage-btn', '管理預算 →');
        manageBtn.type = 'button';
        manageBtn.addEventListener('click', () => switchTab('budget'));
        els.ledgerBudgetDrawer.appendChild(manageBtn);
        els.ledgerBudgetDrawer.hidden = false;
      }
    }
  }

  function renderBudgetView(
    view = store.getMonthView(state.selectedMonth, state.activeLedger),
    { forceFromZero = false } = {},
  ) {
    if (!els.budgetHeroBody || !els.budgetCatList) return;
    const model = getCurrentBudgetModel(view);
    const upcoming = getUpcomingRecurringForMonth(view);
    const safeToSpend = computeSafeToSpend({
      budgetRemaining: model.remaining,
      upcomingRecurringTotal: upcoming.totalAmount,
      hasBudget: model.hasBudget,
    });
    const hideAmt = state.privacy.hideExpense;
    const fmtAmt = (n) => (hideAmt ? MASKED_AMOUNT : `NT$ ${formatCurrency(Math.abs(n))}`);

    if (els.budgetHeroSource) {
      els.budgetHeroSource.textContent =
        model.totalSource === 'sum'
          ? '分類預算自動加總'
          : model.totalSource === 'explicit'
          ? `${state.activeLedger}`
          : '';
    }

    els.budgetHeroBody.replaceChildren();
    if (!model.hasBudget) {
      rollLastMap.delete('budgetHeroSpent');
      rollLastMap.delete('budgetHeroPct');
      const wrap = createEl('div', 'budget-empty-wrap');
      wrap.appendChild(createEl('p', '', `尚未設定「${state.activeLedger}」${formatMonthPillLabel(state.selectedMonth)}的預算`));
      const cta = createEl('button', 'budget-edit-btn', '立即設定預算');
      cta.type = 'button';
      cta.addEventListener('click', openBudgetModal);
      wrap.appendChild(cta);
      els.budgetHeroBody.appendChild(wrap);
    } else {
      const amtRow = createEl('div', 'budget-hero-amounts');
      const spentEl = createEl('strong', 'budget-hero-spent tabular', fmtAmt(model.totalSpent));
      const pctEl = createEl('span', `budget-hero-pct tabular is-${model.severity}`, `${model.pct}%`);
      amtRow.append(spentEl, pctEl);
      if (!hideAmt) {
        animateRollNumber(spentEl, {
          key: 'budgetHeroSpent',
          target: model.totalSpent,
          format: (v) => fmtAmt(v),
          duration: 380,
          startFromZero: true,
          forceFromZero,
        });
      }
      animateRollNumber(pctEl, {
        key: 'budgetHeroPct',
        target: model.pct,
        format: (v) => `${v}%`,
        duration: 380,
        startFromZero: true,
        forceFromZero,
      });
      const track = createEl('span', 'budget-progress-track');
      const fill = createEl('span', `budget-progress-fill is-${model.severity} is-animated`);
      fill.style.width = `${Math.max(0, Math.min(100, model.pct))}%`;
      track.appendChild(fill);

      const foot = createEl('div', 'budget-hero-foot');
      foot.appendChild(createEl('span', 'tabular', `上限 ${fmtAmt(model.totalLimit)}`));
      const remText =
        model.remaining < 0 ? `超支 ${fmtAmt(model.remaining)}` : `剩餘 ${fmtAmt(model.remaining)}`;
      foot.appendChild(
        createEl('span', `tabular${model.severity === 'over' ? ' is-over' : ''}`, remText),
      );
      els.budgetHeroBody.append(amtRow, track, foot);

      if (model.isCurrentMonth && model.remainingDays > 0) {
        const allowText =
          model.remaining > 0
            ? `本月剩 ${model.remainingDays} 天 · 日均可用 ${fmtAmt(model.dailyAllowance)}`
            : `本月剩 ${model.remainingDays} 天 · 已超出本月預算`;
        els.budgetHeroBody.appendChild(createEl('span', 'budget-hero-allowance tabular', allowText));
      }

      if (model.isCurrentMonth && model.projectedTotal > 0) {
        const forecastText =
          model.projectedDelta > 0
            ? `月底預估 ${fmtAmt(model.projectedTotal)} · 恐超支 ${fmtAmt(model.projectedDelta)}`
            : model.projectedSeverity === 'warn'
            ? `月底預估 ${fmtAmt(model.projectedTotal)} · 接近上限`
            : `月底預估 ${fmtAmt(model.projectedTotal)} · 進度安全`;
        els.budgetHeroBody.appendChild(
          createEl(
            'span',
            `budget-hero-forecast tabular is-${model.projectedSeverity}`,
            forecastText,
          ),
        );
      }
    }

    if (upcoming.count > 0) {
      const box = createEl('div', 'budget-upcoming-box');
      const expanded = Boolean(state.budgetUpcomingExpanded);
      const toggleBtn = createEl(
        'button',
        `budget-upcoming-toggle${expanded ? ' is-expanded' : ''}`,
      );
      toggleBtn.type = 'button';
      toggleBtn.setAttribute('aria-expanded', String(expanded));
      toggleBtn.appendChild(
        createEl('span', 'budget-upcoming-left tabular', `待扣固定支出 ${upcoming.count} 筆 · ${fmtAmt(upcoming.totalAmount)}`),
      );
      const rightWrap = createEl('span', 'budget-upcoming-right tabular');
      if (safeToSpend !== null) {
        const safeText =
          safeToSpend < 0
            ? `安全可動用 -${fmtAmt(safeToSpend)}`
            : `安全可動用 ${fmtAmt(safeToSpend)}`;
        rightWrap.appendChild(
          createEl('strong', safeToSpend < 0 ? 'is-over' : 'is-ok', safeText),
        );
      }
      const chev = createEl('span', 'budget-upcoming-chev', '▾');
      chev.setAttribute('aria-hidden', 'true');
      rightWrap.appendChild(chev);
      toggleBtn.appendChild(rightWrap);
      toggleBtn.addEventListener('click', () => {
        state.budgetUpcomingExpanded = !state.budgetUpcomingExpanded;
        renderBudgetView(view, { forceFromZero: false });
      });
      box.appendChild(toggleBtn);

      if (expanded) {
        const listEl = createEl('div', 'budget-upcoming-list');
        for (const item of upcoming.items) {
          const row = createEl('div', 'budget-upcoming-item');
          const mmdd = `${item.dueDate.slice(5, 7)}/${item.dueDate.slice(8, 10)}`;
          row.append(
            createEl('span', 'budget-upcoming-date tabular', mmdd),
            createEl('span', 'budget-upcoming-title', item.title),
            createEl('strong', 'budget-upcoming-amt tabular', fmtAmt(item.amount)),
          );
          listEl.appendChild(row);
        }
        box.appendChild(listEl);
      }
      els.budgetHeroBody.appendChild(box);
    }

    els.budgetCatList.replaceChildren();
    if (model.categories.length === 0) {
      els.budgetCatList.appendChild(
        createEl('div', 'empty-state', '尚無分類預算或本月支出紀錄'),
      );
      return;
    }

    const categoryVisuals = store.getCatalogs().categoryVisuals;
    for (const item of model.categories) {
      const wrap = createEl('div', 'budget-cat-item');
      const row = createEl('button', 'budget-cat-row');
      row.type = 'button';
      const isExpanded = state.budgetExpandedCat === item.category;
      row.setAttribute('aria-expanded', String(isExpanded));

      const top = createEl('div', 'budget-cat-top');
      const nameWrap = createEl('div', 'budget-cat-name-wrap');
      nameWrap.appendChild(createCategoryBadgeEl(item.category, 26, 8, categoryVisuals));
      nameWrap.appendChild(createEl('span', 'budget-cat-name', item.category));
      const amtText = item.hasLimit
        ? `${fmtAmt(item.spent)} / ${fmtAmt(item.limit)}`
        : fmtAmt(item.spent);
      top.append(nameWrap, createEl('span', 'budget-cat-amt tabular', amtText));
      row.appendChild(top);

      if (item.hasLimit) {
        const track = createEl('span', 'budget-progress-track is-thin');
        const fill = createEl('span', `budget-progress-fill is-${item.severity} is-animated`);
        fill.style.width = `${Math.max(0, Math.min(100, item.pct))}%`;
        fill.style.setProperty('--bar-idx', String(Math.min(els.budgetCatList.children.length + 1, 10)));
        track.appendChild(fill);
        row.appendChild(track);

        const sub = createEl('div', 'budget-cat-sub tabular');
        const statusCls =
          item.severity === 'over' ? 'is-over' : item.severity === 'warn' ? 'is-warn' : '';
        const statusText =
          item.remaining < 0
            ? `超支 ${fmtAmt(item.remaining)}`
            : `剩餘 ${fmtAmt(item.remaining)}`;
        sub.append(
          createEl('span', statusCls, `${item.pct}%`),
          createEl('span', statusCls, statusText),
        );
        row.appendChild(sub);
      } else {
        const sub = createEl('div', 'budget-cat-sub tabular');
        sub.append(createEl('span', '', '未設上限'), createEl('span', '', `${item.transactions.length} 筆`));
        row.appendChild(sub);
      }

      row.addEventListener('click', () => {
        state.budgetExpandedCat = isExpanded ? null : item.category;
        if (isExpanded || state.budgetExpandedShowAllCat !== item.category) {
          state.budgetExpandedShowAllCat = null;
        }
        renderBudgetView(view);
      });
      wrap.appendChild(row);

      if (isExpanded && item.transactions.length > 0) {
        const txBox = createEl('div', 'budget-cat-txs');
        const showAll = state.budgetExpandedShowAllCat === item.category;
        const visibleTxs = showAll ? item.transactions : item.transactions.slice(0, 12);
        for (const tx of visibleTxs) {
          const txRow = createEl('button', 'budget-cat-tx-row');
          txRow.type = 'button';
          const label = tx.merchant ? `${tx.date.slice(5)} · ${tx.merchant}` : `${tx.date.slice(5)} · ${tx.category}`;
          txRow.append(
            createEl('span', '', label),
            createEl('span', 'tabular', formatExpenseAmount(tx.amount)),
          );
          txRow.addEventListener('click', () => {
            if (typeof openEditSheet === 'function') openEditSheet(tx);
          });
          txBox.appendChild(txRow);
        }
        if (!showAll && item.transactions.length > 12) {
          const moreBtn = createEl(
            'button',
            'budget-cat-more-btn',
            `展開全部 ${item.transactions.length} 筆`,
          );
          moreBtn.type = 'button';
          moreBtn.addEventListener('click', () => {
            state.budgetExpandedShowAllCat = item.category;
            renderBudgetView(view);
          });
          txBox.appendChild(moreBtn);
        }
        wrap.appendChild(txBox);
      }
      els.budgetCatList.appendChild(wrap);
    }
  }

  function updateBudgetCatSumHint() {
    if (!els.budgetCatSumHint || !els.budgetCatInputs) return;
    let sum = 0;
    for (const input of els.budgetCatInputs.querySelectorAll('input[data-budget-cat]')) {
      const val = Math.max(0, Math.round(Number(input.value) || 0));
      sum += val;
    }
    els.budgetCatSumHint.textContent = sum > 0 ? `分類加總 NT$ ${formatCurrency(sum)}` : '未設定';
  }

  function readBudgetFormValues() {
    const monthlyTotal = Math.max(0, Math.round(Number(els.budgetTotalInput?.value) || 0));
    const categories = {};
    if (els.budgetCatInputs) {
      for (const input of els.budgetCatInputs.querySelectorAll('input[data-budget-cat]')) {
        const cat = input.dataset.budgetCat;
        const amt = Math.max(0, Math.round(Number(input.value) || 0));
        if (cat && amt > 0) categories[cat] = amt;
      }
    }
    return { monthlyTotal, categories };
  }

  function openBudgetModal() {
    if (!els.budgetModal || !els.budgetCatInputs) return;
    const catalogs = store.getCatalogs();
    const cfg = store.getLedgerBudget(state.activeLedger, state.selectedMonth);
    if (els.budgetModalTitle) {
      els.budgetModalTitle.textContent = `編輯 ${formatMonthPillLabel(state.selectedMonth)} 預算`;
    }
    if (els.budgetTotalInput) {
      els.budgetTotalInput.value = cfg.monthlyTotal > 0 ? String(cfg.monthlyTotal) : '';
    }
    els.budgetCatInputs.replaceChildren();
    for (const cat of catalogs.expenseCategories) {
      const row = createEl('label', 'budget-cat-input-row');
      const lbl = createEl('span', 'budget-cat-input-label');
      lbl.append(
        createCategoryBadgeEl(cat, 24, 7, catalogs.categoryVisuals),
        createEl('span', '', cat),
      );
      const input = createEl('input', 'text-input tabular');
      input.type = 'number';
      input.inputMode = 'numeric';
      input.min = '0';
      input.max = '99999999';
      input.step = '1';
      input.dataset.budgetCat = cat;
      input.placeholder = '不限';
      input.value = cfg.categories[cat] > 0 ? String(cfg.categories[cat]) : '';
      input.addEventListener('input', updateBudgetCatSumHint);
      row.append(lbl, input);
      els.budgetCatInputs.appendChild(row);
    }
    updateBudgetCatSumHint();
    if (els.budgetSheetPanel) els.budgetSheetPanel.style.transform = '';
    els.budgetModal.hidden = false;
  }

  function closeBudgetModal() {
    if (!els.budgetModal || els.budgetModal.hidden) return;
    els.budgetModal.hidden = true;
  }

  return {
    getModel: getCurrentBudgetModel,
    renderStrip: renderLedgerBudgetStrip,
    renderView: renderBudgetView,
    readFormValues: readBudgetFormValues,
    openModal: openBudgetModal,
    closeModal: closeBudgetModal,
  };
}
