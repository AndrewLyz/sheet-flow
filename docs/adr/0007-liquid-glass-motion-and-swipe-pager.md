---
status: accepted
---

# iOS 26 Liquid Glass 動態玻璃與雙軌橫向滑動切換設計

延續 `ADR-0006` 的 Variant A（懸浮雙膠囊）骨架，於 `v0.04.0.0` 為 SheetFlow 導入 iOS 原生動效與動態玻璃材質，同時嚴格保留「左滑刪除」與「零捲動記一筆 Sheet」的手感：

1. **雙軌橫向手勢協調（Swipe Pager + Liquid Glass Lens）**：
   - `明細`（page `0`）與 `分析`（page `1`）並排置於 `#pager-viewport` / `#pager-track` 水平軌道，滑動或點擊皆同步驅動上方頁面位移與底部 `#glass-tab-lens` 動態玻璃透鏡滑塊。
   - **底部膠囊拖曳**：按住 `.glass-tabs` 左右拖曳時，透鏡呈微幅放大折射狀態（`scale(1.06, 1.09)`）並連續跟手切換頁面。
   - **內容區滑動不衝突**：在頁面空白處、摘要橫條、圖表區可自由跟手橫滑切換；僅在手指落於明細列 `.tx-row-fg` 且往左滑（於 `明細` 頁）時保留「左滑刪除」，於 `分析` 頁往右滑則支援滑回 `明細`。
2. **純 CSS 多層 Liquid Glass 與環境微光**：
   - 為背景加入極淡系統色環境光暈（`.app-shell::before`），並於 `.top-header`、`.month-pill`、`.icon-circle-btn`、`.sync-pill`、`.glass-tabs`、`.glass-tab-lens`、`.fab-circle` 與 `.sheet-grab-area` 疊加高飽和毛玻璃濾鏡、頂緣高光反光線（Specular Rim）與內層折射陰影，淺／深色皆清晰可讀。
3. **微互動節奏與無障礙降階**：
   - **iOS Sheet 景深縮放**：開啟 `#edit-modal` 或 `#settings-modal` 時，背景 `#app-stage` 退後縮放並轉為圓角卡片；下滑關閉過程隨拖曳進度即時放大復原。
   - **月份方向滑動＋數字跳動**：切換月份具左／右方向進場動畫，摘要金額以 `requestAnimationFrame` 平滑跳動；進入 `分析` 時圓環圖彈性展開。
   - **降階支持**：於 `@media (prefers-reduced-motion: reduce)` 下關閉非必要位移與關鍵影格動畫，並於 JS 數字動畫直接顯示最終值。
4. **雙純函式決策邊界**：
   - `computeSwipeTargetPage({ currentPage, deltaX, viewportWidth, velocityX })`：依位移超過 `22%` 寬度或快速輕撥（`|velocityX| >= 0.35`）決定貼合目標頁，邊界鉗制 `[0, 1]`。
   - `computeMonthSlideDirection(prevMonth, nextMonth)`：判定月份切換方向（`1` / `-1` / `0`）。

## 影響與結果

- 所有手勢與材質皆採純 CSS + Vanilla JS 實作，維持零外部套件與 100% 離線可用。
- `gas/Code.gs` 與離線佇列邏輯零更動。

## v0.15.7.0 修訂補充

- **靜態銀絲光影（Q3）**：`glass-flat` 的 `.canvas-wave-svg` 保留銀絲波浪與細顆粒質感，但停用 18 秒無限 `waveDrift` 位移動畫，避免背後多層 `backdrop-filter` 在行動裝置持續 60fps 重算造成耗電發熱。
- **延遲 WebGL 與動態 GPU 圖層**：`createDropletLensRenderer` 改於 `glass-flat` 主題啟用時才延遲建立 WebGL context（`paper-light` / `paper-dark` 零 WebGL 開銷）；移除 `.app-stage` 與 `.tx-swipe-circle` 的永久 `will-change`，改於開啟彈窗／拖曳滑動期間按需啟用。

## v0.15.10.0 修訂補充（底部膠囊移出 `#app-stage` 與抽屜淡出）

- 將 `.bottom-dock`、`.bottom-safe-curtain` 與 `#batch-action-bar` 移至 `#app-stage` 外層作為同級元素，避免 `#app-stage.is-sheet-open` 套用 `transform: scale(0.945)` 時破壞 `position: fixed` 的定位基準造成開關抽屜位移跳動。
- 任一 Bottom Sheet 開啟期間（`#app-stage.is-sheet-open`），底部膠囊與批次列平滑淡出（`opacity: 0; pointer-events: none; 180ms ease`），防止半透明 Liquid Glass 抽屜下緣透出模糊的頁籤圖示幹擾閱讀。

