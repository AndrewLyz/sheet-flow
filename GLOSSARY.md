# SheetFlow

SheetFlow 是一款專為單手手機操作設計的個人現金流記帳應用，用於快速記錄日常收支並同步至個人試算表。

## 領域詞彙

**Transaction（記帳紀錄）**：
在特定日期記錄的一筆新台幣整數收入或支出，必定歸屬於單一 **Transaction Type（收支類型）**、單一 **Category（分類）** 與單一 **Payment Method（付款方式）**。
_Avoid_：Entry、Record、Item、消費（涵蓋收入時）

**Transaction Type（收支類型）**：
標示一筆 **Transaction（記帳紀錄）** 屬於流出（`支出`）或流入（`收入`）。SheetFlow 採純收支現金流模型，刻意不包含轉帳與帳戶餘額追蹤。
_Avoid_：Direction、Kind、Flow

**Category（分類）**：
用於將 **Transaction（記帳紀錄）** 歸類於其 **Transaction Type（收支類型）** 底下的預設標籤（支出 8 項、收入 5 項）。
_Avoid_：Tag、Group、Bucket

**Payment Method（付款方式）**：
附屬於 **Transaction（記帳紀錄）** 的五種支付工具之一：`現金`、`信用卡`、`行動支付`、`儲值卡`、`轉帳`。
_Avoid_：Account、Wallet、帳戶

**Stored-Value Card（儲值卡）**：
預付型票證或儲值卡片（如悠遊卡、一卡通等，對應 `儲值卡`），遵循「加值不記帳、實際消費才記帳」原則：儲值行為不建立 **Transaction（記帳紀錄）**，僅於實際消費時記錄。
_Avoid_：預付帳戶、票證餘額

**Cloud Ledger（雲端帳本）**：
位於使用者試算表中的權威 `Transactions` 工作表，用於儲存已同步的 **Transaction（記帳紀錄）**；離線編輯／刪除於連線補傳時採最後寫入者勝出（Last-Write-Wins）同步更新試算表，亦可直接於試算表中人工修改。
_Avoid_：Remote Database、後端資料表

**Sync Queue（待同步佇列）**：
儲存在裝置本機、尚未確認寫入 **Cloud Ledger（雲端帳本）** 的異動操作（`create`、`update`、`delete`）清單；支援離線編輯與刪除並依 `ID` 自動合併重複異動。
_Avoid_：Outbox、Local Cache

**Sync Status（同步狀態）**：
一筆 **Transaction（記帳紀錄）** 在裝置上的同步生命週期狀態：`已同步`（已確認存在於 **Cloud Ledger（雲端帳本）**）、`待同步`（排隊等待上傳）或 `同步失敗`（遭 **Cloud Ledger（雲端帳本）** 拒絕，等待重試或本機移除）。
_Avoid_：Upload State、Delivery State

**Ledger Month（帳務月份）**：
嚴格依 **Transaction（記帳紀錄）** 記錄日期（而非建立或同步時間）決定的 `YYYY-MM` 日曆月份，用於彙總每月收支結餘與支出分類佔比。
_Avoid_：Billing Cycle、同步月份
