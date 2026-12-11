# SheetFlow MVP 規格說明書

## 總覽

**SheetFlow**（`sheet-flow`）是一款個人現金流記帳漸進式網頁應用程式（PWA），部署於 GitHub Pages（`https://<username>.github.io/sheet-flow/`），以 Google Apps Script（GAS）連動 Google Sheets 作為 **Cloud Ledger（雲端帳本）**，並針對 iPhone Safari 加入主畫面（Standalone PWA）的單手操作與 iOS 原生手感進行最佳化。

## 技術架構與部署限制

1. **零建置 Vanilla 前端**：採用純 HTML5、CSS3 與 Vanilla JavaScript（ES6+）開發，不依賴任何外部 CDN 或複雜建置工具（免 `npm run build`），確保離線時所有靜態資源可 100% 快取執行。
2. **嚴格相對路徑**：所有靜態資源引用、Service Worker 註冊與快取清單，以及 `manifest.json` 的 `start_url` 與 `scope` 一律使用 `./` 相對路徑，嚴禁使用根目錄絕對路徑（`/`），確保與 `/sheet-flow/` 子路徑完全相容。
3. **後端檔案位置**：Google Apps Script 程式碼集中放置於 `gas/Code.gs`，方便使用者直接複製貼上到 Google Sheets 的指令碼編輯器。
4. **零依賴儲存庫測試**：使用 Node 內建測試執行器（`node --test`）將測試保留於 `tests/` 目錄（不建立 `package.json` 或 `node_modules`），不影響 GitHub Pages 純靜態部署。

## 安全性與設定機制（BYOC）

- 程式碼中嚴禁寫死任何 Google Sheet ID、GAS Web App 網址或驗證密鑰（Token）。
- 首次開啟 App 若於 `localStorage` 偵測不到有效設定，自動開啟可拖曳關閉的「連線與設定」Bottom Sheet 並顯示引導橫幅；關閉後仍可直接使用「明細」與右下方 `+` 按鈕先行離線暫存至本機 **Sync Queue（待同步佇列）**。
- 使用者手動輸入：
  1. **GAS Web App URL**
  2. **自訂通關密鑰（Token）**
- 設定值僅儲存於該裝置瀏覽器的 `localStorage`。
- 設定 Sheet 提供「測試連線」按鈕，透過 `GET ?action=ping&token=...` 驗證 GAS 與 Token 是否正確；測試成功後自動觸發佇列補傳。

## 核心功能需求

### 1. 主介面與懸浮雙膠囊導覽（Variant A · iOS Liquid Glass 動態玻璃）
- **固定毛玻璃頂部列**：左側顯示純月份膠囊（`YYYY年 M月`，輕點開啟原生月份選單；整個頂部列空白與標題區支援左右滑動切換上／下月＋方向動畫，並移除不易按到的左右箭頭鈕）；右側配置同步狀態膠囊與設定按鈕；Large Title 標題列顯示目前 **Ledger（帳本）** 名稱＋月份標示（例如 `日常帳本 · 12月`），點擊可彈出帳本切換選單。
- **底部懸浮雙膠囊 Dock（Liquid Glass）**：
  - 左側動態玻璃雙分頁膠囊：`明細` / `分析` 內含可拖曳滑動的 **Liquid Glass 透鏡滑塊（`#glass-tab-lens`）** 與待同步總數徽章，點擊或左右拖曳膠囊皆可帶動上方視圖滑動切換。
  - 右側獨立圓形 Apple 藍 `＋` 懸浮按鈕：隨時一指叫出「記一筆」Bottom Sheet。
- **雙頁橫向滑動軌道（`#pager-viewport` / `#pager-track`）**：`明細` 與 `分析` 並排渲染，非明細列空白區與圖表區支援全頁跟手橫滑切換，明細列左滑刪除不與換頁手勢衝突。
- **iOS Sheet 景深與動態微互動**：開啟「記一筆」或「設定」Sheet 時背景 `#app-stage` 退後微縮呈現圓角景深；月份切換具方向性滑動與金額跳動過渡；`分析` 圓環圖具進場展開動畫（尊重 `prefers-reduced-motion`）。
- **日期分組卡片與金額隱私切換**：
  - 「本月支出／本月收入／本月結餘」右側各附小眼睛切換按鈕：分別隱藏**所有支出數字**、**所有收入數字**，或一鍵隱藏／顯示**所有收入與支出數字**，隱藏時保持相同字體大小改以 `****`（`*` 字號）遮蔽顯示並記住裝置偏好。
  - **Ledger Month（帳務月份）** 明細依日期降冪分組（`今天 · M月D日（週X）`、`昨天 · ...`），各組右上顯示當日支出／收入小計。
  - 點擊頂部同步狀態膠囊可依序補傳佇列並拉取所選月份雲端明細（不在列表下拉手勢自動觸發同步）。

### 2. 加高免捲動新增／編輯 Bottom Sheet 與計算機鍵盤
- **貼近頂部且單屏免捲動**：記帳／編輯 Sheet（`.sheet-panel-editor`）高度延伸至螢幕頂部安全區域下方，放大金額字體與 4 欄計算機鍵盤按鍵高度以提升單手點擊手感，同時在 `390×844` 與 `375×667` 保持零垂直捲動；頂部 Grabber 支援下滑關閉。
- **Transaction Type（收支類型）切換**：Sheet 頂部滑動分段切換 `支出`（預設）／`收入`（維持純收支現金流，不實作「轉帳」類型或「帳戶餘額」追蹤）。
- **金額輸入與 4 欄式計算機鍵盤**：
  - 放大等寬千分位顯示，含算式預覽（如 `85 + 35 =`）。
  - 4 欄鍵盤提供 `0–9`、`00`、`C`、`⌫` 與 `+` / `-` 加減運算；輸入運算子時送出鍵動態變為 `=`，結算後變為 `✓` 送出（金額必須為大於 `0` 的新台幣整數）。
  - 所有表單 `<input>` 字體至少 `16px`，避免 iOS Safari 自動放大。
- **核心記帳欄位與多帳本歸屬**：依序涵蓋 **日期**（必填，預設當天；iOS 日期選單點「重置」清空時一律跳回**今日**並同步回寫輸入框，不另設額外今日按鈕）、**金額**（必填，正整數）、**Merchant（店家／對象）**（選填，未輸入關鍵字時僅顯示**目前帳本＋類型＋分類**歷史用過的店家，再點一次已選店家即清空；輸入文字時跨全部常用店家搜尋，仍不反向連動分類）、**Category（分類）**（單層單選，共用清單，可新增／更名／刪除／排序）、**Payment Method（支付方式）**（單層單選，共用清單，可新增／更名／刪除／排序）、**Ledger（帳本）** 膠囊列（新增預設帶入目前帳本；編輯可移轉至其他帳本）與 **備註**（選填）；並保留 `支出／收入` 分類切換。
  - **帳本預設**：`日常帳本`（支援於「設定 → 帳本與分類」新增、更名同步歷史、拖曳排序；已有明細的帳本禁止刪除，且至少保留 1 本）
  - **支出預設（6 項）**：`飲食`、`交通`、`居住日用`、`運動娛樂`、`個人打理`、`固定與其他`
  - **收入預設（5 項）**：`薪資`、`獎金`、`投資`、`副業`、`其他`
  - **支付方式預設（3 項）**：`現金`、`信用卡`、`數位扣款`
- **明細篩選與項目管理**：
  - 「明細」與「分析」頁僅顯示並統計目前所選 **Ledger（帳本）** 當月資料；「明細」頁提供 **支出分類** 與 **支付方式** 雙排篩選膠囊（自動涵蓋當月出現的舊版／已刪除歷史名稱）。
  - 「設定」Sheet 內建「帳本與分類」分頁，支援「帳本／支出／收入／支付／店家」新增、更名與刪除，持久化保存並同步至 Google Sheets `Settings` 工作表（`legacyLedger` 同步紀錄既有空白帳本列之預設目標）。更名時同步串聯改寫本機與雲端 `Transactions` 歷史明細，有明細的帳本禁止刪除。
- **歷史資料向下相容**：缺少 `店家／對象` 欄位、含舊版名稱或已刪除／更名項目之歷史紀錄皆可正常讀取、顯示、統計與編輯。

### 3. 明細手勢、圓環分析與離線優先 Optimistic UI
- **輕點編輯 ＋ 左滑刪除 ＋ 4 秒復原 Toast**：
  - 輕點任一明細直接開啟編輯 Bottom Sheet（若為未同步修改列，提供「還原」可恢復為雲端快取版）。
  - 往左滑動明細露出紅色「刪除」按鈕並點擊後刪除（不可直接左滑到底刪除），立即於畫面移除並浮出 4 秒 **`已刪除 · 復原`** Toast；刪除操作同步寫入離線佇列並延遲 4 秒才送出背景同步，期間點擊「復原」可無損恢復該筆紀錄，超過 4 秒或連環刪除／離頁時自動同步至雲端。
- **互動式純 SVG 圓環圖（分析視圖）**：不引入外部套件，以純內嵌 SVG 繪製支出佔比圓環圖與分類長條列表；點擊圓環區塊或分類列可即時篩選下方明細，再點一次或點「顯示全部」取消篩選。
- **佇列合併與同步順序（Last-Write-Wins）**：
  - 同筆 `id` 連續異動自動合併精簡（`create+update → create`、`create+delete → 移除`、`update+update → update`、`update+delete → delete`）。
  - 同步嚴格依 `create → update → delete` 順序補傳後再執行 `action=list`；未上雲的本地編輯／刪除不會被遠端快取覆蓋。
  - 離線或暫時性錯誤保留為 `待同步` 自動重試；驗證錯誤或 `update` 遇 `NOT_FOUND` 標記為 `同步失敗`；`delete` 遇 `NOT_FOUND` 視為冪等成功。

## iOS PWA 與介面體驗規範

- **`manifest.json`**：`name: "SheetFlow"`、`short_name: "SheetFlow"`、`display: "standalone"`、`start_url: "./"`、`scope: "./"`。
- **實體 PNG 圖示與 iOS Meta**：產生實心背景的 `icons/icon-192.png` 與 `icons/icon-512.png`，並於 `index.html` `<head>` 正確加入 `apple-touch-icon`、`apple-mobile-web-app-capable`、`apple-mobile-web-app-status-bar-style` 與 `viewport-fit=cover`。
- **Service Worker（`sw.js`）**：具備版本號快取清理與 `cache: 'reload'` 預快取繞過機制（避免受 GitHub Pages `max-age=600` HTTP 快取污染），登記採 `updateViaCache: 'none'` 並於設定底部提供「檢查更新」按鈕；對同源靜態資源採 Cache-First 策略，導覽離線時回退 `./index.html`，跨網域 GAS 請求、`/sw.js` 本身與非 `GET` 請求直接放行不快取。
- **視覺與安全區域**：純淨 Apple 原生 Liquid Glass 質感，跟隨系統 `prefers-color-scheme` 自動切換純白／純黑極簡淺深色模式，鎖定外層視窗防止 iOS 橡皮筋捲動帶動頂部列，妥善使用 `env(safe-area-inset-top)` 與 `env(safe-area-inset-bottom)` 避開動態島與底部導覽橫條，並尊重 `prefers-reduced-motion`。

## 後端 Google Apps Script 規格（`gas/Code.gs`）

- **自動初始化與擴充**：提供 `setupSheet()` 並於讀寫前自動檢查；`Transactions` 標題列為 10 欄：`ID`、`日期`、`類型`、`分類`、`金額`、`付款方式`、`備註`、`同步時間`、`店家／對象`、`帳本`（若舊工作表僅 8～9 欄則自動補寫缺少標題，空白第 10 欄讀取為 `legacyLedger`／`日常帳本`）；並以 `Settings` 工作表儲存 **Custom Catalogs（含 `ledgers` 與 `legacyLedger`）**。
- **Token 驗證**：優先比對 `PropertiesService.getScriptProperties().getProperty('API_TOKEN')`，若未設定則退回腳本頂部常數 `API_TOKEN`；若仍為預設佔位字串或比對失敗，直接回傳錯誤 JSON。
- **CORS 避開、併發鎖定與防重複寫入**：
  - 前端 `fetch` POST 使用 `Content-Type: text/plain;charset=utf-8` 傳送 `JSON.stringify(payload)` 並設 `redirect: 'follow'`。
  - `doPost` 使用 `LockService.getScriptLock()`；預設新增比對 `ID` 確保冪等不重複寫入，並支援 `action: "update"`、`action: "delete"`、`action: "saveSettings"`（含 `ledgers`、`legacyLedger`、`merchants` 與 `hiddenMerchants`）與 `action: "bulkRename"`（支援 `ledgers`、`expenseCategories`、`incomeCategories`、`paymentMethods`、`merchants` 批次更新 `Transactions` 歷史欄位）。
  - 文字欄位自動防護試算表公式注入（開頭為 `=`、`+`、`-`、`@` 時補前導單引號）。
- **查詢與測試端點**：`doGet` 支援 `action=ping`、`action=list&month=YYYY-MM`（同時回傳 `transactions` 與 `catalogs`）、`action=settings` 與 `action=ledgerUsage&ledger=...`（檢查該帳本雲端明細筆數以供刪除保護）。

## 預期交付檔案與驗收標準

- **交付檔案**：`index.html`、`styles.css`、`app.js`、`manifest.json`、`sw.js`、`icons/icon-192.png`、`icons/icon-512.png`、`gas/Code.gs`、`README.md`，以及 `tests/`。
- **驗收項目**：通過 `node --test` 單元與靜態契約測試；於 `390×844` 與 `375×667` 視窗驗證：Variant A 懸浮雙膠囊版面、免捲動記帳 Bottom Sheet、無 `<select>`、計算機鍵盤、圓環圖篩選與零 Console 報錯。
