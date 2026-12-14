# ADR-0013：編輯器單行備註預覽＋彈窗多行輸入與自訂 iOS 月曆

- **狀態**：已採用
- **日期**：2026-12-14
- **版本**：v0.10.0.0

---

## 背景與問題

1. **備註欄直向空間與輸入體驗**：在 iPhone 15 Pro 真機安全區（扣除頂部 `59px` 動態島與底部 `34px` 觸控條）下，編輯器備註框僅餘 `~54px`，直接內嵌編輯多行文字既難檢視換行內容，也容易在系統鍵盤彈出時被遮擋。
2. **iOS Safari 原生日期「重置」限制**：經查證 WebKit `WKDateTimePicker` 實作機制，原生 `<input type="date">` 彈出的系統月曆中「重置」按鈕無法透過網頁 JavaScript 改名，且按下重置後 WebKit 僅清空或依 `defaultValue` 處理——即使前端在事件後寫回今日日期，正在開啟中的系統原生月曆選取圈仍停留在原本編輯的日期，不會同步跳回今天。

---

## 決策

### 1. 編輯器單行備註預覽列（`#edit-note-trigger`）＋ 靠上多行彈窗（`#note-modal`）
- `.note-bar` 改為 `flex: 0 0 auto` 的精簡單行膠囊按鈕（`34px`，短視窗 `30px`），以 `formatNotePreview()` 將換行符摺疊為單空格顯示單行摘要，超出寬度以 `…` 截斷。
- 點擊後於畫面**上半部**開啟 `#note-modal`（`align-items: flex-start; padding-top: calc(var(--safe-top) + 18px)`），預留下方給系統虛擬鍵盤不遮擋輸入；支援 `Enter` 換行、顯示字數統計（`0 / 200`）並提供「清除／取消／完成」按鈕。

### 2. 自訂 iOS 風格月曆彈窗（`#date-modal`）取代編輯器原生 `<input type="date">`
- `.meta-bar` 左側改為自訂觸發按鈕 `#edit-date-btn`（顯示 `YYYY年M月D日`）。
- 點擊開啟置中毛玻璃月曆彈窗 `#date-modal`，提供上／下月切換（`buildCalendarMonthGrid()`，週日為首之 42 格 6×7 網格）、今日標示（`.is-today`）與選取圓點（`.is-selected`）。
- 月曆左下角提供明確的 **「今天」** 按鈕（`#cal-today-btn`）：點擊當下立即將 `state.sheetDate` 與 `state.calendarMonth` 重設為當日、重新渲染月曆讓藍色選取圓點立刻跳回本月今日，並同步更新 `#edit-date-label`。

---

## 影響與結果

- 編輯器主版面騰出自然呼吸留白且絕不擠壓 `4×2` 分類與 `5×4` 鍵盤；長篇多行備註在手機與電腦端都可清楚編輯、換行與單行預覽。
- 徹底擺脫 iOS Safari 原生 `<input type="date">` 重置鈕無法同步更新月曆 UI 的系統限制，使用者隨時一鍵跳回今天並直覺看到月曆移動。
