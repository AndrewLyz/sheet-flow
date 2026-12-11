# 0010. Multi-Ledger Architecture (`Transactions` Col 10) & UX Refinements

## Status

Accepted

## Context

`SheetFlow` previously stored all transactions in a single implicit **Ledger** (`Transactions`, 9 columns) and revealed several mobile UX friction points on iPhone Safari Standalone PWA:

1. Users need independent **Ledgers（帳本）** (such as 日常帳本、旅遊帳本、家庭帳本) without maintaining separate spreadsheets or re-configuring categories per **Ledger**.
2. Small left/right chevron buttons (`‹` / `›`) in `#month-pill` were hard to tap cleanly one-handed.
3. The Create/Edit Sheet left vertical space unused at the top of the screen while amount digits and calculator keypad buttons were compact.
4. **Merchant** quick-select chips displayed global history across all categories, could not be tapped again to clear, and iOS native `<input type="date">` "Reset" (`重置`) fell back to the pre-edit date (`state.editingTx.date`) instead of today.

## Decisions

1. **Single `Transactions` Sheet with 10th Column `帳本` + Decoupled `legacyLedger` Pointer**:
   - Store all transactions in the existing `Transactions` worksheet by appending column 10 (`帳本`) rather than dynamically creating one Google Sheets tab per **Ledger**.
   - Maintain a dedicated `legacyLedger` pointer (initially `日常帳本`) inside `Settings` catalogs instead of inferring the legacy **Ledger** from `ledgers[0]`: reordering **Ledgers** must never reassign historical blank rows to a different **Ledger**, whereas renaming `legacyLedger` updates both `legacyLedger` and cloud rows atomically (`bulkRename` with `kind: 'ledgers'`).
   - Deleting a **Ledger** flushes pending sync mutations first, then checks both local (`remoteCache` + `queue`) and remote (`GET ?action=ledgerUsage`) transaction counts and blocks deletion when any transaction still references it.

2. **Global Shared Categories/Payments with Category+Ledger-Scoped Merchant Suggestions**:
   - Share `expenseCategories`, `incomeCategories`, `paymentMethods`, and manually added `Settings` merchants globally across all **Ledgers** so new **Ledgers** work immediately.
   - When `#edit-merchant` is empty, suggest only merchants previously used in the **active sheet Ledger + Transaction Type + Category**; when typing a query, match across all global common/historical merchants without auto-changing **Category**. Re-tapping the active merchant chip clears `#edit-merchant`.

3. **Whole-Header Month Swipe & Native Date Reset Fix**:
   - Expand horizontal month swipe detection across the entire `#top-header` (excluding interactive controls `#sync-now-btn`, `#open-settings-btn`, and `#ledger-popover`) and remove `‹` / `›` buttons while retaining `#month-pill` tap for the native month picker.
   - Keep iOS native `<input type="date">` (noting the platform restriction that iOS owns the native "重置" button text and we do not add an extra 「今日」 button), and ensure clearing the date input resolves immediately via `input`/`change`/`blur` to today (`formatLocalDate(new Date())`) and writes back `els.editDate.value` so the picker stays synced to today.

## Consequences

- Reordering, renaming, or moving transactions between **Ledgers** stays O(1) in `Settings` + `Transactions` column 10 with zero broken worksheet tabs.
- GAS backend (`gas/Code.gs`) requires an in-place redeploy whenever deploying this version so `action=list`, `action=saveSettings`, `action=bulkRename`, and `action=ledgerUsage` handle column 10 and `ledgers`/`legacyLedger`.
