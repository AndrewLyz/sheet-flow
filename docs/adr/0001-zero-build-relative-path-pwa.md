---
status: accepted
---

# 零建置純靜態 PWA 與嚴格相對路徑

SheetFlow 部署於 GitHub Pages 的儲存庫子路徑（`/sheet-flow/`），並以可離線執行的 iOS Standalone PWA 形式安裝於主畫面。我們選擇純 HTML5、CSS3 與 Vanilla ES6+ 開發，不使用外部 CDN 或任何建置工具，且於 `index.html`、`manifest.json` 與 `sw.js` 全面採用 `./` 相對路徑。

## 影響與結果

- 所有靜態資源皆可 100% 預先快取供離線啟動，不依賴 bundler 設定，也無外部 CDN 失效風險。
- 推送至 GitHub Pages 即可直接執行，無需 CI 建置流程，且子路徑託管不會破壞資源引用或 Service Worker scope 解析。
- 圖表與圖示須以純 CSS／內嵌 SVG 與本地靜態 PNG 檔案實作，不引入第三方套件。
