# ADR-0016：固定收支規則（開啟 App 自動補記＋確定性 ID 去重）

- **狀態**：已採用
- **日期**：2026-12-19
- **版本**：v0.11.4.0

---

## 背景與問題

使用者希望能設定房租、電信費、訂閱服務或固定薪資等重複性收支，且須符合 SheetFlow 的既有架構：
- 零建置靜態前端 + BYOC Google Apps Script（使用者自管試算表，不強迫另外架設 Cron 或手動授權 Time-Driven Trigger）。
- 支援離線記帳、多裝置同步且不重複入帳。
- 刪除／修改規則不能誤傷過去已記錄的歷史帳務。

---

## 決策

### 1. 前端開啟時自動補記（Client-on-Open Auto-Generation）取代 GAS 定時觸發器
- 改由前端於開啟 App、儲存規則與完成雲端同步後自動呼叫 `store.applyDueRecurringRules(todayIso)`，檢查每條啟用中規則在 `[startDate, todayIso]` 區間內已到期且尚未產生的期數。
- **優點**：離線可用、零額外 GAS 觸發器授權成本、與既有 `Settings` 工作表同步流程完全整合。

### 2. 確定性交易 ID（Deterministic ID）＋ `skippedRecurringIds` 略過清單
- 每筆自動產生的固定收支紀錄使用確定性 ID：
  - 每月：`rec_${rule.id}_${YYYY}-${MM}`
  - 每年：`rec_${rule.id}_${YYYY}`
- 補記前同時檢查 `remoteCache`、`queue` 與 `catalogs.skippedRecurringIds`，確保多裝置同時開啟時亦不會產生重複交易（`gas/Code.gs` 既有的 `ID` 去重機制可進一步保證試算表唯一性）。
- 使用者若手動刪除一筆固定收支產生的紀錄（`id.startsWith('rec_')`），系統會自動將該 ID 寫入 `catalogs.skippedRecurringIds`（上限保留最近 500 筆），避免下次開啟 App 又被重新補回；若於 4 秒內按「復原」則移除該略過標記。

### 3. 月底自動對齊與「異動不回溯歷史」原則
- `monthly` 與 `yearly` 規則遇到小月或平年 2 月時（例如設定 31 日遇到 2 月或 4 月），自動對齊該月最後一天（28/29/30）。
- 修改金額、暫停或刪除規則僅影響未來尚未產生的期數，絕不回溯改寫或刪除既有的交易紀錄。
- 新增規則預設 `startDate = todayIso`（避免把過去數月舊帳一次倒灌）；若當期扣款日已過，提供「本月立即補記一筆／今年立即補記一筆」勾選框將 `startDate` 對齊當期扣款日。

---

## 影響與結果

- 使用者無須手動設定 Apps Script 排程即可享受跨裝置同步的固定支出與固定收入自動補記。
- 透過 `recurringRules` 與 `skippedRecurringIds` 同步保存於 `Settings` 工作表，`gas/Code.gs` 須配合部署新版以支援跨裝置設定同步（舊版 GAS 仍可在前端離線運作）。

## v0.16.0.0 修訂補充（既有明細一鍵轉固定收支）

- 從編輯既有 **Transaction（記帳紀錄）** 觸發「設為固定」轉成固定收支規則時，起算日 `startDate` 預設為該筆交易日期的下一天（`shiftIsoDays(tx.date, 1)`），並隱藏「立即補記當期」選項，防止當期已手動記好的明細在儲存規則當下被 `applyDueRecurringRules()` 重複補記第二筆。
