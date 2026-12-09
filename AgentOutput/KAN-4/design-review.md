# Design Review — KAN-4 "Filter transactions by type"

| Field | Value |
|---|---|
| Jira issue | KAN-4 |
| Stage | 3 — Design Review |
| Document status | **Complete — approved by the human (user) at the Stage 3 final decision; no blockers; R-1 (DR-002) and R-2 (DR-003) accepted; DR-009 and DR-014 deferred; DR-007 and DR-008 still require manual checks M-7 and M-8 at Verification; DR-020..DR-023 non-blocking, carried with P-12 into the implementation plan** (v1 review §1–11; re-review of architecture v2 in §12; re-review of architecture v3 in §13) |
| Artifact path | `AgentOutput/KAN-4/design-review.md` |
| Repository / branch | `unnathiraju/unncodemie`, `feature/KAN-4`; HEAD confirmed via GitHub API as `521fc3f53107d26394461d9ec63ea4efaf1aaddf` (same commit as the baseline in the task). |
| Not done | No commit, push or PR. `architecture.md` and `requirements.md` NOT modified. `.claude/` not inspected or edited. `workflow-session.json` not modified by this review. Production code not edited. |

---

## 1. Review scope and artifacts reviewed

| Artifact | Status |
|---|---|
| `AgentOutput/KAN-4/requirements.md` (Approved, 13,324 bytes) | Read in full from the workspace. |
| `AgentOutput/KAN-4/architecture.md` (Approved as drafted, 27,117 bytes, §1–14) | Read in full from the workspace. |
| `index.html`, `script.js`, `styles.css`, `tests/app.test.cjs`, `CLAUDE.md` on `feature/KAN-4` | Read in full via the GitHub API. |
| `.claude/` | Not inspected (protected). |
| Test execution (`node --test tests/`) | **Not Verified**. The repo is not in the workspace and the sandbox cannot run node directly. No test result is claimed. |
| Real browser / screen reader behaviour | **Not Verified** (see OQ-3, manual check at Verification). |

**Already-approved human decisions (treated as closed, not re-opened):**
- OQ-1: label "Filter by type" and the empty wording.
- OQ-2 Option A: `#empty-state` stays outside the live region (accepted risk R-1).
- OQ-3: a manual screen-reader and keyboard check is a Verification step, and Verification must document the procedure and results.

## 2. Summary and overall recommendation

The design is sound, minimal and consistent with the existing code. All architectural claims E1–E13 were checked against the code and are accurate. The one weakness is that the architecture says it has not re-read the requirements; this review has now done so (DR-013).

- The planned changes do not break any of the 16 existing tests, judged by static reading. The tests were not run.
- No requirement or acceptance criterion is unmapped. One is only partially covered, by the approved OQ-2 decision (NFR-001 / AC-5.2, see DR-002).
- The review found **no Critical or High findings and no true blockers**.
- It found 3 Medium findings: one test-authoring pitfall and two accessibility risks, both already accepted by the human or the approved architecture.
- It found 9 Low findings and 2 Info findings, all addressable during implementation.

**Recommendation:** proceed to Implementation Planning once the human has reviewed this document. Folding the proposed clarifications in §6 into the plan is recommended; none is required.

## 3. Findings

Severity scale: Critical / High / Medium / Low / Info. "Blocker?" is "No" for every finding. A blocker would prevent safe implementation or acceptance.

| ID | Sev | Category | Status |
|---|---|---|---|
| DR-001 | Medium | Testing / compatibility | Open (non-blocking) |
| DR-002 | Medium | Accessibility / requirement coverage | Accepted (OQ-2, R-1) |
| DR-003 | Medium | Accessibility | Accepted (arch. R-2); manual check required |
| DR-004 | Low | Error handling | Open |
| DR-005 | Low | Robustness / error handling | Open |
| DR-006 | Low | Design consistency / edge cases | Open |
| DR-007 | Low | Browser compatibility | Open (potential, Not Verified) |
| DR-008 | Low | Maintainability (CSS) | Open |
| DR-009 | Low | Accessibility (focus) | Deferred |
| DR-010 | Low | Test plan gap | Open |
| DR-011 | Low | Maintainability | Open (optional) |
| DR-012 | Info | Concurrency | Resolved (verified not reachable) |
| DR-013 | Info | Documentation accuracy | Open (doc note) |
| DR-014 | Low | UX | Deferred |

### Finding details

**DR-001 — Medium — Testing / compatibility. Cross-realm arrays in the planned unit tests.**
- **Evidence:** `tests/app.test.cjs` uses `node:assert/strict` and runs `script.js` in a `node:vm` context. The existing migration test wraps results in `JSON.parse(JSON.stringify(migrated))` before `assert.deepEqual`. The planned `filterTransactions` tests (arch. §10) return arrays created in the vm realm.
- **Impact:** `deepStrictEqual` against test-realm literals would likely fail on prototype mismatch. This is expected Node behaviour but was not executed here, so it is a potential risk, not a confirmed failure. It causes false test failures during implementation.
- **Recommendation:** in the tests, compare through a JSON round-trip, or compare `.map(t => t.id)` after round-tripping. Do not rely on `deepEqual` between realm-crossing arrays or objects. Add this note to the implementation plan.
- **Blocker?** No.

**DR-002 — Medium — Accessibility / requirement coverage. Empty state not announced.**
- **Evidence:** `index.html` has `p#empty-state[hidden]` as a sibling before `div#transaction-history[aria-live=polite]`, so it is outside the live region. Requirements NFR-001 / AC-5.2 say "results **and empty-state changes** are announced via the existing aria-live region." Arch. §14 OQ-2 Option A leaves it unchanged.
- **Impact:** only the filter-specific messages (inside the live region) are announced. "No transactions yet…" is not. A user switching from a filtered-empty view back to All with zero stored records hears nothing. The approved requirement text and the approved architecture therefore differ for this one case, and the requirement was not amended.
- **Recommendation:** keep the human decision. Record the limitation explicitly as a known limitation in the Verification report and PR summary. Do not claim NFR-001 or AC-5.2 as fully met. If a stricter reading is wanted later, Option B (move the message into the region) is a separate change with its own existing-test impact.
- **Blocker?** No — human-accepted.

**DR-003 — Medium — Accessibility. Re-rendering a whole list into `aria-live=polite`.**
- **Evidence:** `renderTransactions` calls `transactionHistory.replaceChildren(list)` today on load and on add. The design reuses that path for every filter change.
- **Impact:**
  - Replacing all children of a polite live region is announced by screen readers as an addition of the new content. Behaviour varies by screen reader and browser.
  - With many records, the full filtered list may be read on every change.
  - In some browsers, arrow keys on a closed `<select>` fire `change` per keypress (browser-dependent, Not Verified). That may queue several announcements.
  - Replacing the children does not move focus; the select is outside the region (verified in markup).
  - The filtered-empty `<p>` is announced on insertion, which is sensible.
- **Recommendation:**
  - Accept as designed, per arch. R-2 and D-010 (no count). The behaviour is consistent with the existing add flow.
  - The Verification manual procedure must cover: Tab to the select, change by keyboard, listen for list or empty announcements, check that focus stays on the select, and test with a long list (for example 20 or more items).
  - The `aria-live` attributes must not be changed for this ticket.
- **Blocker?** No.

**DR-004 — Low — Error handling. Partial-update ordering when splitting `renderTransactions`.**
- **Evidence:** the current function builds the list first, then `replaceChildren`, then sets the balance, then `emptyState.hidden`. A throw while building (for example from `formatINR` or `formatTransactionDate`) leaves the DOM unchanged. The submit handler's catch ("saved, but the history could not refresh") assumes that. The design splits it into `renderBalance` and `renderHistory` without specifying the order.
- **Impact:** if `renderBalance` runs first, a later failure in `renderHistory` leaves a new balance next to a stale list. This is only reachable with data that already passed `isStoredTransaction`, so it is very unlikely.
- **Recommendation:** specify that `renderHistory` builds its nodes completely before touching the DOM and runs before `renderBalance`. `emptyState.hidden` is set last, as today.
- **Blocker?** No.

**DR-005 — Low — Robustness. Missing-element dereference misreports as load failure.**
- **Evidence:**
  - `getElementById` returns `null` for unknown ids (the fake DOM too).
  - `loadTransactions` would set `transactionFilterSelect.value = "all"` inside its `try`, so a null reference throws a `TypeError`.
  - The catch calls `renderLoadFailure`, which shows "Cannot set properties of null… No empty history is being shown."
  - `showElement` is already null-safe, but `emptyState` and `balanceAmount` are used unguarded today.
- **Impact:** if the harness ids are not added, all successful-load tests fail with a misleading error. This is intended as a fast failure, but the message is confusing, and a markup error in production would look like a storage error.
- **Recommendation:** either null-guard `transactionFilterSelect` (`if (transactionFilterSelect) …`, matching the existing `if (transactionForm)` pattern), or accept the unguarded style used for `emptyState`. Note the choice in the implementation plan.
- **Blocker?** No.

**DR-006 — Low — Design consistency. Change-handler state when not ready.**
- **Evidence:** arch. §5 says the handler sets `activeFilter` and then renders only if `repositoryReady`. Arch. §9 says a change event while `!repositoryReady` "is ignored." These are inconsistent. The control is hidden in that state, so this is only reachable by synthetic `dispatch("change")` in tests.
- **Impact:** `activeFilter` and the select could differ until the next successful load, which resets both (verified). No user impact.
- **Recommendation:** define the handler as: `if (!repositoryReady || isLoading) { select.value = activeFilter; return; }`, then normalise, set the state and call `renderHistory(transactions)`. Add one test for this (see DR-010).
- **Blocker?** No.

**DR-007 — Low — Browser compatibility. Browser form-state restoration (potential, Not Verified).**
- **Evidence:** the wrapper is outside `<form>`, so `form.reset()` does not affect it (E10 verified). The existing inputs use `autocomplete="off"`; the planned select does not.
- **Impact:** some browsers may restore a previous `<select>` value on reload or back navigation. If restoration happened after `loadTransactions` set `select.value = "all"`, the select could show "Income" while the app shows All. I could not verify the timing.
- **Recommendation:** add `autocomplete="off"` to `select#transaction-filter` (proposed change P-3). The manual check should include "choose Income, reload, confirm the select shows All".
- **Blocker?** No.

**DR-008 — Low — Maintainability (CSS). Cascade order with `.hide`.**
- **Evidence:** `.field` is `display:flex`. `.hide` is `display:none`, defined near the end of `styles.css` with the same single-class specificity. The wrapper carries `field history-filter hide`.
- **Impact:** `.hide` currently wins by source order. A new `.history-filter` rule that sets `display` and is placed after `.hide` would silently stop hiding the wrapper. Tests cannot catch this, because the fake DOM does not apply CSS.
- **Recommendation:** the implementation must not set `display` on `.history-filter`, and must place the new rules before `.hide`. Check hide and show visually in the manual step.
- **Blocker?** No.

**DR-009 — Low — Accessibility (focus). Hiding the wrapper while the select has focus.**
- **Evidence:** the wrapper is hidden only in `renderLoadFailure`, which is called only from `loadTransactions`. That runs at init and from the retry click. `#retry-load` is shown only inside `renderLoadFailure` (verified), so the select can never be visible and focused while the wrapper is being hidden. This part is verified as unreachable.
- **Related pre-existing behaviour:** after a successful retry the focused retry button gets `display:none` (class `hide`), so focus falls to `body`. The new control then appears but is not announced.
- **Impact:** low and pre-existing. No new focus loss is introduced.
- **Recommendation:** no change in this ticket. Optionally, in a later ticket, move focus to the filter or heading after a successful retry.
- **Blocker?** No.

**DR-010 — Low — Test plan gap.**
- **Evidence:** arch. §10 covers FR/AC items well, but has no explicit test for these:
  - (a) BR-006 / D-011: the control is visible (no `hide`) after a load with zero stored records, not only after a retry.
  - (b) the change-while-not-ready behaviour (DR-006).
  - (c) the order of items under Income and Expenses with interleaved types, in an integration test.
- **Recommendation:** add (a) and (b) as assertions in existing planned tests, and (c) via the unit test.
- **Blocker?** No.

**DR-011 — Low — Maintainability. Duplicated type literals.**
- **Evidence:** `TRANSACTION_FILTERS` repeats `"Money Received"` and `"Expense"`. `TRANSACTION_TYPES` and `calculateAvailableBalance` already use the same literals. `TRANSACTION_TYPES` is not exported to the test hook.
- **Impact:** a future type rename could silently desync.
- **Recommendation (optional):** add a test that every non-null filter `type` is in `TRANSACTION_TYPES` (export it via `__appTest`). Optionally freeze `TRANSACTION_FILTERS`. This is also an input to the drift test between HTML options and constant keys.
- **Blocker?** No.

**DR-012 — Info — Concurrency. `isLoading` / `isSaving` races.**
- **Evidence:** `loadTransactions` and the submit handler run synchronously to completion. The single-threaded event loop cannot deliver a `change` event while either runs. So a change event during `isLoading` or `isSaving` is not reachable in a browser.
- **Save OK + refresh failure:** the filter state is untouched. `transactions` is already updated, so the next filter change re-renders from the full in-memory list and heals the view. The balance and form error behave as today.
- **Retry flow:**
  - `renderLoadFailure` never clears `transactions`, but `transactions` is only assigned on a successful load.
  - Failure can only occur before any success, or on a retry that fails (the retry button is visible only after a failure). So `transactions` is stale-but-harmless.
  - A successful retry resets `activeFilter` and the select, then shows the control.
- **Status:** Resolved (analysis only, no change needed). The design's guard in DR-006 is cheap and sufficient.

**DR-013 — Info — Documentation accuracy.**
- **Evidence:** the architecture header says the requirements text was "Not Verified" (not re-read word-for-word). This review has now read both files. The traceability in arch. §13 matches the requirements (see the matrix below). The §5/§9 inconsistency is DR-006.
- **Recommendation:** after approval, optionally fix the header line and the §5/§9 wording. Do not change these silently; this is a doc-only change for human approval.

**DR-014 — Low — UX. Hidden new item.**
- **Evidence:** with Income selected, adding an Expense shows "Transaction added." but the item is not visible. This is mandated by FR-009 / D-005 / AC-2.6.
- **Impact:** possible user confusion. No requirement is violated.
- **Recommendation:** defer. Do not add any note or count (D-010, out of scope).

## 4. Requirement coverage matrix

Legend: ✔ = covered by the design and the planned tests (static analysis); ◐ = covered with a documented limitation.

| Requirement | Design element (arch. §) | Planned test (§10) | Status |
|---|---|---|---|
| FR-001 / AC-1 / AC-1.1 | Static `<select>` with 3 options (§5) | Static HTML test | ✔ |
| FR-002 / BR-001 / D-001 | `TRANSACTION_FILTERS` (§4.1) | Unit `filterTransactions` | ✔ |
| FR-003 / AC-2 / AC-2.1 / AC-2.2 | `filterTransactions` + `renderHistory` | Unit + integration | ✔ |
| FR-004 / AC-3 / AC-3.1 | `all` entry returns the full list | Unit + integration | ✔ |
| FR-005 / AC-4.1 / AC-4.2 / D-006 | `p.filter-empty` in the live region (§4.2) | Integration empty tests | ✔ |
| FR-006 / AC-4.3 / AC-4.4 / BR-004 / D-007 | §4.2 decision table; `#empty-state` for 0 stored + All only | Integration | ✔ |
| FR-007 / AC-1.3 / BR-005 / D-004 | `activeFilter` default, reset on load, no persistence | Integration (fresh `createApp`, no storage write) | ✔ |
| FR-008 / AC-2.5 / BR-003 / D-003 | Balance computed over the full list, not recomputed on filter change | Integration (balance identical) | ✔ |
| FR-009 / AC-2.6 / D-005 | Submit handler unchanged; filter retained | Integration (add under Income) | ✔ (UX note DR-014) |
| FR-010 / AC-2.4 / BR-002 | Pure function, new array | Unit (no mutation) + storage unchanged | ✔ |
| FR-011 / AC-2.3 / D-009 | `Array.filter` keeps order | Unit order test | ✔ |
| FR-012 / AC-5.1 / D-012 | `renderLoadFailure` hides; `loadTransactions` shows and resets | Integration (failure and retry) | ✔ |
| AC-1.2 | Wrapper after `h2`, before `#transaction-history` | Static HTML test | ✔ |
| BR-006 / D-011 | Control shown on every successful load, including with zero records | **No explicit test** | ✔ design; test gap (DR-010) |
| NFR-001 / AC-5.2 / D-008 | Label `for`, native keyboard, live region | Static label test; manual | ◐ (DR-002, DR-003; manual check Not Verified) |
| NFR-002 | No new files, libraries or build step | n/a | ✔ |
| NFR-003 | Ids in `index.html` and the fake list; export additions; existing tests unchanged (§5 below) | Harness changes | ✔ (not executed) |
| NFR-004 / E-10 | `textContent` only | Integration (text child) | ✔ |
| NFR-005 | No target (Not Found) | n/a | Not Applicable |
| D-002 | Native select inside the history card | — | ✔ |
| D-010 | No count | — | ✔ |
| D-013 | No special handling; invalid types already fail the load | — | ✔ |
| D-014 | No code impact | — | Not Applicable |
| E-1…E-11 | §4.2, §8, §10 | See above | ✔ (E-11 manual) |

**Gaps:** none unmapped. Partial: NFR-001 / AC-5.2 for the empty state (DR-002, human-accepted). One test gap: DR-010.

## 5. Compatibility with the existing tests (checked against actual `tests/app.test.cjs`)

| Check | Result (static) |
|---|---|
| Fixed id list in `createApp` has 16 ids. | ✔ Confirmed. Two ids must be added; otherwise `getElementById` returns null (see DR-005). |
| `index.html` required-ids test (same 16). | ✔ Confirmed. Add both ids. |
| `assert.doesNotMatch(/id="(?:budget\|expense-title\|edit\|delete)…"/i)` | ✔ New ids `history-filter` and `transaction-filter` do not match. |
| `FakeElement` API limits. | ✔ The design uses only `classList.toggle` (through `showElement`), `replaceChildren`, `append`, `value`, `className`, `textContent`, `hidden`, `dispatch`. No `querySelector`, `dataset`, `options` or `event.target`. |
| `showElement` with the fake. | ✔ `toggle("hide", !visible)` handles force true and false. The wrapper's initial fake `className` is `""`, which is fine. |
| `addEventListener` stores one callback per event name. | ✔ One `change` handler is enough. |
| `emptyState.hidden` assertions (empty app, after add, reload, corrupt storage, retry). | ✔ Consistent with §4.2: `false` for 0 stored + All, `true` after add, and `true` in `renderLoadFailure`. |
| "Corrupt storage" test (`retry-load` class has no `hide`). | ✔ Unaffected. |
| Balance assertions (₹100.00, ₹87.66, ₹188.16). | ✔ Balance logic unchanged. |
| `form.reset()` fake. | ✔ It touches only amount, note and type, so the filter select is unaffected. |
| `__appTest` export string. | ✔ Same script text, so `const TRANSACTION_FILTERS` and `filterTransactions` are in scope. Cross-realm caveat: DR-001. |
| Any existing test breaking from the planned `renderTransactions` / `loadTransactions` changes. | **None found** in static reading. Tests were not run (**Not Verified**). |

## 6. Proposed design changes (for human approval only; NOT applied)

`architecture.md` was NOT modified. All of these are clarifications; none changes approved requirements or decisions.

| # | Proposal | Related finding |
|---|---|---|
| P-1 | Specify that `renderHistory` builds fully before mutating the DOM, and runs before `renderBalance`; `emptyState.hidden` is set last. | DR-004 |
| P-2 | Define the change handler as: not ready or loading → resync `select.value = activeFilter` and return; otherwise normalise, set the state and render. Align §5 and §9. | DR-006 |
| P-3 | Add `autocomplete="off"` to `select#transaction-filter`. | DR-007 |
| P-4 | Null-guard `transactionFilterSelect` / `historyFilter`, or record that the unguarded style is accepted. | DR-005 |
| P-5 | CSS note: no `display` on `.history-filter`; place the new rules before `.hide`. | DR-008 |
| P-6 | Test-plan additions: JSON round-trip for realm-crossing results; the BR-006 visible-with-zero-records assertion; the not-ready change test; filter types ∈ `TRANSACTION_TYPES`. | DR-001, DR-010, DR-011 |
| P-7 | Manual Verification procedure items: arrow-key change on the select, long-list announcement, reload restoration, hide/show visuals, focus after retry. | DR-003, DR-007, DR-008, DR-009 |
| P-8 | Doc fixes: arch. header note about requirements; §5/§9 consistency. | DR-013 |

## 7. User-approved decisions

Previously approved at the Stage 2 gate: OQ-1, OQ-2 Option A (R-1), OQ-3.
Approved at this stage (as reported in the re-review request; this reviewer cannot independently verify the approval): the human approved applying **all of P-1…P-8** to `architecture.md`, and accepted risks **R-1** (DR-002) and **R-2** (DR-003). Applied in architecture v2; see §12.1 for the verification. **Architecture v2 itself is NOT yet approved**, and the further proposals P-9…P-11 in §12.6 are not yet decided. (v1 text: "none yet; P-1…P-8 await human approval.")

*Update after re-review of v3 (§13):* as reported in the re-review request (this reviewer cannot independently verify the approval), the human approved P-9, P-10 and P-11 and asked for architecture v3. §13.1 verifies they were applied. **Architecture v3 is NOT yet approved.** The optional proposal P-12 in §13.7 is not yet decided.

## 8. Accepted or deferred risks

| Risk | Disposition |
|---|---|
| R-1 / DR-002: "No transactions yet…" is not announced. | Accepted (OQ-2). Record as a known limitation at Verification and in the PR. |
| R-2 / DR-003: whole-list announcements. | Accepted per approved arch. §12; manual check at Verification. |
| DR-009: focus after retry (pre-existing). | Deferred; revisit only if focus management is added later. |
| DR-014: a non-matching new item is hidden. | Deferred; mandated by FR-009. |
| DR-007: browser form-state restoration. | Potential. Mitigate with P-3, or verify manually. |

*Update after re-review (§12):* R-1 and R-2 are recorded as accepted by the human and are carried in architecture v2 §12/§14. DR-007 is mitigated by P-3 in v2; effectiveness stays Not Verified until M-7. DR-009 and DR-014 stay Deferred. New findings DR-015…DR-019 are non-blocking (§12.4).

*Update after re-review (§13):* DR-015…DR-019 are Resolved by v3. R-1 (DR-002) and R-2 (DR-003) remain Accepted; documenting R-1 in the Verification report and PR, and the manual checks M-1…M-10, are still pending (Not Verified). DR-007 and DR-008 are resolved at design level and by static tests (NT-2, NT-16); runtime and visual effects stay Not Verified until M-7 and M-8. DR-009 and DR-014 stay Deferred. New optional findings DR-020…DR-023 are open and non-blocking (§13.5).

## 9. Review checks

| Area | Result |
|---|---|
| Requirements coverage and traceability | **Passed** (static; partial for NFR-001 / AC-5.2 by approved decision; test gap DR-010) |
| Component boundaries / responsibilities | **Passed** |
| Data flow and integration contracts (render / load / submit / failure) | **Passed** (claims E1–E13 verified against code) |
| Security (`textContent`, select value as lookup key, no `innerHTML`, no secrets) | **Passed** (static) |
| Error handling and failure scenarios | **Passed with Low findings** (DR-004, DR-005, DR-006); races unreachable (DR-012) |
| Accessibility — design inspection (label, native keyboard, focus stays) | **Passed** (static) |
| Accessibility — real announcements, keyboard behaviour in browsers | **Not Verified** (manual step; DR-003) |
| Compatibility with existing tests | **Passed** (static); test execution **Not Verified** |
| Styling / visual layout | **Not Verified** (not rendered); DR-008 noted |
| Maintainability / testability | **Passed with Low findings** (DR-001, DR-010, DR-011) |
| Technology choices (native select, no dependencies) | **Passed** |
| Scalability / operations / performance (NFR-005) | **Not Applicable** (client-only, O(n)); no target Not Found |
| Auth / network / backend | **Not Applicable** |

## 10. Unresolved questions

None blocking. Pending human decisions: approve or reject P-1…P-8, in whole or in part.

## 11. Final review status

- **Review outcome:** no Critical or High findings. Design acceptable to proceed. 3 Medium findings (DR-001 Open; DR-002 and DR-003 Accepted). 9 Low findings, 2 Info findings (14 in total).
- **Blockers:** none.
- **Document status:** Re-reviewed v3 — Awaiting Human Approval (updated after §13). Approval is not implied.
- **Next stage:** Implementation Planning, requires separate explicit approval.
- **Re-review update (§12):** architecture v2 applies P-1…P-8 correctly. No Critical or High findings and no blockers. DR-001, DR-004…DR-008, DR-010…DR-013 are resolved by v2 at design level; DR-002 and DR-003 are Accepted; DR-009 and DR-014 are Deferred; five new non-blocking findings (DR-015…DR-019) are open. Correction: the v1 statement in §2 of "16 existing tests" was wrong. The actual count is **15** (16 is the id count). See DR-015.
- **Re-review update (§13, architecture v3):** P-9, P-10 and P-11 are applied (9 of 9 sub-items Applied; §13.1). Verified counts, consistent everywhere in `architecture.md`: 15 existing + 16 new (NT-1…NT-16) = 31 planned, none executed (Not Verified). DR-015…DR-019 are Resolved by v3; DR-002 and DR-003 stay Accepted; DR-009 and DR-014 stay Deferred. Four new optional findings (DR-020 Low, DR-021 Info, DR-022 Low, DR-023 Info) are open. **Blockers: none.** Proposal P-12 (optional) awaits a human decision. Document status: Re-reviewed v3 — Awaiting Human Approval; approval of v3 and of the next stage is not claimed.

---

## 12. Re-review of architecture v2

| Field | Value |
|---|---|
| Artifact reviewed | `AgentOutput/KAN-4/architecture.md`, Revised v2, 46,863 bytes, status "Revised v2 — Awaiting Human Approval". Read in full. |
| Other inputs | `requirements.md` (Approved, 13,324 bytes) read in full. §1–11 of this document read in full. |
| Repository evidence | `feature/KAN-4` HEAD confirmed via GitHub API as `521fc3f53107d26394461d9ec63ea4efaf1aaddf` (unchanged). `index.html`, `script.js`, `styles.css`, `tests/app.test.cjs` re-read in full in this re-review. `CLAUDE.md` not re-read (read in v1). `.claude/` not inspected. |
| Not run | `node --test tests/` NOT executed (repo not in workspace). Browser and screen reader NOT exercised. All test and runtime statements below are static analysis → **Not Verified**. |
| Not done | `architecture.md` and `requirements.md` NOT modified. No commit, push or PR. Production code NOT edited. |
| Human decisions treated as fixed | Apply P-1…P-8 (approved, per the task statement). R-1 (DR-002) and R-2 (DR-003) accepted. Label "Filter by type"; empty wording "No Income transactions found." / "No Expenses transactions found."; `#empty-state` stays outside the live region. This reviewer cannot independently verify the approval itself; it is taken from the re-review request. |

### 12.1 Were P-1…P-8 applied correctly and completely?

| Proposal | Where applied in v2 | Verdict | Evidence |
|---|---|---|---|
| P-1 build fully before DOM; `renderHistory` before `renderBalance`; `emptyState.hidden` last | §4 AD-4, §4.3, §5 (`renderTransactions`, `renderHistory`, `renderBalance` rows), §7 diagram (RT 1st/2nd), §8 flow and "Render order", §9 "Partial updates", §13 | **Applied** | §4.3 lists the 4-step sequence (compute, build into locals with "no DOM element mutated", `replaceChildren`, `emptyState.hidden` last). It also states the ordering tension honestly. Wording caveats: DR-016. |
| P-2 single-definition change handler | §4.4 (single definition), §5 "change handler" row, §7 (HAND node), §8 (decision R), §9 "Change event while not ready", §10 test 13, §13 | **Applied** | §4.4 steps 1–2 match the P-2 text. §5, §8, §9 and the diagram reference it identically. The v1 "ignored" wording is removed (§9 says so explicitly). No remaining conflict found. |
| P-3 `autocomplete="off"` | §5 `index.html` row ("required"), §6 table row, §7 diagram, §10.1 M-7, §12 R-7, §13 | **Applied** | Consistent in all places. Existing inputs already use `autocomplete="off"` (`index.html`: amount and note inputs), so the pattern is supported. No automated assertion for it: DR-019. |
| P-4 null guards | §4.5, §5 "DOM refs" row, §5 `loadTransactions` row | **Applied** | §4.5 specifies listener registration guard, guarded `select.value = "all"`, and `showElement` for the wrapper. The E14 claim is **verified** against `script.js` (see 12.3 d). |
| P-5 CSS: no `display` on `.history-filter`; new rules before `.hide` | §5 `styles.css` row, §12 R-6, §10.1 M-8, §13 | **Applied** | Matches the actual `styles.css`: `.field` is `display:flex`, `.hide{display:none}` is at the end before the `@media` block. A single-class cascade tie, so order matters. The "tests cannot catch this" statement is overstated: DR-019. |
| P-6 four test additions | §10 harness item 3 (export `TRANSACTION_TYPES`), item 6 (JSON round-trip rule), tests 12, 13, 14; test 1 covers interleaved order | **Applied** (content). The count arithmetic is wrong: DR-015. | (a) Round-trip rule in item 6 and tests 1, 2, 14. (b) Test 12: control visible with zero records. (c) Test 13: change while not ready. (d) Test 14: filter types ∈ `TRANSACTION_TYPES`. Strength caveats on 12 and 13: DR-017, DR-018. |
| P-7 manual Verification checks | §10.1 M-1…M-10 plus a results table (all "Not Verified") | **Applied** | Arrow-key change M-3; long list M-4; reload restoration M-7; hide/show visuals M-8; focus after retry M-9. Also M-1, M-2, M-5, M-6 (OQ-3) and M-10 (R-1). Results table is correctly "Not Verified". |
| P-8 doc fixes | Header "Input" row; §5 and §9 consistency | **Applied** | Header now says the requirements were read at Design Review and records "Approved, 13,324 bytes" (matches the file). §5 and §9 describe the same handler. The §14 reviewer note on test count is stale: DR-015. |

**Result:** 8 of 8 Applied. There are no Partially or Not applied proposals. Residual issues are in the new findings below, and none is a blocker.

### 12.2 Regression, consistency, requirements and scope check

| Check | Result |
|---|---|
| Approved requirements changed? | **No.** FR/NFR/BR/AC/D IDs and wording in v2 §2, §13 are consistent with `requirements.md`. Label and empty wording unchanged. |
| Approved decisions (AD-1…AD-7, OQ-1…OQ-3, D-001…D-014) changed? | **No.** v2 §14 lists them as unchanged. AD-4 and AD-6 are only clarified. |
| Scope creep? | **None.** The additions (null guards, select normalisation, `autocomplete`, extra tests, manual procedure) are robustness or verification measures, and no new feature, file or dependency. The architecture labels them as design choices, not requirements. |
| §4.3 vs §5 vs §8 vs §9 ordering | Consistent: `renderHistory` first, then `renderBalance`. §9 says "cannot throw on valid input" while §4.3 says building "may throw on formatting". Minor wording tension (DR-016). |
| §4.4 vs §5 vs §8 vs §9 vs §7 handler | Consistent. |
| §4.5 vs §5 vs §8 guards | Consistent. |
| §4.2 decision table vs existing tests | Consistent with the existing `emptyState.hidden` assertions (see 12.3 a). |
| §10 vs §10.1 vs §12 vs §13 vs §14 | Consistent on R-1/R-2 handling, M-1…M-10 and the 14-test list. **Exception:** counts "16 existing" and "total 30" (DR-015). |
| §12 (risks) / §14 accepted risks | R-1 and R-2 carried, including the "must be documented in the Verification report and PR" condition and "must not claim NFR-001 / AC-5.2 as fully met". |
| §3 E1–E13 (unchanged from v1 review) | Re-verified as accurate against the code. E14 and E15 verified (12.3 d; E15 against the migration test). |
| Mermaid diagrams (§7, §8) | Consistent with §4.3–§4.5 text. |
| Protected files (`.claude/`) | Not touched by the architecture (§11). |

### 12.3 Items flagged by the orchestrator

**(a) P-1 ordering tension (`renderHistory` before `renderBalance`, so `emptyState.hidden` is set just before the balance text).**
- *Actual code today:* `renderTransactions` builds the list, calls `replaceChildren`, sets `balanceAmount.textContent` and `balanceAmount.hidden = false`, then sets `emptyState.hidden`.
- *Existing test assertions* (read from `tests/app.test.cjs`): they assert only final state after the render finishes, at these points:
  - "empty app loads": `balance-amount.textContent`, `balance-amount.hidden === false`, `empty-state.hidden === false`.
  - After submit: `balance-amount.textContent`, `empty-state.hidden === true`, history text.
  - "reload restores": balance text, `empty-state.hidden === true`.
  - "corrupt storage": `empty-state.hidden === true`, `balance-amount.hidden === true`.
  - "retry": balance text, `empty-state.hidden === false`.
  - No test inspects intermediate state, call order, or runs between statements. The fake DOM has no observers, and the browser repaints only after the synchronous run.
- *Conclusion:* the changed order is **not observable** by the existing tests or by a user. **Acceptable, no code risk found.**
- *Failure case:* the only difference arises if a statement throws mid-render.
  - Building the content (`createTransactionElement` → `formatINR` / `formatTransactionDate`) is done before any mutation, so a build failure leaves both the history and the balance unchanged. This is the point of P-1.
  - `renderBalance` calls `formatINR(balanceInPaise)`, which throws only on a non-safe integer. The balance comes from `calculateAvailableBalance`, which already throws on a non-safe result before rendering, so this path is unreachable in practice.
  - In the theoretical case where `renderBalance` throws, the history and `emptyState` would be updated but the balance stale (previously: history updated, balance and `emptyState` stale). This is not worse in kind and is unreachable.
- *Recommendation:* **accept**, and do not require the literal old order. The architecture's note in §14 can stay. Reword "emptyState.hidden is set last" to "last DOM mutation inside `renderHistory`" everywhere it appears (DR-016). If the human prefers the literal order, `renderTransactions` could build, `replaceChildren`, `renderBalance`, then set `emptyState`, but this adds coupling and is not recommended.

**(b) Test counts.** Re-counted from the actual `tests/app.test.cjs` on `feature/KAN-4` by reading the file (static count of top-level `test(` calls):
- **Existing tests: 15**, not 16 (the integration `index.html` test; 6 unit tests: amount parsing, balance, calendar dates, validation, legacy migration, malformed legacy; and 8 integration tests: empty app/save, invalid submission, reload, markup-like notes, failed save, corrupt storage, read failure and retry, unsafe legacy value). **16 is the number of fake-DOM ids**, not tests. My v1 §2 "16 existing tests" was wrong, and v2 inherited it.
- **New tests in v2 §10 table: 14** (rows 1–14), so the "11 → 14" claim is correct. The JSON round-trip rule adds no test.
- **Planned total: 15 + 14 = 29**, not 30.
- Status: counts are from reading the file. **Not Verified by execution.** DR-015.

**(c) Untestable `isLoading` branch.** The architecture marks the `isLoading` branch "Not Testable" in test 13. This is **partly inaccurate**: the branch cannot be reached by a normal async path (the load is synchronous, DR-012), but in the existing harness it can be reached by re-entrancy. For example, after a successful load, a storage stub whose `getItem` dispatches `change` on `elements["transaction-filter"]` is installed. Then `retry-load` is dispatched with a click. During that `loadTransactions`, `isLoading` is true while `repositoryReady` is still true, so the handler hits the `isLoading` half of the guard. This uses only APIs the fake supports (`dispatch`, settable `getItem`). I have not run it (**Not Verified**). Recommendation: either add it as an optional test, or keep "covered by code review" but reword from "Not Testable" to "not reachable in a browser; reachable only by re-entrant stubbing; covered by code review". Not a blocker (DR-017). Also note that `activeFilter` is a top-level `let` and is not on `globalThis`, so test 13's "activeFilter is unchanged" needs an observation mechanism (for example a behavioural check through the select resync value, or `vm.runInContext("activeFilter", context)`, or an export getter). The architecture does not say which (DR-017).

**(d) E14 / `showElement` null-safety.** Verified against actual `script.js`:
- `showElement = (element, visible) => { if (element) { element.classList.toggle("hide", !visible); } }` is **null-safe**. ✔
- `emptyState` and `balanceAmount` are dereferenced unguarded (`balanceAmount.textContent`, `emptyState.hidden`). ✔
- `if (transactionDateInput)`, `if (transactionForm)`, `if (retryLoadButton)` are guards in use. ✔ (`retryLoadButton.disabled` inside `loadTransactions` is unguarded.)
- So the v2 §4.5 plan is valid: guarded `select.value` write, guarded listener registration, and unguarded-by-design `showElement(historyFilter, …)`. E14 is accurate, so the "implementation must re-confirm" caveat is now satisfied at design level.
- Notes: because `showElement` is null-safe, a missing wrapper produces no error. In the fake harness a missing id also yields `null` (`elements[id] || null`), so the guard is exercised if the id is not added to the test list.

### 12.4 Status of v1 findings and new findings

| ID | Sev | v1 status | Re-review status | Basis |
|---|---|---|---|---|
| DR-001 | Medium | Open | **Resolved by v2** (design); test execution Not Verified | §10 item 6 round-trip rule; tests 1, 2, 14. |
| DR-002 | Medium | Accepted | **Accepted** (R-1) | Carried in v2 §9, §12, §14, M-10. Open follow-up: record in Verification report and PR (not yet done). |
| DR-003 | Medium | Accepted | **Accepted** (R-2); mitigation pending | M-3, M-4, M-6 not run. |
| DR-004 | Low | Open | **Resolved by v2** | §4.3. Wording caveat DR-016. |
| DR-005 | Low | Open | **Resolved by v2** | §4.5; E14 verified. |
| DR-006 | Low | Open | **Resolved by v2** | §4.4 single definition; test 13. |
| DR-007 | Low | Open | **Resolved by v2** (design); runtime effect **Not Verified** | `autocomplete="off"`; verified manually at M-7. Not covered by automated test (DR-019). |
| DR-008 | Low | Open | **Resolved by v2** (design); visual **Not Verified** | §5 CSS rules; M-8. |
| DR-009 | Low | Deferred | **Deferred** | M-9 records behaviour only. |
| DR-010 | Low | Open | **Resolved by v2** (with caveats) | Tests 12, 13; interleaved order in test 1. Strength caveats DR-017, DR-018. |
| DR-011 | Low | Open | **Resolved by v2** | Test 14, `TRANSACTION_TYPES` export. |
| DR-012 | Info | Resolved | **Resolved** | Unchanged. See 12.3 c for the testability nuance. |
| DR-013 | Info | Open | **Resolved by v2** | Header corrected. A stale count remains in §14 (DR-015). |
| DR-014 | Low | Deferred | **Deferred** | Mandated by FR-009. |

**New findings.** All are non-blocking. None is Critical or High.

**DR-015 — Low — Documentation accuracy. Test counts are wrong in the architecture.**
- *Evidence:* v2 §10 says "Existing tests: 16" and "Planned total: 30". §14 reviewer notes repeat "16 existing tests". The actual file has 15 `test(` cases (12.3 b). My v1 §2 also said 16.
- *Impact:* a wrong baseline can mislead the implementation plan and Verification ("expect 30 passing" would be wrong).
- *Recommendation:* correct to existing 15, new 14, total 29 (or whatever the final new count is, see P-11), and keep "not executed".
- *Status:* Open. **Not a blocker.**

**DR-016 — Low — Documentation consistency. Imprecise wording around render ordering and "cannot throw".**
- *Evidence:* the Revision-history table (P-1 row) and §14 say "`emptyState.hidden` set last", while §4.3 clarifies it is last *within `renderHistory`*, not within the whole render (it precedes the balance text). §9 says `renderHistory` "cannot throw on valid input" while §4.3 says building "may throw on formatting".
- *Impact:* the reader may think the original statement order is preserved. No behavioural impact (12.3 a).
- *Recommendation:* use "last DOM mutation inside `renderHistory`" everywhere. Reword §9 to "cannot throw on data that passed `isStoredTransaction`; if it does, the DOM is unchanged".
- *Status:* Open. **Not a blocker.**

**DR-017 — Low — Test plan. Test 13 claims.**
- *Evidence:* see 12.3 c. The `isLoading` branch is labelled "Not Testable" but is reachable by re-entrant stub. Test 13 asserts "`activeFilter` is unchanged", but `activeFilter` is not directly accessible from the tests.
- *Impact:* the second half of the guard (`isLoading`) could be left untested without anyone realising a cheap test exists; the unspecified observation method may cause rework in the implementation plan.
- *Recommendation:* reword "Not Testable", and either add an optional re-entrancy test or record "covered by code review"; state how `activeFilter` is observed.
- *Status:* Open. **Not a blocker.**

**DR-018 — Low — Test plan. Tests 9 and 12 could pass trivially.**
- *Evidence:* in the fake DOM every element starts with `className = ""` (`FakeElement` constructor), whereas the real wrapper starts with `hide` in `index.html`. Test 12 asserts "its class has no `hide`" after an initial load with zero records. With the fake, that assertion also passes if `showElement(historyFilter, true)` is never called. (Test 9 is stronger because the failure first adds `hide`, then the retry removes it.)
- *Impact:* BR-006 / D-011 (control visible with zero records) could be falsely marked covered.
- *Recommendation:* in the harness, initialise `elements["history-filter"].className = "field history-filter hide"` (mirroring the markup, and add this to harness changes), so test 12 proves that the load path actually shows the control. Alternatively, assert the `hide` class is removed by the load path in the test.
- *Status:* Open. **Not a blocker.**

**DR-019 — Low — Test plan / maintainability. P-3 and P-5 are statically checkable but have no automated check.**
- *Evidence:* the existing tests already read `index.html` as text (`htmlSource`); `styles.css` could be read the same way. The architecture states in R-6 that "tests cannot catch this (fake DOM has no CSS)". That holds for rendering, but a text check of rule order and absence of `display` in the `.history-filter` rule is possible. There is no assertion for `autocomplete="off"` either (test 2 does not list it).
- *Impact:* the P-3 and P-5 mitigations depend only on the manual steps M-7 and M-8, and could silently regress.
- *Recommendation (optional):* add `autocomplete="off"` to test 2's assertions (no new test), and optionally one static CSS test (e.g. `.history-filter` has no `display` and appears before `.hide`). Keep M-7/M-8 as the real check.
- *Status:* Open (optional). **Not a blocker.**

### 12.5 Updated review checks

| Area | Result |
|---|---|
| Requirements coverage and traceability (v2 §13 vs `requirements.md`) | **Passed** (static). NFR-001 / AC-5.2 remain **partially met** for `#empty-state` by approved decision (R-1). |
| P-1…P-8 applied | **Passed** (8 of 8 Applied). |
| No change to approved requirements/decisions; no scope creep | **Passed** |
| Internal consistency of architecture v2 | **Passed with Low findings** (DR-015, DR-016) |
| Component boundaries / data flow / integration contracts | **Passed** (E1–E15 verified against the code) |
| Security (`textContent`, select value as lookup key, no `innerHTML`, no secrets) | **Passed** (static) |
| Error handling and failure scenarios (build-before-mutate, handler guard, null guards) | **Passed with Low findings** (DR-017) |
| Compatibility with existing 15 tests (`emptyState`/balance assertions, id lists, fake API limits) | **Passed** (static). Existing assertions only check end state (12.3 a). |
| Test plan adequacy | **Passed with Low findings** (DR-015, DR-017, DR-018, DR-019) |
| **Test execution** (`node --test tests/`, existing and new) | **Not Verified** (not run; no implementation yet) |
| Accessibility — design inspection | **Passed** (static) |
| Accessibility — real screen-reader/keyboard behaviour (M-1…M-10) | **Not Verified** (scheduled for the Verification stage) |
| Browser form-state restoration with `autocomplete="off"` (M-7) | **Not Verified** |
| CSS cascade and visual layout (M-8) | **Not Verified** (not rendered) |
| Accepted risk R-1 documented in Verification report and PR | **Not Verified** (future stage; required before the PR) |
| Scalability / operations / performance (NFR-005) | **Not Applicable** (client-only, O(n); no target: Not Found) |
| Auth / network / backend | **Not Applicable** |

### 12.6 Further proposed changes (for human approval; NOT applied)

`architecture.md` is not modified by this re-review. All are documentation or test-plan clarifications and none changes requirements or approved decisions. They may also be folded into the implementation plan instead of a v3 of the architecture, at the human's choice.

| # | Proposal | Related |
|---|---|---|
| P-9 | Fix counts: existing 15, new 14 (or the final number), total 29. Reword "emptyState.hidden set last" to "last DOM mutation inside `renderHistory`". Reword §9 "cannot throw" to "cannot throw on data that passed `isStoredTransaction`". Update §14 reviewer notes. | DR-015, DR-016 |
| P-10 | Test-plan clarifications: initialise the fake wrapper's `className` to mirror the markup (`field history-filter hide`) so tests 9/12 are meaningful; reword the `isLoading` "Not Testable" and optionally add a re-entrancy test; state how `activeFilter` is observed in test 13. | DR-017, DR-018 |
| P-11 (optional) | Add `autocomplete="off"` to test 2, and optionally one static CSS-order test. (If the CSS test and the re-entrancy test are both added, new tests = 16 and total = 31; if only one, adjust accordingly.) | DR-019 |

If the human declines all of P-9…P-11, the design remains acceptable, and the Low findings DR-015…DR-019 stay as recorded implementation-plan notes.

### 12.7 Blockers and unresolved items

- **Blockers: none.** No Critical or High findings. There is no condition that must be met before Implementation Planning other than the human's explicit approval of the transition (and of architecture v2).
- **Pending conditions that are not blockers for planning, but must be completed later:**
  - Record R-1 in the Verification report and the PR summary, and do not claim NFR-001 / AC-5.2 as fully met (Verification and PR stages).
  - Execute manual checks M-1…M-10 and record the results (Verification stage). Nothing here has been run.
  - Run `node --test tests/` once implemented (Implementation and Verification stages).
- **Unresolved questions:** none blocking. Pending human decisions: approve or reject architecture v2; decide on P-9…P-11 (apply now to a v3, fold into the implementation plan, or decline).

### 12.8 Re-review status

- **Outcome:** architecture v2 applies P-1…P-8 correctly and completely, introduces no regression, no change to approved requirements or decisions, and no scope creep. Five new Low findings (DR-015…DR-019), all documentation or test-plan items.
- **Document status:** Re-reviewed — Awaiting Human Approval. Human approval of architecture v2, of P-9…P-11, and of the transition to Implementation Planning is **not** claimed and is not implied.
- **Next stage:** Implementation Planning, requires separate explicit approval.

- **Superseded by §13:** this §12.8 describes the state at the v2 re-review. P-9…P-11 were later approved and applied in architecture v3, which §13 re-reviews. The current document status is **Re-reviewed v3 — Awaiting Human Approval**.

---

## 13. Re-review of architecture v3

| Field | Value |
|---|---|
| Artifact reviewed | `AgentOutput/KAN-4/architecture.md`, Revised v3, 71,684 bytes, status "Revised v3 — Awaiting Human Approval". Read in full from the workspace. |
| Other inputs | `requirements.md` (Approved, 13,324 bytes) read in full. §1–12 of this document read in full. |
| Repository evidence | `feature/KAN-4` HEAD re-confirmed via GitHub API as `521fc3f53107d26394461d9ec63ea4efaf1aaddf` (unchanged). Re-read in full: `tests/app.test.cjs` (blob `43e2e0dc`, 15,654 bytes), `script.js` (blob `45caaf84`, 15,345 bytes), `styles.css` (blob `f348a166`, 2,829 bytes), `index.html` (blob `f3e659b5`, 3,595 bytes). `CLAUDE.md` not re-read (read in v1). `.claude/` not inspected. |
| What was executed | Only text and regex checks on a workspace copy of `styles.css` (§13.4, NT-16) and a text search of `architecture.md` (§13.2). **`node --test tests/` was NOT run** (repo is not in the workspace). No browser or screen reader was used. All test and runtime statements are static analysis → **Not Verified**. |
| Not done | `architecture.md` and `requirements.md` NOT modified. No commit, push or PR. Production code NOT edited. `workflow-session.json` NOT modified. |
| Human decisions treated as fixed | P-9, P-10, P-11 and v2 approved in principle; label "Filter by type"; empty wording "No Income transactions found." / "No Expenses transactions found."; `#empty-state` outside the live region; accepted R-1 (DR-002) and R-2 (DR-003); manual screen-reader check at Verification (M-1…M-10). This reviewer cannot independently verify the approvals; they are taken from the re-review request. |

### 13.1 Were P-9, P-10 and P-11 applied correctly and completely?

| Proposal | Where applied in v3 | Verdict | Evidence |
|---|---|---|---|
| P-9 (a) correct counts to 15 existing | Header "Test-plan counts", revision history, E12, E16, §10 harness facts, H-6, FINAL TEST INVENTORY, §12 R-5 and A-4, §13, §14 | **Applied** | I re-counted 15 top-level `test(` cases in the file (§13.2). A text search finds no remaining "16 existing"; "sixteen" occurs once, in a note that explains the earlier mistake. E12 now says 16 is the id count. |
| P-9 (b) "set last" → "last DOM mutation inside `renderHistory`" | Revision-history P-1 row, §4.3 step 4 and interpretation note, §5 `renderHistory` row, §7 diagram node RH, §8 flow and "Render order", §14 reviewer note | **Applied** | A text search finds no "set last"; every occurrence of "last" about `emptyState.hidden` says "last DOM mutation inside `renderHistory`". §4.3 and §14 correctly say that today it is the last statement of the whole render, and that the balance text now follows. |
| P-9 (c) resolve "cannot throw" vs "may throw" | §4.3 "What can and cannot throw" block; §9 "Error paths" | **Applied** | A text search finds no "may throw". §4.3 and §9 now give the same statement: the build step cannot throw on data that passed `isStoredTransaction`, and can throw only if that invariant is violated, in which case the DOM and balance are unchanged. The guarantee is stated exactly (build step only; steps 3–4 and `renderBalance` are not atomic). One related wording nit remains in §8: DR-023. |
| P-10 (a) fake wrapper `className` = `field history-filter hide` | §10 H-2 (placement, effect, fake-vs-markup comparison), NT-2, NT-9, NT-12, §12 R-5 | **Applied** | H-2 gives the exact two lines and the exact placement (after `elements["transaction-type"].value = "Expense";`, which runs before `vm.runInContext`). NT-9 and NT-12 are rewritten so they need a real `showElement(historyFilter, true)`. Initial-state claims verified in §13.4. |
| P-10 (b) reword the `isLoading` "Not Testable" note | §4.4 notes, §10 "Not testable" paragraph, revision history | **Applied** | The only remaining "Not Testable" strings say the branch is no longer labelled that way. The `isLoading` half is described as unreachable in a browser and reachable by re-entrancy in the harness. |
| P-10 (c) re-entrancy test if reliable | NT-15 and §10 decision note, §12 A-5 | **Applied** | Included as NT-15. I judge it reliable and non-vacuous (§13.4), with one specification gap: DR-022. |
| P-10 (d) how test 13 observes `activeFilter` | §10 H-4 (`getActiveFilter: () => activeFilter` in the test-owned export), NT-13, §4.4 | **Applied** | The getter, the select resync, the empty history and the unchanged storage are four independent observations. No production accessor is added. |
| P-11 (a) `autocomplete="off"` assertion | NT-2 text, §12 R-7, §10 "Not testable" paragraph | **Applied** | NT-2 asserts the attribute on the `select#transaction-filter` start tag, attribute-order independent. It adds no test, so the count is unchanged. |
| P-11 (b) static CSS-order test if reliable | NT-16, §5 `styles.css` row, §12 R-6, §10.1 M-8, §11 | **Applied (with a Low gap)** | Included as NT-16. It works against the actual `styles.css` and the planned placement (§13.4). The "no `display`" check can miss compound or id selectors: DR-020. |

**Result:** 9 of 9 sub-items Applied. None is Partially applied or Not applied. The residual items are findings DR-020…DR-023 (Low or Info); none is a blocker.

### 13.2 Independent test count and FINAL TEST INVENTORY check

**Existing tests (counted by me from the file read via the GitHub API, not executed): 15.**

| # | Test name (from the file) | Kind |
|---|---|---|
| 1 | integration: index.html exposes every required app control and local asset | static / integration |
| 2 | unit: amount parsing … | unit |
| 3 | unit: balance starts at INR 100 … | unit |
| 4 | unit: calendar dates validate leap days … | unit |
| 5 | unit: validation identifies amount, type, and date errors | unit |
| 6 | unit: legacy migration maps whole and fractional rupees … | unit |
| 7 | unit: malformed legacy input does not partially write … | unit |
| 8 | integration: empty app loads; saving transaction persists … | integration |
| 9 | integration: invalid submission shows field feedback … | integration |
| 10 | integration: reload restores saved records … | integration |
| 11 | integration: markup-like notes are rendered as literal text | integration |
| 12 | integration: failed save preserves form, state, and no-success feedback | integration |
| 13 | integration: corrupt storage shows an error, hides empty state, and disables submit | integration |
| 14 | integration: storage read failure is visible and retry loads after recovery | integration |
| 15 | integration: unsafe legacy value blocks migration … | integration |

This matches v3 E16 (1 + 6 + 8 = 15). The fake-DOM id list in `createApp` has 16 ids (the source of the earlier error), so H-1 "16 → 18 ids" is also correct.

**New tests NT-1…NT-16:** 16 rows, numbered 1–16 with no gap or duplicate. Kinds: unit NT-1, NT-14 (2); static NT-2, NT-16 (2); integration NT-3…NT-13 and NT-15 (12). This matches "2 unit, 2 static, 12 integration".

| ID | Name check | Requirement / AC mapping check |
|---|---|---|
| NT-1 | OK | FR-002/3/4/11, BR-001/2, AC-2.1–2.3, AC-3.1 — correct |
| NT-2 | OK | FR-001, AC-1.1–1.3, NFR-001, DR-007, DR-018 — correct |
| NT-3 | OK | AC-2, AC-3, AC-2.4, FR-010 — correct |
| NT-4 | OK | FR-008, AC-2.5, BR-003 — correct |
| NT-5 | OK | FR-009, AC-2.6, D-005 — correct |
| NT-6 | OK | FR-005/6, AC-4.1/4.2/4.4, BR-004 — correct |
| NT-7 | OK | AC-4.3, FR-006 — correct |
| NT-8 | OK | NFR-001, NFR-004, AC-5.2 — correct |
| NT-9 | OK | FR-012, AC-5.1, FR-007, BR-006 — correct |
| NT-10 | OK | FR-007, BR-005, D-004 (also gives AC-1.3) — correct |
| NT-11 | OK | §4.4 / §9 defensive behaviour (not a requirement; labelled so) |
| NT-12 | OK | BR-006, D-011, FR-012, AC-4.1 — correct |
| NT-13 | OK | §4.4 `!repositoryReady` half, FR-012, FR-007 — correct |
| NT-14 | OK | BR-001, FR-002, DR-011 — correct |
| NT-15 | OK | §4.4 `isLoading` half, FR-007/8, AD-6/7 — correct |
| NT-16 | OK | NFR-003, FR-012, AC-5.1, BR-006, DR-008, DR-019 — correct |

Requirement coverage by the inventory: AC-1.1–1.3 (NT-2, NT-10), AC-2.x (NT-1, 3, 4, 5), AC-3.1 (NT-1, 3), AC-4.1–4.4 (NT-6, 7, 8, 12), AC-5.1 (NT-9, 12), AC-5.2 (NT-2 and NT-8 partially; manual M-1…M-6), NFR-004 (NT-8). No requirement is unmapped; AC-5.2 stays partial by approved decision (R-1).

**Count consistency in `architecture.md` (text search of the whole file):**

| Search | Result |
|---|---|
| "16 existing" | **0 matches** |
| "31" | Header (2 places), revision history (3), §10 inventory, §12 R-5 and A-4, §13, §14 — all "15 existing + 16 new = 31" |
| "16 new" | Consistent in every occurrence (header, revision history, §10, §12, §13, §14) |
| "15 existing" | Consistent in every occurrence (E12, E16, §10, H-6, §12, §13, §14) |
| "30" and "29" | Only in the two **conditional** sentences (§10 decisions note and §14 reviewer notes): "if NT-15 or NT-16 is dropped: 15 new / 30; if both: 14 new / 29". Arithmetic correct. Not stale. |
| "11 new" / "14 new" | Only in history lines (v1 11, v2 14, v3 16). Not stale. |
| "set last" | 0 matches |
| "may throw" | 0 matches |
| "cannot throw" | §4.3 and §9 only, consistent |
| "Not Testable" | Only in sentences that say the label was removed |

**Verified final counts: existing 15 / new 16 / planned total 31.** No stale or conflicting count found. Nothing was executed (**Not Verified**).

### 13.3 Regression, consistency, requirements and scope check

| Check | Result |
|---|---|
| Approved requirements changed? | **No.** v3 §2 and §13 match `requirements.md` (FR/NFR/BR/AC/D IDs, label, empty wording). |
| Approved decisions (AD-1…AD-7, OQ-1…OQ-3, D-001…D-014, R-1, R-2) changed? | **No.** §14 lists them unchanged. R-1 and R-2 carry the "document in Verification and PR; do not claim NFR-001 / AC-5.2 fully met" condition. `#empty-state` stays outside the live region (§4.2, §9, E9). |
| Scope creep? | **None.** The v3 additions are test-plan and wording changes only (two harness assignments, a test-owned getter, two tests, one extra assertion). No production file, dependency or feature is added. `styles.css` is read by a test, not changed by it. |
| §4.3 vs §5 vs §7 vs §8 vs §9 | Consistent on order (history first, balance second), build-before-mutate, and the throw statement. One over-broad sentence in §8: DR-023; one unstated state-ordering consequence in §4.4: DR-021. |
| §4.4 vs §5 vs §7 vs §8 vs §9 vs §10 | Consistent on the single handler definition. One unstated assumption (where the reset to All sits relative to `repository.load()`): DR-022. |
| §4.5 vs §5 vs §8 | Consistent (guards, `showElement` null-safe, verified against `script.js`). |
| §4.2 decision table vs existing tests | Consistent. Existing tests assert only end state of `emptyState.hidden`, balance and history. |
| §10 (H-1…H-7, inventory) vs §10.1 vs §12 vs §13 vs §14 | Consistent. M-8 now cites NT-9, NT-12, NT-16 for logic and order only. |
| §3 E1–E19 | E1–E15 previously verified. E16–E19 re-verified against the repo now (§13.4). Minor imprecisions in E12, E14 and E18: DR-023 (no effect on the tests). |
| Mermaid diagrams (§7, §8) | Consistent with §4.3–§4.5. |
| Protected files | `.claude/` not touched (§11). |

### 13.4 Fake-DOM claims and reliability of NT-13, NT-15, NT-16

**Fake-DOM initial state (H-2, E17), checked against `tests/app.test.cjs`, `index.html` and `script.js`:**

| Claim | Verdict | Evidence |
|---|---|---|
| `FakeElement` starts with `className = ""`, `value = ""`, `hidden = false`, `disabled = false`, `attributes = {}` | **Confirmed** | Constructor in the test file. |
| `classList` has only `toggle(name, force)`, implemented over a token set | **Confirmed** | `classList.toggle` builds a `Set` from `className.split(/\s+/)`, adds or deletes, and re-joins. So `showElement(el, true)` on `"field history-filter hide"` yields `"field history-filter"`. |
| `createApp` sets only `element.id`, `elementsById` on the form, and `transaction-type` value | **Confirmed** | There is no per-id initial `className`. |
| Two assignments after the `transaction-type` line run before the page script | **Confirmed** | `vm.runInContext` comes after those lines, so `loadTransactions()` at the end of `script.js` sees the initial state. |
| The new elements need only `className` (wrapper) and `value` (select) | **Confirmed** | The planned markup has no `hidden`, `disabled` or `aria-*` on the wrapper or select. |
| Existing hide-initial elements are not mirrored by the fake | **Confirmed** | `load-error`, `retry-load`, `type-error`, `amount-error`, `date-error`, `form-error` and `save-status` have class `hide` in `index.html`. `empty-state` and `balance-amount` have `hidden`. `save-transaction` has `disabled`. The fake starts them at `""` / `false`. The H-2 list is accurate. |
| The existing retry test asserts a transition | **Confirmed** | `load-error.className.includes("hide") === true` after retry. |
| `options.failReads` is read on every `getItem` | **Confirmed** | `createStorage.getItem` checks `options.failReads` at call time. |
| `window.localStorage` is the same object as the `storage` returned by `createApp` | **Confirmed** | `window = { localStorage: storage, … }`. |

**NT-13 (change while not ready) — reliable, non-vacuous.**
- `getActiveFilter` reaches the top-level `let` because the export string is appended to the same script text and evaluated in one `vm.runInContext` call, as the existing `const` exports are. It returns a primitive, so there is no cross-realm issue. The export runs after the final `loadTransactions()` call, which is fine because the getter reads at call time.
- Walk-through against `script.js`: with `failReads = true`, a retry click makes `getItem` throw; `load()` wraps it; the catch calls `renderLoadFailure`, which sets `repositoryReady = false`, empties the history (`replaceChildren()`), sets `emptyState.hidden = true` and hides the balance. The planned `showElement(historyFilter, false)` re-adds `hide`. A later change event then hits the `!repositoryReady` half.
- A missing guard would set `activeFilter = "expenses"` and render the stale `transactions`, so `children.length` would become non-zero and `getActiveFilter()` would differ from `before`. The test therefore fails without the guard.
- It compares to `before` rather than a hard-coded `"income"`, so it does not depend on whether a failed load resets `activeFilter`.

**NT-15 (re-entrancy during `isLoading`) — reliable and non-vacuous, matches `script.js`.**
- `loadTransactions` sets `isLoading = true`, then calls `transactionRepository.load()`. That calls `readTransactionStorage()`, which returns `window.localStorage` (the shared `storage` object), then `storage.getItem("transactions")`. The property is looked up at call time, so replacing `storage.getItem` in the test takes effect. The stub fires on the first `getItem` call, which is this read, because a seeded envelope means no legacy read is needed. Even if the key were absent, the first call would still be inside `load()`.
- At that moment `isLoading === true` and, after the earlier successful load, `repositoryReady === true`. So only the `isLoading` half of the guard can cause the resync. The original `getItem` uses closure variables (`values`, `options`), not `this`, so delegating to it is safe.
- A missing `isLoading` half would let the handler write back `"income"`, set `activeFilter = "income"` and replace the list, so the three assertions (`selectValue`, `active`, `sameList`) would all fail. A "stub fired" assertion prevents a vacuous pass. Assertions are captured during the load, so the later reset to All cannot mask a failure.
- The click on `#retry-load` works in the fake: `dispatch` does not check `disabled`, and the listener is `loadTransactions`.
- Brittleness: it depends on `loadTransactions` reading storage synchronously through `window.localStorage.getItem` (A-5, stated). It also depends on the reset to All happening **after** `repository.load()` returns, otherwise `active === "expenses"` would fail. That second dependency is not written in the architecture: **DR-022**.

**NT-16 (static CSS-order test) — works against the actual file; one gap.**

I ran the described parsing against a workspace copy of the real `styles.css` (2,829 bytes; text copied from the GitHub API read) and against variants:

| Case | Result |
|---|---|
| Actual file | No comments (comment stripping is a safe no-op). One `.hide` rule with `display: none`. The `@media (max-width: 600px)` prelude does **not** produce a bogus rule: only its three inner rules are matched, and they sit after `.hide`. |
| `.history-filter` and `.filter-empty` rules (no `display`) inserted directly before `.hide` (planned placement) | **Passes**: one `.hide`, both new rules present (non-vacuous), both before `.hide`, no `display`. |
| Same rules placed after `.hide` (before `@media`) | **Fails** the order check, as intended. |
| `display: block` inside `.history-filter` | **Fails** the "no display" check, as intended. |
| `.field.history-filter { display: flex }` or `#history-filter { display: flex }` placed before `.hide` | **Not caught** by a check that looks only at rules whose right-most selector compound is exactly `.history-filter`. Both rules beat `.hide` by specificity and would stop the wrapper hiding. A broader check (any rule whose right-most compound includes the token `history-filter`, as class or id) **does** catch them. → **DR-020** |
| A `.history-filter` rule added inside the existing `@media` block, without `display` | **Fails** the order check, because the flattened rule is after `.hide`. This is a safe-side false failure and is stated in the architecture as intended; implementers should know it in advance. |

Soundness notes: the regex `/([^{}]+)\{([^{}]*)\}/g` is adequate only because the file has no nesting except the single `@media` block; selectors must be trimmed and split on commas (not stated in NT-16). In the architecture table the "no display" regex is printed as `(^\|;)` because a table cell needs `\|`; the test must use `(^|;)`. Neither is a defect, but both belong in the implementation plan.

### 13.5 Status of findings and new findings

| ID | Sev | Previous status | Status after v3 | Basis |
|---|---|---|---|---|
| DR-001 | Medium | Resolved by v2 | **Resolved** (design; execution Not Verified) | H-7 round-trip rule. |
| DR-002 | Medium | Accepted | **Accepted** (R-1) | Carried in v3 §12, §14, M-10. Follow-up still due at Verification and PR. |
| DR-003 | Medium | Accepted | **Accepted** (R-2); mitigation pending | M-3, M-4, M-6 not run. |
| DR-004 | Low | Resolved by v2 | **Resolved** | §4.3; wording fixed (DR-016). |
| DR-005 | Low | Resolved by v2 | **Resolved** | §4.5; `showElement` null-safe verified. |
| DR-006 | Low | Resolved by v2 | **Resolved** | §4.4; NT-13 and NT-15 cover both halves. |
| DR-007 | Low | Resolved by v2 (design) | **Resolved** (design + NT-2 attribute assertion); runtime effect **Not Verified** until M-7 | P-11 a. |
| DR-008 | Low | Resolved by v2 (design) | **Resolved** (design + NT-16); caveat DR-020; visual **Not Verified** until M-8 | P-11 b. |
| DR-009 | Low | Deferred | **Deferred** | M-9 records only. |
| DR-010 | Low | Resolved by v2 | **Resolved** | NT-9, NT-12, NT-13 now meaningful. |
| DR-011 | Low | Resolved by v2 | **Resolved** | NT-14, `TRANSACTION_TYPES` export. |
| DR-012 | Info | Resolved | **Resolved** | Testability nuance now covered by NT-15. |
| DR-013 | Info | Resolved by v2 | **Resolved** | Header corrected; stale count fixed by P-9. |
| DR-014 | Low | Deferred | **Deferred** | Mandated by FR-009. |
| DR-015 | Low | Open | **Resolved by v3** | 15 / 16 / 31 verified (§13.2). |
| DR-016 | Low | Open | **Resolved by v3** | Wording and throw statement verified (§13.1). One related nit: DR-023. |
| DR-017 | Low | Open | **Resolved by v3** | NT-15 and `getActiveFilter` verified (§13.4). Related gap: DR-022. |
| DR-018 | Low | Open | **Resolved by v3** | H-2 verified; NT-9 and NT-12 non-trivial. |
| DR-019 | Low | Open (optional) | **Resolved by v3** | NT-2 assertion and NT-16. Related gap: DR-020. |

"Resolved" means resolved at design level. No test has been run.

**New findings (all non-blocking; none Critical or High):**

**DR-020 — Low — Test plan. NT-16 "no `display`" check can miss compound or id selectors.**
- *Evidence:* NT-16 limits the display check to rules whose right-most selector compound is `.history-filter`. A rule such as `.field.history-filter { display: flex }` or `#history-filter { display: flex }` placed before `.hide` has higher specificity than `.hide`, would stop the wrapper hiding, and would pass NT-16. I confirmed the detection difference with the actual `styles.css` (§13.4). Related notes: the `(^|;)` escaping in the table; selectors need trimming and comma splitting; a harmless `@media` rule for these classes would fail the order check.
- *Impact:* the DR-008 mitigation could silently regress through a compound or id selector. Manual check M-8 would still catch it. Likelihood is low, since §5 already forbids any `display` on `.history-filter`.
- *Recommendation (optional):* apply the "no `display`" assertion to every rule whose right-most compound contains `.history-filter` or `#history-filter`; record in the implementation plan that selectors must be trimmed and split on commas, and that these classes get no `@media` rules.
- *Status:* **Open (optional). Not a blocker.**

**DR-021 — Info — Error handling. The handler sets `activeFilter` before the render that could throw.**
- *Evidence:* §4.4 step 2 normalises the value, writes it back, sets `activeFilter` and only then calls `renderHistory(transactions)`. §9 says the handler has no try/catch and that a build-step throw leaves the DOM unchanged. The state-ordering consequence is not stated: after such a throw, `activeFilter` and the select would show the new filter while the list still shows the old one, until the next successful render.
- *Impact:* reachable only if a record violates the `isStoredTransaction` invariants, which the load and submit paths reject (P-9c). It cannot occur for validated data. No requirement is affected.
- *Recommendation (optional):* accept and note it in the plan, or commit `activeFilter` only after the build step. No test is needed.
- *Status:* **Open (optional; proposed disposition Accepted). Not a blocker.**

**DR-022 — Low — Design/test coupling. The position of the reset to All is not stated.**
- *Evidence:* AD-7, §5 and §8 say the reset happens "in the success path, before `renderTransactions`", and §8 draws it after a successful `load()`. They never say it must be placed **after `transactionRepository.load()` returns** rather than at the top of `loadTransactions`. NT-15 asserts `active === "expenses"` and `selectValue === "expenses"` during `load()`. A reset placed before `load()` would make NT-15 fail even though user behaviour is correct. NT-13 is unaffected because it compares to `before`.
- *Impact:* possible implementation rework or a confusing test failure.
- *Recommendation (optional):* add one sentence to §4.4 or the §5 `loadTransactions` row ("reset `activeFilter` and the select only after `transactionRepository.load()` and `calculateAvailableBalance` succeed, immediately before `renderTransactions`"), or put it in the implementation plan.
- *Status:* **Open (optional). Not a blocker.**

**DR-023 — Info — Documentation accuracy. Minor wording inaccuracies in the architecture.**
- *Evidence:* (a) §8, last bullet: "Because `renderHistory` builds before mutating, a refresh failure leaves the DOM as it was (§4.3)". §4.3 limits the guarantee to a **build-step** failure; failures in steps 3–4 or in `renderBalance` are not atomic. (b) E18 says the retry `click` listener is "registered unconditionally"; `script.js` registers it inside `if (retryLoadButton)`, which is always true in the harness. (c) E12 says one test asserts the ids and "another" asserts `doesNotMatch(/id="(?:budget|expense-title|edit|delete)…"/i)`; in the file both assertions are in the same `index.html` test. (d) E14 still says "the implementation must re-confirm", although `showElement` null-safety and the unguarded `emptyState` / `balanceAmount` were verified at Design Review (§12.3 d) and again in this re-review.
- *Impact:* none on behaviour or on the test plan. Reader confusion at most.
- *Recommendation (optional):* fix the wording only if the architecture is edited again for another reason. Do not create a new version for this alone.
- *Status:* **Open (optional). Not a blocker.**

### 13.6 Updated review checks

| Area | Result |
|---|---|
| Requirements coverage and traceability (v3 §13 and §10 inventory vs `requirements.md`) | **Passed** (static). NFR-001 / AC-5.2 remain **partially met** for `#empty-state` by approved decision (R-1). |
| P-9, P-10 (a–d), P-11 (a, b) applied | **Passed** (9 of 9 Applied; DR-020 caveat on NT-16) |
| No change to approved requirements or decisions; no scope creep | **Passed** |
| Internal consistency of architecture v3 (counts, wording, §4.3/§4.4/§5/§8/§9/§10) | **Passed with Low/Info findings** (DR-022, DR-023) |
| Test-count consistency (15 existing / 16 new / 31 total) | **Passed** (by reading and text search) |
| Fake-DOM initial-state claims (H-2, E17) | **Passed** (verified against the test file and `index.html`) |
| NT-13, NT-15 reliability (static analysis; not executed) | **Passed** (non-vacuous; DR-022 note) |
| NT-16 reliability (regex run on a copy of the real `styles.css`) | **Passed with Low finding** (DR-020) |
| Component boundaries and data flow | **Passed** (E1–E19 verified against the code) |
| Security (`textContent`, select value as lookup key, no `innerHTML`, no secrets) | **Passed** (static) |
| Error handling and failure scenarios | **Passed with Info finding** (DR-021) |
| Compatibility with the 15 existing tests | **Passed** (static) |
| **Test execution** (`node --test tests/`, existing and new) | **Not Verified** (not run; nothing implemented) |
| Accessibility — design inspection | **Passed** (static) |
| Accessibility — real screen reader and keyboard behaviour (M-1…M-10) | **Not Verified** (scheduled for Verification) |
| Browser form-state restoration with `autocomplete="off"` (M-7) | **Not Verified** |
| CSS cascade and visual layout in a browser (M-8) | **Not Verified** (NT-16 is a text check only) |
| R-1 recorded in the Verification report and PR summary | **Not Verified** (future stages; required before the PR) |
| Scalability / operations / performance (NFR-005) | **Not Applicable** (client-only, O(n); no target: Not Found) |
| Auth / network / backend | **Not Applicable** |

### 13.7 Blockers and further proposed changes

- **Blockers: none.** No Critical or High findings. The only condition before Implementation Planning is the human's explicit approval of architecture v3 and of the transition to that stage.
- **Pending conditions that are not blockers for planning:** run `node --test tests/` after implementation (expected 31 tests: 15 existing + 16 new, **not yet executed**); execute M-1…M-10 at Verification; record R-1 in the Verification report and the PR summary, and do not claim NFR-001 / AC-5.2 as fully met.
- **Further proposed changes (for human approval; NOT applied; `architecture.md` is not modified):**

| # | Proposal | Related |
|---|---|---|
| P-12 (optional) | Do **not** create an architecture v4 for these alone. Fold into the implementation plan (or a minor v3.1, at the human's choice): (a) NT-16 applies the "no `display`" check to every rule whose right-most compound includes `.history-filter` or `#history-filter`, matches `display` case-insensitively, trims and comma-splits selectors, uses the regex `(^|;)` unescaped, and no `@media` rules are added for these classes (a mobile override must also sit top-level before `.hide`); (b) state that the reset to All occurs only after `transactionRepository.load()` and `calculateAvailableBalance` succeed; (c) record the DR-021 disposition (accept, or commit `activeFilter` after the build); (d) keep the NT-15 stub recording-only (no assertion inside it: `load()` wraps `getItem` in a try/catch, so a throw there would be reported as a load failure); (e) keep H-2 and NT-2 together; (f) optional wording fixes from DR-023. Test counts are unchanged by all of these (still 15 + 16 = 31). | DR-020, DR-021, DR-022, DR-023 |

If the human declines P-12, the design remains acceptable and DR-020…DR-023 stay as recorded implementation-plan notes.

- **Conditions that must still be met later (not blockers for planning):** record R-1 in the Verification report and the PR summary and do not claim NFR-001 / AC-5.2 as fully met; execute M-1…M-10 and record the results (Verification); run `node --test tests/` once implemented and expect 31 tests (15 existing + 16 new), not 29 or 30 (Implementation and Verification).
- **Unresolved questions:** none blocking. Pending human decisions: approve or reject architecture v3; accept or decline P-12.

### 13.8 Re-review status

- **Outcome:** architecture v3 applies P-9, P-10 and P-11 correctly and completely (9 of 9 sub-items), with no regression, no change to approved requirements or decisions, and no scope creep. R-1 and R-2 are preserved. Verified final counts: **15 existing + 16 new = 31 planned**, consistent throughout `architecture.md`; nothing executed. NT-13, NT-15 and NT-16 are sound against the actual harness and `styles.css` (one coverage gap in NT-16: DR-020). DR-001…DR-019 are Resolved, Accepted (DR-002, DR-003) or Deferred (DR-009, DR-014). Four new optional findings (DR-020 Low, DR-021 Info, DR-022 Low, DR-023 Info) are open.
- **Provenance note:** `design-review.md` was 47,530 bytes when this re-review started. It grew to 76,467 bytes while I was working, and the larger file already held a §13 that I did not write in this run. That text cited architecture v3 as 69,202 bytes, but the file on disk is 71,684 bytes. I replaced it with this §13, which rests only on checks I performed myself (file reads, text searches, and the CSS regex simulation described in §13.4). I kept two points from it that I confirmed against `script.js` and the architecture (DR-021, and the rule that the NT-15 stub only records values). I did not carry over its other simulation claims (CRLF and comment variants), because I did not re-run them. If the human wants that earlier text, it must be recovered from version history. My scratch files (`tmp_dr13_*`) were deleted after use and are not deliverables.
- **Recommendation:** Stage 3 can be considered complete once the human approves architecture v3. There are no blockers, and no further design iteration is needed. This is a recommendation only: nothing was executed, and the manual and runtime checks stay **Not Verified** until Implementation and Verification.
- **Document status:** Re-reviewed v3 — Awaiting Human Approval. Human approval of architecture v3, of P-12 and of the transition to Implementation Planning is **not** claimed and is not implied.
- **Next stage:** Implementation Planning, requires separate explicit approval.
