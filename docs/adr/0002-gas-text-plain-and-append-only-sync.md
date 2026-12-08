---
status: superseded by ADR-0004
---

# GAS 採 text/plain 傳輸與 App 端 Append-Only 同步

Google Apps Script Web App 不支援 `application/json` POST 請求觸發的 CORS Preflight（`OPTIONS`），且多筆離線補傳時可能發生試算表併發寫入錯亂。因此前端送出 JSON 酬載時一律使用 `Content-Type: text/plain;charset=utf-8` 搭配 `redirect: 'follow'`，後端 `gas/Code.gs` 則以 `LockService.getScriptLock()` 保護寫入並依 `ID` 去重。

同時 App 端採用 Append-only 模式：已同步的 **Transaction（記帳紀錄）** 如需修改或刪除，直接於 **Cloud Ledger（雲端帳本）** 處理並由 App 重新整理反映；App 內僅允許對尚未同步成功的 **Sync Queue（待同步佇列）** 項目進行重試或移除。

## 曾考量的替代方案

- **App 內雙向修改／刪除同步**：否決，因雙向衝突解決與列鎖定會大幅增加前後端複雜度，但個人記帳修改頻率低。
- **使用 `application/json` 發送 POST**：否決，瀏覽器會先發送 CORS Preflight 請求並遭到 GAS 拒絕。
