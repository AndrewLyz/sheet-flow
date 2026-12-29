---
status: accepted
---

# 移除 GAS Web App，改採 GIS OAuth 2.0 + Google Sheets API v4 直接同步

我們將 SheetFlow 的雲端連線與同步架構由 **Google Apps Script (GAS) Web App** 遷移至 **純前端 Google Identity Services (GIS) OAuth 2.0 + Google Drive API v3 (`drive.file`) + Google Sheets API v4**，搭配單一欄位設定檔 `src/config/sheetSchema.js`。

## 決策重點

1. **無後端純前端 OAuth 2.0（GIS Token Client）**：
   - 使用公開之 OAuth 2.0 Web Client ID（嚴禁於前端存放 Client Secret）。
   - 申請最小必要 Scope：`spreadsheets`、`drive.file` 與 `userinfo.email`。
   - `access_token` 與 `expiresAt` 僅暫存於 `sessionStorage`（不落地至 `localStorage`）；`spreadsheetId`、`clientIdOverride`、`accountEmail` 與離線快取存於 `localStorage`。
   - **僅在使用者主動點擊事件中觸發授權彈窗**，相容 iOS Safari / PWA 彈窗限制；遇 Token 過期（`401`）時不中斷離線記帳，同步膠囊切換為「`需重新授權`」並提供一鍵重新連結按鈕。
2. **自動搜尋與建立專屬試算表**：
   - 授權後若本機尚無 `spreadsheetId`，透過 Drive API v3（`drive.file`）搜尋未刪除之「`SheetFlow 記帳本`」；若找不到則自動以 Sheets API `spreadsheets.create` 建立並寫入 `Transactions`、`Settings` 分頁與第 1 列標題列。
   - **舊試算表相容性**：因 `drive.file` 僅能透過 Drive API 搜尋本 OAuth App 建立之檔案，使用者若於進階設定手動貼上既有 `spreadsheetId`，Drive API `files.get` 回傳 `404` 時會優雅退回 Sheets API `readAllSheets()`（Sheets API 具備 `spreadsheets` scope，為真實 `404`／檔案已刪除的唯一權威來源）。
3. **單一 Schema 與標題名稱對應（Header-Name Mapping）**：
   - 所有分頁名稱、欄位名稱、型別與預設清單集中於 `src/config/sheetSchema.js`。
   - 每次讀取或初始化分頁時先呼叫 `ensureSchema()`：缺分頁自動 `addSheet`、缺欄位自動往右側補齊（絕不覆蓋或刪除既有欄位）。
   - 所有資料解析與寫回一律依第 1 列標題名稱對應，禁止寫死欄索引（如 A、B、C 欄），並於更新時保留使用者自訂的額外欄位。
4. **移除 GAS 專屬功能**：
   - 移除 `gas/Code.gs`、`gas/appsscript.json` 與設定頁之 Apple Pay 背景 Webhook JSON 範本（純前端 `access_token` 效期約 1 小時且無後端 `refresh_token`，無法支援完全不開 App 的背景靜默寫入）。
   - 保留純前端 iOS 捷徑 Deep-Link（`?action=add&amount=[數量]&merchant=[商家]&payment=信用卡`），刷卡後一鍵喚起預填確認。

## 影響與結果

- **開發與部署**：未來調整欄位只需修改 `src/config/sheetSchema.js` 並 `git push` 至 GitHub Pages，不再需要手動部署 Apps Script。
- **新用戶體驗**：朋友開啟網址登入 Google 帳號後即可自動建立個人專屬試算表，免去複製範本與設定網址／密鑰步驟。
- **取捨**：需接受約 1 小時的 `access_token` 效期與首次授權之未驗證應用程式提示畫面（`Published / Unverified`），但透過 Local-first 快取與一鍵重新授權可維持順暢記帳體驗。
