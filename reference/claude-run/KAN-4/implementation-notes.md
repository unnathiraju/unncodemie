# KAN-4 Implementation Notes (Stage 5) - Filter transactions by type

Branch: feature/KAN-4 | Batch: single batch TASK-001..TASK-011 (user-approved) | No commit, push, branch or PR was made.
Authoritative design: impl-plan.md including Design Review Addendum AD-1..AD-10.

## Task status
| Task | Status | Notes |
|---|---|---|
| TASK-001 | Completed | `index.html`: `.field.history-filter` with label "Filter by type", `<select id="history-filter" autocomplete="off">` (All/all selected, Income/income, Expenses/expenses), `#filter-error` (`form-error hide`, `role="alert"`), `#filter-status` (`visually-hidden`, `role="status"`), `#filter-empty-state` (`hidden`). Select is outside the form. `#empty-state` copy and `#transaction-history[aria-live]` unchanged. |
| TASK-002 | Completed (visual check Not Verified) | `styles.css`: `#filter-empty-state` added to the `#empty-state` rule (no `display`), `.history-filter` margin, `.field select:disabled`, clip-based `.visually-hidden`. No existing rule changed; no new media-query rule (control reuses full-width `.field select`). 600px layout Not Verified. |
| TASK-003 | Completed | `script.js`: `FILTER_OPTIONS`, `FILTER_MESSAGES`, `resolveFilterKey` (own-property check, fallback to all), pure `filterTransactions`. |
| TASK-004 | Completed | `renderTransactions` filters internally (list built before `replaceChildren`), `#empty-state` driven by full list, `#filter-empty-state` text/hidden driven by filtered result, never writes `#filter-status`. |
| TASK-005 | Completed | `activeFilter`, `lastBalanceInPaise` (set on load success and submit commit), `setFilterError`, change handler (reads `historyFilter.value`, ignored if `!repositoryReady`, rollback + `#filter-error` on throw, status per AD-1, no balance recompute, no storage I/O), init sync to "all", enable on load success, disable/clear in `renderLoadFailure`. |
| TASK-006 | Completed | Harness: four new ids, `history-filter` value "all", `filterTransactions` exported. |
| TASK-007 | Completed | 4 unit tests. Mutation sanity: swapping the income/expenses mapping made 9 tests fail (restored afterwards; final run green). |
| TASK-008 | Completed | Integration tests for items (1)-(15) of the plan; item (16) covered indirectly (balance text identical and storage unchanged across switches). Item 15 (render failure rollback) IS verified: injected by replacing `context.document.createElement` with a throwing function in the harness (no production code change). |
| TASK-009 | Completed | Static HTML assertions (label, options, default, autocomplete, roles, no hidden/hide on status, select outside form, aria-live retained, `#empty-state` copy) plus static CSS assertions via `fs`. |
| TASK-010 | Completed | See evidence below. |
| TASK-011 | Completed - Not Applicable | No README or feature docs exist (CLAUDE.md describes workflow/commands only); no documentation change made. |

## Commands and results
| Command | Exit | Result |
|---|---|---|
| `node --test tests/` (baseline, before changes) | 1 | Failed to run: on Node v24.22.3 the directory argument is treated as a module path (`Cannot find module '...\tests'`). Environment issue, not a code failure; the CLAUDE.md command does not work on this Node version. |
| `node --test tests/app.test.cjs` (baseline, before changes) | 0 | 15 tests, 15 pass, 0 fail. |
| `node --test tests/app.test.cjs` (final) | 0 | 34 tests, 34 pass, 0 fail (15 original + 19 new). |
| `node --test` (final, auto-discovery) | 0 | 34 tests, 34 pass, 0 fail. |
| `node --test tests/` (final) | not re-run | Same Node v24 module-resolution failure expected; not Verified. Use `node --test` or the file path. |

Intermediate failures during development (fixed, not hidden): two expected-balance literals in my new tests were miscalculated (160/155/156 are correct), and one static test regex wrongly matched "visually-hidden"; all were test defects, not production defects.

## Changed files (git status/diff inspected)
- `index.html` (+11), `script.js` (+~100), `styles.css` (+~24), `tests/app.test.cjs` (+~385).
- Only these four files changed; no untracked files other than `AgentOutput/` (git-ignored); nothing under `.claude/` touched; no dependencies or manifests added; no secrets present. Git warns about LF->CRLF normalisation on the four files (line-ending config, not a content change).
- Temporary backup used for mutation sanity was in /tmp (outside the repo); `script.js` restored and re-verified green.

## Deviations from the plan
- The `node --test tests/` command fails on Node v24 (see above); equivalent commands were used.
- Static tests use `.history-filter` margin class on the `.field` block (plan said "spacing ... margin-bottom"); no 600px-specific CSS added.
- `FILTER_MESSAGES.all.empty` ("No transactions found.") exists for completeness but is unreachable (an empty full list shows `#empty-state`).
- `renderTransactions` also clears `#filter-empty-state` text when not shown (small addition).

## Not Verified / deferred to Stage 6
- Real screen-reader announcements and double-announcement from the `aria-live` list region (AD-9/DR-002).
- Firefox reload/back-navigation select restoration (AD-3/DR-004).
- 600px layout, focus ring, disabled style, and visual-hiding of `#filter-status` in a real browser.
- Documentation: Not Applicable.
- DR-010 note for PR changelog: "Transaction added." is shown even when the active filter hides the new item (accepted).

## Blockers
None. Next stage (Code Review) awaits user approval.
