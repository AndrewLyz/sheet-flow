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
- **固定毛玻璃頂部列**：左側顯示純月份膠囊（`YYYY年 M月`，輕點開啟原生月份選單；整個頂部列空白與標題區支援左右滑動切換上／下月＋方向動畫，並移除不易按到的左右箭頭鈕）；右側配置同步狀態膠囊與設定按鈕；Large Title 標題列顯示目前 **Ledger（帳本）** 名稱＋月份標示（預設進入彙總所有帳本的 **`總帳本`**，例如 `總帳本 · 12月`），點擊可彈出帳本切換選單。
- **底部懸浮雙膠囊 Dock（Liquid Glass）**：
  - 左側動態玻璃雙分頁膠囊：`明細` / `分析` 內含可拖曳滑動的 **Liquid Glass 透鏡滑塊（`#glass-tab-lens`）** 與待同步總數徽章，點擊或左右拖曳膠囊皆可帶動上方視圖滑動切換。
  - 右側獨立圓形 Apple 藍 `＋` 懸浮按鈕：隨時一指叫出「記一筆」Bottom Sheet。
- **雙頁橫向滑動軌道（`#pager-viewport` / `#pager-track`）**：`明細` 與 `分析` 並排渲染，非明細列空白區與圖表區支援全頁跟手橫滑切換，明細列左滑刪除不與換頁手勢衝突。
- **iOS Sheet 景深與動態微互動**：開啟「記一筆」或「設定」Sheet 時背景 `#app-stage` 退後微縮呈現圓角景深；月份切換具方向性滑動與金額跳動過渡；`分析` 圓環圖具進場展開動畫（尊重 `prefers-reduced-motion`）。
- **日期分組卡片與金額隱私切換**：
  - 「本月支出／本月收入／本月結餘」右側各附小眼睛切換按鈕：分別隱藏**所有支出數字**、**所有收入數字**，或一鍵隱藏／顯示**所有收入與支出數字**，隱藏時保持相同字體大小改以 `****`（`*` 字號）遮蔽顯示並記住裝置偏好。
  - **Ledger Month（帳務月份）** 明細依日期降冪分組（`今天 · M月D日（週X）`、`昨天 · ...`），各組右上顯示當日支出／收入小計。
  - 點擊頂部同步狀態膠囊可依序補傳佇列並拉取所選月份雲端明細（不在列表下拉手勢自動觸發同步）。

### 2. 加高免捲動新增／編輯 Bottom Sheet 與 iPhone 計算機鍵盤
- **貼近頂部、加大金額、4×2 分類格與加大 5×4 鍵盤**：記帳／編輯 Sheet（`.sheet-panel-editor`）高度延伸至螢幕頂部安全區域下方，金額字體放大（`44px`）；**支出／收入分類格（`#sheet-cat-grid`）**採用大圓角圖示在上方、名稱在下方的直向排版，顯示 **橫排 4 個 × 直排 2 個（4×2）** 的固定高度視窗（超過 8 項於區域內上下捲動），**備註欄（`.note-bar`）**採精簡單行預覽觸發鈕，其下方配置加大型 **5×4 計算機鍵盤**（一般螢幕每列 `58px`、`<= 700px` 短螢幕 `50px`）貼齊底部，在 `393×759`（iPhone 15 Pro 扣除動態島 `59px` 與底部橫條 `34px` 安全區後之實機可用視窗）與 `375×667` 維持零外層垂直捲動；頂部 Grabber 支援下滑關閉。
- **Transaction Type（收支類型）切換**：Sheet 頂部滑動分段切換 `支出`（預設）／`收入`（維持純收支現金流，不實作「轉帳」類型或「帳戶餘額」追蹤）。
- **金額輸入與 5×4 iPhone 計算機風格鍵盤**：
  - 加大等寬千分位顯示（`44px`），含算式預覽（如 `10 + 20 × 3 =`）。
  - 採用 iPhone 內建計算機風格圓角膠囊按鍵與配色（深色／淺色數字鍵、功能鍵、橘色 `#FF9F0A` 運算鍵與 Apple 藍 `✓` 送出鍵），採 **橫排 5 個 × 直排 4 個（20 鍵）**：`7 8 9 ÷ ⌫`、`4 5 6 × C`、`1 2 3 − =`、`0 00 000 + ✓`；支援先乘除後加減四則運算（除以 0 安全防呆、最終四捨五入為新台幣大於 `0` 之整數）。輸入算式後按 `=` 或直接按 `✓` 均可先結算算式，再次按 `✓` 送出。
  - 所有表單 `<input>` / `<textarea>` 字體至少 `16px`，避免 iOS Safari 自動放大。
- **核心記帳欄位與多帳本歸屬**：依序涵蓋 **金額**（必填，正整數）、**Merchant（店家／對象）**（選填，**跨所有帳本共用歷史紀錄**並依**最近 2 週（14 天）實際使用次數**排序，未輸入文字時僅顯示**目前類型＋分類**曾用過的店家，再點一次已選店家即清空；輸入文字時跨分類搜尋，仍不反向連動分類）、**Category（分類）**（4×2 大圖示單層單選，共用清單可新增／更名／刪除／排序）、**Payment Method（支付方式）**（單層單選，共用清單可新增／更名／刪除／排序）、**日期 ＋ iOS 帳本下拉選單**（並排顯示；日期採自訂 iOS 風格月曆彈窗 `#date-modal`，左下設「今天」鍵一點即同步翻回本月並將選取圓點與標籤跳回今日；帳本採用自訂毛玻璃下拉選單，新增預設帶入目前帳本、編輯可移轉至其他帳本）與 **單行備註預覽 ＋ 靠上多行備註彈窗**（編輯器內固定單行並以 `…` 預覽，點擊於畫面上半部彈出含換行、字數統計與清除鈕的多行編輯框，避開手機虛擬鍵盤遮擋）。
  - **系統內建 `總帳本` 與自訂子帳本**：第一本固定為系統預設 **`總帳本`**（彙總顯示所有帳本明細與收支統計，子帳本明細會附帶帳本標籤辨識；`總帳本` 不可改名、刪除或移離首位；既有空白與舊「日常帳本」紀錄自動歸屬 `總帳本`）。另可於「設定 → 帳本與分類」新增、更名同步歷史、排序或刪除自訂子帳本；點擊「刪除」任一子帳本（無論本機是否有紀錄、離線或連線狀態）時一律跳出 iOS 確認彈窗提醒「此帳本原本的紀錄將一併搬移至總帳本」，確認後即刪除帳本並於本機與雲端（`bulkRename`）將所有該帳本明細搬移至 `總帳本`。
  - **支出預設（6 項）**：`飲食`、`交通`、`居住日用`、`運動娛樂`、`個人打理`、`固定與其他`
  - **收入預設（5 項）**：`薪資`、`獎金`、`投資`、`副業`、`其他`
  - **支付方式預設（3 項）**：`現金`、`信用卡`、`數位扣款`
- **明細篩選與項目管理**：
  - 「明細」與「分析」頁於切換至 **`總帳本`** 時彙總所有帳本資料；切換至其他子帳本時僅顯示並統計該子帳本當月資料。「明細」頁提供 **支出分類** 與 **支付方式** 雙排篩選膠囊。
  - 「設定」Sheet 內建「帳本與分類」分頁，支援「帳本／支出／收入／支付／店家」新增、更名、排序與刪除，持久化保存並同步至 Google Sheets `Settings` 工作表。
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

- **自動初始化與擴充**：提供 `setupSheet()` 並於讀寫前自動檢查；`Transactions` 標題列為 10 欄：`ID`、`日期`、`類型`、`分類`、`金額`、`付款方式`、`備註`、`同步時間`、`店家／對象`、`帳本`（若舊工作表僅 8～9 欄則自動補寫缺少標題，空白第 10 欄及舊「日常帳本」皆正規化為 `總帳本`）；並以 `Settings` 工作表儲存 **Custom Catalogs（含 `ledgers` 首位固定 `總帳本`）**。
- **Token 驗證**：優先比對 `PropertiesService.getScriptProperties().getProperty('API_TOKEN')`，若未設定則退回腳本頂部常數 `API_TOKEN`；若仍為預設佔位字串或比對失敗，直接回傳錯誤 JSON。
- **CORS 避開、併發鎖定與防重複寫入**：
  - 前端 `fetch` POST 使用 `Content-Type: text/plain;charset=utf-8` 傳送 `JSON.stringify(payload)` 並設 `redirect: 'follow'`。
  - `doPost` 使用 `LockService.getScriptLock()`；預設新增比對 `ID` 確保冪等不重複寫入，並支援 `action: "update"`、`action: "delete"`、`action: "saveSettings"`（含 `ledgers`、`legacyLedger`、`merchants` 與 `hiddenMerchants`）與 `action: "bulkRename"`（支援 `ledgers`、`expenseCategories`、`incomeCategories`、`paymentMethods`、`merchants` 批次更新 `Transactions` 歷史欄位；其中 `ledgers` 允許將自訂子帳本批次搬移至 `總帳本`，仍禁止將 `總帳本` 或 `日常帳本` 更名為其他名稱）。
  - 文字欄位自動防護試算表公式注入（開頭為 `=`、`+`、`-`、`@` 時補前導單引號）。
- **查詢與測試端點**：`doGet` 支援 `action=ping`、`action=list&month=YYYY-MM`（同時回傳 `transactions` 與 `catalogs`）、`action=settings` 與 `action=ledgerUsage&ledger=...`（保留向後相容的帳本用量查詢端點）。

## 預期交付檔案與驗收標準

- **交付檔案**：`index.html`、`styles.css`、`app.js`、`manifest.json`、`sw.js`、`icons/icon-192.png`、`icons/icon-512.png`、`gas/Code.gs`、`README.md`，以及 `tests/`。
- **驗收項目**：通過 `node --test` 單元與靜態契約測試；於 `393×759`（iPhone 15 Pro 扣除安全區後之實機可用視窗）與 `375×667` 視窗驗證：Variant A 懸浮雙膠囊版面、免捲動記帳 Bottom Sheet、無 `<select>`、計算機鍵盤、圓環圖篩選與零 Console 報錯。
