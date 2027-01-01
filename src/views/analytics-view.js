/**
 * SheetFlow — 視圖層：分析分頁（KPI 網格、圓餅圖、趨勢長條圖、排行、標籤與下鑽明細）
 */

import { TX_TYPE, MASKED_AMOUNT, formatLocalDate } from '../domain.js';
import {
  computeAnalyticsModel,
  filterAnalyticsTransactions,
  formatCompactCurrency,
  formatSavingsRateDisplay,
} from '../analytics.js';
import { renderDonutSvg } from './optics-and-gestures.js';

export function createAnalyticsView({ state, els, helpers, actions }) {
  const {
    createEl,
    createCategoryBadgeEl,
    createAnalyticsDimBadgeEl,
    getCategoryVisualForUi,
    getCategoryVisuals,
    getAnalyticsDimVisual,
    getAnalyticsViewData,
    formatExpenseAmount,
    formatTxRawAmount,
    formatCustomRangeLabel,
    animateRollNumber,
    renderTxGroupList,
    syncAnalyticsSegmentedUi,
  } = helpers;
  const { toggleAnalyticsFilter, refreshAnalyticsOnly, resetAnalyticsSelections, openEditSheet } =
    actions;

  let lastRenderCache = null;
  let lastKpiSig = '';

  function renderAnalyticsKpiGrid(model, { forceFromZero = false, animateCharts = true } = {}) {
    if (!els.analyticsKpiGrid) return;
    const isYear = model.scope === 'year';
    const isCustom = model.scope === 'custom';
    const avgLabel = isYear ? '月均支出' : '日均支出';
    const cmpLabel = isYear ? '較去年變化' : isCustom ? '較前期變化' : '較上月變化';
    const saveLabel = isYear ? '年度儲蓄率' : isCustom ? '區間儲蓄率' : '本月儲蓄率';

    const { hasBaseline, deltaAmount, deltaPct } = model.kpi.comparison;
    const kpiSig = [
      model.scope,
      model.periodKey,
      model.kpi.avgExpense,
      model.kpi.avgSubtitle,
      hasBaseline ? 1 : 0,
      deltaAmount,
      deltaPct,
      model.kpi.savingsRate,
      model.balance,
      state.privacy.hideExpense ? 1 : 0,
      state.privacy.hideIncome ? 1 : 0,
    ].join('|');
    if (
      !forceFromZero &&
      !animateCharts &&
      kpiSig === lastKpiSig &&
      els.analyticsKpiGrid.children &&
      els.analyticsKpiGrid.children.length > 0
    ) {
      return;
    }
    lastKpiSig = kpiSig;

    const cmpSign = deltaPct !== null && deltaPct > 0 ? '+' : '';
    const cmpValue = hasBaseline ? `${cmpSign}${deltaPct}%` : '—';
    const cmpClass = hasBaseline ? (deltaPct <= 0 ? 'is-good' : 'is-warn') : '';
    const cmpSub = !hasBaseline
      ? isYear
        ? '尚無去年紀錄'
        : isCustom
        ? '尚無前期紀錄'
        : '尚無上月紀錄'
      : state.privacy.hideExpense
      ? MASKED_AMOUNT
      : `${deltaAmount <= 0 ? '省' : '增'} ${formatCompactCurrency(Math.abs(deltaAmount))}`;

    const saveDisplay = formatSavingsRateDisplay({
      savingsRate: model.kpi.savingsRate,
      hideExpense: state.privacy.hideExpense,
      hideIncome: state.privacy.hideIncome,
    });
    const saveValue = saveDisplay.text;
    const saveClass = saveDisplay.cls;
    const netMasked = saveDisplay.masked;
    const netLabel = isYear ? '年結餘' : '結餘';
    const saveSub = netMasked
      ? `${netLabel} ${MASKED_AMOUNT}`
      : `${netLabel} ${formatCompactCurrency(model.balance)}`;

    const cards = [
      {
        label: avgLabel,
        value: formatExpenseAmount(model.kpi.avgExpense),
        valueCls: '',
        sub: model.kpi.avgSubtitle,
      },
      {
        label: cmpLabel,
        value: cmpValue,
        valueCls: cmpClass,
        sub: cmpSub,
      },
      {
        label: saveLabel,
        value: saveValue,
        valueCls: saveClass,
        sub: saveSub,
      },
    ];

    els.analyticsKpiGrid.replaceChildren();
    cards.forEach((c, idx) => {
      const card = createEl('div', 'analytics-kpi-card lg-glass');
      card.appendChild(createEl('span', 'analytics-kpi-label', c.label));
      const valEl = createEl(
        'strong',
        `analytics-kpi-val tabular${c.valueCls ? ` ${c.valueCls}` : ''}`,
        c.value,
      );
      card.appendChild(valEl);
      card.appendChild(createEl('span', 'analytics-kpi-sub tabular', c.sub));
      els.analyticsKpiGrid.appendChild(card);

      if (!animateCharts) return;
      if (idx === 0 && !state.privacy.hideExpense) {
        animateRollNumber(valEl, {
          key: 'kpiAvgExpense',
          target: model.kpi.avgExpense,
          format: (v) => formatExpenseAmount(v),
          duration: 360,
          startFromZero: true,
          forceFromZero,
        });
      } else if (idx === 1 && hasBaseline && deltaPct !== null) {
        animateRollNumber(valEl, {
          key: 'kpiDeltaPct',
          target: Math.round(deltaPct),
          format: (v) => `${v > 0 ? '+' : ''}${v}%`,
          duration: 360,
          startFromZero: true,
          forceFromZero,
        });
      } else if (
        idx === 2 &&
        !netMasked &&
        Number.isFinite(model.kpi.savingsRate) &&
        Math.round(model.kpi.savingsRate) >= -999
      ) {
        animateRollNumber(valEl, {
          key: 'kpiSavingsRate',
          target: Math.round(model.kpi.savingsRate),
          format: (v) =>
            formatSavingsRateDisplay({
              savingsRate: v,
              hideExpense: false,
              hideIncome: false,
            }).text,
          duration: 360,
          startFromZero: true,
          forceFromZero,
        });
      }
    });
  }

  function renderAnalyticsTimeChart(model) {
    if (!els.analyticsTimeCard || !els.analyticsTimeBars) return;
    const isYear = model.scope === 'year';
    const isCustom = model.scope === 'custom';
    const isMonthGranularity = model.timeSeries.granularity === 'month';
    const typeLabel = model.txType;
    const avgPrefix = isMonthGranularity ? '月均' : '日均';
    const { buckets, avgTotal, maxTotal, peakKey } = model.timeSeries;
    const safeMax = Math.max(100, maxTotal);

    if (els.analyticsTimeTitle) {
      els.analyticsTimeTitle.textContent = isYear
        ? `${model.periodKey} 逐月${typeLabel}趨勢`
        : isCustom
        ? `自訂區間${isMonthGranularity ? '逐月' : '每日'}${typeLabel}趨勢`
        : `本月每日${typeLabel}節奏`;
    }
    if (els.analyticsTimeRange && buckets.length > 0) {
      if (isYear) {
        els.analyticsTimeRange.textContent = '1月 – 12月';
      } else if (isCustom && model.customRange) {
        els.analyticsTimeRange.textContent = formatCustomRangeLabel(model.customRange);
      } else {
        const first = buckets[0];
        const last = buckets[buckets.length - 1];
        if (
          /^\d{4}-\d{2}-\d{2}$/.test(first.key) &&
          /^\d{4}-\d{2}-\d{2}$/.test(last.key)
        ) {
          els.analyticsTimeRange.textContent = `${first.key.slice(5, 7)}/${first.key.slice(8, 10)} – ${last.key.slice(5, 7)}/${last.key.slice(8, 10)}`;
        } else {
          const mm = String(Number(model.periodKey.slice(5, 7))).padStart(2, '0');
          els.analyticsTimeRange.textContent = `${mm}/01 – ${mm}/${String(last.num).padStart(2, '0')}`;
        }
      }
    }

    if (els.analyticsAvgRule && els.analyticsAvgTag) {
      if (maxTotal > 0) {
        els.analyticsAvgRule.hidden = false;
        const bottomPct = Math.min(88, Math.max(8, (avgTotal / safeMax) * 76));
        els.analyticsAvgRule.style.bottom = `${Math.round(bottomPct + 12)}px`;
        els.analyticsAvgTag.textContent = `${avgPrefix} ${formatTxRawAmount(model.txType, avgTotal)}`;
      } else {
        els.analyticsAvgRule.hidden = true;
      }
    }

    if (els.analyticsTimeCallout) {
      els.analyticsTimeCallout.replaceChildren();
      const selectedBucketInfo = state.analyticsSelectedBucket
        ? buckets.find((b) => b.key === state.analyticsSelectedBucket) || null
        : null;
      const peakInfo = peakKey ? buckets.find((b) => b.key === peakKey) : null;
      const leftSpan = createEl('span', '');
      if (selectedBucketInfo) {
        leftSpan.append('已選 ', createEl('strong', '', selectedBucketInfo.fullLabel), ` · ${selectedBucketInfo.count} 筆`);
        els.analyticsTimeCallout.append(
          leftSpan,
          createEl('strong', 'tabular', formatTxRawAmount(model.txType, selectedBucketInfo.total)),
        );
      } else if (peakInfo) {
        leftSpan.append(
          isMonthGranularity ? '最高月份 ' : '最高單日 ',
          createEl('strong', '', peakInfo.shortLabel),
          isMonthGranularity ? ' · 點長條看該月明細' : ' · 點長條看當日明細',
        );
        els.analyticsTimeCallout.append(
          leftSpan,
          createEl('strong', 'tabular', formatTxRawAmount(model.txType, peakInfo.total)),
        );
      } else {
        leftSpan.textContent = isYear ? '年度尚無紀錄' : isCustom ? '此區間尚無紀錄' : '本月尚無紀錄';
        els.analyticsTimeCallout.appendChild(leftSpan);
      }
    }

    els.analyticsTimeBars.style.setProperty('--bar-count', String(Math.max(1, buckets.length)));
    els.analyticsTimeBars.classList.toggle('is-year-mode', isMonthGranularity);
    els.analyticsTimeBars.replaceChildren();

    for (let i = 0; i < buckets.length; i += 1) {
      const b = buckets[i];
      const h = b.total > 0 ? Math.max(8, Math.round((b.total / safeMax) * 66)) : 3;
      const isSel = state.analyticsSelectedBucket === b.key;
      const isPeak = Boolean(peakKey && b.key === peakKey);
      const col = createEl(
        'button',
        `analytics-bar-col${b.total > 0 ? ' has-value' : ''}${isPeak ? ' is-peak' : ''}${isSel ? ' is-selected' : ''}`,
      );
      col.type = 'button';
      col.setAttribute('aria-label', `${b.fullLabel} ${formatTxRawAmount(model.txType, b.total)}`);
      col.setAttribute('aria-pressed', String(isSel));
      const rect = createEl('span', 'analytics-bar-rect');
      rect.style.height = `${h}px`;
      rect.style.setProperty('--bar-idx', String(i));
      const tickText = isSel ? b.tick || String(b.num) : b.tick;
      const tick = createEl('span', 'analytics-bar-tick tabular', tickText);
      col.append(rect, tick);
      col.addEventListener('click', () => toggleAnalyticsFilter({ bucket: b.key }));
      els.analyticsTimeBars.appendChild(col);
    }
  }

  function renderAnalyticsTopMerchants(model) {
    if (!els.analyticsMerchantsList || !els.analyticsMerchantsTitle) return;
    const scopeNoun = model.scope === 'year' ? '全年' : model.scope === 'custom' ? '此區間' : '本月';
    const noun = model.txType === TX_TYPE.income ? '來源' : '消費店家';
    els.analyticsMerchantsTitle.textContent = model.selectedDimKey
      ? `${scopeNoun}「${model.selectedDimKey}」Top 5 ${noun}`
      : `${scopeNoun} Top 5 ${noun}`;
    els.analyticsMerchantsList.replaceChildren();

    if (model.topMerchants.length === 0) {
      const emptyLabel = model.selectedDimKey
        ? `${scopeNoun}「${model.selectedDimKey}」尚無${model.txType}排行`
        : `${scopeNoun}尚無${model.txType}排行`;
      els.analyticsMerchantsList.appendChild(createEl('div', 'empty-state', emptyLabel));
      return;
    }

    const categoryVisuals = typeof getCategoryVisuals === 'function' ? getCategoryVisuals() : null;
    const maxTot = Math.max(1, model.topMerchants[0]?.total || 1);
    model.topMerchants.forEach((m, idx) => {
      const vis = getCategoryVisualForUi(m.category);
      const isSel = state.analyticsSelectedMerchant === m.name;
      const row = createEl('button', `breakdown-row${isSel ? ' is-selected' : ''}`);
      row.type = 'button';
      row.appendChild(createEl('span', 'analytics-rank-num tabular', String(idx + 1)));
      row.appendChild(createCategoryBadgeEl(m.category, 30, 8, categoryVisuals));

      const info = createEl('div', 'breakdown-info');
      const top = createEl('div', 'breakdown-top');
      const main = createEl('span', 'breakdown-top-main');
      main.append(
        createEl('span', '', m.name),
        createEl('span', 'analytics-count-chip tabular', `${m.count} 次`),
      );
      top.append(main, createEl('span', 'tabular', formatTxRawAmount(model.txType, m.total)));

      const track = createEl('div', 'breakdown-track');
      const fill = createEl('div', 'breakdown-fill');
      fill.style.width = `${Math.max(6, Math.round((m.total / maxTot) * 100))}%`;
      fill.style.backgroundColor = vis.color;
      track.appendChild(fill);
      info.append(top, track);
      row.appendChild(info);
      row.addEventListener('click', () => toggleAnalyticsFilter({ merchant: m.name }));
      els.analyticsMerchantsList.appendChild(row);
    });
  }

  function renderAnalyticsTopTransactions(model) {
    if (!els.analyticsTopTxCard || !els.analyticsTopTxList) return;
    const items = Array.isArray(model.topTransactions) ? model.topTransactions : [];
    if (items.length === 0) {
      els.analyticsTopTxCard.hidden = true;
      els.analyticsTopTxList.replaceChildren();
      return;
    }
    const scopePrefix =
      model.scope === 'year' ? '全年' : model.scope === 'custom' ? '區間' : '本月';
    if (els.analyticsTopTxTitle) {
      els.analyticsTopTxTitle.textContent = `${scopePrefix} Top 5 單筆最高${model.txType}`;
    }
    els.analyticsTopTxCard.hidden = false;
    els.analyticsTopTxList.replaceChildren();
    const categoryVisuals =
      typeof getCategoryVisuals === 'function' ? getCategoryVisuals() : undefined;
    items.forEach((tx, idx) => {
      const row = createEl('button', 'breakdown-row analytics-top-tx-row');
      row.type = 'button';
      row.appendChild(createEl('span', 'analytics-rank-num tabular', String(idx + 1)));
      row.appendChild(createCategoryBadgeEl(tx.category, 30, 8, categoryVisuals));

      const info = createEl('div', 'breakdown-info');
      const top = createEl('div', 'breakdown-top');
      const titleText = String(tx.merchant || '').trim() || tx.category || '未分類';
      top.append(
        createEl('span', 'breakdown-top-main', titleText),
        createEl('span', 'tabular', formatTxRawAmount(model.txType, tx.amount)),
      );
      const dateStr = String(tx.date || '');
      const mmdd = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
        ? `${Number(dateStr.slice(5, 7))}/${Number(dateStr.slice(8, 10))}`
        : dateStr;
      const metaParts = [mmdd];
      if (String(tx.merchant || '').trim() && tx.category) metaParts.push(tx.category);
      if (tx.paymentMethod) metaParts.push(tx.paymentMethod);
      info.append(top, createEl('div', 'analytics-top-tx-sub', metaParts.filter(Boolean).join(' · ')));
      row.appendChild(info);
      row.addEventListener('click', () => {
        if (typeof openEditSheet === 'function') openEditSheet(tx);
      });
      els.analyticsTopTxList.appendChild(row);
    });
  }

  function renderAnalyticsDrilldown(model, transactions) {
    if (!els.analyticsDrilldownCollapsed || !els.analyticsDrilldownActive) return;
    const isYear = model.scope === 'year';
    const isCustom = model.scope === 'custom';
    if (els.analyticsDrilldownHint) {
      els.analyticsDrilldownHint.textContent = isYear
        ? '未套用圖表篩選（預設隱藏全年清單）'
        : isCustom
        ? '未套用圖表篩選（預設隱藏此區間清單）'
        : '未套用圖表篩選（預設隱藏全月清單）';
    }
    if (els.analyticsShowAllBtn) {
      els.analyticsShowAllBtn.textContent = `檢視全部 ${transactions.length} 筆`;
      els.analyticsShowAllBtn.disabled = transactions.length === 0;
    }

    const hasFilter = Boolean(
      state.analyticsSelectedDim ||
        state.analyticsSelectedBucket ||
        state.analyticsSelectedMerchant ||
        state.analyticsSelectedTag,
    );
    const open = hasFilter || state.analyticsShowAll;
    els.analyticsDrilldownCollapsed.hidden = open;
    els.analyticsDrilldownActive.hidden = !open;
    if (!open) {
      els.analyticsFilterBanner.hidden = true;
      els.analyticsTxGroups.replaceChildren();
      if (els.analyticsExpandMoreWrap) els.analyticsExpandMoreWrap.hidden = true;
      return;
    }

    if (
      !state.analyticsSelectedDim ||
      model.dimension !== 'category' ||
      (state.analyticsSelectedSubcategory &&
        !model.subcategoryBreakdown?.some((s) => s.subcategory === state.analyticsSelectedSubcategory))
    ) {
      state.analyticsSelectedSubcategory = null;
    }
    const filteredTxs = filterAnalyticsTransactions(transactions, {
      scope: model.scope,
      txType: model.txType,
      dimension: model.dimension,
      selectedDimKey: state.analyticsSelectedDim,
      selectedSubcategory: state.analyticsSelectedSubcategory || null,
      selectedBucket: state.analyticsSelectedBucket,
      selectedMerchant: state.analyticsSelectedMerchant,
      selectedTag: state.analyticsSelectedTag,
    });

    let bannerLabel = `${
      isYear
        ? `${model.periodKey} 全年明細`
        : isCustom
        ? `${model.periodKey} 區間明細`
        : '全月明細'
    }（${filteredTxs.length} 筆）`;
    if (state.analyticsSelectedTag) {
      bannerLabel = `篩選標籤：${state.analyticsSelectedTag}（${filteredTxs.length} 筆）`;
    } else if (state.analyticsSelectedDim && state.analyticsSelectedSubcategory) {
      bannerLabel = `篩選：${state.analyticsSelectedDim} · ${state.analyticsSelectedSubcategory}（${filteredTxs.length} 筆）`;
    } else if (state.analyticsSelectedDim && state.analyticsSelectedMerchant) {
      bannerLabel = `篩選：${state.analyticsSelectedDim} · ${state.analyticsSelectedMerchant}（${filteredTxs.length} 筆）`;
    } else if (state.analyticsSelectedDim) {
      bannerLabel = `篩選：${state.analyticsSelectedDim}（${filteredTxs.length} 筆）`;
    } else if (state.analyticsSelectedBucket) {
      const bucketInfo = model.timeSeries.buckets.find((b) => b.key === state.analyticsSelectedBucket);
      const bucketText = bucketInfo ? bucketInfo.fullLabel : state.analyticsSelectedBucket;
      bannerLabel = `篩選：${bucketText}（${filteredTxs.length} 筆）`;
    } else if (state.analyticsSelectedMerchant) {
      bannerLabel = `篩選店家：${state.analyticsSelectedMerchant}（${filteredTxs.length} 筆）`;
    }

    els.analyticsFilterBanner.hidden = false;
    els.analyticsFilterBanner.replaceChildren();
    els.analyticsFilterBanner.appendChild(createEl('span', 'filter-banner-label', bannerLabel));
    const bannerActions = createEl('div', 'filter-banner-actions');
    const filterTitle = bannerLabel.replace(/（\d+ 筆）$/, '');
    if (filteredTxs.length > 0 && state.analyticsSelectedTag && typeof actions.onOpenTagSettle === 'function') {
      const settleBtn = createEl('button', 'filter-action-btn is-settle', '結清／換標籤');
      settleBtn.type = 'button';
      settleBtn.addEventListener('click', () => {
        actions.onOpenTagSettle({
          sourceTag: state.analyticsSelectedTag,
          transactions: filteredTxs,
          source: 'analytics',
          truncated: false,
        });
      });
      bannerActions.appendChild(settleBtn);
    }
    if (filteredTxs.length > 0 && typeof actions.onCopyFilteredList === 'function') {
      const copyBtn = createEl('button', 'filter-action-btn', '複製');
      copyBtn.type = 'button';
      copyBtn.addEventListener('click', () => {
        void actions.onCopyFilteredList({
          title: filterTitle,
          transactions: filteredTxs,
          truncated: false,
        });
      });
      bannerActions.appendChild(copyBtn);
    }
    if (filteredTxs.length > 0 && typeof actions.onExportFilteredCsv === 'function') {
      const csvBtn = createEl('button', 'filter-action-btn', 'CSV');
      csvBtn.type = 'button';
      csvBtn.addEventListener('click', () => {
        void actions.onExportFilteredCsv({
          filenameBase: filterTitle,
          transactions: filteredTxs,
          truncated: false,
        });
      });
      bannerActions.appendChild(csvBtn);
    }
    const clearBtn = createEl('button', 'filter-clear-btn', '收合明細');
    clearBtn.type = 'button';
    clearBtn.addEventListener('click', () => {
      resetAnalyticsSelections();
      refreshAnalyticsOnly();
    });
    bannerActions.appendChild(clearBtn);
    els.analyticsFilterBanner.appendChild(bannerActions);

    const subBreakdown = Array.isArray(model.subcategoryBreakdown) ? model.subcategoryBreakdown : [];
    const existingSubBox = els.analyticsFilterBanner.parentElement?.querySelector?.('.analytics-subcat-box');
    if (existingSubBox) existingSubBox.remove();
    if (subBreakdown.length > 0 && state.analyticsSelectedDim && els.analyticsFilterBanner.parentElement) {
      const subBox = createEl('div', 'analytics-subcat-box');
      subBox.appendChild(
        createEl('div', 'analytics-subcat-title', `${state.analyticsSelectedDim} · 小分類佔比`),
      );
      const chipWrap = createEl('div', 'analytics-subcat-chips');
      for (const item of subBreakdown) {
        const active = state.analyticsSelectedSubcategory === item.subcategory;
        const btn = createEl(
          'button',
          `analytics-subcat-chip tabular${active ? ' is-active' : ''}`,
          `${item.subcategory} ${item.percentage}%`,
        );
        btn.type = 'button';
        btn.addEventListener('click', () => {
          state.analyticsSelectedSubcategory = active ? null : item.subcategory;
          renderAnalyticsDrilldown(model, transactions);
        });
        chipWrap.appendChild(btn);
      }
      subBox.appendChild(chipWrap);
      els.analyticsFilterBanner.after(subBox);
    }

    const visibleTxs = filteredTxs.slice(0, state.analyticsLimit);
    const remaining = filteredTxs.length - visibleTxs.length;
    renderTxGroupList(els.analyticsTxGroups, visibleTxs, '此篩選條件目前沒有明細');

    if (els.analyticsExpandMoreWrap && els.analyticsExpandMoreBtn) {
      if (remaining > 0) {
        els.analyticsExpandMoreWrap.hidden = false;
        els.analyticsExpandMoreBtn.textContent =
          remaining > 50
            ? `再展開 50 筆（剩餘 ${remaining} 筆）`
            : `展開剩餘 ${remaining} 筆（共 ${filteredTxs.length} 筆）`;
      } else {
        els.analyticsExpandMoreWrap.hidden = true;
      }
    }
  }

  function renderAnalyticsView({ forceFromZero = false, animateCharts = true } = {}) {
    syncAnalyticsSegmentedUi();
    if (els.analyticsTimeBars) els.analyticsTimeBars.classList.toggle('is-static', !animateCharts);
    if (els.breakdownList) els.breakdownList.classList.toggle('is-static', !animateCharts);
    if (els.analyticsTagsList) els.analyticsTagsList.classList.toggle('is-static', !animateCharts);
    const { isYear, isCustom, customRange, selectedYear, currentView, prevView } =
      getAnalyticsViewData();
    const periodKey = isYear ? selectedYear : state.selectedMonth;
    const model = computeAnalyticsModel({
      scope: state.analyticsScope,
      periodKey,
      customStart: customRange ? customRange.startDate : '',
      customEnd: customRange ? customRange.endDate : '',
      txType: state.analyticsType,
      dimension: state.analyticsDim,
      selectedDimKey: state.analyticsSelectedDim,
      transactions: currentView.transactions,
      prevTransactions: prevView.transactions,
      todayIso: formatLocalDate(new Date()),
    });

    const dimLabelMap = { category: '分類', payment: '支付方式', ledger: '帳本' };
    if (els.analyticsDonutTitle) {
      els.analyticsDonutTitle.textContent = `${model.txType}${dimLabelMap[model.dimension]}佔比`;
    }
    const activeItem = state.analyticsSelectedDim
      ? model.breakdown.find((b) => b.key === state.analyticsSelectedDim) || null
      : null;
    if (els.breakdownHint) {
      els.breakdownHint.textContent = activeItem ? '再點一次取消篩選' : '點擊圖表或項目篩選';
    }

    const resolveSliceColor = (item, idx) =>
      getAnalyticsDimVisual(item.key, model.dimension, idx).color;
    const onToggleDim = (key) => toggleAnalyticsFilter({ dim: key });

    renderDonutSvg(
      els.donutSvg,
      model.breakdown,
      model.scopedTotal,
      state.analyticsSelectedDim,
      onToggleDim,
      resolveSliceColor,
      null,
      animateCharts,
    );

    const scopeNoun = isYear ? '全年總' : isCustom ? '區間總' : '本月總';
    els.donutCenterLabel.textContent = activeItem
      ? `${activeItem.key}（${activeItem.percentage}%）`
      : `${scopeNoun}${model.txType}`;
    els.donutCenterValue.textContent = formatTxRawAmount(
      model.txType,
      activeItem ? activeItem.amount : model.scopedTotal,
    );
    const donutTargetAmt = activeItem ? activeItem.amount : model.scopedTotal;
    const isDonutHidden =
      model.txType === TX_TYPE.income ? state.privacy.hideIncome : state.privacy.hideExpense;
    if (animateCharts && !isDonutHidden) {
      animateRollNumber(els.donutCenterValue, {
        key: 'donutCenter',
        target: donutTargetAmt,
        format: (v) => formatTxRawAmount(model.txType, v),
        duration: 380,
        startFromZero: true,
        forceFromZero,
      });
    }

    if (els.analyticsTopIncrease) {
      const ti = model.kpi.topIncrease;
      if (!ti) {
        els.analyticsTopIncrease.hidden = true;
        els.analyticsTopIncrease.onclick = null;
      } else {
        const periodWord = isYear ? '較去年' : isCustom ? '較前期' : '較上月';
        const isIncType = model.txType === TX_TYPE.income;
        const isMasked = isIncType ? state.privacy.hideIncome : state.privacy.hideExpense;
        const amtPart = isMasked ? MASKED_AMOUNT : `+${formatCompactCurrency(ti.deltaAmount)}`;
        const pctPart = ti.deltaPct !== null ? `（+${ti.deltaPct}%）` : '（新增）';
        const isSelected = state.analyticsSelectedDim === ti.key;
        els.analyticsTopIncrease.hidden = false;
        els.analyticsTopIncrease.className = `analytics-insight-pill tabular${
          isIncType ? ' is-good' : ' is-warn'
        }${isSelected ? ' is-selected' : ''}`;
        els.analyticsTopIncrease.textContent = `${periodWord}增幅最大：${ti.key} ${amtPart}${pctPart}`;
        els.analyticsTopIncrease.onclick = () => onToggleDim(ti.key);
      }
    }

    els.breakdownList.replaceChildren();
    if (model.breakdown.length === 0) {
      els.breakdownList.appendChild(
        createEl(
          'div',
          'empty-state',
          `${isYear ? '本年' : isCustom ? '此區間' : '本月'}尚無${model.txType}紀錄`,
        ),
      );
    } else {
      const isIncType = model.txType === TX_TYPE.income;
      model.breakdown.forEach((item, idx) => {
        const vis = getAnalyticsDimVisual(item.key, model.dimension, idx);
        const row = createEl(
          'button',
          `breakdown-row${state.analyticsSelectedDim === item.key ? ' is-selected' : ''}`,
        );
        row.type = 'button';
        row.appendChild(createAnalyticsDimBadgeEl(item.key, model.dimension, idx));

        const info = createEl('div', 'breakdown-info');
        const top = createEl('div', 'breakdown-top');
        const topMain = createEl('span', 'breakdown-top-main');
        topMain.appendChild(createEl('span', '', item.key));
        if (item.deltaPct !== null && item.deltaPct !== 0) {
          const isGood = isIncType ? item.deltaPct > 0 : item.deltaPct < 0;
          const sign = item.deltaPct > 0 ? '+' : '';
          topMain.appendChild(
            createEl(
              'span',
              `breakdown-delta tabular ${isGood ? 'is-good' : 'is-warn'}`,
              `${sign}${item.deltaPct}%`,
            ),
          );
        } else if (model.kpi.hasScopedBaseline && item.prevAmount === 0) {
          topMain.appendChild(createEl('span', 'breakdown-delta is-new', '新'));
        }
        top.appendChild(topMain);
        top.appendChild(
          createEl(
            'span',
            'tabular',
            `${formatTxRawAmount(model.txType, item.amount)}（${item.percentage}%）`,
          ),
        );
        const track = createEl('div', 'breakdown-track');
        const fill = createEl('div', 'breakdown-fill');
        fill.style.width = `${Math.max(item.percentage, 3)}%`;
        fill.style.backgroundColor = vis.color;
        fill.style.setProperty('--bar-idx', String(Math.min(idx, 10)));
        track.appendChild(fill);
        info.append(top, track);
        row.appendChild(info);
        row.addEventListener('click', () => onToggleDim(item.key));
        els.breakdownList.appendChild(row);
      });
    }

    lastRenderCache = { model, transactions: currentView.transactions };
    renderAnalyticsKpiGrid(model, { forceFromZero, animateCharts });
    renderAnalyticsTimeChart(model);
    renderAnalyticsTopMerchants(model);
    renderAnalyticsTopTransactions(model);
    renderAnalyticsTagsCard(model);
    renderAnalyticsDrilldown(model, currentView.transactions);
  }

  function renderDrilldownOnly() {
    if (!lastRenderCache) {
      renderAnalyticsView({ animateCharts: false });
      return;
    }
    renderAnalyticsDrilldown(lastRenderCache.model, lastRenderCache.transactions);
  }

  function renderAnalyticsTagsCard(model) {
    if (!els.analyticsTagsCard || !els.analyticsTagsList) return;
    const tags = Array.isArray(model.tagSummary) ? model.tagSummary : [];
    if (tags.length === 0) {
      els.analyticsTagsCard.hidden = true;
      els.analyticsTagsList.replaceChildren();
      return;
    }
    els.analyticsTagsCard.hidden = false;
    els.analyticsTagsList.replaceChildren();
    const maxTagTotal = Math.max(1, ...tags.map((t) => t.total));
    for (const item of tags.slice(0, 8)) {
      const isSelected = state.analyticsSelectedTag === item.tag;
      const row = createEl('button', `breakdown-row${isSelected ? ' is-selected' : ''}`);
      row.type = 'button';
      const badge = createEl('span', 'tag-analytics-badge', '#');
      badge.setAttribute('aria-hidden', 'true');
      row.appendChild(badge);
      const info = createEl('div', 'breakdown-info');
      const top = createEl('div', 'breakdown-top');
      top.append(
        createEl('span', 'breakdown-top-main', `${item.tag} · ${item.count} 筆`),
        createEl('span', 'tabular', `${formatTxRawAmount(model.txType, item.total)}（${item.percentage}%）`),
      );
      const track = createEl('div', 'breakdown-track');
      const fill = createEl('div', 'breakdown-fill');
      fill.style.width = `${Math.max(4, Math.round((item.total / maxTagTotal) * 100))}%`;
      fill.style.backgroundColor = '#32ADE6';
      track.appendChild(fill);
      info.append(top, track);
      row.appendChild(info);
      row.addEventListener('click', () => toggleAnalyticsFilter({ tag: item.tag }));
      els.analyticsTagsList.appendChild(row);
    }
  }

  return {
    render: renderAnalyticsView,
    renderDrilldownOnly,
  };
}
