# KAN-4 Design Review (Stage 3)

Jira: KAN-4 "Filter transactions by type" | Branch: feature/KAN-4 | Target: main
Review status: **Findings presented, awaiting user decisions. Design not auto-approved.**

## 1. Scope and artifacts reviewed
Reviewed: `AgentOutput/KAN-4/requirements.md` (approved), `AgentOutput/KAN-4/architecture.md` (approved), and repository files `index.html`, `styles.css` (lines 70-203), `script.js` (full), `tests/app.test.cjs` (lines 1-200, plus grep of empty-state/retry/aria-live usages).
Not reviewed/Not Found: `tests/app.test.cjs` lines 200+ read only via grep; no browser, screen reader or Firefox/Safari run was performed (no such tooling in this review). Jira linked issues: Not Verified (inherited from requirements).
No files other than this one were created or modified.

## 2. Summary and overall recommendation
The architecture is sound: derived-view pattern, filter as pure function, full list passed to render, balance from full list, native select, `textContent` only. Claims in architecture section 2 were checked against code and are accurate. **No blockers.** Recommendation: proceed to Implementation Planning after the user decides on the proposed decisions PD-1..PD-5 below (all are clarifications to the design, none change approved requirements). Findings are mostly accessibility wording, ownership of side effects, and error-path details.

### Verified claims (Passed)
| Claim | Evidence | Result |
|---|---|---|
| `renderTransactions` sets `emptyState.hidden = nextTransactions.length !== 0` and rebuilds list via `replaceChildren` | script.js L387-398 | Passed |
| Both callers pass the full list: load (L424) and submit (L511, `transactions` after append) | script.js | Passed. R-3 double-filter risk limited to future callers |
| Balance computed over the full list in both callers | L423, L483 | Passed |
| `renderLoadFailure` hides balance/empty state, clears list, shows error+retry | L400-412 | Passed |
| Select placed outside `#transaction-history` and outside `#transaction-form`, so list re-render does not steal focus and `form.reset()` does not touch it | index.html L94-104; `replaceChildren` only on `#transaction-history` | Passed |
| `#empty-state` CSS sets no `display`, so the `hidden` attribute works; `.hide` is `display:none` | styles.css L125-128, L183 | Passed (see DR-008 for the new element) |
| Harness `getElementById` returns `null` for unlisted ids; new ids must be added | tests L147-150 | Passed (confirms R-2) |
| `aria-live="polite"` is on `#transaction-history` and `#balance-amount`; `role="status"` already used for `#save-status` | index.html | Passed |

## 3. Findings
No finding is a true blocker. "Blocker?" = No for all; unblocking condition is therefore Not Applicable.

| ID | Severity | Category | Evidence | Impact | Recommendation | Blocker? | Status |
|---|---|---|---|---|---|---|---|
| DR-001 | Medium | Accessibility / requirements coverage (NFR-001, E-8, AC-004) | Arch C9 announces "Showing income transactions." on every change. In the empty-match case the list region gets no content (script.js L390-394 yields an empty `.transaction-list`) and C8's `hidden` toggle is not a live-region event. | A screen-reader user selecting Income with no income hears "Showing income transactions." and not that there are none. Confirmed from design text; actual SR output Not Verified. | Make C9 text depend on result: non-empty -> "Showing income transactions."; empty -> the C8 message ("No income transactions found."). Keep messages in the constant map. | No | Open |
| DR-002 | Medium | Accessibility risk (R-1) | `renderTransactions` does `transactionHistory.replaceChildren(list)` (L394) inside an `aria-live="polite"` region, so each filter change likely re-announces the whole list in addition to C9. Same pattern already exists on add (list + balance + `#save-status`). | Potentially verbose/double announcements on large lists. Real SR behaviour Not Verified. | Accept D-3 as approved (do not alter the existing list region). Record a manual SR check in Verification; revisit option: if noisy, a separately approved change to the list region's live behaviour. | No (risk) | Open - accept/defer to Stage 6 |
| DR-003 | Medium | Error handling | Arch C4/D-5: render in try/catch "showing existing form-error style". `#form-error` lives in the Add-transaction form section (index.html L86), is cleared by the next submit (`clearSubmissionFeedback`, L443-447) and is not near the filter. Also undefined: whether `activeFilter`/select value is rolled back when render throws. | Error shown away from the control; possible desync where the select shows Income but the list still shows the previous filter. Failure is unlikely (stored data validated on load, `isStoredTransaction`) but the handler is specified. | Decide: (a) dedicated `#filter-error` (`role="alert"`, hidden) inside the history card (new harness id), or (b) accept `#form-error`. In both cases, on failure restore previous `activeFilter` and `select.value`, leaving the prior DOM (it is intact because the list is built before `replaceChildren`, L388-394). | No | Open |
| DR-004 | Medium (potential) | Requirements risk (FR-002, NFR-006) | Not testable here. Some browsers (known for Firefox) restore form-control values on reload/back-navigation; `index.html` select has no `autocomplete="off"`. If restored, the select could show Income while `activeFilter` is "all". | UI/state mismatch contradicting "default All on load, not persisted". Browser behaviour Not Verified. | Add `autocomplete="off"` to `#history-filter` and initialise `activeFilter` by validating/synchronising from the control at startup (e.g. set `select.value = "all"` at init, then render). Verify in manual checklist. | No | Open |
| DR-005 | Medium | Design consistency / data flow | Arch C6 says render "drives empty states and status", but section 4 and AS-3 say status is written only on filter change, not on load/add. Also the architecture does not say where C1 is re-enabled. `loadTransactions` calls render before `repositoryReady = true` (L424-426). | Ambiguity could lead to announcements on load/add (violating AS-3) or the select staying disabled after retry. | Specify: render never writes C9; only the change handler does. C1 disabled in `renderLoadFailure`; re-enabled in `loadTransactions` success path next to `saveButton.disabled = false` (L427). Clear C9 text in `renderLoadFailure`. | No | Open |
| DR-006 | Low | Testability / robustness | Harness `dispatch` passes an event with no `target` (tests L52-61), single listener per event name (L48-50). `FILTER_OPTIONS` plain-object lookup with an arbitrary key (e.g. "constructor") returns inherited members. Missing new ids make the script throw at load, failing all existing tests (R-2). | Handler using `event.target.value` fails in tests; unknown-key fallback test could pass/fail wrongly. | Handler reads `historyFilter.value`. Use `Object.prototype.hasOwnProperty.call(FILTER_OPTIONS, key)` (or a Map) for D-4. Update harness id list and the HTML id list test (L173-192). | No | Open |
| DR-007 | Low | Maintainability | Arch section 4 step 2 recomputes `calculateAvailableBalance(transactions)` on every filter change; that function can throw RangeError (L47-49). | Redundant work and an extra failure source for a view-only action. | Optionally keep a module-level last balance (set by load/submit) and reuse it; or accept recompute (O(n), local data). | No | Open |
| DR-008 | Low | CSS pitfalls | `#filter-empty-state` must mirror `#empty-state` (no `display` rule, or the `hidden` attribute is overridden). C9 must not use `.hide`/`display:none`/`hidden` or it will not announce; no `select:disabled` style exists (styles.css L81-96). | Silent announcements or an always-visible empty message. Visual result Not Verified. | Note these constraints in the implementation plan; use a standard clip-based `.visually-hidden`. | No | Open |
| DR-009 | Low | Testability gap | Arch section 7 lists NFR-001 wiring as partly untestable. Static assertions on `htmlSource` are feasible with the existing regex pattern (L192-199). | Label/ARIA regressions undetected. | Add HTML assertions: `<label for="history-filter">`, option values/labels/default, `role="status"` on `#filter-status`, `aria-live="polite"` still on `#transaction-history`, select not inside the form. | No | Open |
| DR-010 | Low | UX (E-4, accepted by requirements) | Submit sets "Transaction added." (L512) even when the active filter hides the item. | Possible user confusion; behaviour matches approved E-4. | No change required; optionally mention in release notes. | No | Accepted |

## 4. Review areas coverage
| Area | Result |
|---|---|
| 1 Requirements coverage and traceability | Passed (all FR/AC mapped in arch section 9); DR-001, DR-004 refine NFR-001/FR-002 |
| 2 Component responsibilities | Passed with DR-005 clarification |
| 3 Data flow/contracts | Passed (callers verified); DR-007 |
| 4 Security/secrets | Passed (no `innerHTML`, static strings, no new I/O, no secrets) |
| 5 Error handling | DR-003 |
| 6 Maintainability/testability | DR-006, DR-009; R-5 duplication accepted |
| 7 Technology/compatibility | Passed in principle; cross-browser form-state behaviour Not Verified (DR-004) |
| 8 Dependencies/assumptions/operations | Passed (no new dependencies or files); performance at scale Not Verified (NFR-005 has no target) |
| Real screen-reader behaviour, 600px layout, focus ring | Not Verified (no tooling; R-4 stays open) |

## 5. Proposed design decisions (need user approval; none applied to architecture.md)
- PD-1 (DR-001): C9 announces the empty message when the filtered list is empty, "Showing X transactions." otherwise.
- PD-2 (DR-003): Add a dedicated `#filter-error` (`role="alert"`) in the history card, or explicitly accept `#form-error`; roll back `activeFilter` and select value on failure. Recommended: dedicated element.
- PD-3 (DR-004): `autocomplete="off"` on `#history-filter` and sync `activeFilter` with the control at init.
- PD-4 (DR-005): Side-effect ownership as stated in DR-005 (status only in change handler; enable in `loadTransactions` success; disable and clear status in `renderLoadFailure`).
- PD-5 (DR-006, DR-008, DR-009): Handler reads `historyFilter.value`; own-property lookup; CSS constraints; add static HTML assertions.
- Optional PD-6 (DR-007): cache last balance instead of recomputing.
- DR-002: recommend Accept/Defer to Verification manual SR check.

## 6. User-approved decisions
None yet. Pending user response.

## 7. Accepted or deferred risks
- Pending user confirmation: DR-002/R-1 (defer to Verification; revisit if manual SR test finds duplicate or noisy announcements), R-4 (open), DR-010 (accepted per requirement E-4).
- Previously accepted in architecture: R-3, R-5.

## 8. Unresolved questions
- Q-A: dedicated `#filter-error` vs reuse `#form-error` (PD-2)?
- Q-B: Is a manual screen-reader/Firefox check available at Verification stage?

## 9. Final review status
Blockers: none. Open findings: DR-001..DR-009 (4 Medium, 5 Low), DR-010 Accepted. Architecture not modified; re-review is required if PD decisions are approved and applied. Stage 4 (Implementation Planning) requires separate explicit user approval. No commit made.
