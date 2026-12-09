# KAN-4 Architecture — Filter transactions by type

Status: **Approved by user** (Stage 2). Decisions D-1..D-6 and assumptions AS-1..AS-4 accepted as recommended.
Jira: KAN-4 | Branch: feature/KAN-4 | Target: main | Inputs: `requirements.md`, `index.html`, `styles.css`, `script.js`, `tests/app.test.cjs`

## 1. Overview
Add a view-only filter (All / Income / Expenses) to the Transaction history section of the static app. The filter never changes stored data, schema, IDs or the balance (BR-003, BR-004). No build step, no new libraries, no new files.

## 2. Existing system (verified)
- `index.html`: history section has `#load-error`, `#retry-load`, `#empty-state` (hidden; "No transactions yet. Add one to get started.") and `#transaction-history` (`aria-live="polite"`). No filter exists.
- `script.js`: `TRANSACTION_TYPES = ["Expense","Money Received"]`; module-level `let transactions`; `renderTransactions(nextTransactions, balanceInPaise)` rebuilds the list and sets `emptyState.hidden = nextTransactions.length !== 0`; callers (`loadTransactions`, submit handler) pass the full list; `calculateAvailableBalance` runs over the full list; `renderLoadFailure` hides empty state/balance and shows error + retry; notes rendered via `textContent`.
- `styles.css`: `.hide`, `.field select`, `#empty-state` styling, 600px media query.
- `tests/app.test.cjs`: `vm` + hand-written `FakeElement` harness; `getElementById` returns `null` for ids not in its list; exposes functions through `__appTest`. New element ids must be added to the harness list or `script.js` will throw.

## 3. Proposed design
Derived-view pattern: **all transactions (truth) + activeFilter (view state) → filterTransactions (pure) → render**.

| # | Component | Status | Responsibility |
|---|---|---|---|
| C1 | `#history-filter` `<select>` in a `.field` block with `<label for>` "Filter by type"; options All (`all`, selected), Income (`income`), Expenses (`expenses`) | Proposed (`index.html`) | Single-select control; placed in history card above the list, below load-error/retry UI (AS-4) |
| C2 | `FILTER_OPTIONS` constant, e.g. `{ all: null, income: "Money Received", expenses: "Expense" }` plus message map | Proposed (`script.js`) | Single place encoding BR-001 |
| C3 | `let activeFilter = "all"` | Proposed | View state; default All; not persisted |
| C4 | `change` handler on C1 | Proposed | Sets `activeFilter`, re-renders from existing `transactions`; no repository call; ignored if `!repositoryReady`; render wrapped in try/catch showing existing form-error style (D-5) |
| C5 | `filterTransactions(allTransactions, filterKey)` | Proposed, pure | Returns new array, preserves order, never mutates; unknown key falls back to All (D-4) |
| C6 | `renderTransactions(allTransactions, balanceInPaise)` | Existing, modified | Same signature/callers; filters internally via C5; balance still from full list; drives empty states and status |
| C7 | `#empty-state` | Existing, copy unchanged | Shown only when the **full** list is empty |
| C8 | `#filter-empty-state` (`<p hidden>`) | Proposed | Shown only when full list non-empty and filtered list empty; copy "No income transactions found." / "No expense transactions found." (D-2, D-6) |
| C9 | `#filter-status` (`<p role="status">`, visually hidden) | Proposed | Announces each filter change (e.g. "Showing income transactions."); not written on initial load or after an add (AS-3) |
| C10 | `calculateAvailableBalance`, repository, `createTransactionElement`, submit handler | Existing, unchanged | Submit already calls `renderTransactions(transactions, …)`, so the active filter stays applied and a non-matching new item is simply not shown |
| C11 | CSS | Proposed | Reuse `.field select`; add `#filter-empty-state` (same look as `#empty-state`), `.visually-hidden`, 600px fit |

The existing `aria-live` list region is left untouched; C9 is added alongside (D-3).

### Empty-state precedence
| Condition | load-error/retry | `#empty-state` | `#filter-empty-state` | List |
|---|---|---|---|---|
| Load failure | shown | hidden | hidden | empty |
| Full list empty (any filter) | hidden | **shown** | hidden | empty |
| Full list non-empty, filter yields 0 | hidden | hidden | **shown** | empty |
| Otherwise | hidden | hidden | hidden | filtered items |

On load failure `renderLoadFailure` also hides C8 and disables C1 (AS-2); a successful retry re-enables C1 and renders using the current `activeFilter`. With no transactions the control stays visible and enabled (AS-1).

### Control choice (D-1)
Native `<select>`: keyboard-operable, programmatically labelled, reuses existing styling, matches the existing Type control, easy to drive in the `FakeElement` harness. Radio groups, segmented buttons and tabs were rejected as heavier (extra ARIA/CSS/test work) for three static options.

## 4. Data flow
1. Load: repository → `transactions` → balance over all → `renderTransactions(all, balance)` → filter(all, "all") → DOM.
2. Filter change: C1 `change` → `activeFilter` → `renderTransactions(transactions, balance(transactions))` → list, empty states, C9. No storage I/O.
3. Add: existing validate → save → `transactions = updated` → render; filter applied inside render.
4. Failure: `renderLoadFailure` takes precedence.

```mermaid
flowchart LR
  User((User)) -->|selects filter| C1["#history-filter"]
  C1 -->|change| C4[change handler]
  C4 --> C3[(activeFilter)]
  C4 -->|re-render| C6[renderTransactions]
  Form[submit handler] -->|all + balance| C6
  Load[loadTransactions] -->|all + balance| C6
  C6 --> C5[filterTransactions]
  C2[FILTER_OPTIONS] --> C5
  C3 --> C5
  C6 --> List["#transaction-history"]
  C6 --> E1["#empty-state"]
  C6 --> E2["#filter-empty-state"]
  C6 --> St["#filter-status"]
```

## 5. Technology
Vanilla HTML/CSS/JS; no dependencies; no new files. The pure function and constants live in `script.js`. `filterTransactions` is exported to tests via the test-owned `__appTest` list.

## 6. Security and error handling
- No `innerHTML`; items go through `createTransactionElement` (`textContent`); new messages are static strings from a constant map (NFR-003, E-7).
- Select value validated against `FILTER_OPTIONS`; unknown value falls back to All.
- Filter-change render wrapped in try/catch (D-5). No new network, storage or third-party boundary.

## 7. Testing approach (`node --test tests/`)
- Harness: add ids `history-filter`, `filter-empty-state`, `filter-status`; export `filterTransactions`; set `elements["history-filter"].value = "all"`; use `dispatch("change")`.
- Unit (`filterTransactions`): Income/Expenses/All on mixed data; union and disjointness; order preserved; input not mutated; unknown key → All.
- Integration: three options labelled All/Income/Expenses with All default; filtering shows only matches; away-and-back to All equals full list; empty store → `#empty-state` only; only-expenses + Income → `#filter-empty-state` (and reverse); balance unchanged across switches; adding a non-matching item under an active filter keeps filter and hides item; storage unchanged by filter change; markup-like note as text under every filter; legacy-migrated expense under Expenses; load failure hides C8 and retry renders per current filter; `#filter-status` text changes on each change including empty→empty.
- Not testable in the harness (mark `Not Verified` unless checked manually): real screen-reader announcements, 600px visual layout, focus ring.

## 8. Risks and assumptions
| ID | Risk | Mitigation | Status |
|---|---|---|---|
| R-1 | Double announcement from live list region plus C9 | D-3 default: leave list region untouched; review in verification | Open |
| R-2 | New ids missing from fake DOM break `script.js` in tests | Update ids list | Mitigated by plan |
| R-3 | `renderTransactions` now filters internally; a caller passing an already-filtered list would double-filter | Code comment: parameter means "all transactions" | Accepted |
| R-4 | Screen-reader/visual behaviour unverifiable in `node --test` | Manual checklist | Open |
| R-5 | Type strings duplicate `TRANSACTION_TYPES`/balance logic | Define once in C2; no balance refactor (out of scope) | Accepted |

Assumptions (accepted): AS-1 control enabled when empty; AS-2 disabled during load failure, re-enabled after retry; AS-3 no status announcement on load/add; AS-4 placement above list, below load-error UI.

## 9. Traceability
| Decision | Components | Requirements |
|---|---|---|
| Three-option select, default All | C1, C3 | FR-001, FR-002, AC-001 |
| Type mapping in one constant | C2 | FR-003, FR-004, BR-001 |
| Pure filter function | C5 | FR-003..005, AC-002, AC-003, BR-002, E-5, E-6 |
| View-only state, no repository call | C3, C4 | FR-008, BR-003, NFR-006 |
| Render takes full list; balance from full list | C6, C10 | BR-004, FR-009, E-4 |
| Separate "no transactions" and "no matches" elements | C7, C8 | FR-006, FR-007, AC-004, E-1, E-2 |
| Load-failure precedence | C6, C8 | E-3 |
| Labelled select + sr-only status | C1, C9 | NFR-001, E-8 |
| Reuse styling, small CSS additions | C11 | NFR-002 |
| `textContent` only, constant messages | C6, C8, C9 | NFR-003, E-7 |
| Pure function + fake-DOM tests, no deps | C5, tests | NFR-004 |

Blockers: none.

## 10. Approval record
- Architecture draft approved by user: yes (message "yes", after "accepted" for D-1..D-6, AS-1..AS-4).
- Approval does not authorize a commit. Stage 3 (Design Review) requires separate approval.
