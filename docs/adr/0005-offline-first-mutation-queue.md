---
status: accepted
---

# 離線優先異動佇列（Offline-First Mutation Queue）與合併機制

延續 `ADR-0004` 的 `gas/Code.gs` `action: "update"` / `"delete"` 與 `LockService` 設計，我們移除「已同步紀錄限連線編修」的限制，改以統一的離線優先異動佇列（`create`、`update`、`delete`）全面支援 Optimistic UI：

- **同筆紀錄離線合併（Coalescing）**：依 `ID` 在寫入 **Sync Queue（待同步佇列）** 時即時精簡：`create + update → create`、`create + delete → 直接自佇列移除`、`update + update → update`、`update + delete → delete`。
- **畫面疊加優先權（Overlay Precedence）**：計算月統計與明細時，一律以 **Sync Queue（待同步佇列）** 內的未同步異動覆寫本機遠端快取（離線編輯立即顯示新值與 `待同步` 標籤、離線刪除立即隱藏該筆）。
- **同步順序與衝突原則**：背景或手動同步一律依 `create → update → delete` 順序補傳後，再向 GAS 拉取當月明細；採 Last-Write-Wins，其中 `delete` 遇 `NOT_FOUND` 視為冪等成功直接清除佇列，`update` 遇 `NOT_FOUND` 則標記 `同步失敗` 提示原因。

## 影響與結果

- 無論有線或離線，記帳、編輯與刪除三種操作均享一致的秒存 Optimistic UI 體驗。
- 若使用者的 GAS 部署已支援 `update`/`delete`（`@3` 以上），不需改動後端程式碼即可運作。
