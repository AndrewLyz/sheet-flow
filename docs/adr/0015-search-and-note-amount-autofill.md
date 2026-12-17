# ADR-0015：混合本機／雲端全域搜尋、備註帶入金額與分析連動 Top 5

- **狀態**：已採用
- **日期**：2026-12-18
- **版本**：v0.11.3.0

---

## 背景與需求

1. **重複性消費快速帶入金額**：固定於同一店家購買同品項（相同備註）時，選取歷史備註後希望能直接帶入該項目最近一次金額，同時按數字鍵即可直接覆蓋而不必先按清除。
2. **分析維度與 Top 5 消費排行連動**：使用者點選某個分類（或支付方式／帳本）時，希望下方的 Top 5 店家排行立即聚焦該分類的前五名，而非繼續顯示全部分類混排；取消選取後才恢復總排行。
3. **跨月全域搜尋**：本機僅預設快取已瀏覽過的月份，當使用者需要查詢過去任一月份或整年的消費明細、統計某關鍵字的收支合計時，需要一套不破壞單手導覽手感的快速搜尋入口。

---

## 決策

### 1. 備註選取帶入最近金額與計算機 `replaceOnDigit` 待覆蓋態
- 新增 `store.getLatestMerchantNoteAmount(merchantName, note)`：跨本機快取與待同步佇列（排除待刪除項目），依 `date|createdAt` 取精確符合該 `(merchant, note)` 的最近一筆金額（保留 `0` 元為有效值，無紀錄則回傳 `null`）。
- 擴充 `createCalculatorKeypad()` 支援 `setValue(amount, { replaceOnDigit: true })`：
  - 僅於**新增記帳**（`!state.editingTx`）點選歷史備註時啟用；編輯既有紀錄時不覆蓋原金額，避免誤改帳務數字。
  - 於 `replaceOnDigit` 狀態下，按下任一數字鍵（`0`–`9`、`00`、`000`）即直接覆蓋預設金額並清除旗標；按下運算符號（`+ − × ÷`）或退格鍵則保留／接續運算並清除旗標。

### 2. 分析頁可組合篩選與維度連動 Top 5
- `computeAnalyticsModel()` 新增可選參數 `selectedDimKey`：有值時先以 `resolveAnalyticsDimKey(tx, dimension) === selectedDimKey` 過濾 `topMerchants` 的來源明細，並於標題列標示 `本月／全年「{項目}」Top 5 消費店家`。
- `filterAnalyticsTransactions()` 由單一互斥分支改為 `selectedDimKey`、`selectedBucket`、`selectedMerchant` 可同時（AND）組合過濾；點選分類後再點選該分類內的 Top 5 店家時，保留分類篩選並以複合條件下鑽明細。

### 3. 頂部搜尋按鈕 ＋ 獨立搜尋抽屜與混合本機／雲端搜尋（`GET ?action=search`）
- **UI 入口與堆疊層級**：於頂部列右上角新增放大鏡按鈕 `#open-search-btn`，點擊開啟底部抽屜 `#search-modal`（`z-index: 55`），維持底部雙膠囊 Dock（明細／分析）與原滑動手勢不被壓縮；點擊搜尋結果直接開啟既有 `#edit-modal`（`z-index: 60`）於上方編輯。
- **混合查詢策略**：
  - 輸入關鍵字當下先呼叫 `store.searchLocalTransactions()` 即時搜尋本機跨月快取與待同步佇列（離線可用），並支援空白分隔多關鍵字 AND 比對店家、備註、分類、付款方式、帳本、日期與金額。
  - 若已連線且設定完整，停止輸入 `320ms` 後背景呼叫 `syncEngine.searchCloud()`（`gas/Code.gs` 新增 `?action=search&q=...&limit=200` 全表掃描），以 `store.mergeCloudSearchResults()` 合併去重並套用本機待同步修改／刪除覆寫，另以單調序號 `searchRequestSeq` 避免舊回應覆蓋較新輸入。
  - 針對僅存在於雲端搜尋結果的舊月份紀錄，於點進編輯或觸發刪除前透過 `store.ensureRemoteTransactionCached(tx)` 延遲補寫入本機 `remoteCache[YYYY-MM]`（不改變預設月快取生命週期），使既有離線編輯與刪除佇列可無縫運作。

---

## 影響與結果

- 重複品項記帳從原本「選備註 → 關閉 → 手動重輸金額」縮短為單點完成，同時保留一鍵直接覆蓋金額的直覺手感。
- 分析頁分類與 Top 5 形成一致的父子下鑽模型，無須新增額外按鈕。
- 搜尋與 Google Sheets 全表整合後即使瀏覽器尚未載入去年某月份，也能搜出歷史紀錄並直接在 app 內修改或刪除；代價是 `gas/Code.gs` 須配合部署新版以啟用雲端 `search` 端點（舊版 GAS 則自動降級為 `OUTDATED_GAS` 並維持本機搜尋可用）。
