---
status: accepted
---

# 店家歷史清單管理與四大項目串聯更名歷史紀錄

為回應使用者管理常用店家歷史紀錄（新增、改名、刪除），以及修改「支出分類」、「收入分類」、「支付方式」或「店家／對象」名稱時希望一併更新過往明細與多裝置同步的需求，採用以下設計（`v0.06.0.0`，取代 ADR-0008 之「更名不改寫歷史快照」規則）：

1. **設定內建 4 子分頁管理（`支出` / `收入` / `支付` / `店家`）**：
   - 於設定的「分類與店家」頁內將 `#catalog-seg` 調整為精簡 4 欄：`支出`、`收入`、`支付`、`店家`。
   - 「店家」子分頁與前三者採一致的新增表單與列內「改名／刪除」按鈕，且無至少保留 1 項限制（可清空常用店家建議）。
2. **多裝置同步之常用與隱藏店家（`merchants` ＋ `hiddenMerchants`）**：
   - `Settings` 工作表的 `catalogs` JSON 擴充保存 `merchants`（常用／新增店家陣列）與 `hiddenMerchants`（已刪除隱藏之店家 tombstone 陣列）。
   - 刪除某店家歷史紀錄時，除移除本機頻率快取與 `merchants` 清單，亦寫入 `hiddenMerchants`，避免既有 `Transactions` 工作表舊明細重新浮現已刪除名稱；後續若使用者再次以該名稱新記一筆帳，則自動自 `hiddenMerchants` 解除隱藏。
3. **四大項目串聯更名歷史紀錄（`bulkRename` ＋ 離線更名佇列）**：
   - 當在「支出」、「收入」、「支付」或「店家」執行更名時：
     - 前端立即批次更新本機快取（`remoteCache` 所有已快取月份）、待同步佇列（`queue`）、最近付款方式偏好與當前篩選標籤。
     - 同步寫入離線更名佇列（`sheetflow_renames`），連線時依序呼叫 `gas/Code.gs` 的 `action: 'bulkRename'`，由 `LockService` 鎖定後掃描 `Transactions` 整表一次改寫符合條件之列並更新同步時間。
     - 店家改名支援合併至已存在目標店家名稱；各項目「刪除」仍保留既有歷史交易明細不變（僅影響後續建議與選項）。

## 影響與結果

- 須同步更新 `gas/Code.gs` 並重新部署 Apps Script Web App 版本（原地更新維持 `/exec` 網址不變），以支援 `action: 'bulkRename'` 與 `Settings` 內儲存 `merchants`／`hiddenMerchants`。
- 舊版 GAS 部署遇 `bulkRename` 時會安全偵測為 `OUTDATED_GAS` 並保留待更名佇列不遺失。
