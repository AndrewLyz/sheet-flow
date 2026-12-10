# SheetFlow

SheetFlow 是一款專為單手手機操作設計的個人現金流記帳應用，用於快速記錄日常收支並同步至個人試算表。

## 領域詞彙

**Transaction（記帳紀錄）**：
在特定日期記錄的一筆新台幣整數收入或支出，涵蓋 6 個核心欄位：**日期**、**金額**、**Merchant（店家／對象）**、**Category（分類）**、**Payment Method（付款方式）** 與 **備註（選填）**，並歸屬於單一 **Transaction Type（收支類型）**。
_Avoid_：Entry、Record、Item、消費（涵蓋收入時）

**Transaction Type（收支類型）**：
標示一筆 **Transaction（記帳紀錄）** 屬於流出（`支出`）或流入（`收入`）。SheetFlow 採純收支現金流模型，刻意不包含轉帳與帳戶餘額追蹤。
_Avoid_：Direction、Kind、Flow

**Merchant（店家／對象）**：
必填的交易對手或消費場所名稱（如「全聯」、「50嵐」、「房東」）；支援從歷史紀錄與常用清單快速選取或自由輸入，刻意不與分類自動連動；可於設定頁新增、更名（同步批次更新歷史明細）或自歷史建議中刪除。
_Avoid_：Store、Vendor、Payee、對象欄空值忽略

**Category（分類）**：
用於將 **Transaction（記帳紀錄）** 歸類於其 **Transaction Type（收支類型）** 底下的單層單選標籤，支援於 **Custom Catalogs（自訂分類、支付方式與常用店家）** 新增、更名（同步批次更新歷史明細）與刪除；支出預設 6 類（`飲食`、`交通`、`居住日用`、`運動娛樂`、`個人打理`、`固定與其他`），收入預設 5 類（`薪資`、`獎金`、`投資`、`副業`、`其他`）。
_Avoid_：Tag、Group、Bucket

**Payment Method（付款方式）**：
附屬於 **Transaction（記帳紀錄）** 的單層單選支付工具，支援於 **Custom Catalogs（自訂分類、支付方式與常用店家）** 新增、更名（同步批次更新歷史明細）與刪除；預設 3 類（`現金`、`信用卡`、`數位扣款`）。
_Avoid_：Account、Wallet、帳戶

**Custom Catalogs（自訂分類、支付方式與常用店家）**：
使用者可於設定頁維護的「支出」、「收入」、「支付」與「店家」四大清單（含已隱藏的已刪除店家紀錄 `hiddenMerchants`）；變更立即持久化於本機 `localStorage` 並同步至試算表 `Settings` 工作表。其中**更名**會同步串聯改寫本機與 **Cloud Ledger（雲端帳本）** 的歷史 **Transaction（記帳紀錄）**；**刪除**則保留既有歷史交易不變（店家刪除後僅隱藏於快選清單，直到重新以該名稱記帳才再次顯示）。
_Avoid_：Presets、Dropdown Config

**Stored-Value Card（儲值卡）**：
預付型票證或儲值卡片（如悠遊卡、一卡通等歷史 `儲值卡` 標籤），遵循「加值不記帳、實際消費才記帳」原則：儲值行為不建立 **Transaction（記帳紀錄）**，僅於實際消費時記錄。
_Avoid_：預付帳戶、票證餘額

**Cloud Ledger（雲端帳本）**：
位於使用者試算表中的權威 `Transactions` 工作表（共 9 欄：`ID`、`日期`、`類型`、`分類`、`金額`、`付款方式`、`備註`、`同步時間`、`店家／對象`）與儲存自訂項目與常用／隱藏店家清單的 `Settings` 工作表；離線編輯、刪除與批次更名於連線補傳時採最後寫入者勝出（Last-Write-Wins）同步更新試算表，亦可直接於試算表中人工修改。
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
