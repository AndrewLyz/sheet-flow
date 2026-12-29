---
status: accepted
---

# 無狀態 Cloudflare Worker OAuth Refresh Proxy 與 iOS PWA 持久化 Token

延續 `ADR-0021` 的純前端 Google Sheets API v4 直接同步架構，我們針對 iOS Standalone PWA 實測發現的兩個痛點做進一步演進：

1. **iOS Standalone PWA 重開即清空 `sessionStorage`**：導致使用者在 1 小時效期內每次重開 App 都被迫重新授權。
2. **純前端 GIS Token Client 的 1 小時上限**：Google 不發 `refresh_token` 給純前端靜態頁面，長期使用需每小時重連一次。

## 決策重點

1. **Token 改存 `localStorage`**：
   - `google-auth.js` 改將 `{ accessToken, expiresAt, scope, refreshBlob }` 存於 `localStorage`（登出或撤銷時立即清除），解決 iOS 主畫面 PWA 重開清空 `sessionStorage` 的問題。
2. **極簡無狀態 Cloudflare Worker（`worker/src/index.js`）**：
   - 僅保管 3 個加密環境變數：`GOOGLE_CLIENT_ID`、`GOOGLE_CLIENT_SECRET`、`TOKEN_ENCRYPTION_KEY`，**零資料庫（不用 KV／D1）**、零外部 npm 依賴。
   - **為何不採跨站 `HttpOnly` Cookie**：GitHub Pages（`github.io`）與 Cloudflare Workers（`workers.dev`）跨站時，iOS Safari ITP 會直接封鎖第三方 Cookie。因此改由 Worker 以 Web Crypto **AES-256-GCM** 將 Google `refresh_token` 加密成不透明字串（`sf1.<iv>.<ct>`）交由前端存於 `localStorage`，並於 Worker 端套用嚴格 `Origin` CORS 白名單。
   - 前端改採 GIS **`initCodeClient({ ux_mode: 'popup' })`**（`redirect_uri: 'postmessage'`，免於 Google Cloud Console 補填 Redirect URI），拿到 `code` 後經 `/auth/exchange` 換取 `accessToken` + `refreshBlob`。
3. **透明背景靜默續期與優雅降級**：
   - `sheets-client.js` 於發送前若 `accessToken` 過期、或遇 Google HTTP `401` 時，自動呼叫 `ensureFreshAccessToken()`（單飛去重）經 `/auth/refresh` 換新 Token 並透明重試一次，使用者完全無感。
   - 僅在 Google 回傳 `invalid_grant`（權限遭撤銷）時才清除 `refreshBlob` 並切換為「`需重新授權`」。
   - 若未設定 `AUTH_PROXY_URL`，自動降級回 `initTokenClient` 1 小時模式，不影響其他自行託管分支。

## 影響與結果

- **使用者體驗**：在「正式發布・未驗證」模式下 `refresh_token` 長期有效，使用者登入一次即可數月背景自動同步。
- **維運成本**：Worker 寫好部署一次即無需再動，帳務欄位調整一樣只改前端 `src/config/sheetSchema.js` 並 push 至 GitHub Pages；Worker 亦完全不接觸使用者的記帳資料。
