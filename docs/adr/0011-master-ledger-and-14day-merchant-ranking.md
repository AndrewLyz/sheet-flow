# 0011. Master Ledger (`總帳本`), Cross-Ledger 14-Day Merchant Ranking & Fixed Keypad Layout

## Status

Accepted

## Context

Feedback from v0.07.0.0 usage highlighted three domain/UX refinements:

1. Users want the default first **Ledger** (`日常帳本`) promoted to **`總帳本`** (built-in master ledger), showing aggregated transactions and totals across all sub-ledgers while allowing sub-ledger isolation and clean identification when browsing `總帳本`.
2. **Merchant** history should be shared across all **Ledgers** and ranked by **recent 14-day usage frequency** (`MERCHANT_FREQ_WINDOW_DAYS = 14`), because lifetime cumulative counts make it too hard for newly adopted frequent merchants to overtake legacy high-count merchants.
3. Inside the tall Create/Edit Sheet, switching ledger selection from horizontal pills to an iOS dropdown alongside Date frees a full-width multi-line **備註** box; meanwhile, a fixed-height compact numeric keypad preserves thumb muscle memory while `.sheet-cat-grid` expands to absorb variable remaining height cleanly.

## Decisions

1. **Built-in Pinned `總帳本` Master Ledger**:
   - Pin **`總帳本`** permanently at index `0` of `ledgers` (reject rename, delete, or reorder of index `0`).
   - Normalize blank `ledger` values and legacy `'日常帳本'` values to `'總帳本'` on both client and GAS backend (`gas/Code.gs`).
   - `getMonthView(month, '總帳本')` aggregates all effective transactions in `month` across all ledgers, displaying a sub-ledger `.tx-ledger-chip` on entries whose resolved ledger is not `'總帳本'`.

2. **Cross-Ledger Shared Merchants Ranked by 14-Day Rolling Window**:
   - Filter category quick-select chips by `type + category` across all ledgers (dropping `ledger` restriction), and exclude double-counting between `STORAGE_KEYS.merchants` and cached transactions.
   - Compute `cutoffDate = referenceDate - 13 days` (14-day inclusive window). Rank candidates by `(recentCount desc, lastAt desc, totalCount desc)` so merchants outside 14 days drop below newly active ones without deleting older history.

3. **Custom iOS Ledger Dropdown, Multi-Line Note & Fixed Keypad Geometry**:
   - Place `#edit-date` and custom `#sheet-ledger-dropdown` side by side in `.meta-bar`, put full-width `<textarea id="edit-note">` below, enlarge `.calc-value` (`44px`), fix `.calc-keypad` row height (`repeat(4, 44px)`), and set `#sheet-cat-grid` to `flex: 1 1 auto` to keep full-screen balance without shifting keypad size.

## Consequences

- Legacy `'日常帳本'` data migrates transparently to `'總帳本'` without manual intervention in Google Sheets.
- `gas/Code.gs` must be redeployed in place alongside frontend deployment so server normalization (`日常帳本` → `總帳本`) matches client behavior.
