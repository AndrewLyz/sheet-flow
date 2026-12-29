# SheetFlow (`sheet-flow`)

**SheetFlow** 是一款專為單手操作與 iPhone Safari 主畫面（Standalone PWA）最佳化的個人記帳網頁應用程式。採用純靜態 HTML5 / CSS3 / Vanilla ES6+ 開發，零建置流程，直接託管於免費的 **GitHub Pages**，並採 **Local-first 本機快取 + Google OAuth 2.0 (GIS) 直接呼叫 Google Sheets API v4 / Drive API v3** 將日常收支同步至使用者個人 Google Drive 中的「`SheetFlow 記帳本`」。

---

## 功能亮點

- **無後端純前端 OAuth 2.0（免部署 GAS）**：登入 Google 帳號後會自動搜尋或建立你的專屬「`SheetFlow 記帳本`」，一般朋友開啟網址即可立即使用。
- **單一 Schema 自動建表與補齊欄位**：所有分頁與欄位集中在 [`src/config/sheetSchema.js`](src/config/sheetSchema.js)，每次同步自動建立缺漏分頁並於右側補齊新增欄位標題；資料讀寫一律依**標題名稱對應**，不覆蓋使用者既有自訂欄位。
- **Local-first 離線優先（Optimistic UI）**：開啟 App 先從本機快取秒開渲染，背景再以 Drive `modifiedTime` 偵測是否需要同步；離線或 OAuth Token 過期（`401`）時仍可正常瀏覽與記帳，頂部同步膠囊會提示「`離線快取`」或「`需重新授權`」，點擊一鍵重新連結後自動補傳待同步佇列。
- **多帳本、多維分析、預算與搜尋**：支援 `總帳本` 彙總與自訂子帳本、本月／整年／自訂區間分析（含 Top 5 店家與單筆最高 Top 5）、預算管理與安全可動用餘額、快速篩選與匯出 CSV、固定收支規則、常用範本與 AA 分帳試算。
- **隱私安全**：程式碼不含任何 Client Secret 或後端資料庫；OAuth `access_token` 僅暫存於 `sessionStorage`，試算表資料僅存在你自己的瀏覽器與 Google Sheet。詳見 [`privacy.html`](privacy.html)。

---

## 核心使用原則

1. **儲值卡原則（加值不記帳、實際消費才記帳）**：悠遊卡、一卡通等票證儲值不記帳，僅在實際消費時記帳。
2. **純收支現金流**：專注記錄「支出」與「收入」，不含帳戶轉帳與餘額追蹤。
3. **未來調整欄位免改後端**：只需修改 `src/config/sheetSchema.js` 並 push 至 GitHub Pages，用戶下次同步時會自動補上新欄位標題。

---

## Google Cloud Console OAuth 設定（自行託管分支時）

1. 在 [Google Cloud Console](https://console.cloud.google.com/) 建立專案，並啟用 **Google Sheets API** 與 **Google Drive API**。
2. 在 **Google Auth Platform**：
   - **Branding**：填寫應用程式名稱（`SheetFlow`）、支援信箱、首頁網址、隱私權政策網址（`https://<你的帳號>.github.io/sheet-flow/privacy.html`）與已授權網域。
   - **Audience**：選擇 **外部（External）**，完成品牌設定後點「發布應用程式」切換為正式環境（未驗證模式可直接供親友使用，上限約 100 位使用者）。
   - **Data Access（Scopes）**：加入 `https://www.googleapis.com/auth/spreadsheets`、`https://www.googleapis.com/auth/drive.file`、`https://www.googleapis.com/auth/userinfo.email`。
3. 在 **Clients** 建立 **Web application** 用戶端 ID，將「已授權的 JavaScript 來源」填入 `https://<你的帳號>.github.io`（及本機測試網址如 `http://127.0.0.1:8765`），將取得的 **Client ID** 填入 `src/config/sheetSchema.js`（或於 App 設定頁「進階設定」覆寫）。**嚴禁將 Client Secret 放入前端程式碼。**

---

## 本機開發與測試

```bash
# 語法檢查與單元／靜態規範測試
node --check src/config/*.js src/*.js src/views/*.js app.js sw.js
node --test tests/*.test.mjs

# 啟動本機靜態伺服器預覽
python3 -m http.server 8765 --bind 127.0.0.1
```
