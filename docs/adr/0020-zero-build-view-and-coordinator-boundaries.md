# ADR-0020：零建置 ES Module 視圖與同步協調器邊界（P5b）

- **狀態**：已採用（v0.16.1.0）
- **日期**：2026-12-25
- **關聯**：ADR-0001、ADR-0019

## 背景與問題

隨著 F1–F3 與 P1–P5a 功能持續擴充，`app.js` 膨脹至 6,800 行，混合了同步退避／跨分頁互斥鎖、主帳本清單與批次操作、同步佇列抽屜、常用範本浮層，以及分類視覺／分期／`#標籤` 結清彈窗等職責。此外：

1. `src/tags-and-templates.js` 與 `src/analytics.js` 內仍各自維護 `TX_TYPE`、`SYNC_STATUS`、`MASKED_AMOUNT`、`formatLocalDateFallback`、`normalizeLedgerNameFallback` 與 UTC 日期加減等重複實作。
2. `src/views/settings-view.js`（分類／帳本／付款方式）與 `app.js`（常用記帳範本）各自複製了 140–180 行幾乎相同的垂直拖曳排序 pointer handler，容易在清理監聽器或無障礙降級時產生分歧。

## 決策

在**完全零行為變更（zero behavior change）**與**不動 `gas/Code.gs`** 的前提下，執行純結構重構：

1. **單一領域來源收斂**：
   - `src/tags-and-templates.js` 改從 `./domain.js` 匯入 `TX_TYPE`、`SYNC_STATUS`、`MASTER_LEDGER_NAME`、`isPlainObject`、`normalizeLedgerName`、`formatLocalDate`。
   - `src/analytics.js` 改從 `./domain.js` 匯入 `MASKED_AMOUNT`、`TX_TYPE`、`formatLocalDate`、`normalizeLedgerName`、`shiftIsoDays`，移除重複的 `parseIsoDateUtc` 與 fallback 函式，`shiftIsoDate` 直接委派給 `shiftIsoDays`。
2. **共用垂直拖曳排序助手**：
   - 於 `src/views/optics-and-gestures.js`（保持 `src/gestures-and-motion.js` 無 DOM 依賴）抽出 `attachVerticalListReorder(...)`，支援 pointer capture、`autoScroll`、reduced-motion 立即結算與外部取消註冊（`onRegisterCancel`）。
   - `src/views/settings-view.js`（`autoScroll: false`）與 `src/views/templates-view.js`（`autoScroll: true`）共用該助手。
3. **自 `app.js` 抽出 5 個高內聚工廠模組**：
   - `src/sync-coordinator.js`（`createSyncCoordinator`）：同步狀態徽章、退避重試、`navigator.locks` 跨分頁互斥鎖、月份／年度按需同步、喚醒同步與 `online`/`offline` 協調。
   - `src/views/ledger-view.js`（`createLedgerView`）：主帳本交易分組清單、隱私遮罩按鈕、狀態橫幅、帳本切換選單、同期消費節奏徽章與批次多選／刪除工具列。
   - `src/views/queue-view.js`（`createQueueView`）：同步佇列抽屜（失敗重試、編輯、丟棄、更名任務）。
   - `src/views/templates-view.js`（`createTemplatesView`）：常用快速記帳範本浮層、快速記帳、範本拖曳排序與帶入編輯器。
   - `src/views/modals-view.js`（`createModalsView`）：分類圖示／顏色自訂彈窗、分期展開預覽彈窗、`#標籤` 結清／換標籤彈窗，以及篩選清單複製與 CSV 匯出流程。
4. **相容與安全契約**：
   - 保留 `app.js` 所有既有的公開測試 API（`updateQueueItem`、`updateRemoteTransaction`、`deleteRemoteTransaction`、`checkLedgerUsage` 等）與跨檔案 `tests/static-checks.test.mjs` 靜態契約（`create*View` 工廠、參數袋完整性、跨模組未宣告識別字檢查）。
   - 保留 `handleOutsideLedgerStart`、`stopImmediatePropagation`、`armOutsideGestureShield` 於 `app.js`。
   - 將全部 5 個新模組加入 `sw.js` `PRECACHE_ASSETS`，確保離線冷啟動完整可用。

## 影響與取捨

- **優點**：`app.js` 瘦身約 2,300+ 行（降至 4,500 行以下），職責邊界清晰、便於後續單元測試與局部維護；拖曳排序與日期／正規化邏輯各自收斂至單一來源。
- **取捨**：無建置 ES Module 之下多出 5 個 HTTP 模組請求，但由 Service Worker `PRECACHE_ASSETS` 一次性快取覆蓋，離線與二次載入無額外延遲。
