# SheetFlow MVP 規格說明書

## 總覽

**SheetFlow**（`sheet-flow`）是一款個人現金流記帳漸進式網頁應用程式（PWA），部署於 GitHub Pages（`https://<username>.github.io/sheet-flow/`），以 Google Apps Script（GAS）連動 Google Sheets 作為 **Cloud Ledger（雲端帳本）**，並針對 iPhone Safari 加入主畫面（Standalone PWA）的單手操作體驗進行最佳化。

## 技術架構與部署限制

1. **零建置 Vanilla 前端**：採用純 HTML5、CSS3 與 Vanilla JavaScript（ES6+）開發，不依賴任何外部 CDN 或複雜建置工具（免 `npm run build`），確保離線時所有靜態資源可 100% 快取執行。
2. **嚴格相對路徑**：所有靜態資源引用、Service Worker 註冊與快取清單，以及 `manifest.json` 的 `start_url` 與 `scope` 一律使用 `./` 相對路徑，嚴禁使用根目錄絕對路徑（`/`），確保與 `/sheet-flow/` 子路徑完全相容。
3. **後端檔案位置**：Google Apps Script 程式碼集中放置於 `gas/Code.gs`，方便使用者直接複製貼上到 Google Sheets 的指令碼編輯器。
4. **零依賴儲存庫測試**：使用 Node 內建測試執行器（`node --test`）將測試保留於 `tests/` 目錄（不建立 `package.json` 或 `node_modules`），不影響 GitHub Pages 純靜態部署。

## 安全性與設定機制（BYOC）

- 程式碼中嚴禁寫死任何 Google Sheet ID、GAS Web App 網址或驗證密鑰（Token）。
- 首次開啟 App 若於 `localStorage` 偵測不到有效設定，自動引導進入「設定頁」並顯示提示橫幅；使用者仍可切回記帳頁先行離線暫存至本機 **Sync Queue（待同步佇列）**。
- 使用者手動輸入：
  1. **GAS Web App URL**
  2. **自訂通關密鑰（Token）**
- 設定值僅儲存於該裝置瀏覽器的 `localStorage`。
- 設定頁提供「測試連線」按鈕，透過 `GET ?action=ping&token=...` 驗證 GAS 與 Token 是否正確；測試成功後自動觸發佇列補傳。

## 核心功能需求

### 1. 快速記帳頁（預設首頁，單手操作最佳化）
- **Transaction Type（收支類型）切換**：`支出`（預設）／`收入`。採純收支現金流模式，不實作「轉帳」類型或「帳戶餘額」追蹤。
- **金額輸入與自訂數字鍵盤**：
  - 大字體等寬千分位顯示。
  - 採新台幣整數純數字自訂鍵盤（不含小數點與 `+`/`-` 計算機運算），確保按鈕面積足夠且單手好按。
  - 金額必須大於 `0` 才允許送出。
  - 所有表單 `<input>` 字體至少 `16px`，避免 iOS Safari 自動放大。
- **Category（分類）快選格**：以 Emoji 或內嵌 SVG 搭配文字呈現：
  - 支出預設（8 項）：`餐飲`、`交通`、`購物`、`日用`、`娛樂`、`居家`、`醫療`、`其他`
  - 收入預設（5 項）：`薪資`、`獎金`、`投資`、`副業`、`其他`
- **Payment Method（付款方式）膠囊按鈕**：可自動換行且排版寬裕，精簡為 5 個選項：`現金`、`信用卡`、`行動支付`、`儲值卡`、`轉帳`。
  - **Stored-Value Card（儲值卡）**（如悠遊卡、一卡通等票證）遵循「加值不記帳、實際消費才記帳」原則，資料結構與其他付款方式相同。
- **日期與備註**：日期預設為裝置本地今日（`YYYY-MM-DD`，避免 UTC 時區偏移），支援點擊修改與簡短備註輸入。
- **底部主送出按鈕**：置於拇指容易觸及的底部區域。

### 2. 紀錄與本月統計頁
- **Ledger Month（帳務月份）切換**：預設顯示本月，支援切換任意 `YYYY-MM` 月份並依月份快取於本機。
- **月度統計摘要**：顯示指定 **Ledger Month（帳務月份）** 的總支出、總收入與結餘；所有數據（含待同步與補記跨月日期的紀錄）皆嚴格依交易日期歸屬月份。
- **支出分類佔比長條圖**：以純 CSS 繪製水平長條圖（不引入外部圖表套件），依金額由高至低顯示分類佔比與金額。
- **記帳明細列表**：顯示 **Category（分類）**、金額、**Payment Method（付款方式）**、備註，並以清楚標籤區分 **Sync Status（同步狀態）**：`已同步`、`待同步`、`同步失敗`。
- **App 內編輯與刪除原則（Offline-First Optimistic UI）**：
  - 無論已同步或未同步的 **Transaction（記帳紀錄）**，於離線或連線狀態皆可在 App 內直接編輯或刪除（刪除／移除前須確認提示）。
  - 所有新增、編輯、刪除操作皆立即寫入本機狀態並顯示回饋（編輯後顯示新內容與 `待同步` 標籤；刪除後立即自明細與統計隱藏），同時於背景排隊非同步補傳至 **Cloud Ledger（雲端帳本）**。
  - 若於編輯尚未同步前欲撤銷，可透過「還原」取消待同步編輯並恢復為雲端快取版本；使用者亦可直接於 Google Sheets 編修並點選「立即同步」更新。
- **立即同步／重新整理按鈕**：依序補傳 **Sync Queue（待同步佇列）**（新增 → 編輯 → 刪除）後，向 GAS 拉取所選月份明細；未上雲的本地編輯／刪除在同步完成前不會被遠端快取覆蓋。

### 3. 離線記帳／編修與背景同步機制（Optimistic UI）
- 每筆 **Transaction（記帳紀錄）** 於前端建立時自動產生唯一 `id`（優先使用 `crypto.randomUUID()`，不支援時退回時間戳隨機碼）。
- 按下新增、儲存編輯或確認刪除後，立即寫入 `localStorage` 的 **Sync Queue（待同步佇列）**（狀態 `待同步`）並即時更新畫面與給予回饋，不讓使用者等待網路回應；同筆 `id` 的連續離線異動自動合併精簡（`create+update → create`、`create+delete → 移除`、`update+update → update`、`update+delete → delete`）。
- 補傳採 **Last-Write-Wins（以 App 最後操作為準）**：
  - 若當下離線、請求逾時或遇暫時性伺服器異常（如 `LOCK_TIMEOUT`），保留為 `待同步` 自動重試。
  - 若伺服器回傳不可重試驗證錯誤（如 Token 錯誤）或補傳 `update` 時找不到該 `ID`（`NOT_FOUND`），標記為 `同步失敗` 並記錄失敗原因。
  - 若補傳 `delete` 時試算表已找不到該 `ID`（`NOT_FOUND`），視為冪等成功直接移出佇列。
- 於 `online` 事件觸發、App 啟動或切回前景（`visibilitychange`）、設定頁測試連線成功，或手動點擊同步時自動依 `create → update → delete` 順序重試。

## iOS PWA 與介面體驗規範

- **`manifest.json`**：`name: "SheetFlow"`、`short_name: "SheetFlow"`、`display: "standalone"`、`start_url: "./"`、`scope: "./"`。
- **實體 PNG 圖示與 iOS Meta**：產生實心背景的 `icons/icon-192.png` 與 `icons/icon-512.png`，並於 `index.html` `<head>` 正確加入 `apple-touch-icon`、`apple-mobile-web-app-capable`、`apple-mobile-web-app-status-bar-style` 與 `viewport-fit=cover`。
- **Service Worker（`sw.js`）**：具備版本號快取清理機制，對同源靜態資源採 Cache-First 策略，導覽離線時回退 `./index.html`，跨網域 GAS 請求與非 `GET` 請求直接放行不快取。
- **視覺與安全區域**：現代 iOS 原生質感，支援跟隨系統 `prefers-color-scheme` 自動切換淺色／深色模式，妥善使用 `env(safe-area-inset-top)` 與 `env(safe-area-inset-bottom)` 避開動態島與底部導覽橫條。

## 後端 Google Apps Script 規格（`gas/Code.gs`）

- **自動初始化**：提供 `setupSheet()` 並於讀寫前自動檢查；若無名為 `Transactions` 的工作表，自動建立並寫入標題列：`ID`、`日期`、`類型`、`分類`、`金額`、`付款方式`、`備註`、`同步時間`。
- **Token 驗證**：優先比對 `PropertiesService.getScriptProperties().getProperty('API_TOKEN')`，若未設定則退回腳本頂部常數 `API_TOKEN`；若仍為預設佔位字串或比對失敗，直接回傳錯誤 JSON。
- **CORS 避開、併發鎖定與防重複寫入**：
  - 前端 `fetch` POST 使用 `Content-Type: text/plain;charset=utf-8` 傳送 `JSON.stringify(payload)` 並設 `redirect: 'follow'`。
  - `doPost` 使用 `LockService.getScriptLock()` 防止多筆離線補傳或編輯／刪除併發錯亂；預設新增行為比對 `ID` 欄位確保冪等不重複寫入（回傳 `insertedIds` 與 `duplicateIds`），並支援 `action: "update"`（依 `ID` 更新第 2～8 欄）與 `action: "delete"`（依 `ID` 刪除整列，找不到時回傳 `NOT_FOUND`）。
  - 文字欄位自動防護試算表公式注入（開頭為 `=`、`+`、`-`、`@` 時補前導單引號）。
- **查詢與測試端點**：`doGet` 支援 `action=ping`（連線測試）與 `action=list&month=YYYY-MM`（依月份回傳明細）。

## 預期交付檔案與驗收標準

- **交付檔案**：`index.html`、`styles.css`、`app.js`、`manifest.json`、`sw.js`、`icons/icon-192.png`、`icons/icon-512.png`、`gas/Code.gs`、`README.md`（繁體中文完整部署、設定、iPhone 加入主畫面與儲值卡記帳原則指南），以及 `tests/`。
- **驗收項目**：通過 `node --test` 單元與靜態契約測試；啟動本機靜態伺服器並模擬 iPhone（`390×844`）視窗驗證：無 Console 報錯、未設定 Token 導引流程、5 種付款方式按鈕排版、離線佇列暫存、圖示與 manifest/SW 載入皆正常。
