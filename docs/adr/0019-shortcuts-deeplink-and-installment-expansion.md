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
