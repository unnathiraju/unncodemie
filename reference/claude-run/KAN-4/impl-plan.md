# KAN-4 Implementation Plan (Stage 4) — Filter transactions by type

Plan approval status: **Plan Approved by user** (message "approve"). Implementation batch and context choice are **not yet approved/recorded**; no implementation may start until both are. No code, tests or other files were changed while producing this plan.

## 1. Context
- Jira: KAN-4 "Filter transactions by type" | Branch: feature/KAN-4 | Target: main
- Sources: `AgentOutput/KAN-4/requirements.md` (approved), `AgentOutput/KAN-4/architecture.md` (approved, NOT edited), `AgentOutput/KAN-4/design-review.md` (findings DR-001..DR-010).
- Repository files verified for this plan: `index.html`, `styles.css`, `script.js`, `tests/app.test.cjs` (full reads). No README or other project docs exist besides `CLAUDE.md` (Glob: only `CLAUDE.md` plus `.claude/**` and `AgentOutput`).
- Test command: `node --test tests/` (baseline: 15 tests per requirements; not re-run in this stage, baseline result Not Verified).
- Protected paths (`.claude/agents|skills|rules|hooks`, `.claude/settings.json`) are not touched by any task.

### 1.1 Design Review Addendum (overrides architecture.md where they differ)
User accepted PD-1..PD-6 and DR-002 as recommended. architecture.md was deliberately not edited; where the two differ, this addendum wins.

| ID | Decision (source) | Overrides architecture.md |
|---|---|---|
| AD-1 (PD-1, DR-001) | `#filter-status` text depends on result: non-empty -> "Showing income transactions." / "Showing expense transactions."; empty -> the same string as the filter-specific empty message ("No income transactions found." / "No expense transactions found."). For All: "Showing all transactions." (wording of the All and non-empty strings is a plan choice, not from Jira; kept in the constant message map). | C9 text (always "Showing X") |
| AD-2 (PD-2, DR-003) | Dedicated `#filter-error` (`<p class="form-error hide" role="alert">`) inside the history card. If the change-handler render throws: restore previous `activeFilter` and previous `historyFilter.value`, show message in `#filter-error`, leave prior DOM intact. `#filter-error` cleared on next successful change. | D-5 / C4 ("existing form-error style") |
| AD-3 (PD-3, DR-004) | `autocomplete="off"` on `#history-filter`; at init set `historyFilter.value = "all"` and `activeFilter = "all"` (sync from the control) before the first render. | C3 (plain `let activeFilter = "all"`) |
| AD-4 (PD-4, DR-005) | `renderTransactions` never writes `#filter-status`. Only the change handler writes it. `historyFilter.disabled = false` in the `loadTransactions` success path beside `saveButton.disabled = false`; `renderLoadFailure` sets `historyFilter.disabled = true`, clears `#filter-status` text and hides `#filter-empty-state` and `#filter-error`. | C6 "drives ... status"; AS-2 placement ambiguity |
| AD-5 (PD-5, DR-006) | Change handler reads `historyFilter.value` (not `event.target`). Lookup via `Object.prototype.hasOwnProperty.call(FILTER_OPTIONS, key)`; unknown/inherited key (e.g. "constructor") falls back to "all". | D-4 (unspecified lookup) |
| AD-6 (PD-5, DR-008) | CSS: `#filter-empty-state` has no `display` rule (mirrors `#empty-state`, so `hidden` works); `#filter-status` uses a clip-based `.visually-hidden` and must NOT use `.hide`, `hidden` or `display:none`; add `select:disabled` styling for `.field select` (cursor not-allowed, opacity 0.6, matching `.submit:disabled`); control must fit under the 600px breakpoint. | C11 |
| AD-7 (PD-5, DR-009) | Add static `htmlSource` assertions (label, options, default, `role="status"`, `aria-live` retained on `#transaction-history`, select outside the form, `autocomplete="off"`). | Section 7 testing |
| AD-8 (PD-6, DR-007) | Module-level `lastBalanceInPaise`, set wherever `transactions` is committed (load success, submit success); the change handler reuses it and does NOT call `calculateAvailableBalance`. | Section 4 step 2 (recompute) |
| AD-9 (DR-002) | Keep the existing `aria-live` list region untouched (D-3). Manual screen-reader/Firefox check deferred to Stage 6 Verification; those results stay `Not Verified` until performed. | R-1 open -> deferred |
| AD-10 (DR-010) | "Transaction added." shown even if the item is filtered out: accepted, no change. | none |

Derived implementation notes (verified against code):
- `renderTransactions(nextTransactions, balanceInPaise)` keeps its signature; parameter documented as "all transactions". Must keep building the list before `replaceChildren` so a throw leaves prior DOM intact (script.js L388-394).
- `loadTransactions` renders before assigning `transactions`/`repositoryReady` (L424-426). Set `lastBalanceInPaise` with `transactions = loadedTransactions` only after render succeeds.
- Submit handler assigns `transactions = updatedTransactions` (L507) before render; set `lastBalanceInPaise = updatedBalance` at the same point so a failed refresh does not leave a stale cache.
- `form.reset()` in the real DOM does not touch the select because it is outside `<form id="transaction-form">`; the harness `reset()` only touches amount/note/type ids, so it also leaves `history-filter` alone.
- Harness `getElementById` returns `null` for unknown ids and `script.js` dereferences without guards, so new ids MUST be in the harness list in the same batch as the script change (R-2).
- Harness `FakeElement.classList` supports only `toggle` and has one listener per event name; `dispatch(name)` passes no `target` (hence AD-5). `hidden`/`disabled`/`value`/`textContent` are plain fields.

## 2. Task Breakdown

| Task ID | Priority | Task | Affected Files | Dependencies | Acceptance Criteria | Status |
|---|---|---|---|---|---|---|
| TASK-001 | P0 | Add filter markup: in `.history-card`, after `#retry-load` and before `#empty-state`, a `.field` block with `<label for="history-filter">Filter by type</label>` and `<select id="history-filter" autocomplete="off">` with options All (`all`, selected), Income (`income`), Expenses (`expenses`); `<p class="form-error hide" id="filter-error" role="alert">`; `<p id="filter-empty-state" hidden></p>`; `<p id="filter-status" class="visually-hidden" role="status"></p>`. Select is not inside `#transaction-form`; `#transaction-history` keeps `aria-live="polite"`; `#empty-state` copy unchanged. | `index.html` | None | (a) Exactly three options with labels All/Income/Expenses and values all/income/expenses, All selected (FR-001, FR-002, AC-001). (b) Programmatic label via `for`/`id` (NFR-001). (c) `autocomplete="off"` present (AD-3). (d) `#filter-status` has `role="status"` and no `hidden`/`hide` (AD-6). (e) `#empty-state` text and `#transaction-history[aria-live]` unchanged. (f) No inline script/handlers added. Verified by TASK-009 assertions. | Not Started |
| TASK-002 | P1 | Add CSS: `.visually-hidden` (clip-based), `#filter-empty-state` styled like `#empty-state` with no `display` rule (extend the existing `#empty-state` selector or duplicate its two declarations), `.field select:disabled` style, spacing for the filter `.field` above the list (`margin-bottom`), and a check that nothing overflows at the 600px breakpoint. Reuse `.field`, `.field select`, `.form-error`. | `styles.css` | TASK-001 | (a) No `display` declaration applies to `#filter-empty-state` or `#filter-status` (AD-6; grep-verifiable). (b) `.visually-hidden` uses clip/1px technique, not `display:none`/`visibility:hidden`. (c) `.field select:disabled` rule exists. (d) Control inherits existing `.field select` look (NFR-002). (e) No existing rule changed in behaviour. Visual 600px result is Not Verified until manual check. | Not Started |
| TASK-003 | P0 | Add filter constants and pure function: `FILTER_OPTIONS` (key -> stored type, `all` -> null; BR-001), a constant message map (empty message and "Showing" text per key, AD-1), and `filterTransactions(allTransactions, filterKey)` returning a new array, preserving order, never mutating, own-property lookup with fallback to All (AD-5). Place after `TRANSACTION_TYPES`. Type strings defined once in the map (R-5 accepted). | `script.js` | None | (a) Income -> only "Money Received"; Expenses -> only "Expense"; All -> all items (FR-003..005, BR-001, BR-002). (b) Returns a new array; input unchanged; order preserved (A-7). (c) Keys "constructor", "__proto__", "", `undefined`, "toString" return the All result (AD-5). (d) No `innerHTML`; messages are static strings (NFR-003). (e) No change to `TRANSACTION_TYPES`, `calculateAvailableBalance`, repository or storage schema (BR-003). | Not Started |
| TASK-004 | P0 | Wire render: look up new elements (`historyFilter`, `filterEmptyState`, `filterError`, `filterStatus`); add `let activeFilter = "all"` and `let lastBalanceInPaise`; modify `renderTransactions` to filter internally via `filterTransactions(nextTransactions, activeFilter)`, build the list from the filtered array, set `emptyState.hidden = nextTransactions.length !== 0` (full list), set `filterEmptyState.hidden` true unless full list non-empty and filtered list empty, and set its text from the message map; balance still from the passed value (BR-004). `renderTransactions` must NOT touch `#filter-status` (AD-4). Document the parameter as "all transactions" (R-3). | `script.js` | TASK-001, TASK-003 | (a) Empty-state precedence table from architecture section 3 holds for the render states: full empty -> `#empty-state` shown, `#filter-empty-state` hidden (FR-007, E-1); non-empty + 0 matches -> `#filter-empty-state` shown with "No income transactions found."/"No expense transactions found.", `#empty-state` hidden (FR-006, AC-004, E-2); otherwise both hidden. (b) Balance text unchanged by filter (BR-004). (c) List built before `replaceChildren` (prior DOM intact on throw). (d) `#filter-status` untouched by render (AD-4). (e) Notes still via `createTransactionElement` `textContent` (E-7, NFR-003). | Not Started |
| TASK-005 | P0 | Wire state/lifecycle: (1) init: `historyFilter.value = "all"; activeFilter = "all"` before first `loadTransactions()` (AD-3). (2) `lastBalanceInPaise` set in `loadTransactions` (with `transactions = loadedTransactions`, after render) and in the submit handler (at `transactions = updatedTransactions`) (AD-8). (3) `loadTransactions` success: `historyFilter.disabled = false` next to `saveButton.disabled = false`, hide `#filter-error`. (4) `renderLoadFailure`: `historyFilter.disabled = true`, `filterEmptyState.hidden = true`, clear `filterStatus.textContent`, hide/clear `#filter-error` (AD-4). (5) Change handler on `historyFilter` (guarded `if (historyFilter)` like other listeners): ignore if `!repositoryReady`; read `historyFilter.value`; resolve key via own-property check (unknown -> "all" and reset `historyFilter.value`); save previous key; set `activeFilter`; `renderTransactions(transactions, lastBalanceInPaise)` in try/catch; on success write `filterStatus.textContent` per AD-1 (distinct text on every change, including empty->empty) and clear `#filter-error`; on failure restore previous `activeFilter` and `historyFilter.value`, show message in `#filter-error` (AD-2). No repository/storage call in the handler. | `script.js` | TASK-004 | (a) Selecting Income/Expenses/All updates list immediately, no reload, no storage read/write (FR-008, BR-003). (b) Away-and-back to All equals full list, no duplicates/losses (AC-003, E-5). (c) Submit while a filter is active keeps filter; non-matching item not shown; balance includes it (FR-009, E-4). (d) Status text: non-empty -> "Showing ...", empty -> empty message (AD-1, NFR-001, E-8); status not written by load or add (AS-3, AD-4). (e) Render throw in handler -> `activeFilter` and select value rolled back, `#filter-error` shown, DOM unchanged (AD-2). (f) Load failure: select disabled, status cleared, `#filter-empty-state` hidden; successful retry re-enables select and renders by current `activeFilter` (E-3). (g) Handler does not call `calculateAvailableBalance` (AD-8). (h) No filter persistence written to storage (NFR-006). | Not Started |
| TASK-006 | P0 | Update test harness in `createApp`: add ids `history-filter`, `filter-empty-state`, `filter-status`, `filter-error` to the `ids` list; set `elements["history-filter"].value = "all"`; add `filterTransactions` to the `__appTest` export list; add small test helpers (e.g. seed storage with mixed transactions, select a filter via `value` + `dispatch("change")`). Must land in the same batch as TASK-004/005 or every existing test fails at load. | `tests/app.test.cjs` | TASK-003 | (a) All 15 existing tests still pass unchanged in assertions. (b) `__appTest.filterTransactions` is callable. (c) Four new ids present in the harness list. No change to existing assertions' meaning. | Not Started |
| TASK-007 | P0 | Unit tests for `filterTransactions`: Income / Expenses / All on mixed data; union of Income+Expenses equals All and sets are disjoint (BR-002); order preserved; input array and elements not mutated (deep-equal snapshot); unknown/inherited keys ("constructor", "toString", "__proto__", "", undefined) fall back to All; empty input -> empty output. | `tests/app.test.cjs` | TASK-003, TASK-006 | Tests pass via `node --test tests/`; each asserts as listed; they fail if the type mapping is swapped (mutation sanity: swapping map values must fail a test). | Not Started |
| TASK-008 | P0 | Integration tests (harness): (1) default load: select value "all", all transactions shown (FR-002); (2) mixed data: Income shows only Money Received, Expenses only Expense (FR-003/004, AC-002); (3) away-and-back to All equals original list (AC-003, E-5); (4) empty store: `#empty-state` shown, `#filter-empty-state` hidden under every filter, select enabled (E-1, AS-1, FR-007); (5) only expenses + Income -> `#filter-empty-state` "No income transactions found." and `#empty-state` hidden; reverse -> "No expense transactions found." (AC-004, E-2); (6) balance text identical across all switches (BR-004); (7) storage value identical (string equality) before/after filter changes (FR-008, BR-003); (8) add non-matching item under active filter: filter stays, item hidden, balance updated, storage grew by one, `#filter-status` not written by add (FR-009, E-4, AS-3); add matching item shown; (9) markup-like note rendered as text under every filter, no `img` tag (E-7, NFR-003); (10) legacy-migrated expense (seed `expenses` key) appears under Expenses only (E-6); (11) `#filter-status` text per AD-1 and changes on each change including empty->empty (e.g. Income then Expenses both empty -> different strings) (E-8); (12) load failure: select disabled, status cleared, `#filter-empty-state` hidden, `#empty-state` hidden; after fixing storage and `retry-load` click: select enabled and list rendered per the pre-failure `activeFilter` (E-3, AD-4); (13) change event while `!repositoryReady` is ignored (list stays empty); (14) unknown select value falls back to All and select value reset; (15) render failure in handler (e.g. force `createTransactionElement` path to throw via a stored item that makes `formatINR`/date throw is not possible post-validation, so inject by temporarily replacing `document.createElement` in the harness context to throw) rolls back `activeFilter` and select value and shows `#filter-error` (AD-2, DR-003); (16) handler issues no balance recompute (assert via cached balance: change filter after seeding and compare text only, accepted as indirect evidence). | `tests/app.test.cjs` | TASK-004, TASK-005, TASK-006 | All listed scenarios implemented as separate or grouped `test("integration: ...")` blocks and pass; each requirement/edge case in Section 6 has at least one asserting test. Item 15 may be marked `Not Verified` with reason if a deterministic throw cannot be injected without editing production code (decision at implementation, reported in Stage 5 artifact). | Not Started |
| TASK-009 | P1 | Static HTML assertions on `htmlSource`: ids `history-filter`, `filter-empty-state`, `filter-status`, `filter-error` present (extend the id list test at L173-192); `<label for="history-filter">`; three `<option value=...>` with labels All/Income/Expenses and `selected` default; `autocomplete="off"` on the select; `role="status"` on `#filter-status` and no `hidden`/`hide` on it; `role="alert"` on `#filter-error`; `aria-live="polite"` still on `#transaction-history`; select located outside `<form ... id="transaction-form">...</form>` (compare indices); `#empty-state` copy unchanged. Optionally assert from `styles.css` that no `display` rule targets `#filter-empty-state`/`#filter-status` (read file with `fs`). | `tests/app.test.cjs` | TASK-001, TASK-002, TASK-006 | Tests pass; fail if label, options, default, `autocomplete`, `role` attributes or select placement regress (AD-7, DR-009, NFR-001, AC-001). | Not Started |
| TASK-010 | P0 | Run full suite `node --test tests/`; record exact command, exit code, pass/fail counts in the Stage 5 artifact; inspect `git status`/`git diff` to confirm only `index.html`, `styles.css`, `script.js`, `tests/app.test.cjs` changed, no `.claude/` change, no secrets, no new dependencies/files. | none (verification only) | TASK-007, TASK-008, TASK-009 | Exit code 0; all original 15 tests plus new tests pass; diff scope matches this plan (NFR-004). Failures are recorded, not hidden. | Not Started |
| TASK-011 | P2 | Documentation: confirm no README exists (verified: none); optionally add a one-line mention of the history filter to `CLAUDE.md`? Not required by any requirement and CLAUDE.md describes workflow/commands, not features. Default decision: no documentation change (record `Not Applicable` with this evidence). Stage 5 artifact must list the manual checklist (below) and the DR-010 note for the PR changelog. | none by default | TASK-010 | Stage 5 artifact states documentation Not Applicable with evidence; manual checklist handed to Stage 6. | Not Started |

### 2.1 Manual checklist handed to Stage 6 (not executable in `node --test`; all `Not Verified` until performed)
- Screen reader (e.g. NVDA/VoiceOver): changing the filter announces the status text; empty-match case announces the empty message; assess double announcement from the polite list region (AD-9/DR-002). If noisy, any change to the list region needs separate approval.
- Firefox reload/back-navigation: select shows All and list shows All (AD-3, DR-004).
- 600px viewport: filter control fits, no overflow; focus ring visible; disabled style visible on load failure (AD-6).
- `#filter-status` is actually visually hidden but announced; `#filter-empty-state` hidden by default in the browser.

## 3. Dependency Order
1. TASK-001 (HTML)
2. TASK-003 (pure function and constants; independent of HTML, can run in parallel with TASK-001)
3. TASK-002 (CSS, after markup)
4. TASK-004 (render wiring)
5. TASK-005 (state/lifecycle/handler)
6. TASK-006 (harness; may be authored any time after TASK-003 but must be merged together with TASK-004/005)
7. TASK-007 (unit tests)
8. TASK-008 (integration tests)
9. TASK-009 (static assertions)
10. TASK-010 (full run and diff inspection)
11. TASK-011 (documentation decision/handoff)

## 4. Blocked Tasks
None. Stage 5 start is gated only by explicit user approval of this plan, of the exact batch, and by the recorded context choice (keep current vs fresh context) per `sdlc-workflow.md`. Those are workflow approvals, not task blockers.

Prior `design-review.md` blockers: none. DR-002 (manual SR check) is deferred to Stage 6, not a blocker. Open question Q-B (is a manual screen-reader/Firefox check available at Verification?) is Not Found; if unavailable, those Stage 6 items are recorded `Not Verified`, not passed.

### 4.1 Suggested batching for implementation approval
Because tests fail at load when new ids are missing, production and harness changes cannot be split into independently green batches in the other order. Suggested batches (each requires its own explicit approval):

| Batch | Tasks | Rationale | Exit check |
|---|---|---|---|
| B1: Markup, styles, pure function, harness | TASK-001, TASK-002, TASK-003, TASK-006, TASK-007 (unit tests), TASK-009 | No behaviour change to render yet; `filterTransactions` plus markup and static tests are independently verifiable; harness ids added now (harmless before script reads them). | `node --test tests/` exit 0: 15 original + unit + static tests green |
| B2: Render and lifecycle wiring with integration tests | TASK-004, TASK-005, TASK-008, TASK-010, TASK-011 | Behavioural core; render, handler, failure/retry and tests must land together. | `node --test tests/` exit 0; diff scope check; Stage 5 artifact with evidence |

Alternative: a single batch of all tasks (small codebase, about four files). Choice is the user's.
Note for B1: TASK-006 harness ids exist before `script.js` reads them (safe). In B1, the HTML id-list test in TASK-009 will pass only after TASK-001; TASK-009 CSS assertions require TASK-002 in the same batch.

## 5. Testing Strategy
- Unit (pure): `filterTransactions` (TASK-007).
- Integration (fake DOM through `createApp`): TASK-008 scenarios, driven with `elements["history-filter"].value = ...; dispatch("change")`.
- Static source assertions: HTML structure/ARIA/placement and CSS constraints (TASK-009).
- Edge cases covered: E-1..E-8 (see Section 6), unknown filter key, inherited-property key, disabled/ignored change on load failure, rollback on render error, status text on empty->empty.
- Regression: all 15 existing tests must pass unchanged in meaning.
- Not testable in `node --test` (stay `Not Verified` until manual Stage 6): real screen-reader output, 600px layout, focus ring, browser form-state restoration, cross-browser behaviour, performance at scale (NFR-005 has no target).

## 6. Requirement Traceability

| Requirement / rule | Tasks | Primary tests |
|---|---|---|
| FR-001 (three options) / AC-001 | TASK-001, TASK-003 | TASK-009, TASK-008 (1) |
| FR-002 (default All) | TASK-001, TASK-005 (init sync) | TASK-008 (1), TASK-009 |
| FR-003 Income, FR-004 Expenses / AC-002 | TASK-003, TASK-004 | TASK-007, TASK-008 (2) |
| FR-005 All / AC-003 | TASK-003, TASK-004, TASK-005 | TASK-007, TASK-008 (3) |
| FR-006 filter empty message / AC-004 | TASK-001, TASK-003, TASK-004 | TASK-008 (5) |
| FR-007 distinct from "No transactions yet" | TASK-004 | TASK-008 (4), (5) |
| FR-008 immediate, no data change | TASK-005 | TASK-008 (3), (7) |
| FR-009 filter kept on add | TASK-004, TASK-005 | TASK-008 (8) |
| NFR-001 accessibility, E-8 | TASK-001, TASK-002, TASK-005 (AD-1, AD-6) | TASK-008 (11), TASK-009; manual in Stage 6 |
| NFR-002 consistency / 600px | TASK-001, TASK-002 | TASK-009 (partial); manual in Stage 6 |
| NFR-003 security / E-7 | TASK-003, TASK-004 | TASK-008 (9), TASK-009 |
| NFR-004 testability, no deps | TASK-003, TASK-006..010 | TASK-010 diff check |
| NFR-005 performance (no target) | n/a | Not Specified; not tested |
| NFR-006 not persisted | TASK-005 (init sync, no storage write) | TASK-008 (7), (1) |
| BR-001 mapping | TASK-003 | TASK-007 |
| BR-002 disjoint/union | TASK-003 | TASK-007 |
| BR-003 view-only | TASK-005 | TASK-008 (7) |
| BR-004 balance over all | TASK-004, TASK-005 (AD-8) | TASK-008 (6), (8) |
| E-1 empty store | TASK-004 | TASK-008 (4) |
| E-2 no matches | TASK-004 | TASK-008 (5) |
| E-3 load failure/retry | TASK-005 | TASK-008 (12) |
| E-4 non-matching add | TASK-005 | TASK-008 (8) |
| E-5 repeated switching | TASK-004, TASK-005 | TASK-008 (3) |
| E-6 legacy migrated | TASK-003 | TASK-008 (10) |
| E-7 markup notes | TASK-004 | TASK-008 (9) |
| E-8 announce even if unchanged visibility | TASK-005 (AD-1) | TASK-008 (11); manual |
| Design review addendum AD-1..AD-8 | TASK-001..005, 009 | as above |
| AD-9 / DR-002 SR check | TASK-011 handoff | Stage 6 manual |

Architecture components: C1 TASK-001; C2/C5 TASK-003; C3/C4 TASK-005; C6/C7/C8 TASK-004; C9 TASK-001/005; C10 unchanged (verified by TASK-010 diff); C11 TASK-002; tests/section 7 TASK-006..009.

## 7. Risks and Assumptions
| ID | Risk / assumption | Status / mitigation |
|---|---|---|
| PR-1 | Harness ids missing at script load break all tests (R-2) | Mitigated by batching TASK-006 with script changes; verified: harness `getElementById` returns null and script dereferences |
| PR-2 | Double/noisy screen-reader announcement (R-1, DR-002) | Accepted/deferred to Stage 6; result Not Verified until checked |
| PR-3 | Rollback test (TASK-008 item 15) may need an injected throw; stored data is validated so no natural throw exists | Inject via harness `document.createElement` override; if infeasible, mark `Not Verified` with reason |
| PR-4 | Double filtering if a future caller passes a pre-filtered list (R-3) | Accepted; code comment |
| PR-5 | Type strings duplicated across `TRANSACTION_TYPES`, balance function and `FILTER_OPTIONS` (R-5) | Accepted; no balance refactor |
| PR-6 | Status wording for All and non-empty ("Showing all transactions.") is a plan choice not specified by Jira/architecture | Assumption; user may adjust at plan approval |
| PR-7 | `lastBalanceInPaise` could go stale if a future path mutates `transactions` without updating it | Set at the only two commit points; documented in code comment; covered by add-then-filter test |
| PR-8 | Cross-browser form restoration, 600px layout, focus ring unverifiable here (DR-004, R-4) | Not Verified; manual checklist in 2.1 |
| PR-9 | Baseline `node --test tests/` result not run in this stage | Not Verified; run first in Stage 5 |
| A-1 | Assumption: user will accept batching in Section 4.1 or choose a single batch | Awaiting user |
| Q-B | Manual SR/Firefox availability at Stage 6 | Not Found / unresolved; not a blocker |

Unresolved decisions needing user approval before implementation: plan approval; batch choice (B1 then B2, or one batch); context choice (keep current vs fresh); confirmation of the status wording in PR-6.

## 8. Approval and Readiness
- Plan status: **Plan approved by user.** Still awaiting explicit approval of the exact implementation task/batch and the context choice (keep current or fresh), as required by `sdlc-workflow.md`.
- Blockers: none.
- No implementation, commit, push or PR has been performed. architecture.md and design-review.md were not modified.
- Next stage on approval: Stage 5 Implementation (named batch only).
