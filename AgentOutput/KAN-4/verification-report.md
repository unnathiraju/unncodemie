# Verification Report: KAN-4 "Filter transactions by type"

| Field | Value |
|---|---|
| Jira key / title | KAN-4 / Filter transactions by type |
| Stage | 7 - Verification |
| Document status | **Draft - Awaiting Human Approval** |
| Approval | **Not Approved** (approval to begin Stage 8 is not implied by this report) |
| Repository | GitHub `unnathiraju/unncodemie` |
| Base (`main`) | `521fc3f53107d26394461d9ec63ea4efaf1aaddf` (re-read by GET ref at verification time: unchanged) |
| Head (`feature/KAN-4`) | `bb8222f97f1b937e8c141a38f7f0f1608a7477d6` (re-read by GET ref at verification time: unchanged) |
| Branch diff | 4 commits, 4 files: `index.html` (1d50eda, blob 9124ee26, +8/-0), `styles.css` (bab3b26, blob 99d01470, +10/-0), `script.js` (90d6115, blob b259bc18, +80/-8), `tests/app.test.cjs` (bb8222f, blob 61ae0b40, +544/-1). Compare status `ahead`, ahead_by 4, behind_by 0, merge base = main. |
| Verifier mode | Verification and reporting only. Read-only GitHub GET calls and workspace reads. **No repository write, no commit, no push, no PR, no production-code or test change. The verifier executed no test, no `node --check` and no linter** (see section 3). |
| Artifact | `AgentOutput/KAN-4/verification-report.md` (workspace artifact; not part of the branch diff) |

## 0. Evidence sources and read coverage

| Source | How read | Coverage |
|---|---|---|
| `requirements.md` (13,324 B) | workspace read | In full |
| `architecture.md` v3 with T-016 wording edits applied in the workspace (72,307 B) | workspace read | **In full** (sections 1-14 incl. 3 E1..E19, 4.1-4.5, 5, 6, 7, 8, 9, 10 H-1..H-7 and NT-1..NT-16, 10.1 M-1..M-10, 11-14). No passage was unreadable. |
| `impl-plan.md` (51,751 B) | workspace read | **In full** (T-001..T-019, sections 1.3 V-1..V-12, 1.4 P-12, 3, 4, 5, 6, 7 OD-1..OD-7, 8). No passage was unreadable. |
| `design-review.md` (80,560 B) | workspace read | In full (sections 1-13) |
| `code-review.md` (28,020 B) | workspace read | In full |
| `implementation-notes.md` (28,684 B) | workspace read | In full |
| `workflow-session.json` (16,952 B) | workspace read, **read-only** (not modified), used only to confirm recorded human decisions (OD-1..OD-6, T-016, CR dispositions, test-run record) | In full |
| `t016/t016.diff` (3,262 B) | workspace read | In full (used to confirm the four T-016 wording edits) |
| GitHub compare `main...feature/KAN-4` | GET | All 4 files, all patches |
| `index.html`, `styles.css`, `script.js`, `CLAUDE.md`, `.gitignore`, `.github/workflows/doc-sync.yml` at `bb8222f` | GET contents, ref `bb8222f` | Each read in full |
| `tests/app.test.cjs` at `bb8222f` | Compare patch (all 7 hunks) read in full via GET; **full file read from the workspace copy `batch-c/app.test.cjs`**. A GET of the `tests/` directory at `bb8222f` returns blob `61ae0b40e6d37b113f1e388c2e23bb2aeaa0bc26`, 38,451 bytes, identical to that workspace copy (implementation-notes and code-review record the same SHA). The verifier did not fetch the test file through the contents API. | In full |
| Workspace copies `batch-a/*`, `batch-b/script.js` | grep only (same size and recorded blob SHA as the head files); used for line-number lookups, cross-checked against the full head files read via GET | Partial (grep) |
| Recursive tree at `bb8222f`; Actions runs and the head run's jobs; labels; PRs for the branch; branch refs | GET | Complete responses |
| `GET branches/main/protection` | GET | **HTTP 403** (token cannot read branch protection): branch-protection rules are **Not Verified**. |

Line numbers below refer to the files at `bb8222f` (`script.js` and `index.html` and `styles.css` from the head files; test line numbers from the file whose blob equals the head blob).

---

## 1. Verification Summary

**Scope:** the 4-file diff of `feature/KAN-4` at `bb8222f` against `main`, checked against the approved requirements (FR-001..FR-012, NFR-001..NFR-005, BR-001..BR-006, AC-1..AC-4 and derived AC-1.1..AC-5.2), the approved architecture v3 (AD-1..AD-7, sections 4.1-4.5, 5, 8, 9, 10) and the approved implementation plan (T-001..T-019, P-12 items, OD decisions).

**Result (no check Failed; nothing applicable is Blocked; manual checks are outstanding):**

| Area | Result |
|---|---|
| Plan conformance, tasks T-001..T-019 | 15 Passed (T-001..T-015; the test-run part of T-015 is **user-reported**); T-016 **Passed in the workspace, commit Deferred-by-decision**; T-017 **Passed on user-reported evidence only** (verifier did not re-run); T-018 **Not Verified** (manual checks outstanding); T-019 **partially done** (R-1 documented in this report; PR-summary part belongs to Stage 8) |
| Plan conformance, architecture elements | AD-1..AD-7, sections 4.1-4.5, 5 rows, 8, 9, H-1..H-7 and NT-1..NT-16 all conform. Deviations DV-1..DV-15 (section 8.4): accepted-by-human DV-1 (`getTransactionFilter` helper), DV-3 (explicit `selected`) and the OD-4 part of DV-7; Deferred-by-decision DV-13 (T-016 and `AgentOutput` artifacts not committed); DV-15 is as planned; all others benign. **No deviation needs a new decision.** |
| Requirements (43 items: 12 FR, 5 NFR, 6 BR, 4 AC, 16 derived AC) | **34 Passed**; **6 Passed on automated evidence with a browser check outstanding** (FR-007, FR-012, BR-005, BR-006, AC-1.3, AC-5.1; M-7 / M-8); **2 partially met** (NFR-001, AC-5.2: accepted risk R-1 plus outstanding manual checks); **1 Not Found / Not Applicable** (NFR-005); 0 Failed |
| Automated tests | **User-reported** (outside CodeMie, fresh clone at `bb8222f`, not executed by the verifier): `node --check tests/app.test.cjs` OK, `node --check script.js` OK, `node --test tests/app.test.cjs` tests 31, pass 31, fail 0 (15 existing + 16 new, none skipped). A static count by the verifier of the head test file also gives 31 `test(` calls and no `skip`, `only` or `todo`. |
| Static scope, security, dependency checks | Passed |
| Documentation generator checks | Not Applicable (no generator, no generated output) |
| CI | **Not Verified** (the only workflow, Documentation sync, runs no tests) |
| Manual checks M-1..M-10 (browser, keyboard, screen reader), including M-7 and M-8 | **Not Verified, outstanding.** Requires the human's decision whether Verification may complete without them (VR-001). |

**Verdict in one line:** Verified for the automated and static scope, with **no Failed and no verifier-determined Blocked check**; the manual checks are **Not Verified** and need an explicit human decision before Stage 8 (section 14).

---

## 2. Environment

| Item | Detail |
|---|---|
| Tools available to the verifier | GitHub REST client (GET used only), workspace file tools (read, write for this report only), a Python-only script runner (subprocess and other process modules are blocked, the repository is not materialised in it) |
| Terminal / `node` | **Not available to the verifier.** No `node --check`, no `node --test`, no lint was run or attempted. |
| Repository clone | None. Diff evidence is the GitHub compare API plus full-file GETs. A local `git status` is **Not Found**. |
| Application | Static site (`index.html`, `script.js`, `styles.css`), no build step. Tests in `tests/app.test.cjs` use Node built-ins only (`node:assert/strict`, `fs`, `path`, `node:test`, `vm`) with a hand-written fake DOM. |
| Manifests | None in the tree at `bb8222f` (no `package.json`, lockfile, `scripts/`, README, CHANGELOG, `docs/`). |
| Test command | `node --test tests/app.test.cjs`. (`node --test tests/` fails on Node 24 with `MODULE_NOT_FOUND`, per the user; CLAUDE.md and NFR-003 still cite the directory form, CR-009.) |
| Browser / screen reader | None available to the verifier; no tester or environment named in the requirements (**Not Found**, plan blocker B-3). |
| Linters, type checkers, static analysers | None configured in the repository (CLAUDE.md and tree: **Not Found**). Not Applicable. |

---

## 3. Commands Executed

### 3.1 By the verifier (all read-only)

No test, syntax check or linter was executed by the verifier. Exit codes are not applicable to API reads; each call returned a complete response unless stated.

| # | Call / action | Purpose | Result |
|---|---|---|---|
| 1 | GET `compare/main...feature/KAN-4` | Diff scope | status `ahead`, ahead_by 4, behind_by 0, 4 commits, 4 files, +642/-9 in total |
| 2 | GET `contents/{index.html, styles.css, script.js, CLAUDE.md, .gitignore, .github/workflows/doc-sync.yml}?ref=bb8222f` | Full head sources | Blob SHAs: index.html 9124ee26, styles.css 99d01470, script.js b259bc18, CLAUDE.md 52abd56e, .gitignore 4c5f2067, doc-sync.yml bd263430 |
| 3 | GET `contents/tests?ref=bb8222f` | Confirm test blob | `app.test.cjs` blob 61ae0b40, 38,451 B |
| 4 | GET `git/trees/bb8222f?recursive=1` | Manifest and scope check | `truncated: false`; no manifest; `reference/claude-run/KAN-4/*` and `.vscode/settings.json` exist but are not in the diff; no `AgentOutput/` path |
| 5 | GET `git/ref/heads/feature/KAN-4`, `git/ref/heads/main` | Confirm SHAs | bb8222f and 521fc3f |
| 6 | GET `actions/runs?branch=feature/KAN-4`, GET `actions/runs/48307321520/jobs` | CI evidence | 5 "Documentation sync" runs, all `success`; head run 48307321520 on bb8222f: step "Check generated documentation" `skipped`, step "Skip documentation check when no generator exists" `success`; no test job |
| 7 | GET `labels`, GET `pulls?head=unnathiraju:feature/KAN-4&state=all` | Stage 8 prerequisites | 10 default labels, **no `ai-generated`**; no PR exists for the branch |
| 8 | GET `branches/main/protection` | Branch-protection policy | **HTTP 403**; Not Verified |
| 9 | Workspace reads and greps (section 0) | Plan, requirements and review artifacts; line lookups | Complete |
| 10 | Static greps on the workspace copy of the head test file and script | `test(` count (31), `skip`/`only`/`todo` (none), `innerHTML`/`eval`/`HTML` in `script.js` (none), use of unsupported fake-DOM APIs (`querySelector`, `classList.add/remove/contains`, `dataset`, `event.target` use; none; one comment mentions `event.target`) | As stated |

### 3.2 Reported by the user (outside CodeMie; **not executed by the verifier**)

Label: **user-reported run outside CodeMie; not executed by the verifier.** Recorded in `implementation-notes.md` and `workflow-session.json` (`testRuns[0]`); environment "a fresh clone" at `bb8222f97f1b937e8c141a38f7f0f1608a7477d6`, run by the user's assistant.

| Command | Reported result |
|---|---|
| `node --check tests/app.test.cjs` | OK |
| `node --check script.js` | OK |
| `node --test tests/app.test.cjs` | tests 31, pass 31, fail 0 (15 existing + 16 new, none skipped) |

Limits stated by the user: fake-DOM unit and integration tests only; browser behaviour and the manual checks are not covered. Raw console output was not supplied to the verifier (VR-002).

## 4. Unit Test Results

Evidence type: **user-reported pass (31 of 31), plus verifier static reading of the head test file**. The verifier did not execute any test.

Static facts established by the verifier from the head test file (blob 61ae0b40): 31 top-level `test(` calls (15 existing at lines 237, 268, 280, 314, 326, 339, 369, 383, 409, 422, 451, 466, 487, 498, 516; 16 new at lines 536, 557, 632, 652, 672, 710, 739, 759, 779, 809, 841, 863, 876, 910, 923, 973); no `skip`, `only` or `todo` anywhere; no use of unsupported fake-DOM APIs (`querySelector`, `classList.add/remove/contains`, `dataset`, `options`; `event.target` appears only in a comment at line 220); no `assert` inside the NT-15 `getItem` stub (lines 938-957). The diff changes existing tests only by the two id lines in test 1 (lines 255-256) and the comma on `transactionRepository` (line 169); tests 2..15 are untouched (compare patch: hunks at old lines 10, 129, 136, 158, 169, 188 and the append at 460).

| Test | Kind | Line | Result (user-reported run) | Covers |
|---|---|---|---|---|
| Existing 1 (index.html ids; now incl. the two new ids) | static/integration | 237 | pass | NFR-003 (ids), AC-1 ids |
| Existing 2..7 (amount, balance, dates, validation, legacy migration x2) | unit | 268-369 | pass | unchanged behaviour (NFR-003) |
| NT-1 `filterTransactions` all/income/expenses, order, no mutation, unknown keys | unit | 536 | pass | FR-002/003/004/011, BR-001/002, AC-2.1-2.3, AC-3.1 |
| NT-14 typed filters map to `TRANSACTION_TYPES` | unit | 910 | pass | BR-001, FR-002 (DR-011) |
| NT-2 markup (label, 3 options, `selected`, autocomplete off, class tokens, position, outside form) | static | 557 | pass | FR-001, AC-1.1-1.3, AC-1.2, NFR-001 (label), DR-007 attribute, DR-018 |
| NT-16 CSS order and no `display` on history-filter | static | 973 | pass | NFR-003, FR-012, AC-5.1, BR-006 (source order only; DR-008, DR-019, DR-020) |

Unit-level gaps: none that are applicable. Not covered by any automated test (by design, see sections 10 and 11): null-guard paths (CR-001), a forced build-step throw in `renderHistory` (static only), computed CSS, real events and announcements.

## 5. Integration Test Results

Evidence type as in section 4 (user-reported pass; verifier static reading).

| Test | Line | Result (user-reported) | Covers | Strength check by the verifier (static) |
|---|---|---|---|---|
| Existing 8..15 (empty app/save, invalid submission, reload, markup-like notes, failed save, corrupt storage, read-failure retry, unsafe legacy) | 383-516 | pass | existing behaviour (NFR-003, NFR-004) | untouched by the diff |
| NT-3 mixed load, filter, All restores, envelope unchanged | 632 | pass | AC-2, AC-3, AC-2.4, FR-010 | asserts rows (type and amount) per filter |
| NT-4 balance identical (`₹166.66`) under all filters, also with filtered-empty | 652 | pass | FR-008, BR-003, AC-2.5 | expected 100 + 100 - 25 + 5 - 12.34 - 1 = 166.66 (verifier arithmetic agrees) |
| NT-5 add while Income selected (non-match hidden, match appended, balance 159.16 / 179.16) | 672 | pass | FR-009, AC-2.6, AC-2.3 | expected balances agree with the verifier's arithmetic; the select-value assertion is tautological in the fake (CR-004), real protection is NT-2 (outside form) |
| NT-6 filtered-empty messages incl. zero stored, no rows, `#empty-state` hidden | 710 | pass | FR-005/006, AC-4.1, 4.2, 4.4, BR-004 | verbatim wording asserted |
| NT-7 zero stored + All shows "No transactions yet" state, then Income and back | 739 | pass | AC-4.3, FR-006 | asserts `hidden` transitions |
| NT-8 filtered-empty is a `<p>` with `filter-empty`, no children, inside the `aria-live="polite"` div (markup check) | 759 | pass | NFR-001, NFR-004, AC-5.2 (partial) | |
| NT-9 hide on failure, show at All after retry | 779 | pass | FR-012, AC-5.1, FR-007, BR-006 | non-trivial: fake wrapper starts with `hide` (H-2) |
| NT-10 not persisted; zero `setItem` calls on filter changes | 809 | pass | FR-007, BR-005, AC-1.3, FR-010 | |
| NT-11 unrecognised values (`bogus`, `__proto__`, `constructor`, empty) normalise to All | 841 | pass | architecture 4.4 / 9 defensive behaviour | |
| NT-12 control visible with zero stored records (also empty storage) | 863 | pass | BR-006, D-011, FR-012 | non-trivial (H-2) |
| NT-13 change while not ready ignored and select resynced; failed load does not reset filter | 876 | pass | 4.4 `!repositoryReady` half, FR-012, FR-007, OD-4 | compares to `before`; fails if guard missing |
| NT-15 change during `isLoading` (re-entrancy), then reset to All | 923 | pass | 4.4 `isLoading` half, FR-007, FR-008, AD-6, AD-7, P-12 items 2 and 4 | recording-only stub; stub-fired assertion; would fail if the reset sat before `load()` |

**Integration environment blockers:** no browser or screen-reader integration was possible for the verifier (section 11, manual checks). The fake-DOM tests do not apply CSS, do not fire real events and do not announce.

## 6. Documentation Quality Checks

| Check | Verdict | Evidence |
|---|---|---|
| Does the repository have a documentation generator and generated output? | **Not Applicable** | The recursive tree at `bb8222f` has no `scripts/` directory (no `scripts/doc_sync.py`, no `scripts/doc_sync/__main__.py`), no README, no ARCHITECTURE file, no CHANGELOG and no `docs/`. The only workflow, `.github/workflows/doc-sync.yml`, runs `python -m scripts.doc_sync --check` only if one of those two paths exists, otherwise echoes that documentation checks are not applicable. |
| Source accuracy of generated sections | **Not Applicable** | No generated section exists. |
| Preservation of manual sections | **Not Applicable** | No generator, so no generated/manual boundary. |
| Deterministic output (generate twice, compare) | **Not Applicable** | No generation step. |
| Header / ordering / Markdown formatting rules | **Not Applicable** | No requirement or repository convention for generated documents. |
| `doc-sync.yml` run on the branch | **Informational only** | 5 runs on `feature/KAN-4`, all `success`; head run `48307321520` on `bb8222f`: step "Check generated documentation" `skipped`, step "Skip documentation check when no generator exists" `success`. This is **not** evidence that tests pass or that documentation is current (CR-011). |
| Stale workflow configuration | **Noted, not a failure** | `doc-sync.yml` references a generator that does not exist; it skips safely. No change proposed in this ticket. |
| Changelog | **Not Found** | No CHANGELOG file; the PR changelog belongs in `pr-summary.md` (plan V-12, T-019). |
| Workflow artifacts in `AgentOutput/KAN-4/` (not generated documentation) | **Checked for consistency** | `t016/t016.diff` changes exactly E12, E14, E18 and the section 8 last bullet; workspace `architecture.md` and `t016/architecture.proposed.md` are both 72,307 B and carry the E18 wording (not byte-compared). They are **not committed** (decision deferred to PR preparation, `workflow-session.json`). `AgentOutput/` is not in the tree at `bb8222f`. |

---

## 7. Security and Error-Handling Checks

| Check | Verdict | Evidence |
|---|---|---|
| No HTML injection sinks introduced (`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval`, `document.write`) | **Passed** (static) | `script.js` read in full at `bb8222f`; a case-insensitive search for "HTML" and "eval" in the workspace copy of `script.js` returned no match. All new text is set via `textContent` (line 431). The only `innerHTML` in the repo is the pre-existing `FakeElement` getter in the test file (line 94). |
| Filter message is a code constant, not user data | **Passed** (static) | `TRANSACTION_FILTERS[].emptyMessage` (lines 11, 16). |
| Select value used only as a lookup key | **Passed** (static; automated per user-reported run) | `getTransactionFilter` uses `Array.find` (406-408), so `__proto__` and `constructor` are inert (NT-1, NT-11, NT-10 `bogus`). |
| No new storage write, no schema change | **Passed** (static; automated per user-reported run) | The handler calls only `renderHistory` (598); NT-10 counts zero `setItem` calls and an unchanged envelope; compare patch shows no repository change. |
| Secret and environment-variable exclusion | **Passed** (static review of all 4 patches and full head files) | No tokens, keys, passwords, `.env` values or credentials. The commit trailer `Co-Authored-By: CodeMie Assistant <noreply@epam.com>` is an address, not a secret. No scanner exists or was run. |
| `.claude/` protected paths untouched | **Passed** | Not in the diff or the tree; `.gitignore` is `.claude/`. |
| Missing filter elements do not cause a false load failure | **Passed (static only)** | Guards at lines 475, 585 and null-safe `showElement` (313-317). **Not exercised by any test** (CR-001, accepted as Open). |
| Unknown or tampered select value | **Passed** (per user-reported run) | NT-11 (`bogus`, `__proto__`, `constructor`, empty), NT-1 (unknown keys incl. `undefined`). |
| Empty data | **Passed** (per user-reported run) | Zero stored records with All (NT-7), Income and Expenses (NT-6), control visible (NT-12). |
| Load failure and retry | **Passed** (per user-reported run) | NT-9, NT-13, NT-15; existing tests 13 and 14. |
| Throw inside a re-entrant `getItem` stub | **Passed** (static design; per user-reported run) | NT-15 stub records only (lines 938-957), so a throw cannot masquerade as a load failure. |
| Render failure inside the change handler | **Accepted** (DR-021 / CR-007 / OD-1) | No try/catch; reachable only if `isStoredTransaction` invariants are violated; the DOM is unchanged because content is built before `replaceChildren` (lines 427-440). Static reasoning only. |
| Missing inputs, "Not Found" representation, empty source directories | **Not Applicable** | The app has no generator or "Not Found" output and no source directories to scan. |
| Network, API failures, authentication | **Not Applicable** | Client-only static app; no backend. |
| Dependency vulnerability scan | **Not Applicable** | No manifest or lockfile (C-09). |

---

## 8. Plan-Conformance Comparison (architecture.md v3 and impl-plan.md against `bb8222f`)

This comparison was **not** done at Code Review (`code-review.md` section 8 states `architecture.md` and `impl-plan.md` were not re-read in full there). It is done here against both documents read in full (section 0). Verdict legend: Passed / Failed / Not Verified / Not Applicable / Deferred-by-decision. "(UR)" = depends on the user-reported test run, not executed by the verifier.

### 8.1 Task-by-task verdicts (T-001..T-019)

| Task | Verdict | Evidence at `bb8222f` against each acceptance criterion |
|---|---|---|
| **T-001** markup | **Passed** | (a) `index.html` 96: `<div class="field history-filter hide" id="history-filter">`. (b) 97: `<label for="transaction-filter">Filter by type</label>`. (c) 98: `<select id="transaction-filter" name="filter" autocomplete="off">`. (d) 99-101: exactly three options `all` (with `selected`, OD-5 approved), `income`, `expenses`, labels All / Income / Expenses. (e) after `h2#history-heading` (95), before `#load-error` (104), after `</form>` (91), so outside the form. (f) compare patch: one hunk `@@ -93,6 +93,14 @@`, +8/-0, nothing else. (g) new ids do not match `/id="(?:budget\|expense-title\|edit\|delete)[^"]*"/i` (test line 265). Nothing changed in `#empty-state` (108-110) or `aria-live` (111). |
| **T-002** CSS | **Passed** (static); (f) visuals **Not Verified** (M-8) | `styles.css` 183-186 `.history-filter { max-width: 14rem; margin-bottom: 1rem; }`; 188-191 `.filter-empty { margin: 0; color: #5c6678; }`; both before the single `.hide` at 193-195. (a) no `display` in either rule; (b) both before `.hide`; (c) `@media` count unchanged (1, line 197); (d) patch is +10/-0, existing rules byte-identical; (e) no comments. |
| **T-003** constants, state, refs, helper | **Passed** | `script.js` 4 `DEFAULT_FILTER_KEY = "all"`; 5-19 `TRANSACTION_FILTERS` with the exact wording (11, 16) and `type` null / "Money Received" / "Expense"; 294-295 refs; 308 `let activeFilter = DEFAULT_FILTER_KEY`; 406-416 lookup + pure `filterTransactions` (new array, original order, `[...allTransactions]` for All). (a) wording exact; (b) every non-null type in `TRANSACTION_TYPES` (3), asserted by NT-14; (c) NT-1; (d) no `innerHTML`, no new global beyond those listed, no new file; (e) all declarations precede the final `loadTransactions();` at 602; (f) top-level `const`/`let`, reached by the test export (line 165-173). Optional freeze of `TRANSACTION_FILTERS` not done (plan: optional). |
| **T-004** render split | **Passed** | `renderBalance` 418-421; `renderHistory` 423-442; `renderTransactions` 444-447 (`renderHistory` then `renderBalance`, same signature, callers unchanged at 478 and 566). (a) decision table verified by case analysis against 428 and 441: visible>0 -> list, hidden true; 0 and All -> empty list, hidden `!(true && count===0)` = false only when zero stored; 0 and Income/Expenses -> `<p class="filter-empty">`, hidden true. (b) `<p>` created 429, text via `textContent` 431, appended into `#transaction-history` by `replaceChildren` 440. (c) balance untouched by `renderHistory`. (d) build 427-438 precedes first mutation 440; `emptyState.hidden` at 441 is the last mutation in `renderHistory`. (e) no existing test changed. (f) `nextTransactions.length !== 0` formula is gone. |
| **T-005** handler and guards | **Passed** | 585-600: registered only `if (transactionFilterSelect)`; reads `transactionFilterSelect.value` (592), not `event.target`; guard `!repositoryReady \|\| isLoading` -> `select.value = activeFilter; return` (587-590); normalise through `getTransactionFilter(...).key` and write back if changed (593-596); `activeFilter = nextFilter` (597); `renderHistory(transactions)` only (598). (a) no call to `renderTransactions`, `renderBalance`, `calculateAvailableBalance`, `save` or `setItem` in the handler; NT-10 asserts zero `setItem`. (b) null select: no listener (static). (c) NT-11. (d) NT-13, NT-15. (e) single definition. (f) OD-1 (accept DR-021) recorded in `implementation-notes.md` Batch B section. |
| **T-006** load and failure | **Passed** | 472 `load()`, 473 `calculateAvailableBalance`, then 474 `activeFilter = DEFAULT_FILTER_KEY` and 475-477 guarded select write, then 478 `renderTransactions`; reset is inside `try`, not in `catch`/`finally` (a, P-12 item 2). 483 `showElement(retryLoadButton, false)` then 484 `showElement(historyFilter, true)`. 454 `showElement(historyFilter, false)` in `renderLoadFailure`. (b) NT-15 asserts `active === "expenses"` during `getItem`. (c) `showElement` null-safe 313-317, select write guarded. (d) NT-12 (zero records visible), NT-9 and NT-13 (hidden after failure). (e) submit handler and `calculateAvailableBalance`/`transactionRepository` have no hunks in the compare patch. (f) corner case R-9 recorded, not a defect. |
| **T-007** harness foundation | **Passed** (UR for run) | Test file: ids 136-137 (16 -> 18) and in the `index.html` test 255-256 (H-1); `hasClass` 186, `cssSource` 15-18, `mixedTransactions`/`seedFrom`/`mixedSeed`/`MIXED_ROWS`/`historyRows`/`selectFilter`/`getStartTag`/`getAttribute` 185-235 (H-3, H-5); export string 165-173 with comma on `transactionRepository` (169), `filterTransactions`, `TRANSACTION_FILTERS`, `TRANSACTION_TYPES`, `getActiveFilter: () => activeFilter` (H-4); JSON round-trips before `deepEqual` for vm-realm values (for example 542, 559, 912-913) (H-7). Existing tests differ only by the id lines and the comma (compare patch: 1 deletion). |
| **T-008** H-2 with NT-2 | **Passed** (UR) | Lines 145-146 present once, in the same commit `bb8222f` as NT-2 (line 557). NT-2 asserts class tokens (`field`, `history-filter`, `hide`) in the markup equal the fake wrapper's initial class (via a second app with `failReads`, lines 564-574), the select tag has `autocomplete="off"` (579), three options with values, labels and `selected` (581-603), values equal `TRANSACTION_FILTERS` keys (597-602), label text (605-608), position and outside-form checks (610-628). Attribute order independent (`getStartTag`/`getAttribute`). Counts as 1 new test. |
| **T-009** NT-1, NT-14 | **Passed** (UR) | Tests at 536 and 910, both named `unit: ...`; round-trip before `deepEqual`; NT-14 non-vacuous (916). |
| **T-010** NT-16 | **Passed** (UR) | Test at 973: strips comments, parses `/([^{}]+)\{([^{}]*)\}/g`, trims and comma-splits selectors, token match `[.#]token(?![\w-])` case-insensitive over class or id and compounds, exactly one `.hide` rule with `display: none`, at least one rule each for `history-filter` and `filter-empty`, both before `.hide`, no `display` in any `history-filter` rule using `(^\|;)` **unescaped** (line 1001, case-insensitive). Descendant selectors flagged conservatively; attribute selectors not matched (CR-005, accepted Open). Optional AC-g scratch-variant check is not recorded in the notes (optional, not a gap). |
| **T-011** NT-3, NT-4, NT-5, NT-11 | **Passed** (UR) | 632, 652, 672, 841; only fake-DOM APIs in H-5. |
| **T-012** NT-6, NT-7, NT-8, NT-12 | **Passed** (UR) | 710, 739, 759, 863; wording verbatim; NT-12 non-trivial via H-2. |
| **T-013** NT-9, NT-10 | **Passed** (UR) | 779, 809; NT-9 does not rely on "no `hide`" for `#load-error` or `#retry-load`; NT-10 seeds a valid envelope (no migration write). |
| **T-014** NT-13, NT-15 | **Passed** (UR) | 876 and 923. NT-13 compares to `before` and includes the OD-4 failure-path assertion (890-895). NT-15 stub 938-957 is recording-only (no `assert`), records `thrown`, all assertions after `dispatch("click")` returns (961-969), stub-fired assertion (961), `getItem` restored in `finally` (957-959). |
| **T-015** local run, diff review, notes | **Passed** (run **user-reported**) | `implementation-notes.md` exists (28,684 B) and records the actual user-reported result (31/31), not an expectation. Diff touches only the 4 planned files (compare). 31 planned = 31 reported. The run was **not** performed by the implementer or verifier. |
| **T-016** DR-023 wording in `architecture.md` | **Passed in the workspace; commit Deferred-by-decision** | `t016/t016.diff` changes exactly E12, E14, E18 and the section 8 last bullet; the workspace `architecture.md` and `t016/architecture.proposed.md` are both 72,307 B and carry the E18 wording (not byte-compared). Not committed (deferred by the user to PR preparation, with all `AgentOutput/KAN-4` artifacts); OD-3 stale-status text intentionally left alone. |
| **T-017** verification run | **Passed on user-reported evidence only; verifier did not re-run** | Section 3.2. No lint or static analysis is configured (Not Applicable, C-08). 15 + 16 = 31 reported against 31 planned. |
| **T-018** manual checks M-1..M-10 | **Not Verified** | Not executed; blocked by plan B-3 (tester, browser, screen reader not named). See section 11. |
| **T-019** document R-1 | **Partially done** | R-1 is documented in this report (section 12), with NFR-001 and AC-5.2 stated as only partially met. The `pr-summary.md` part is a Stage 8 deliverable and is **Not Started**. |

### 8.2 Architecture elements

| Element | Verdict | Evidence |
|---|---|---|
| AD-1 `activeFilter`, default All, not persisted | **Passed** | `script.js` 308; no storage use for the filter; NT-10. |
| AD-2 `TRANSACTION_FILTERS` single source (key, label, type, message) | **Passed** | 5-19; `label` field exists as specified but is unused (CR-002). |
| AD-3 pure `filterTransactions` | **Passed** | 410-416; NT-1. |
| AD-4 `renderTransactions` keeps signature and callers; split; history first | **Passed** | 444-447; callers 478, 566 unchanged. |
| AD-5 filtered-empty `<p>` in the live region; `#empty-state` only for zero stored + All | **Passed** | 428-431, 440-441; `#transaction-history[aria-live="polite"]` at `index.html` 111; NT-6/7/8. |
| AD-6 filter change re-renders history only | **Passed** | 598; NT-10, NT-4. |
| AD-7 reset to All on every successful load, show control; hide on failure | **Passed** | 474-477, 484, 454; NT-9, NT-12, NT-15. |
| 4.1 table (keys, labels, types, messages; `Array.find`; fallback to All; types in `TRANSACTION_TYPES`) | **Passed** | 5-19, 406-408; NT-1, NT-14. |
| 4.2 render decision table | **Passed** | Verified by case analysis (T-004). |
| 4.3 build-before-mutate, history before balance, exact guarantee | **Passed (static)** | 423-447. No test forces a build-step throw (not planned). |
| 4.4 handler single definition (both guard halves, normalise, write-back, history only) | **Passed** | 585-600; NT-11, NT-13, NT-15. |
| 4.5 null guards (listener, select write, null-safe `showElement`) | **Passed (static)** | 475, 585, 313-317; **no negative test** (CR-001, accepted Open). |
| Section 5 rows: `index.html`, constants, state, refs, `filterTransactions`, `renderTransactions`, `renderHistory`, `renderBalance`, handler, `loadTransactions`, `renderLoadFailure`, submit handler unchanged, `calculateAvailableBalance` / repository / validation unchanged, `styles.css`, tests | **Passed** | Each located above; compare shows no hunk in the submit handler, the repository or the validation code. `styles.css` rules before `.hide`, no `display` (T-002). |
| Section 8 data flow (all branches: load ok, load fail, change ready, change not ready, add) | **Passed** | Code paths 464-488, 449-462, 585-600, 566. |
| Section 9 security: `textContent` only, no `innerHTML`, select value is a lookup key, view-only, error paths, missing-element guards | **Passed (static)** | Section 7. |
| Section 9 accessibility design: visible label with `for`, native select, focus not moved (wrapper is not re-rendered), `aria-live` attributes untouched | **Passed (static)**; announcements and keyboard behaviour **Not Verified** (M-1..M-6, M-10) | `index.html` 96-103, 111; patch +8/-0. |
| H-1 ids 16 -> 18 | **Passed** | Test lines 136-137, 255-256. |
| H-2 initial state mirrors markup (two assignments after the `transaction-type` line) | **Passed** | Test lines 144-146. |
| H-3 helpers (`hasClass`, `cssSource`, seed builder) | **Passed** | 15-18, 186, 185-235. |
| H-4 export string (+3 names + `getActiveFilter`) | **Passed** | 165-173. |
| H-5 only supported fake-DOM APIs | **Passed** | Verifier grep found none of `querySelector`, `classList.add/remove/contains`, `dataset`; `event.target` only in a comment (220). |
| H-6 15 existing tests unmodified except H-1/H-2/H-4 | **Passed** | Compare patch; 1 deleted line only. |
| H-7 JSON round-trip for vm-realm results | **Passed** | e.g. 542, 559, 912-913. |
| NT-1..NT-16 inventory (16 new; kinds 2 unit NT-1/NT-14, 2 static NT-2/NT-16, 12 integration; total 31) | **Passed** | All 16 present at the lines in sections 4-5; verifier count 31 `test(`; none skipped. Execution result is user-reported (UR). |
| 10.1 M-1..M-10 procedure and results table | **Not Verified** | Section 11. |
| E1..E19 existing-system claims | **Passed (static)**, re-checked against the head files | E1-E4, E7, E8 (`script.js`), E9 (history card order now also contains the wrapper after the heading), E10 (form separate), E11 (`styles.css`), E12/E16/E17/E19 (test file), E13 (CLAUDE.md, but the test command in it is stale, CR-009), E14 (`showElement` null-safe 313-317; `emptyState`/`balanceAmount` unguarded), E15, E18 (`loadTransactions` synchronous, retry listener inside `if (retryLoadButton)`). |
| Counts 15 existing / 16 new / 31 total | **Passed** | Verifier static count 15 + 16 = 31; user-reported 31 of 31. |

### 8.3 P-12 items (impl-plan section 1.4)

| P-12 # | Item | Verdict | Evidence |
|---|---|---|---|
| 1 | Widen NT-16 (class or id, compound selectors, case-insensitive `display`, top-level mobile override before `.hide`) | **Passed** | Test 973-1005 (see T-010); residual brittleness CR-005 (accepted Open). |
| 2 | Reset to All only after `load()` succeeds | **Passed** | `script.js` 472-477; NT-15 and NT-13. |
| 3 | DR-021 disposition (accept) | **Passed** (Accepted, OD-1) | Handler sets `activeFilter` (597) before `renderHistory` (598); recorded in `implementation-notes.md`; CR-007. |
| 4 | NT-15 `getItem` stub recording-only | **Passed** | Test 938-957 has no `assert`; asserts run after the click. |
| 5 | H-2 together with NT-2 | **Passed** | Same commit `bb8222f`, lines 145-146 and 557. |
| 6 | DR-023 wording corrections in `architecture.md` | **Passed in workspace; Deferred-by-decision** for the commit | T-016. |

### 8.4 Deviations from the plan or architecture

Classification: **accepted-by-human**, **benign**, or **needs decision**. **No deviation is classified "needs decision".**

| # | Deviation | Plan / architecture says | Actual | Class |
|---|---|---|---|---|
| DV-1 | Added helper `getTransactionFilter` | Not named; plan T-003 AC-e wants one place for the fallback | `script.js` 406-408; used by `filterTransactions` (411), `renderHistory` (424) and the handler (593) | **accepted-by-human** (`batchB_approval`: "getTransactionFilter helper kept"); CR-003 notes the double lookup |
| DV-2 | `activeFilter` initialised from `DEFAULT_FILTER_KEY` | `let activeFilter = "all"` (T-003) | `= DEFAULT_FILTER_KEY` (308) | benign (architecture section 5 names the constant) |
| DV-3 | Explicit `selected` on the All option | architecture: "with `all` selected by default" | `index.html` 99 | **accepted-by-human** (OD-5) |
| DV-4 | Empty-state and filtered-empty conditions written as `filter.type !== null` and `!(filter.type === null && count === 0)` | 4.2 table form | 428, 441 | benign (equivalent for all four filter/count combinations) |
| DV-5 | `label` is defined but unused | 4.1 table includes `label` | 6-17 | benign (CR-002, accepted Open) |
| DV-6 | NT-2 reads the fake wrapper's initial class through a second app with `failReads` | "NT-2 asserts the static markup carries the same three class tokens" | Test 564-574 | benign (CR-006a) |
| DV-7 | Extra assertions beyond the plan: NT-4 also covers an expenses-only data set; NT-7 also switches Income and back; NT-10 also `bogus`; NT-5 asserts the select value (tautological in the fake, CR-004); NT-13 includes OD-4 failure-path assertion | Plan inventory | Test 652-670, 739-757, 809-838, 672-707, 876-907 (failure-path assertions at 890-895) | benign / OD-4 **accepted-by-human** |
| DV-8 | Test names differ in wording from the architecture table (prefixes `unit:`, `static:`, `integration:` match the kinds) | Architecture NT names | Lines in section 4-5 | benign |
| DV-9 | Batches C1 and C2 combined into one commit; per-batch 15+4=19 intermediate expectation (plan 3.1) was not run | Plan 3.1 allows combining | `bb8222f` | benign (the user approved Batch C as one) |
| DV-10 | NT-16 matches the whole selector token (descendant selectors flagged, attribute selectors missed) | design-review P-12 suggested "right-most compound" | 981-983 | benign / CR-005 accepted Open (plan T-010 AC-f documents the conservative behaviour) |
| DV-11 | `TRANSACTION_FILTERS` not frozen | Optional (DR-011) | 5-19 | benign |
| DV-12 | T-016 replacement wording adapted to the exact lines | Plan quoted approximate E12/E14/E18 text | `t016/t016.diff` | benign (recorded in notes) |
| DV-13 | T-016 edits and all `AgentOutput/KAN-4` artifacts not committed | Plan T-016 gate only | `workflow-session.json` | **Deferred-by-decision** |
| DV-14 | Commit messages of `90d6115` and `bb8222f` state the tests had not been run | n/a | compare `commits` | benign, now superseded by the user-reported run (CR-012; do not copy to the PR) |
| DV-15 | NT-9, NT-12, NT-13 etc. use `getActiveFilter()` through a test-owned export | H-4 | Test 173 | as planned (not a deviation) |

---

## 9. Requirement Verification Matrix

Requirement texts are taken from `requirements.md` (Approved, 13,324 B), shortened where marked. Line numbers refer to `bb8222f` (`script.js` = `S`, `index.html` = `H`, `styles.css` = `C`). Test numbers NT-1..NT-16 are the 16 new tests (lines in sections 4 and 5); "existing n" is the n-th of the 15 existing tests (lines in sections 4 and 5).

**Evidence-type legend.** *Static* = the verifier read the code at `bb8222f`. *Fake-DOM (UR)* = the test passed in the **user-reported run outside CodeMie, which the verifier did not execute**, and it runs against a hand-written fake DOM: no CSS, no real events, no browser form restoration, no screen reader. *Browser* = a real browser or screen-reader check, which **has not been performed** (section 11).

**Verdict legend.**
- **Passed** = static evidence plus a user-reported fake-DOM test where a runtime claim is made.
- **Passed, browser Not Verified** = the same, with a browser check that is outstanding (M-7 or M-8). **This is not a full pass.**
- **Partially met** = accepted risk R-1 plus outstanding manual checks.
- **Not Applicable** = no target exists.

### 9.1 Functional requirements

| Requirement | Code evidence | Test evidence | Verdict |
|---|---|---|---|
| **FR-001** A control in the Transaction history section offers exactly three options: All, Income, Expenses. | H 96-103: wrapper `#history-filter`, `<label for>` 97, `<select id="transaction-filter">` 98, three options 99-101 | NT-2 (557), existing 1 (237): static markup test, fake-DOM (UR) | **Passed** |
| **FR-002** Mapping: Income = "Money Received"; Expenses = "Expense"; All = every transaction. | S 5-19 (`TRANSACTION_FILTERS`), 406-416 | NT-1 (536), NT-14 (910), NT-3 (632); fake-DOM (UR) | **Passed** |
| **FR-003** Selecting Income or Expenses shows only the matching transactions. | S 410-416, 423-442, 585-600 | NT-3 (632), NT-1 (536); fake-DOM (UR). A real `change` event is Browser Not Verified (M-2, M-3). | **Passed** |
| **FR-004** Selecting All shows the full history. | S 410-416 (`[...allTransactions]` for `type: null`) | NT-1, NT-3; fake-DOM (UR) | **Passed** |
| **FR-005** Filter-specific empty message under Income or Expenses: "No Income transactions found." / "No Expenses transactions found." | S 11, 16 (constants), 428-431 (`<p class="filter-empty">`, `textContent`) | NT-6 (710) asserts the verbatim wording, NT-8 (759); fake-DOM (UR) | **Passed** |
| **FR-006** The filtered-empty message is distinct from "No transactions yet. Add one to get started.", which remains only for zero stored under All. | S 428 and 441 (`emptyState.hidden = !(filter.type === null && allTransactions.length === 0)`); H 108-110 unchanged | NT-6, NT-7 (739), existing 8 (383); fake-DOM (UR). Decision table checked by case analysis (T-004). | **Passed** |
| **FR-007** All is selected on load. The choice is not persisted across reloads. | S 308, 474-477 (reset after `load()` succeeds); H 99 (`selected`); no storage code for the filter | NT-10 (809), NT-12 (863), NT-15 (923), NT-2 (557); fake-DOM (UR). Reload and back/forward restoration in a real browser (`autocomplete="off"`): Browser Not Verified (**M-7**). | **Passed, browser Not Verified (M-7)** |
| **FR-008** The available balance is always computed over ALL transactions and does not change with the filter. | S 418-421, 444-447, 473, 598 (the handler calls `renderHistory` only) | NT-4 (652), NT-15 (923); fake-DOM (UR). Verifier arithmetic agrees with the expected 166.66. | **Passed** |
| **FR-009** After adding a transaction the active filter stays; a non-matching new item is not shown; the balance still updates. | Submit handler unchanged (no hunk in the compare patch); S 566 `renderTransactions` -> `renderHistory` uses `activeFilter` | NT-5 (672); fake-DOM (UR). DR-014 deferred as FR-009 requires. | **Passed** |
| **FR-010** Filtering changes display only, never stored data. | S 410-416 return a new array; handler 597-598 has no `save`/`setItem` | NT-3 (envelope unchanged), NT-10 (zero `setItem` calls); fake-DOM (UR) | **Passed** |
| **FR-011** Filtered results keep the same (insertion) order as the unfiltered list. | S 410-416 (`Array.filter` and spread preserve order) | NT-1, NT-3, NT-5 (interleaved types); fake-DOM (UR) | **Passed** |
| **FR-012** During the load-error state the control is hidden or disabled; after a successful retry it appears with All selected. | S 454 (`showElement(historyFilter, false)`), 474-477, 484 (`showElement(historyFilter, true)`); H 96 (`hide`); C 193-195 (`.hide`) | NT-9 (779), NT-12 (863), NT-13 (876); fake-DOM (UR), with a fake wrapper that starts with `hide` (H-2). The computed cascade and visuals are Browser Not Verified (**M-8**). | **Passed, browser Not Verified (M-8)** |

### 9.2 Non-functional requirements

| Requirement | Code evidence | Test evidence | Verdict |
|---|---|---|---|
| **NFR-001** Accessibility: accessible label, keyboard operable, results and the empty state announced via the existing aria-live region. | H 97-98 (visible label with `for`), native `<select>`, H 111 (`aria-live="polite"` unchanged); S 428-440 (message and list go into the live region). `#empty-state` is outside the region (H 108-110). | NT-2 (label), NT-8 (759, `<p>` inside the live-region markup); static / fake-DOM (UR). Keyboard use and announcements: Browser Not Verified (M-1..M-6, M-10). | **Partially met** (accepted risk R-1: "No transactions yet…" is not announced; R-2) |
| **NFR-002** The app stays static and dependency-free, with no build step. | Tree at `bb8222f`: no `package.json`, lockfile or build files; diff is 4 files; no new file or library | Static (verifier read the recursive tree and compare) | **Passed** |
| **NFR-003** Existing behaviour is preserved; tests run with `node --test tests/` (stale, see CR-009); new tests added; new ids in `index.html` and the fake-DOM id list. | H 96, 98; test ids 136-137 and 255-256; compare shows one deleted test line (a comma, line 169) | Existing 1..15 and NT-1..NT-16: 31 of 31 (UR). The file form `node --test tests/app.test.cjs` is used, because the directory form fails on Node 24. | **Passed** |
| **NFR-004** Transaction text is rendered as text (no HTML injection). | S 431 `textContent`; no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval` or `document.write` in `script.js` | Existing 11 (451), NT-8 (759); static plus fake-DOM (UR) | **Passed** |
| **NFR-005** Performance: no target specified. | None. Filtering is O(n) over an in-memory array (architecture A-3). | None | **Not Applicable** (Not Found in requirements) |

### 9.3 Business rules

| Requirement | Code evidence | Test evidence | Verdict |
|---|---|---|---|
| **BR-001** Income = "Money Received"; Expenses = "Expense"; All = no type restriction. | S 5-19, 406-416 | NT-1, NT-14, NT-3; fake-DOM (UR) | **Passed** |
| **BR-002** The filter never alters the stored array or storage content. | S 410-416 (new array); handler 585-600 never assigns `transactions` | NT-1 (input not mutated), NT-3, NT-10; fake-DOM (UR) | **Passed** |
| **BR-003** The balance is derived from all transactions regardless of the filter. | S 473, 418-421 | NT-4, NT-15; fake-DOM (UR) | **Passed** |
| **BR-004** The empty-state message depends on the active filter and on whether any transactions are stored. | S 428-431, 441 | NT-6, NT-7; fake-DOM (UR) | **Passed** |
| **BR-005** The filter selection is session-local; default All; not persisted. | S 308, 474-477; no storage use | NT-10, NT-2; fake-DOM (UR). Real reload: Browser Not Verified (**M-7**). | **Passed, browser Not Verified (M-7)** |
| **BR-006** The control is available whenever the app is not in the load-error state, including with zero transactions. | S 484, 475, 454; H 96 | NT-12, NT-9; fake-DOM (UR). Visual hide/show: Browser Not Verified (**M-8**). | **Passed, browser Not Verified (M-8)** |

### 9.4 Jira acceptance criteria and derived sub-criteria

| Criterion | Code evidence | Test evidence | Verdict |
|---|---|---|---|
| **AC-1** The history has options for All, Income, and Expenses. | H 96-103 | NT-2 | **Passed** |
| **AC-2** Selecting an option shows only matching transactions. | S 410-416, 585-600 | NT-3, NT-1 | **Passed** |
| **AC-3** Selecting All shows the full history. | S 410-416 | NT-1, NT-3 | **Passed** |
| **AC-4** If there are no matching transactions, a clear empty message appears. | S 9-18, 428-431 | NT-6, NT-7, NT-8 | **Passed** |
| **AC-1.1** Exactly three options labelled All, Income, Expenses. | H 99-101 | NT-2 | **Passed** |
| **AC-1.2** Control inside the history section, between heading and list. | H 95 (`h2`), 96-103, 104 (`#load-error`), 111 | NT-2 (position and outside-the-form checks) | **Passed** |
| **AC-1.3** On load, All is selected. | H 99 (`selected`), S 474-477 | NT-2, NT-10, NT-12, NT-15; fake-DOM (UR). Real browser: M-7. | **Passed, browser Not Verified (M-7)** |
| **AC-2.1** Income shows only "Money Received". | S 5-19, 410-416 | NT-1, NT-3 | **Passed** |
| **AC-2.2** Expenses shows only "Expense". | S 5-19, 410-416 | NT-1, NT-3 | **Passed** |
| **AC-2.3** Filtered transactions keep insertion order. | S 410-416 | NT-1, NT-3, NT-5 | **Passed** |
| **AC-2.4** Filtering does not change stored data; All restores every transaction. | S 598 | NT-3 (envelope string identical), NT-10 | **Passed** |
| **AC-2.5** The available balance is unchanged by any filter selection. | S 418-421, 598 | NT-4 (including a filtered-empty view) | **Passed** |
| **AC-2.6** After adding, the active filter stays; a non-matching item is not shown; the balance updates. | S 566 and unchanged submit handler | NT-5 | **Passed** |
| **AC-3.1** Under All with at least one stored transaction, every stored transaction is displayed. | S 410-416 | NT-1, NT-3 | **Passed** |
| **AC-4.1** Income and no "Money Received": "No Income transactions found." | S 11, 428-431 | NT-6 | **Passed** |
| **AC-4.2** Expenses and no "Expense": "No Expenses transactions found." | S 16, 428-431 | NT-6 | **Passed** |
| **AC-4.3** "No transactions yet…" only when zero stored and All; never as the filtered-empty message. | S 441 | NT-7, NT-6, existing 8 | **Passed** |
| **AC-4.4** When the filtered-empty message is shown, no rows are shown. | S 428-431, 440 | NT-6 (no `article`), NT-8 | **Passed** |
| **AC-5.1** In the load-error state the control is hidden or disabled; after a successful retry it appears with All selected. | S 454, 474-477, 484 | NT-9, NT-12, NT-13; fake-DOM (UR). Visuals: M-8. | **Passed, browser Not Verified (M-8)** |
| **AC-5.2** Accessible label, keyboard operable, result and empty-state changes announced via the existing aria-live region. | H 97-98, 111; S 428-440 | NT-2, NT-8 (markup and fake-DOM only). Keyboard and announcements: Browser Not Verified (M-1..M-6). | **Partially met** (R-1, R-2) |

### 9.5 Verdict counts (43 items: 12 FR, 5 NFR, 6 BR, 4 AC, 16 derived AC)

| Verdict | Count | Items |
|---|---|---|
| Passed | **34** | FR-001..FR-006, FR-008..FR-011 (10); NFR-002, NFR-003, NFR-004 (3); BR-001..BR-004 (4); AC-1..AC-4 (4); AC-1.1, AC-1.2, AC-2.1..AC-2.6, AC-3.1, AC-4.1..AC-4.4 (13) |
| Passed, browser Not Verified | **6** | FR-007, FR-012, BR-005, BR-006, AC-1.3, AC-5.1 (M-7 / M-8) |
| Partially met | **2** | NFR-001, AC-5.2 (R-1 accepted; M-1..M-6, M-10 outstanding) |
| Not Applicable (Not Found) | **1** | NFR-005 |
| Failed | **0** | none |

All runtime evidence for the 34 + 6 + 2 comes from **fake-DOM tests in the user-reported run, which the verifier did not execute**, plus static reading by the verifier.

---

## 10. Verification Checks Table

Statuses: Passed / Failed / Blocked / Not Verified / Not Applicable. "(UR)" = user-reported run outside CodeMie, **not executed by the verifier**.

| # | Check | Status | Evidence |
|---|---|---|---|
| V-1 | Unit and integration tests: `node --test tests/app.test.cjs` | **Passed (UR)** | Reported: tests 31, pass 31, fail 0 (15 existing + 16 new, none skipped), fresh clone at `bb8222f`. Raw console output not supplied (VR-002). The verifier has no `node`. |
| V-2 | Syntax checks: `node --check tests/app.test.cjs`, `node --check script.js` | **Passed (UR)** | Reported OK for both. |
| V-3 | Independent re-run by the verifier | **Not Verified** | The verifier has no terminal or `node` (section 2); this is a limitation, not a failure. External evidence V-1 and V-2 substitutes and is labelled as such. |
| V-4 | Static test inventory | **Passed** | 31 top-level `test(` calls (15 + 16), no `skip`, `only` or `todo`, no unsupported fake-DOM APIs (section 4). |
| V-5 | Static diff and scope check | **Passed** | `compare main...feature/KAN-4`: ahead 4, behind 0, exactly 4 files (`index.html` +8/-0, `styles.css` +10/-0, `script.js` +80/-8, `tests/app.test.cjs` +544/-1). No `.claude/`, workflow, manifest, README or `AgentOutput/` path in the diff. |
| V-6 | Security static checks | **Passed (static)** | No `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval` or `document.write` in `script.js`; text via `textContent`; select value used only as a lookup key; no new storage write; no secrets in the patches (section 7). No scanner exists or was run. |
| V-7 | Dependency check | **Passed** (nothing added) / vulnerability scan **Not Applicable** | No `package.json` or lockfile in the tree at `bb8222f`; none added by the diff; tests use Node built-ins only. |
| V-8 | Lint, type check, static analysis | **Not Applicable** | None configured (CLAUDE.md and the tree: Not Found). `node --check` is covered by V-2. |
| V-9 | Documentation generator, generated sections, determinism, manual-section preservation | **Not Applicable** | No `scripts/` directory (no `doc_sync` generator), no README, ARCHITECTURE, CHANGELOG or `docs/` in the tree. `doc-sync.yml` reviewed: its check step is skipped when no generator exists (section 6). |
| V-10 | CI | **Not Verified** | The only workflow, "Documentation sync", runs no tests. Its 5 runs on the branch are `success` with the check step `skipped`; this is not test evidence (CR-011). No test workflow exists. |
| V-11 | Branch protection | **Not Verified** | `GET branches/main/protection` returned HTTP 403. No requirement for it is stated in the approved scope. |
| V-12 | Plan conformance (T-001..T-019, architecture, P-12, DV-1..DV-15) | **Passed** with T-018 **Not Verified**, T-019 **partially done** (Stage 8 part) | Section 8. T-016 is Passed in the workspace only, commit Deferred-by-decision. T-017 is Passed on user-reported evidence only. |
| V-13 | Manual checks M-1..M-10 (browser, keyboard, screen reader), including M-7 and M-8 | **Not Verified** | Not executed; the user has not reported any of them (section 11, VR-001). |
| V-14 | Stage 8 prerequisite: `ai-generated` label | **Not Verified** | Label absent in the repository at verification time (GET `labels`); the user will create it before Stage 8. The verifier did not create it. No PR exists for the branch. |

Failed checks: **none**. Blocked checks: **none** that are applicable (V-3 is a verifier-environment limitation covered by external evidence).

---

## 11. Manual Checks M-1..M-10 (architecture.md section 10.1; accepted as a Verification step by OQ-3)

**Status of every check below: Not Verified, outstanding.** None has been executed, and the user has not reported any result. The verifier has no browser or screen reader, and no tester, browser or screen reader is named in the requirements (plan blocker B-3, **Not Found**). **No check below is marked Passed.**

Preconditions: open or serve `index.html` in each target browser; use at least one screen-reader and browser combination chosen and recorded by the tester; prepare a data set with a mix of Income (Money Received) and Expense items, and a second data set with 20 or more items.

For **every** check, the tester must record: tester name, date, browser and version, OS, screen reader and version (where the check needs one), result (Passed / Failed / Not Verified), and evidence (screenshot, screen recording or a transcript of what was announced).

| ID | Status | Procedure (from architecture 10.1) | Expected | Screen reader needed | Related |
|---|---|---|---|---|---|
| **M-1** Label and Tab reachability | Not Verified, outstanding | Tab to the filter control with a screen reader running. | Reachable by Tab; announced as "Filter by type" with its current value. | **Yes** | NFR-001, AC-5.2 |
| **M-2** Keyboard change, open select | Not Verified, outstanding | Change the value with the keyboard on the open list (for example Alt+Down / Space / Enter, Esc to close). | Selection changes the list; results match the filter. | No (keyboard) | NFR-001, OQ-3 |
| **M-3** Arrow-key change on the closed select | Not Verified, outstanding | With the select focused and closed, press Up/Down. Record whether `change` fires per keypress in each browser, whether the list updates each time, and whether several announcements queue. | The list always matches the select value; record any queueing or lag. | **Yes** (announcements) | DR-003, **R-2** |
| **M-4** Long-list announcement behaviour | Not Verified, outstanding | With the 20+ item set, switch All, Income, Expenses and listen. Record whether the screen reader reads the whole list, a partial list, or nothing. | Behaviour recorded; accepted risk **R-2** (whole-list announcement) applies; no `aria-live` change in this ticket. | **Yes** | DR-003, **R-2** |
| **M-5** Filtered-empty announcement | Not Verified, outstanding | Use Income with no Money Received items, Expenses with no expenses, and zero stored records. | "No Income transactions found." / "No Expenses transactions found." announced; `#empty-state` not shown. | **Yes** | AC-4, AC-5.2 |
| **M-6** Focus stays on select | Not Verified, outstanding | After each change, check where keyboard focus is. | Focus remains on the select. | No | NFR-001 |
| **M-7** Reload restoration (`autocomplete="off"`) | Not Verified, outstanding | Select Income, then reload the page (normal reload and back/forward navigation). | The select shows **All** and the list shows all items; the browser must not restore a stale value. Record per browser. | No | DR-007, FR-007, BR-005; NT-2 asserts the attribute only |
| **M-8** Hide/show visuals and CSS cascade | Not Verified, outstanding | (a) Load normally: control visible. (b) Load with zero stored records: control visible. (c) Corrupt `localStorage["transactions"]` and reload: control NOT visible; error and Retry visible. (d) Fix storage and click Retry: control visible, select shows All. | Visibility matches; `.hide` wins over `.field` / `.history-filter` display; layout and focus ring look correct. | No | DR-008, BR-006, FR-012, AC-5.1; NT-9, NT-12, NT-16 cover logic and source order only |
| **M-9** Focus after retry | Not Verified, outstanding | In the load-error state, activate Retry with the keyboard; record where focus lands and what is announced after the retry succeeds. | Pre-existing behaviour: focus likely falls to `body` (deferred, DR-009). Record only; not a failure for this ticket. | **Yes** (announcement) | DR-009 |
| **M-10** Known limitation R-1 | Not Verified, outstanding | With zero stored records, switch from Income (filtered-empty message) to All. | "No transactions yet. Add one to get started." appears but is **not announced** (expected, accepted **R-1**). Record as a known limitation. | **Yes** | DR-002, **R-1** |

**Results record (to be completed by the human tester; empty because nothing was executed):**

| ID | Browser + version | Screen reader + version / OS | Date | Tester | Result | Evidence |
|---|---|---|---|---|---|---|
| M-1 | | | | | Not Verified | |
| M-2 | | | | | Not Verified | |
| M-3 | | | | | Not Verified | |
| M-4 | | | | | Not Verified | |
| M-5 | | | | | Not Verified | |
| M-6 | | | | | Not Verified | |
| M-7 | | | | | Not Verified | |
| M-8 | | | | | Not Verified | |
| M-9 | | | | | Not Verified | |
| M-10 | | | | | Not Verified | |

---

## 12. Accepted Risks and Known Limitations to Carry into the PR

### 12.1 Accepted risks (human decisions)

| ID | Item | Disposition | Required handling |
|---|---|---|---|
| **R-1** (DR-002) | The existing message "No transactions yet. Add one to get started." in `#empty-state` sits **outside** the `aria-live` region (H 108-110 versus 111), so it is not announced when it appears (for example switching from an empty Income view to All with zero records). NFR-001 and AC-5.2 are therefore only **partially** met. | **Accepted** by the human (OQ-2 Option A) | State it as a known limitation in the PR. Do not claim NFR-001 or AC-5.2 as fully met. M-10 records it. |
| **R-2** (DR-003) | Re-rendering the whole list into `aria-live="polite"` (S 440) may cause whole-list announcements on screen readers; arrow keys on a closed select may fire `change` per keypress. | **Accepted**; covered by the manual screen-reader checks (M-3, M-4, M-6) | State in the PR; the manual checks are outstanding. |

### 12.2 Deferred

| ID | Item | Disposition |
|---|---|---|
| DR-009 | Focus after retry when the wrapper hides or shows (pre-existing pattern) | Deferred; M-9 records only |
| DR-014 | A non-matching new item is hidden after add while "Transaction added." shows | Deferred; this is what FR-009 requires (NT-5) |

### 12.3 Code-review dispositions (`code-review.md`)

| ID | Disposition | Carry into the PR |
|---|---|---|
| CR-001 | Low, **accepted as Open**: null-guard paths are untested | List as a known limitation |
| CR-002 | Low, **accepted as Open**: `label` in `TRANSACTION_FILTERS` is unused | List as a known limitation |
| CR-005 | Low, **accepted as Open**: NT-16 matcher is conservative (descendant selectors flagged, attribute selectors missed) | List as a known limitation |
| CR-003, CR-004, CR-006, CR-007, CR-012 | Info, no action (CR-007 = DR-021 accepted by decision) | None. Do not copy the "tests have not been run" sentences of commits `90d6115` and `bb8222f` into the PR. |
| CR-008 | `AgentOutput/` is intentionally tracked; `.gitignore` is correct; the CLAUDE.md line "(git-ignored)" is stale; no change | Note in the PR; stage an explicit file list |
| CR-009 | CLAUDE.md and NFR-003 cite `node --test tests/`, which fails on Node 24; left as is | The PR cites `node --test tests/app.test.cjs` |
| CR-010 | The user creates the `ai-generated` label before Stage 8. **The verifier and the orchestrator must not create it.** The PR needs BOTH the title prefix `[AI-generated]` and the label `ai-generated`. | Stage 8 precondition (V-14) |
| CR-011 | CI not run (the only workflow runs no tests) | CI = Not Verified |

### 12.4 Other limitations

- T-016 wording edits (E12, E14, E18, section 8 bullet) exist **in the workspace `architecture.md` only and are not committed**.
- The `AgentOutput/KAN-4` artifacts are **not committed**; the commit decision is deferred to PR preparation by the human.
- The repository has **no CHANGELOG** (Not Found); the PR summary carries the changelog.
- Test evidence is a **user-reported run outside CodeMie**; the verifier executed no test. It covers fake-DOM tests only, not browser, visual or screen-reader behaviour.
- Branch protection is Not Verified (HTTP 403).

---

## 13. Findings

Severity rule: **Blocker** = a failed or blocked check that applies to the approved scope or to an explicit repository requirement. Nothing below is a Blocker. VR-001 and VR-002 were already referenced in sections 1 and 3.2 and keep those numbers.

| ID | Severity | Category | Title | Status |
|---|---|---|---|---|
| VR-001 | Medium (non-blocking, needs a human decision) | Verification coverage | Manual checks M-1..M-10 are outstanding | Open: awaiting the human's decision |
| VR-002 | Low | Evidence quality | Test run is user-reported; raw console output was not supplied | Open (limitation) |
| VR-003 | Low | CI | No CI job runs tests; CI result is Not Verified | Open (limitation) |
| VR-004 | Low | Stage 8 prerequisite | `ai-generated` label does not exist yet | Open: user action required before Stage 8 |
| VR-005 | Info | Documentation | The `AgentOutput/KAN-4` artifacts and the T-016 edits are not committed; CLAUDE.md and NFR-003 cite a stale test command | Open (noted for the PR) |
| VR-006 | Info | Environment | Branch protection unreadable (HTTP 403) | Not Verified |

**VR-001 - Medium - Verification coverage.** *Evidence:* `architecture.md` 10.1 requires M-1..M-10; the human accepted a manual screen-reader and keyboard check as a Verification step (OQ-3); no result has been reported (section 11). *Impact:* six requirements are only "Passed, browser Not Verified" (FR-007, FR-012, BR-005, BR-006, AC-1.3, AC-5.1) and two are partially met (NFR-001, AC-5.2); real announcements, keyboard operation, reload restoration (M-7) and the hide/show visuals (M-8) are unconfirmed. *Recommendation:* the human decides either (a) to run M-1..M-10 and record the results, or (b) to accept completing Verification without them, with the limitation carried into the PR. This is a documented limitation, **not a pass**. *Status:* Open; the decision is outstanding.

**VR-002 - Low - Evidence quality.** *Evidence:* sections 3.2, 4 and 5. *Impact:* the 31/31 result rests on the user's report and the verifier's static count (31 `test(` calls, none skipped). *Recommendation:* attach the raw console output of `node --test tests/app.test.cjs` to the PR or to this report if the human wants stronger evidence. *Status:* Open.

**VR-003 - Low - CI.** *Evidence:* `doc-sync.yml` and run 48307321520 (check step skipped). *Impact:* no automated gate re-runs the tests. *Recommendation:* none within this ticket (no test workflow was requested); the human may add one separately. *Status:* Open limitation.

**VR-004 - Low - Stage 8 prerequisite.** *Evidence:* GET `labels` lists no `ai-generated`. *Impact:* the PR needs both the `[AI-generated]` title prefix and the `ai-generated` label (`requireBoth: true`). *Recommendation:* the user creates the label before Stage 8. The verifier did not and will not. *Status:* Open.

**VR-005 - Info - Documentation.** *Evidence:* sections 6 and 12.4; CR-008, CR-009. *Impact:* none on behaviour. *Recommendation:* decide the commit scope at PR preparation; the PR cites the file-form test command. *Status:* Open.

**VR-006 - Info - Environment.** *Evidence:* `GET branches/main/protection` returned 403. *Impact:* required status checks, if any, are unknown. *Recommendation:* the human confirms branch protection if it matters. *Status:* Not Verified.

### 13.1 Blockers

**None.** No applicable check is Failed or Blocked. **Unblocking condition: not applicable.** The one condition that gates Stage 8 is a decision rather than a defect: the human decides on VR-001 and creates the label (VR-004) (see section 14).

---

## 14. Overall Recommendation

**Verified for the automated and static scope** (user-reported 31 of 31 tests, user-reported `node --check`, static diff, scope, security and plan-conformance checks). **Not Verified** for browser, keyboard and screen-reader behaviour (M-1..M-10) and for CI. There are no Failed checks.

- **Can Stage 8 (PR preparation) proceed?** Yes, **conditionally**, and only after the human explicitly approves the transition. The conditions:
  1. The human decides on VR-001: run M-1..M-10, or accept proceeding without them. If they are accepted as outstanding, the PR must list them as **Not Verified**.
  2. The user creates the `ai-generated` label before Stage 8 (VR-004). The PR must have both the title prefix `[AI-generated]` and the label.
  3. The human decides what to commit: only the reviewed 4 branch files, and whether the `AgentOutput/KAN-4` artifacts and the T-016 edit are included. Stage an explicit file list.
- **Proposed fixes needing human approval (none applied):** CR-001 optional null-guard test; CR-002 remove or assert `label`; CR-005 narrow the NT-16 matcher; separate decisions on `CLAUDE.md` and `.gitignore` (CR-008, CR-009). All optional; none is required for Verification.
- **The PR must include:**
  - R-1 as an accepted known limitation (NFR-001 and AC-5.2 only partially met), and R-2;
  - the deferred DR-009 and DR-014, and the accepted-Open CR-001, CR-002 and CR-005;
  - the outstanding manual checks M-1..M-10 and the Not Verified CI;
  - the user-reported test run, labelled "user-reported run outside CodeMie; not executed by the verifier", with the command `node --test tests/app.test.cjs`;
  - a changelog in the PR summary (the repository has no CHANGELOG; Not Found).
- This report authorises no commit, push or PR.

---

## 15. Final Status

| Item | Status |
|---|---|
| Document status | **Draft - Awaiting Human Approval** |
| Approval | **Not Approved** (approval to begin Stage 8 is not implied) |
| Verification verdict | **Verified (automated and static scope); manual checks and CI Not Verified; 0 Failed; 0 applicable Blocked** |
| Repository writes, commit, push, PR, label creation, production or test changes by the verifier | **None** |
| Tests executed by the verifier | **None** (test evidence is user-reported) |
| Committed | **Nothing** |
