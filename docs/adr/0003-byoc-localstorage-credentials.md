---
status: accepted
---

# 自備雲端連線資訊（BYOC）僅存於裝置 localStorage

由於 SheetFlow 部署在公開的 GitHub Pages 儲存庫，程式碼中嚴禁寫死任何 Google Sheet ID、GAS Web App URL 或通關密鑰（Token）。使用者首次開啟時自行輸入 GAS Web App URL 與自訂 Token，並僅儲存於該裝置瀏覽器的 `localStorage`。

首次開啟若偵測不到設定，系統會引導前往設定頁，但仍允許使用者切回記帳頁先行離線記帳至本機 **Sync Queue（待同步佇列）**，待日後完成設定並通過連線測試後自動整批補傳。
