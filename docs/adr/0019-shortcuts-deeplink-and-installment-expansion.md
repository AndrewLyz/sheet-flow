# ADR-0019：iOS 捷徑 URL Deep-Link 預填與分期展開為獨立明細

- **狀態**：已採用
- **日期**：2026-12-25
- **版本**：v0.16.0.0

## 決策與原因

1. **URL Deep-Link 嚴格採「預填不靜默寫入」**：支援 `?action=add&amount=...&merchant=...&payment=...`、`?action=templates`、`?action=search` 與 `manifest.json` 桌面捷徑，方便串接 iOS「捷徑 → Apple Pay 交易自動化」。所有參數僅預填並開啟編輯器、**不支援靜默自動存檔**，消費參數後立刻透過 `history.replaceState` 清除 query（僅保留 `safeArea`），以避免誤觸連結、重整重複觸發或金額辨識誤差直接汙染帳本。未知的 `payment`／`category`／`ledger` 會安全回退預設值（未指定分類時依店家歷史推斷）。
2. **分期展開直接落地為 N 筆獨立 Transaction**：為維持純收支現金流模型並維持零 GAS 改動（不新增分期母表或關聯欄位），新增支出時選擇分期會將總額展開為 `2–36` 筆標準獨立紀錄（餘數歸首期、日期以 `resolveMonthlyOccurrenceDate` 按月對齊月底、備註附加 `分期 k/N`）。展開後各期自然納入各自 **Ledger Month（帳務月份）** 預算與趨勢，且可單獨編輯或刪除。

## Considered Options

- 支援 `&autoSave=1` 背景自動存檔：已否決，因誤觸或辨識錯誤會難以察覺。
- 建立獨立分期合約實體與聯動刪除：已否決，須更動試算表 Schema 與 `gas/Code.gs`，且偏離純現金流記帳定位。

## v0.16.2.0 補充：Apple Pay 捷徑背景直寫 GAS（免確認模式）

- 為支援短時間連刷多筆且不打斷操作的使用情境，於 `gas/Code.gs` 的 `doPost` 新增交易路徑補上四項向後相容強化（不影響前端既有同步請求）：
  1. **自動補 ID／日期**：未提供 `id` 時由 GAS 產生 `ap_<timestamp>_<idx>_<rand>`；未提供合法 `YYYY-MM-DD` 日期時自動以試算表時區補今日。
  2. **格式金額清洗**：`parseNonNegativeAmount_` 支援清洗 `NT$`、`TWD`、`$`, 千分位逗號與空白，讓 iOS 捷徑直接傳入 Apple Pay 原始金額也能正確入帳。
  3. **歷史店家自動推斷分類**：當 `category` 為空白或 `"auto"` 時，GAS 惰性掃描最近 2,000 列（排除含 `#待分類` 的列）以精準／包含比對同收支類型店家並帶入最近分類；若查無紀錄則回退 `固定與其他`（收入為 `其他`）並自動附加 `#待分類` 標籤，方便事後批次整理與 `#標籤結清`。
  4. **設定頁範本安全**：設定頁「說明」提供一鍵複製 JSON 範本（透過 `buildShortcutAutoPostTemplate`），密鑰欄位固定為佔位符，不於 UI 明文暴露本機密鑰。

