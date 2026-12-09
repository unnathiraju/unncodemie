# KAN-4 Requirements — Filter transactions by type

Status: **Approved by user** (Stage 1). Assumptions A-1..A-8 and defaults for Q-1..Q-7 accepted by user.

## 1. Jira reference
- Issue: KAN-4, "Filter transactions by type" — Story, Medium, To Do
- Source: https://unnathiraju2508.atlassian.net/browse/KAN-4 (retrieved via Atlassian-MCP)
- Comments: none. Remote links: none. Linked issues: Not Verified. Design/Confluence docs: Not Found.
- Story: As an Employee, I want to filter my transaction history by income or expenses, so that I can quickly review one kind of transaction.
- Branch: feature/KAN-4 (target: main)

## 2. Objective and scope
**In scope:** a type filter on the Transaction history section (All, Income, Expenses); filtering the displayed history; a clear empty message when nothing matches.
**Out of scope:** filtering by date/amount/note, search, sorting, storage schema changes, changes to adding transactions or balance calculation.

## 3. Evidence from existing app (confirmed)
- `index.html`: history section has `#load-error`, `#retry-load`, `#empty-state` ("No transactions yet. Add one to get started."), `#transaction-history` (`aria-live="polite"`). No filter control exists.
- `script.js`: stored types are `Expense` and `Money Received`; `renderTransactions(nextTransactions, balanceInPaise)` rebuilds the list and shows `#empty-state` only when the given list is empty; balance is derived from the full set (starts at 10,000 paise); module-level `transactions` array is the source of truth; notes rendered via `textContent`; storage is localStorage key `transactions`, schema v1; load failure shows error + retry and hides empty state/balance.
- `styles.css`: `.hide` class, 600px breakpoint, `.field select` styling reusable.
- `tests/app.test.cjs`: 15 tests (run `node --test tests/`); existing tests cover empty state, render after save, reload restore, corrupt storage, and required controls in `index.html`.

## 4. Functional requirements
| ID | Requirement | Basis |
|---|---|---|
| FR-001 | The Transaction history section shall provide a filter with exactly three options labelled All, Income and Expenses. | AC-001, Q-1 |
| FR-002 | The filter shall default to All on page load. | A-2 |
| FR-003 | When Income is selected, only transactions of type "Money Received" shall be shown. | AC-002, A-1 |
| FR-004 | When Expenses is selected, only transactions of type "Expense" shall be shown. | AC-002 |
| FR-005 | When All is selected, every stored transaction shall be shown. | AC-003 |
| FR-006 | When the selected filter yields zero transactions, a clear filter-specific empty message shall appear (e.g. "No income transactions found."). | AC-004, Q-3 |
| FR-007 | The filter-specific empty message shall be distinct from the existing "No transactions yet" message, which applies when no transactions exist at all. | AC-004, A-4 |
| FR-008 | Changing the filter shall update the list immediately without reload and shall not modify stored data. | AC-002, AC-003 |
| FR-009 | Adding a transaction while a filter is active shall keep the filter applied; the new item is shown only if it matches. | A-5, Q-4 |

## 5. Non-functional requirements (no numeric targets in Jira)
| ID | Requirement |
|---|---|
| NFR-001 | Accessibility: filter has a programmatic label, is keyboard-operable; filtered/empty results are announced consistently with existing `aria-live="polite"`. |
| NFR-002 | Consistency: control matches existing styling (`.field select`) and is usable under the 600px breakpoint. |
| NFR-003 | Security: no unsafe DOM insertion; notes continue to render as literal text. |
| NFR-004 | Testability/maintainability: filter logic testable via `node --test tests/`; app stays static and dependency-free. |
| NFR-005 | Performance: responsive for locally stored data. Target: Not Specified. |
| NFR-006 | Filter selection is not persisted across reloads (A-6, Q-5). |

## 6. Acceptance criteria (verbatim from Jira)
- AC-001: The history has options for All, Income, and Expenses.
- AC-002: Selecting an option shows only matching transactions.
- AC-003: Selecting All shows the full history.
- AC-004: If there are no matching transactions, a clear empty message appears.

## 7. Business rules
- BR-001: Income = stored type "Money Received"; Expenses = stored type "Expense".
- BR-002: Every transaction has exactly one valid type; Income and Expenses are disjoint and their union is All.
- BR-003: The filter is a view concern only; no change to stored data, schema or IDs.
- BR-004: The available balance is computed over all transactions, not the filtered subset (A-3, Q-2).

## 8. Edge cases and error scenarios
- E-1: No transactions at all → existing "No transactions yet" message regardless of filter.
- E-2: Transactions exist but none match → filter-specific empty message.
- E-3: Storage load failure → error/retry UI takes precedence; after successful retry, render per current filter.
- E-4: Adding a non-matching transaction while a filter is active → filter kept, item not shown.
- E-5: Repeated filter switching shall not duplicate or lose items.
- E-6: Legacy-migrated transactions (type Expense) appear under Expenses.
- E-7: Long or markup-like notes render as text under every filter.
- E-8: Filter changes shall be announced to screen readers even when empty-state visibility is unchanged.

## 9. Dependencies and constraints
- Static HTML/CSS/JS, no build step, no dependencies.
- Likely touches `index.html`, `styles.css`, `script.js`, `tests/app.test.cjs`.
- `.claude/` protected paths must not be modified.
- Existing `#empty-state` markup and tests are coupled to the "No transactions yet" copy.

## 10. Assumptions and accepted defaults (user-accepted)
- A-1 Income = "Money Received"; Expenses = "Expense". Labels use the story's wording (Q-1).
- A-2 Default filter is All.
- A-3 Balance unaffected by filter (Q-2).
- A-4 Separate messages for "no transactions at all" vs "no matches" (Q-3).
- A-5 Filter kept when a transaction is added (Q-4).
- A-6 Filter not persisted across reloads (Q-5).
- A-7 Insertion order unchanged.
- A-8 Single-select control; style chosen at design stage; no match count (Q-6).
- Q-7: no linked issues or design reference known.

## 11. Traceability
| AC | Requirements | Rules / edge cases | Future test evidence |
|---|---|---|---|
| AC-001 | FR-001, FR-002, NFR-001, NFR-002 | A-8 | Three options exist; default All |
| AC-002 | FR-003, FR-004, FR-008, FR-009, NFR-003 | BR-001..003, E-4..E-7 | Mixed data filtered by each type |
| AC-003 | FR-005, FR-008 | BR-002, BR-004, E-5 | Switch away and back to All equals full list |
| AC-004 | FR-006, FR-007, NFR-001 | E-1, E-2, E-3, E-8 | Only-expenses + Income selected, and reverse; empty store |

## 12. Approval record
- Requirements draft approved by user: yes (message "yes approved", after assumptions accepted).
- Approval does not authorize a commit. Stage 2 (Architecture Design) requires separate approval.
