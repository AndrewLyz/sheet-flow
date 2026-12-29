# SheetFlow Auth Proxy（Cloudflare Worker）

這支極簡無狀態 Cloudflare Worker（零外部依賴）僅負責幫 SheetFlow 保管 `GOOGLE_CLIENT_SECRET`，讓前端可以取得並靜默續期 Google OAuth 2.0 `access_token`（徹底突破純前端 1 小時過期限制）。

> **隱私保證**：此 Worker 不使用任何資料庫，也完全不會接觸使用者的記帳明細；所有帳務資料仍由瀏覽器直接與 Google Sheets API v4 溝通。

## 部署方式（3 步驟，免費方案每天 10 萬次請求）

### 方式 A：Cloudflare Dashboard 直接貼上（免裝 CLI）

1. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com/) → 左側 **Workers & Pages** → **Create** → **Create Worker**（名稱可填 `sheetflow-auth-proxy`）→ 點 **Deploy**。
2. 點 **Edit code**，將本目錄下 [`src/index.js`](src/index.js) 的程式碼完整貼上取代預設內容 → 點右上角 **Deploy**。
3. 回到該 Worker 頁面 → **Settings → Variables and Secrets**，新增 3 個 **Secret（加密）**：
   - `GOOGLE_CLIENT_ID`：你的 Google OAuth Client ID（`...apps.googleusercontent.com`）
   - `GOOGLE_CLIENT_SECRET`：同一個 OAuth 用戶端的 Client Secret
   - `TOKEN_ENCRYPTION_KEY`：任意一串 32 字元以上的隨機高強度密碼（例如在終端機執行 `openssl rand -hex 32` 產生）
   - （選填）Plaintext 變數 `ALLOWED_ORIGINS`：預設已包含 `https://andrewlyz.github.io` 與本機測試來源。

完成後，將 Worker 網址（例如 `https://sheetflow-auth-proxy.<你的帳號>.workers.dev`）填入 `src/config/sheetSchema.js` 的 `DEFAULT_AUTH_PROXY_URL`（或先在 App 設定頁「進階設定」貼上測試）。

### 方式 B：使用 Wrangler CLI 部署

```bash
cd worker
npx wrangler login
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put TOKEN_ENCRYPTION_KEY
npx wrangler deploy
```
