---
status: accepted
---

# 採用純淨 Apple 原生 Variant A（懸浮雙膠囊）與零捲動輸入 Sheet

經由獨立原型分支 `prototype/ios-ui-variants` 上的三種結構變體實機互動驗證後，決定將 **Variant A（懸浮雙膠囊）** 與 7 項 iOS 原生操作習慣正式導入 SheetFlow 主程式（`v0.03.0.0`）：

1. **架構與版面選擇（Variant A）**：
   - 頂部採黏貼式毛玻璃（Frosted Glass）Large Title 導覽列，整合月份切換、同步狀態膠囊與右上角設定齒輪按鈕；低頻的「連線與設定」改以可拖曳關閉的 Bottom Sheet 呈現。
   - 底部採「懸浮雙膠囊」：左側為毛玻璃「明細／分析」切換膠囊（含佇列未同步徽章），右側為獨立圓形 Apple Blue `＋` 懸浮按鈕。
   - 全面採用 SF Symbols 風格等寬內嵌 SVG ＋ Apple 系統色圓角方塊徽章取代 Emoji，支援 `prefers-color-scheme` 純淨淺／深色模式。
2. **明細手勢、分組與圓環圖篩選**：
   - 記帳明細依日期降冪分組（`今天`、`昨天`、日期＋週次）並顯示當日收支小計；手動同步維持點擊頂部同步狀態膠囊觸發（不啟用列表下拉同步，避免與日常向下瀏覽或手勢衝突）。
   - 移除每列裸露的編輯／刪除按鈕，改為「輕點列開啟編輯 Sheet ＋ 左滑刪除 ＋ 4 秒復原 Toast」；刪除當下即寫入 `queueDeleteTransaction` 保障離線安全，並延遲 4 秒才觸發背景 GAS 同步，讓使用者可於 Toast 點擊「復原」透過 `discardQueueItem` 或 `restoreQueueItem` 無損復原（於連環刪除或 `pagehide` 時立即送出佇列）。
   - 「分析」視圖改用純內嵌 SVG 圓環圖（Donut Chart），點擊圓環區段或分類列可即時篩選下方明細。
3. **零捲動新增／編輯 Bottom Sheet 與計算機鍵盤**：
   - 針對單手快速記帳需求，將「記一筆／編輯」Bottom Sheet 排版最佳化至免上下捲動即可看見並按到所有元件：Header 整合 `支出／收入` 滑動分段控制、4×2 精簡分類格、單排 5 顆付款方式膠囊、快捷日期膠囊（`今天`/`昨天`/`其他日期`）與備註欄，以及 4 欄式計算機鍵盤（支援 `+` / `-`、`00` 與動態 `=` / `✓` 按鍵）。
   - 完全淘汰 `<select>` 下拉選單，並支援抓著頂部 Grabber 橫條下滑關閉。

## 影響與結果

- `gas/Code.gs` 與既有離線同步契約維持不變，不需重新部署後端。
- `app.js` 保留既有 `createAmountKeypad`、`createLedgerStore` 與 `createSyncEngine` 公開介面以維持測試與舊有整合相容，同時新增 `createCalculatorKeypad`、`groupTransactionsByDate`、`CATEGORY_VISUALS` 與 `store.restoreQueueItem`。
