---
status: superseded by ADR-0005
---

# App 內依 ID 支援編輯與刪除（連線修改雲端、離線編修佇列）

延續 `ADR-0002` 的 `Content-Type: text/plain;charset=utf-8` 傳輸與 `LockService.getScriptLock()` 併發保護，我們將 `gas/Code.gs` 的 `doPost` 擴充支援 `action: "update"` 與 `action: "delete"`，在鎖定保護下依 `ID` 欄位更新或刪除試算表中的對應列。

為避免多裝置或離線雙向修改造成的衝突合併問題：

- **已同步紀錄（Cloud Ledger）**：僅於連線狀態且已設定有效連線資訊時，允許在 App 內即時編輯或刪除（確認提示後直接寫回雲端並更新本機快取）。
- **未同步紀錄（Sync Queue）**：離線時即可直接於本機編輯內容、重試或移除。
- 使用者依然可直接前往 Google Sheets 人工編修並透過「立即同步」反映於 App。

## 曾考量的替代方案

- **離線排隊編輯／刪除已同步紀錄**：否決，因離線修改與跨裝置手動試算表編輯同時發生時需要欄位級版本比對與衝突解決機制，對個人記帳過於複雜。
