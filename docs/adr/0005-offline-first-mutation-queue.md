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

---

## v0.15.8.0 修訂補充（批次刪除復原、更名失敗解鎖、GAS 快取防毒化與 Settings 樂觀鎖）

- **批次刪除 `holdUntil` 與 4 秒復原**：批次刪除沿用單筆刪除的 `holdUntil` 延遲出隊視窗與 `flushPendingDeleteNow`（升級支援 `ids` 陣列），避免確認後立即送出雲端而失去復原空間。
- **`pendingRenames` 失敗態與解除設定封鎖**：`syncPendingRenames` 遇到非暫時性錯誤（含 `OUTDATED_GAS`、`INVALID_RENAME`）時改標記 `status: "failed"` 與錯誤原因，並於同步佇列抽屜提供「重試」與「放棄」按鈕；已失敗的更名不再永久阻擋 `syncSettings()` 上傳其他設定。
- **GAS 快取版本快照防毒化與分塊安全**：`readTransactionsByDatePrefix_` 與 `readSettingsCatalogs_` 於掃描工作表前先快照快取版本（`verBefore`），寫回快取前確認版本未推進才落盤，防止併發 `doPost` 期間將舊快照寫入新版快取；`splitUtf8Chunks_` 避開 UTF-16 High Surrogate（`0xD800–0xDBFF`）防止 Emoji 跨分塊損毀；批次刪除改合併連續列呼叫 `deleteRows`，並於 `finally` 補上快取版本推進。
- **`Settings` CAS 樂觀鎖與 50,000 字元上限**：`saveSettings` 帶入上次同步的 `baseUpdatedAt`，若雲端 `updatedAt` 更新則回傳 `SETTINGS_CONFLICT` 並帶回最新設定供前端自動載入；前後端同步套用常用店家／歷史備註數量上限，並於 GAS 寫入前先驗證每格 JSON 長度 `<= 49,500` 字元（超限回傳 `SETTINGS_CELL_LIMIT` 而非留下半套寫入）。

---

## v0.16.4.0 修訂補充（`syncPending` 內建跨分頁互斥鎖與 `storage` 記憶體快取失效）

- **跨分頁互斥鎖下沉至 `syncPending()`**：原先由 `sync-coordinator.js` 外層把關跨分頁鎖，導致直接呼叫 `syncPending()` 或手動觸發 `triggerFullSync()` 時仍可能與另一分頁併發補傳。現改由 `sync.js` 在 `syncPending()` 取得並於 `finally` 釋放跨分頁鎖；若遭其他分頁持有鎖，則立即回傳 `{ ok: true, skipped: true, lockedByOtherTab: true, syncedCount: 0 }`（不發起重複網路請求），由 `sync-coordinator.js` 排程一次 2 秒後輕量重檢（若對方已清空佇列即零請求結束，若對方中途關閉則自動接手）。
- **外部 `storage` 事件失效本機記憶體快取**：`store.js` 新增 `invalidateMemoryCache()`，於收到同源其他分頁觸發的 `window.storage` 事件時立即清空 `memoryRemoteMonths` 與唯讀月視圖快取，確保多視窗／多分頁畫面與待同步狀態保持一致。

---

## v0.16.7.0 修訂補充（持久化 `lastSeenTxVer` 與本機月份快取守衛）

- **`lastSeenTxVer` 持久化於本機 prefs**：`store.js` 新增 `getLastSeenTxVer()` / `setLastSeenTxVer(ver)` 將最近一次已對齊之雲端 `txVer` 存於本機 `prefs`（`clearConfig()` 時一併清空，避免切換不同試算表時誤判版本相同）。
- **冷啟動 SWR 快取存在性守衛**：`sync-coordinator.js` 的 `maybePullLatestMonth()` 僅在 **`verRes.txVer === lastSeenTxVer` 且 `store` 已快取 `targetMonth`**（`hasEffectiveCachedMonth` / `hasCachedMonth`）兩項條件同時成立時，才直接跳過 `refreshMonth()`；若使用者剛切換至未快取月份或遠端快取遭 LRU 驅逐，仍照常向 GAS 拉取完整月明細，防止空白漏資料。


