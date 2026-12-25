---
status: accepted
---

# 零建置純靜態 PWA 與嚴格相對路徑

SheetFlow 部署於 GitHub Pages 的儲存庫子路徑（`/sheet-flow/`），並以可離線執行的 iOS Standalone PWA 形式安裝於主畫面。我們選擇純 HTML5、CSS3 與 Vanilla ES6+ 開發，不使用外部 CDN 或任何建置工具，且於 `index.html`、`manifest.json` 與 `sw.js` 全面採用 `./` 相對路徑。

## 影響與結果

- 所有靜態資源皆可 100% 預先快取供離線啟動，不依賴 bundler 設定，也無外部 CDN 失效風險。
- 推送至 GitHub Pages 即可直接執行，無需 CI 建置流程，且子路徑託管不會破壞資源引用或 Service Worker scope 解析。
- 圖表與圖示須以純 CSS／內嵌 SVG 與本地靜態 PNG 檔案實作，不引入第三方套件。

## v0.15.7.0 修訂補充

- **指定快取與查詢參數離線命中**：`sw.js` 優先比對當前 `CACHE_NAME` 並啟用 `ignoreSearch: true`（讓 `?splash=1` 等參數在離線時也能命中 precache），非導覽請求失敗時以 `Response.error()` 收尾避免未捕獲錯誤。
- **手動更新防離線變磚（Q5）**：手動「檢查更新」絕不在新 Service Worker 安裝完成前清空舊快取或反註冊 SW；背景更新維持靜默等待下次啟動生效。
- **真 LRU 月快取與年份狀態對齊（Q4）**：`pruneRemoteCache` 改依最近存取順序（`lruMonths`）淘汰舊月份並略過未來空月；當快取淘汰某年份月份時，透過 `consumeEvictedYears()` 同步清除 `state.syncedYears`，避免切回舊年份誤顯示 `$0`。

