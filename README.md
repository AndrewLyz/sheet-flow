# SheetFlow (`sheet-flow`)

**SheetFlow** 是一款專為單手操作與 iPhone Safari 主畫面（Standalone PWA）最佳化的個人記帳網頁應用程式。採用純靜態 HTML5 / CSS3 / Vanilla ES6+ 開發，零建置流程與零外部 CDN，直接託管於免費的 **GitHub Pages**，並透過 **Google Apps Script (GAS)** 將日常收支即時同步至個人的 **Google Sheets**。

---

## 功能亮點

- **iOS Liquid Glass 動態玻璃與滑動切換（Variant A）**：多層折光毛玻璃導覽與底部懸浮雙膠囊，支援按住底部「明細／分析」透鏡滑塊拖曳或於畫面空白處跟手橫滑切頁，搭配開啟 Sheet 時的 iOS 景深縮放、月份方向滑動與金額跳動微互動（並針對低動態偏好自動降階）。
- **單屏免捲動 6 欄記帳 Sheet ＋ 常用店家快選**：點擊 `＋` 彈出可拖曳關閉的輸入 Sheet，完整收納 **日期**（預設當天）、**金額**（4 欄 `+`/`-` 計算機鍵盤）、**店家／對象**（歷史／常用店家膠囊＋自由輸入）、**支出／收入分類**、**支付方式** 與 **備註**，且單屏即可完成操作。
- **自訂分類、支付方式與明細篩選**：於「設定」內可直接新增、修改、刪除「支出分類」（預設 6 類：`飲食`、`交通`、`居住日用`、`運動娛樂`、`個人打理`、`固定與其他`）、「收入分類」（預設 5 類）與「支付方式」（預設 3 類：`現金`、`信用卡`、`數位扣款`），自動持久化並同步至 Google Sheets `Settings` 工作表；「明細」頁支援依分類與支付方式即時篩選，且完整相容無店家欄或舊版名稱歷史資料。
- **手勢直覺編輯與 4 秒復原刪除**：輕點任一明細立即開啟編輯 Sheet，往左滑動露出「刪除」按鈕後點擊刪除並於底部浮出 4 秒 **`已刪除 · 復原`** Toast；搭配互動式純 SVG 支出圓環圖，點擊分類即可篩選下方明細。
- **離線優先（Optimistic UI）**：不論離線或連線，新增、編輯與刪除皆立即更新畫面並寫入裝置 `localStorage` 待同步佇列（同筆異動自動合併），恢復連線後依「新增 → 編輯 → 刪除」順序自動同步至 GAS。
- **隱私與 BYOC 架構**：程式碼完全不含任何試算表 ID、GAS 網址或密鑰；所有連線資訊僅儲存於使用者自己的瀏覽器 `localStorage`。
- **iOS Standalone PWA**：支援離線 Cache-First、實心 PNG 主畫面圖示、`prefers-color-scheme` 純淨淺／深色主題，以及動態島／Home Indicator 安全區域避讓。

---

## 核心使用原則

1. **儲值卡原則（加值不記帳、實際消費才記帳）**
   使用悠遊卡、一卡通等票證儲值時，屬於資金形式轉換而非實際花費，**加值時請勿記帳**；待搭乘捷運、超商小額消費等實際支出發生時，再以「儲值卡」付款方式記帳，即可避免重複計算支出。
2. **純收支現金流**
   本系統專注記錄「支出」與「收入」，刻意不包含帳戶轉帳與帳戶餘額追蹤，讓每次開啟都能在 3 秒內完成記帳。
3. **紀錄的修改與刪除（離線優先 Optimistic UI）**
   - 不論離線或連線，輕點明細即可開啟編輯 Sheet，或往左滑動露出「刪除」按鈕後點擊刪除並於 4 秒內點擊 Toast「復原」立即恢復。
   - 離線期間的新增、修改與刪除會即時反映在畫面與本月統計中，同筆紀錄多次操作也會自動合併，待恢復連線或點擊頂部同步狀態膠囊後，依「新增 → 編輯 → 刪除」順序自動同步至 Google Sheets。
   - 若你在 Google Sheets 人工編修後，回 App 點選「立即同步」即可更新畫面。
   - *提醒：若你是從舊版升級，請將新版 [`gas/Code.gs`](gas/Code.gs) 貼回 Apps Script 並執行「管理部署作業 → 編輯 → 版本選『建立新版本』→ 部署」。*

---

## 第一步：建立 Google Sheet 與部署 Google Apps Script (GAS)

1. 前往 [Google Sheets](https://sheets.google.com/) 建立一份新的試算表（例如命名為 `SheetFlow 記帳本`）。
2. 點選上方選單 **「擴充功能」→「Apps Script」** 開啟指令碼編輯器。
3. 將專案內 [`gas/Code.gs`](gas/Code.gs) 的程式碼**完整複製貼上**覆蓋原本內容，並存檔（`Cmd + S`）。
4. **設定你的自訂通關密鑰（Token）**（二選一，建議方式 A）：
   - **方式 A（建議）**：點選左側齒輪 **「專案設定」** → 捲動至 **「指令碼屬性」** → 點選「新增指令碼屬性」，屬性名稱填入 `API_TOKEN`，值填入你自訂的高強度密碼（例如 `sf-2026-my-secret-key`），並儲存。
   - **方式 B**：直接修改 `Code.gs` 頂部的 `const API_TOKEN = '...';`，將預設的 `'REPLACE_WITH_YOUR_SECRET_TOKEN'` 替換成你的自訂密鑰。
5. **初始化工作表**：回到編輯器上方函式選單，選擇 `setupSheet` 後點擊 **「執行」**，首次執行依畫面指示完成 Google 帳號授權審查；完成後試算表會自動建立 `Transactions` 分頁（9 欄：`ID`、`日期`、`類型`、`分類`、`金額`、`付款方式`、`備註`、`同步時間`、`店家／對象`）與 `Settings` 分頁（保存自訂分類與支付方式）。
6. **部署為 Web App**：
   - 點選右上角 **「部署」→「新增部署作業」**。
   - 類型選擇 **「網頁應用程式（Web App）」**。
   - **執行身分**：選擇 **「我（Me）」**。
   - **誰可以存取**：選擇 **「所有人（Anyone）」**（前端才能從 GitHub Pages 呼叫，實際安全性由你的 `API_TOKEN` 把關）。
   - 點擊「部署」，複製畫面產生的 **Web App 網址**（結尾為 `/exec`）。
   - *提醒：日後若修改過 `Code.gs`，必須點選「管理部署作業 → 編輯 → 版本選『建立新版本』→ 部署」才會生效。*

---

## 第二步：部署至 GitHub Pages

1. 在 GitHub 建立一個公開儲存庫，命名為 `sheet-flow`。
2. 將本專案所有檔案（含 `index.html`、`styles.css`、`app.js`、`manifest.json`、`sw.js`、`icons/`、`gas/`、`README.md`）推送至 `main` 分支：
   ```bash
   git remote add origin https://github.com/<你的帳號>/sheet-flow.git
   git push -u origin main
   ```
3. 前往 GitHub 儲存庫的 **Settings → Pages**：
   - **Source**：選擇 `Deploy from a branch`。
   - **Branch**：選擇 `main`，資料夾選 `/ (root)`，點擊 Save。
4. 等待約 1～2 分鐘，即可透過 `https://<你的帳號>.github.io/sheet-flow/` 開啟你的 SheetFlow！

---

## 第三步：iPhone 加入主畫面與初次連線設定

1. 使用 iPhone **Safari** 開啟 `https://<你的帳號>.github.io/sheet-flow/`（務必使用 Safari 才能安裝為完整 Standalone PWA）。
2. 點選下方工具列的 **「分享」圖示（方框向上箭頭）** → 往下滑選擇 **「加入主畫面」** → 點擊右上角「新增」。
3. 回到桌面從 **SheetFlow 圖示** 啟動 App。
4. 首次啟動未偵測到設定時，畫面會自動引導進入 **「設定」頁**：
   - 貼上剛才複製的 **GAS Web App URL**（`https://script.google.com/macros/s/.../exec`）。
   - 輸入你設定的 **自訂通關密鑰（Token）**。
   - 點選 **「測試連線」**，確認顯示綠色 `連線成功（工作表：Transactions）`。
   - 點選 **「儲存設定」** 完成綁定，若有先離線記帳的資料將會自動補傳。

---

## 本機開發與測試

專案採用零外部依賴與零建置設計，可直接使用 Python 與 Node.js 內建工具預覽與測試：

```bash
# 執行核心邏輯與 PWA 靜態規範測試
node --test tests/*.test.mjs

# 啟動本機靜態伺服器預覽（模擬部署環境）
python3 -m http.server 8765 --bind 127.0.0.1
```
