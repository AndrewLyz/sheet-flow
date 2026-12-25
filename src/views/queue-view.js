/**
 * SheetFlow — 視圖層：同步佇列抽屜（失敗重試、丟棄、更名任務管理）
 */

import { SYNC_STATUS, QUEUE_OP } from '../domain.js';
import { sortSyncQueueForDisplay } from '../tags-and-templates.js';
import { closeAllOpenSwipeRows } from './optics-and-gestures.js';

export function createQueueView({ store, state, els, helpers, actions }) {
  const { createEl, formatTxRawAmount } = helpers;
  const {
    setStageDepth,
    closeLedgerPopover,
    closeQuickTemplatesPopover,
    renderAll,
    runBackgroundSync,
    triggerFullSync,
    openEditSheet,
    openConfirmDialog,
  } = actions;

  function closeQueueSheet() {
    if (!els.queueModal) return;
    els.queueModal.hidden = true;
    if (els.queueSheetPanel) els.queueSheetPanel.style.transform = '';
    if (
      els.settingsModal.hidden &&
      els.editModal.hidden &&
      (!els.searchModal || els.searchModal.hidden)
    ) {
      setStageDepth(false);
    }
  }

  function renderQueueSheet() {
    if (!els.queueList || !els.queueSummaryText) return;
    const queue = sortSyncQueueForDisplay(store.getQueue());
    const pendingRenames = store.getPendingRenames();
    const failedRenamesCount = pendingRenames.filter((r) => r.status === 'failed').length;
    const failedCount =
      queue.filter((i) => i.syncStatus === SYNC_STATUS.failed).length + failedRenamesCount;
    const pendingCount = queue.filter((i) => i.syncStatus === SYNC_STATUS.pending).length;

    const parts = [];
    if (failedCount > 0) parts.push(`失敗 ${failedCount} 筆`);
    if (pendingCount > 0) parts.push(`待同步 ${pendingCount} 筆`);
    if (pendingRenames.length > 0) parts.push(`更名 ${pendingRenames.length} 筆`);
    els.queueSummaryText.textContent = parts.length > 0 ? parts.join(' · ') : '目前沒有待同步項目';

    if (els.queueRetryFailedBtn) {
      els.queueRetryFailedBtn.hidden = failedCount === 0;
    }
    if (els.queueSyncAllBtn) {
      els.queueSyncAllBtn.disabled =
        state.isSyncing || (queue.length === 0 && pendingRenames.length === 0);
      els.queueSyncAllBtn.textContent = state.isSyncing ? '同步中…' : '立即同步';
    }

    els.queueList.replaceChildren();
    if (queue.length === 0 && pendingRenames.length === 0) {
      els.queueList.appendChild(createEl('div', 'empty-state', '所有資料皆已與雲端同步'));
      return;
    }

    const opLabelMap = {
      [QUEUE_OP.create]: '新增',
      [QUEUE_OP.update]: '修改',
      [QUEUE_OP.delete]: '刪除',
    };

    for (const item of queue) {
      const isFailed = item.syncStatus === SYNC_STATUS.failed;
      const card = createEl('div', `queue-item-card${isFailed ? ' is-failed' : ''}`);
      const top = createEl('div', 'queue-item-top');
      const badges = createEl('div', 'queue-item-badges');
      badges.appendChild(
        createEl('span', `queue-op-badge is-${item.op}`, opLabelMap[item.op] || '變更'),
      );
      badges.appendChild(
        createEl(
          'span',
          `queue-status-badge ${isFailed ? 'is-failed' : 'is-pending'}`,
          isFailed ? '失敗' : '待同步',
        ),
      );
      top.append(badges, createEl('span', 'queue-item-date tabular', item.date || ''));
      card.appendChild(top);

      const main = createEl('div', 'queue-item-main');
      const titleText = item.merchant ? `${item.merchant} · ${item.category}` : item.category;
      main.append(
        createEl('span', 'queue-item-title', titleText || '記帳紀錄'),
        createEl('span', 'queue-item-amt tabular', formatTxRawAmount(item.type, item.amount)),
      );
      card.appendChild(main);

      if (isFailed && item.lastError) {
        card.appendChild(createEl('div', 'queue-error-box', item.lastError));
      }

      const actionsWrap = createEl('div', 'queue-item-actions');
      if (isFailed) {
        const retryBtn = createEl('button', 'queue-action-btn is-primary', '重試');
        retryBtn.type = 'button';
        retryBtn.addEventListener('click', () => {
          store.retryQueueItem(item.id);
          renderAll();
          renderQueueSheet();
          void runBackgroundSync().then(() => {
            if (els.queueModal && !els.queueModal.hidden) renderQueueSheet();
          });
        });
        actionsWrap.appendChild(retryBtn);
      }
      if (item.op !== QUEUE_OP.delete) {
        const editBtn = createEl('button', 'queue-action-btn', '編輯');
        editBtn.type = 'button';
        editBtn.addEventListener('click', () => {
          closeQueueSheet();
          openEditSheet(item);
        });
        actionsWrap.appendChild(editBtn);
      }
      const discardBtn = createEl('button', 'queue-action-btn is-danger', '丟棄');
      discardBtn.type = 'button';
      discardBtn.addEventListener('click', async () => {
        const label = item.merchant || item.category || '此筆紀錄';
        const ok = await openConfirmDialog({
          title: `丟棄「${label}」的同步變更？`,
          message:
            item.op === QUEUE_OP.create
              ? '丟棄後這筆尚未上傳的新紀錄將會被刪除。'
              : '丟棄後將還原為雲端原本的紀錄狀態。',
          confirmLabel: '丟棄',
          danger: true,
        });
        if (!ok) return;
        store.discardQueueItem(item.id);
        renderAll();
        renderQueueSheet();
      });
      actionsWrap.appendChild(discardBtn);
      card.appendChild(actionsWrap);
      els.queueList.appendChild(card);
    }

    for (const rn of pendingRenames) {
      const isFailed = rn.status === 'failed';
      const card = createEl('div', `queue-item-card${isFailed ? ' is-failed' : ''}`);
      const top = createEl('div', 'queue-item-top');
      top.appendChild(createEl('span', 'queue-op-badge is-update', '更名'));
      top.appendChild(
        createEl(
          'span',
          `queue-status-badge ${isFailed ? 'is-failed' : 'is-pending'}`,
          isFailed ? '失敗' : '待同步',
        ),
      );
      card.appendChild(top);
      card.appendChild(createEl('div', 'queue-item-title', `${rn.oldName} → ${rn.newName}`));
      if (isFailed && rn.lastError) {
        card.appendChild(createEl('div', 'queue-error-box', rn.lastError));
      }
      const actionsWrap = createEl('div', 'queue-item-actions');
      if (isFailed) {
        const retryBtn = createEl('button', 'queue-action-btn is-primary', '重試');
        retryBtn.type = 'button';
        retryBtn.addEventListener('click', () => {
          store.retryPendingRename?.(rn.id);
          renderAll();
          renderQueueSheet();
          void runBackgroundSync().then(() => {
            if (els.queueModal && !els.queueModal.hidden) renderQueueSheet();
          });
        });
        actionsWrap.appendChild(retryBtn);
      }
      const discardBtn = createEl('button', 'queue-action-btn is-danger', '放棄');
      discardBtn.type = 'button';
      discardBtn.addEventListener('click', async () => {
        const ok = await openConfirmDialog({
          title: `放棄更名「${rn.oldName} → ${rn.newName}」？`,
          message: '放棄後將移除此待同步更名任務，並解除對設定同步的阻擋（試算表既有歷史列不受影響）。',
          confirmLabel: '放棄',
          danger: true,
        });
        if (!ok) return;
        store.removePendingRename(rn.id);
        renderAll();
        renderQueueSheet();
        void runBackgroundSync();
      });
      actionsWrap.appendChild(discardBtn);
      card.appendChild(actionsWrap);
      els.queueList.appendChild(card);
    }
  }

  function openQueueSheet() {
    if (!els.queueModal) return;
    closeAllOpenSwipeRows();
    closeLedgerPopover();
    closeQuickTemplatesPopover();
    renderQueueSheet();
    els.queueModal.hidden = false;
    setStageDepth(true);
  }

  function bindEvents() {
    if (els.queueDoneBtn) {
      els.queueDoneBtn.addEventListener('click', closeQueueSheet);
    }
    if (els.queueModal) {
      els.queueModal.addEventListener('click', (e) => {
        if (e.target === els.queueModal) closeQueueSheet();
      });
    }
    if (els.queueSyncAllBtn) {
      els.queueSyncAllBtn.addEventListener('click', async () => {
        await triggerFullSync();
        if (els.queueModal && !els.queueModal.hidden) renderQueueSheet();
      });
    }
    if (els.queueRetryFailedBtn) {
      els.queueRetryFailedBtn.addEventListener('click', async () => {
        store.retryAllFailed();
        for (const rn of store.getPendingRenames()) {
          if (rn.status === 'failed') store.retryPendingRename?.(rn.id);
        }
        renderAll();
        renderQueueSheet();
        await triggerFullSync();
        if (els.queueModal && !els.queueModal.hidden) renderQueueSheet();
      });
    }
  }

  return {
    closeQueueSheet,
    renderQueueSheet,
    openQueueSheet,
    bindEvents,
  };
}
