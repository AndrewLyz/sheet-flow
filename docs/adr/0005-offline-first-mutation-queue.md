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

---

## v0.15.6.0 修訂補充（佇列版本號防競態、復原暫緩與弱網超時保護）

- **已送出之 `create + delete` 保護**：未曾送出網路的 `create + delete` 仍直接自佇列移除；一旦該筆 `create` 已進入傳送中或曾送出後超時（`_everSent: true`），再執行刪除時改轉為 `op: "delete"` 送出（沿用 GAS 既有 `NOT_FOUND` 冪等成功），防止已寫入試算表的資料在下次刷新時復活。
- **佇列版本號（`_rev`）與並行保護**：每次佇列修改或轉態皆遞增 `_rev`（送出 GAS 前剝除本地中繼欄位）。`markSynced` 僅在 `_rev` 與 `op` 皆一致時才移出佇列；若同步期間發生本地修改，則保留最新異動並將已送出的 `create` 升級為 `update` 於下一輪補傳（含 `duplicateIds` 與 `reconcileSyncedCreates`）。
- **4 秒復原暫緩出隊（`holdUntil`）**：刪除與單點快速範本建立於 4 秒復原視窗內標記 `holdUntil`，避免 `visibilitychange` / `online` 在使用者按下「復原」前搶先送出；計時結束、`triggerFullSync()` 或 `pagehide` 時自動解除並補傳。
- **弱網超時與刪除分批**：`fetchJsonWithTimeout` 將 `AbortController` 延長涵蓋至 `res.text()` 讀取完成；寫入與 `listYear` 預設超時調高至 **25 秒**；刪除每批上限縮為 **20 筆**（保留 `MAX_MUTATION_BATCH_SIZE = 50` 供修改與既有契約使用），並對 `LOCK_TIMEOUT` 與 HTTP 5xx/429 啟用抖動指數退避重試。

