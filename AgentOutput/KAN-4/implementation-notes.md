# Implementation Notes: KAN-4 "Filter transactions by type"

## Batch A (T-001, T-002): status **Batch A awaiting review**

Scope authorized: T-001 (index.html markup) and T-002 (styles.css rules) only. Batch B (script.js), tests, T-016 and later tasks were NOT started.

### Where the change was applied
**Workspace-only. Nothing was applied to the repository.** No local clone or terminal tool was available. Per decision OD-6, no GitHub write call was made. The current `index.html` and `styles.css` were read read-only from `feature/KAN-4` (HEAD 521fc3f) through the GitHub contents GET API. The modified files and diff are in the shared workspace:
- `AgentOutput/KAN-4/batch-a/index.html` (full modified file)
- `AgentOutput/KAN-4/batch-a/styles.css` (full modified file)
- `AgentOutput/KAN-4/batch-a/batch-a.diff` (unified diff, both files)
- `AgentOutput/KAN-4/batch-a/make_diff.py` (helper that produced the diff and ran the checks; not a deliverable)

To apply: copy the two files over the repo files in a local clone on `feature/KAN-4`, or run `git apply` with the diff.

### Files changed (in workspace copies)
| File | Change |
|---|---|
| index.html | +8 lines: filter wrapper inserted directly after `h2#history-heading` |
| styles.css | +10 lines: `.history-filter` and `.filter-empty` rules inserted between `.transaction-note` and `.hide` |

### Commands run and actual results
| Command | Exit | Result |
|---|---|---|
| GitHub GET contents `index.html`, `styles.css`, `tests/app.test.cjs` (ref feature/KAN-4), read-only | OK | Files read. |
| `execute_workspace_script AgentOutput/KAN-4/batch-a/make_diff.py` | success (no error reported; numeric exit code not exposed) | Removing the inserted blocks from the new files reconstructs originals whose git blob SHAs equal the API SHAs (index.html `f3e659b5…`, styles.css `f348a166…`: MATCH). So the diff is against the true branch content. Exactly one `.hide` rule. Both new rules precede it and declare no `display`. No comments. `@media` count is 1 before and after. 3 options. No `doesNotMatch` hits. |
| `node --test tests/` | **Not run** | Not executed in Batch A: there is no clone, and the plan puts the test harness in later batches. **Existing tests: Not Verified.** |

### Diff summary
The diff is exactly two hunks and is shown inline in the reply and in `batch-a.diff`. It contains only additions. No existing line was changed.

### Acceptance checklist
**T-001**
| ID | Verdict | Evidence |
|---|---|---|
| (a) wrapper classes and id | Passed | `<div class="field history-filter hide" id="history-filter">` |
| (b) label | Passed | `<label for="transaction-filter">Filter by type</label>` |
| (c) select | Passed | `<select id="transaction-filter" name="filter" autocomplete="off">` |
| (d) options | Passed | Three options in order: `all` (with `selected`, per OD-5), `income`, `expenses`; labels All, Income, Expenses. |
| (e) position | Passed | After `#history-heading`, before `#load-error` and `#transaction-history`; inside `.history-card`, outside `<form id="transaction-form">`. |
| (f) diff only the insertion | Passed against the workspace copy only | Diff has one hunk of 8 added lines. The repository itself was not changed (Not Verified in a real `git diff`). |
| (g) doesNotMatch | Passed | Pattern in `tests/app.test.cjs` is `/id="(?:budget\|expense-title\|edit\|delete)[^"]*"/i` (read-only). New ids `history-filter` and `transaction-filter` have 0 hits (script check). Not run through the real test file (Not Verified at runtime). |

**T-002**
| ID | Verdict | Evidence |
|---|---|---|
| (a) no `display` | Passed | `.history-filter` has only `max-width` and `margin-bottom`. Script found no `display` declaration (case-insensitive). |
| (b) before `.hide` | Passed | Offsets 2555 and 2619 are below the `.hide` offset. Exactly one `.hide` rule. |
| (c) no new @media | Passed | `@media` count is 1 before and after. |
| (d) existing rules unchanged | Passed | Diff has only additions. Reconstructed original matches the branch blob SHA. |
| (e) no comments | Passed | No `/*` in the file. |
| (f) visuals | **Not Verified** | Computed style and visuals await manual check M-8. |

### Notes on values
- `#empty-state` colour in styles.css is `#5c6678`, the same as the plan. No discrepancy. `.filter-empty` uses `#5c6678`.
- `.history-filter` uses `max-width: 14rem; margin-bottom: 1rem;`. The plan gave "about 14rem and a bottom margin", so the 1rem value is my choice. It matches the spacing on `.retry-load` and the `h2` margin.
- `.hide` hides the wrapper by itself because `.history-filter` has no `display` rule. `.field` sets `display: flex` and is declared before `.hide`, so the existing `.hide` override relies on source order (as with existing `.field-error`).

### Deviations and unexpected changes
- None to scope. The only deviation from the ideal workflow is that edits are workspace-only, as instructed when no clone is available.
- Observation, not part of this task: the workspace contains `script.py`, `u1_check.py` and `.stderr`, which I did not create or edit. The platform listed `script.py` as updated when my helper script ran. They are not part of the repository or this batch.

### Limitations / outstanding
- Nothing is applied to the repository. Real `git diff`, test run and browser checks are Not Verified.
- Not started: T-003 to T-019 (Batch B and later).
- No commit, push, branch, PR or GitHub write occurred.

---

## Batch A: application to the repository (orchestrator, user-authorized 2026-12-09)

The user authorized committing only `index.html` and `styles.css` from `batch-a/` to `feature/KAN-4` with the Git toolkit (contents API `update_file`), then reading both files back and comparing them to `batch-a.diff`. This supersedes the earlier "no GitHub writes" constraint for Batch A only. No other file was written, no PR was opened, and Batch B was not started.

| Step | Result |
|---|---|
| Pre-write check | `feature/KAN-4` head and `main` head both `521fc3f`. Remote blob SHAs were `index.html` `f3e659b5...` and `styles.css` `f348a166...`, equal to the base SHAs used when the diff was built. |
| Commit 1, `index.html` | `1d50eda6fc5c4fb1b43733cc817360b4de61bdf7`, "KAN-4: add history filter markup (T-001)", with the `Co-Authored-By: CodeMie Assistant <noreply@epam.com>` trailer. New blob `9124ee26...`. |
| Commit 2, `styles.css` | `bab3b26e2f850bd508431d8c0748c2e078b10570`, "KAN-4: add history filter styles before .hide (T-002)", with the same trailer. New blob `99d01470...`. |
| Read-back | Both files were fetched from `feature/KAN-4`. The blob SHAs equal those computed from the workspace files (`9124ee26...`, `99d01470...`). The decoded contents show the inserted blocks in the intended positions. |
| Diff comparison | The GitHub compare for `main...feature/KAN-4` reports `ahead_by 2`, `behind_by 0` and exactly two changed files. The `index.html` hunk (`@@ -93,6 +93,14 @@`, +8 lines) and the `styles.css` hunk (`@@ -180,6 +180,16 @@`, +10 lines) have the same added lines as `batch-a.diff`. No deletions. |
| `main` | Unchanged at `521fc3f`. |

Note: the contents API commits straight to the remote branch, so the two commits are already on `origin/feature/KAN-4`. Both commits are unsigned.

### Still Not Verified
- `node --test tests/` was not run: the existing tests and the 31-test inventory are Not Verified.
- Computed style and visual behaviour (manual check M-8) and the reload-restoration check (M-7).
- A real local `git status` or `git diff` (no clone is available). The compare API output above is the only diff evidence.
- The full architecture-to-implementation comparison. Only the T-001 and T-002 acceptance criteria were checked, against workspace copies and the read-back.

---

## Batch B (prepared, not applied): T-003, T-004, T-005, T-006 (`script.js` only)

**Status: prepared in the workspace for review. NOT applied to the repository. Tests NOT run.** No GitHub write of any kind occurred (only read-only GETs of `script.js`, `index.html` and `tests/app.test.cjs` on `feature/KAN-4`). Batch C, T-016 and later tasks were not started.

### Artifacts
| Path | Size |
|---|---|
| `AgentOutput/KAN-4/batch-b/script.js` (complete proposed file) | 17,615 bytes (blob sha `b259bc18bedf2651c423194055dbaeb08607b7ba`) |
| `AgentOutput/KAN-4/batch-b/batch-b.diff` (unified diff vs current `script.js`) | 4,874 bytes, 7 hunks, +81 / -9 lines |

Diff base: current `script.js` on `feature/KAN-4` (HEAD `bab3b26`), blob sha `45caaf84f23c57afcdeec0146a89ee1a163ea91c`, 15,345 bytes. A workspace helper reversed each Batch B edit from the proposed file and reproduced the base blob SHA exactly (MATCH, size 15,345), so the diff is against the true branch content. The helper was deleted afterwards (it was not a permitted output).

### Hunk mapping
| Hunk | Change | Task | Architecture / IDs |
|---|---|---|---|
| 1 | `DEFAULT_FILTER_KEY`, `TRANSACTION_FILTERS` (all/income/expenses; `type` null / "Money Received" / "Expense"; exact empty messages) | T-003 | 4.1, AD-2; FR-002, FR-005, BR-001; AC-2.1, 2.2, 4.1, 4.2 |
| 2 | DOM refs `historyFilter`, `transactionFilterSelect` (plain `getElementById`; null is tolerated by the guards below) | T-003 | 4.5, 5 |
| 3 | `let activeFilter = DEFAULT_FILTER_KEY;` (not persisted) | T-003 | AD-1; FR-007, BR-005; AC-1.3 |
| 4 | `getTransactionFilter` (Array.find, fallback to all), pure `filterTransactions` (new array, order kept), `renderBalance` (extracted verbatim), `renderHistory` (build first, then `replaceChildren`, then `emptyState.hidden` last), `renderTransactions` now `renderHistory` then `renderBalance` (same signature) | T-003, T-004 | 4.1-4.3, AD-3..AD-5; FR-003..FR-006, FR-008, FR-010, FR-011; BR-002..BR-004; AC-2, 3, 4, 2.5, NFR-004 |
| 5 | `renderLoadFailure`: `showElement(historyFilter, false)` | T-006 | 4.5, AD-7; FR-012; AC-5.1 |
| 6 | `loadTransactions`: after `load()` and `calculateAvailableBalance` succeed and before `renderTransactions`, `activeFilter = DEFAULT_FILTER_KEY` and guarded `select.value = "all"`; after the existing success statements `showElement(historyFilter, true)` | T-006 | AD-7, 4.5, 8; FR-007, FR-012; BR-006; AC-1.3, 4.1, 5.1; P-12 item 2 |
| 7 | Change handler registered only `if (transactionFilterSelect)`: not ready or loading means `select.value = activeFilter` and return; otherwise normalise unknown to all (write back), set `activeFilter`, `renderHistory(transactions)` only | T-005 | 4.4, 4.5, AD-6, 9; FR-003, FR-004, FR-008, FR-010; BR-002; AC-2.4, 2.5; DR-021 accepted |

The submit handler, `calculateAvailableBalance`, `transactionRepository`, `createTransactionElement` and all other code are unchanged (checked by script: submit handler block is identical to the base).

### Checks performed (static, on the files only; no test execution)
| Check | Result |
|---|---|
| Diff base blob SHA equals `45caaf84...` | Passed (reconstruction by reversing the edits) |
| `renderHistory` builds content before the first DOM mutation; `emptyState.hidden` is the last mutation in it | Passed (by reading and a script ordering check) |
| `renderTransactions` calls `renderHistory` before `renderBalance`; signature and callers unchanged | Passed |
| `#empty-state` shown only when zero stored records and filter All; filtered-empty is `<p class="filter-empty">` set via `textContent`; no `innerHTML` in the file | Passed |
| Balance independent of the filter (callers pass full list and full balance; handler never calls `renderBalance`/`renderTransactions`/save/`setItem`) | Passed |
| Reset to All happens after `load()` and `calculateAvailableBalance` and before `renderTransactions`; not in `catch`/`finally` | Passed |
| Null guards: listener registered only if select exists; reset write guarded; `showElement` is null-safe; `renderHistory`/`filterTransactions` do not reference filter elements | Passed (by reading) |
| No unrelated change (only the 7 hunks; no formatting churn) | Passed (diff reviewed) |
| Existing 15 tests still pass with Batch B | **Not Verified** (not run) |
| New behaviour (NT-1..NT-16) | **Not Verified** (tests not yet written or run) |
| Browser behaviour, announcements, CSS cascade | **Not Verified** (M-1..M-10) |

### Findings and ambiguities (reported, not silently resolved)
1. **DR-021 (accepted):** `activeFilter` is set before `renderHistory`; script.js has no comments anywhere, so no code comment was added (repo style). The assumption is recorded here: if the build step throws (only possible if stored-data invariants are violated), the select and `activeFilter` show the new filter while the list is the old one until the next render.
2. **Reset position (T-006 AC-f, R-9):** the reset runs before `renderTransactions`, so if rendering throws after it, `renderLoadFailure` runs with `activeFilter` already "all". Harmless, as planned.
3. **Test hook:** no production test hook is needed or added. `filterTransactions`, `TRANSACTION_FILTERS`, `TRANSACTION_TYPES` and `activeFilter` are top-level declarations in a classic script, and the harness appends its export string to the same script text, so a test-owned `getActiveFilter: () => activeFilter` can reach them (architecture 10 H-4, T-007). Matches the architecture.
4. **Added helper `getTransactionFilter` and `DEFAULT_FILTER_KEY`:** `DEFAULT_FILTER_KEY` is in architecture 5; `getTransactionFilter` is a small private helper not named in the plan. It is used by `filterTransactions`, `renderHistory` and the handler so the unknown-key fallback exists in one place (plan AC-e "no second copy of the guard logic"). Not a requirement change; reviewer may prefer inlining.
5. **Handler normalisation:** it derives the key as `getTransactionFilter(value).key`; `"__proto__"`, `"constructor"`, `""` and non-matching values all become "all" (no property lookup on an object).
6. **Filtered-empty condition:** `renderHistory` shows the filter message when `visible.length === 0 && filter.type !== null` (equivalent to the 4.2 table; with `all` and at least one stored record visible is never 0).
7. **Existing tests and the fake DOM:** the fake DOM has no ids `history-filter`/`transaction-filter` until Batch C, so both refs are null in the current harness; the guards should keep existing tests unaffected, but this is **Not Verified** until run (R-8). No existing test was changed or weakened.
8. **Workspace noise:** the platform lists a root-level `script.py` as updated whenever a workspace script runs. It was not created or edited by me and is not part of this batch.

### Not done
No commit, push, branch or PR. `node --test tests/` was not run. Batch C (tests/harness), T-016 and T-017..T-019 were not started.

---

## Batch B: application to the repository (orchestrator, user-authorized 2026-12-09)

Authorization: Batch B only (T-003 to T-006, `script.js`), after the diff was reviewed against the approved plan and architecture. Batch C and later work were not started. This supersedes the earlier no-GitHub-writes rule for Batch B only.

### Review before writing
- Plan rows T-003 to T-006 and architecture v3 sections 4.1, 4.3, 4.4 and 4.5 were read and compared with `batch-b/batch-b.diff`.
- The base was re-read from `feature/KAN-4`: `script.js` blob `45caaf84...` (15,345 bytes). Reversing the diff on the proposed file reproduced that blob exactly.
- Policy greps on the proposed file: no `innerHTML`, `insertAdjacentHTML`, `outerHTML`, `console.` or new storage write. The diff touches only `script.js`, and the submit handler is unchanged.

### Conformance to the approved design (static reading, not executed)
| Requirement | Where | Result |
|---|---|---|
| T-003 / 4.1: `DEFAULT_FILTER_KEY`, `TRANSACTION_FILTERS` with the exact wording, `activeFilter`, DOM refs, pure `filterTransactions` (new array, unknown key falls back to All) | top of file, ref block, `let` block, before `renderBalance` | Matches (read) |
| T-004 / 4.3: `renderHistory` builds `content` fully, then `replaceChildren`, then `emptyState.hidden` as its last DOM mutation; `renderTransactions` calls `renderHistory` then `renderBalance`, signature and callers unchanged | `renderHistory`, `renderTransactions` | Matches (read) |
| T-005 / 4.4: not ready or loading, resync the select and return; otherwise normalise, set `activeFilter`, call `renderHistory` only | change handler | Matches (read) |
| T-006 / 4.5 and P-12 item 2: reset to All after `load()` and `calculateAvailableBalance` succeed, before `renderTransactions`; show the control on success; hide it in `renderLoadFailure` | `loadTransactions`, `renderLoadFailure` | Matches (read) |
| Null guards (4.5) | `if (transactionFilterSelect)` around the listener and the select write; `showElement` is null-safe | Matches (read) |
| Filter-empty message | `<p class="filter-empty">`, `textContent` only | Matches (read) |

### Decisions applied
- **OD-1 (DR-021): accepted.** `activeFilter` is set before the render, as in architecture 4.4. Validation assumption: `renderHistory` can throw only if the stored-data invariants enforced by `isStoredTransaction` are violated, because it reads only `type` and `createTransactionElement` already depends on valid amounts and dates. The architecture is not amended. `script.js` has no comments, so none was added.
- **Added helper:** `getTransactionFilter` is not named in the plan. It centralises the unknown-key fallback for the filter, the render and the handler. A reviewer may prefer it inlined.

### Write and read-back
| Step | Result |
|---|---|
| Method | GitHub git-data API: create blob, create tree on top of the Batch A tree `6e2e34a7...`, create commit with parent `bab3b26`, fast-forward the `feature/KAN-4` ref with `force: false`. The Batch A commits were not amended or rewritten. |
| Blob | `b259bc18bedf2651c423194055dbaeb08607b7ba`, 17,615 bytes. This equals the git blob SHA computed from `batch-b/script.js`. |
| Commit | `90d61157eb333816cf241a8ab252a74fda4f6018`, "KAN-4: add filter state, render split, change handler and load integration (T-003..T-006)". Parent `bab3b26`. Unsigned. It carries the `Co-Authored-By: CodeMie Assistant <noreply@epam.com>` trailer. |
| Read-back | `script.js` fetched from `feature/KAN-4` has blob `b259bc18...` and 17,615 bytes, the same as the approved file. |
| Changed files in the commit | `script.js` only. GitHub reports 80 additions and 8 deletions. The workspace diff counted +81/-9 because the two tools align the same change differently. The resulting content is identical, as the blob SHAs show. |
| Branch status | `main...feature/KAN-4`: ahead by 3, behind by 0. Files: `index.html` (+8), `script.js`, `styles.css` (+10). `main` is unchanged at `521fc3f`. |

### Still Not Verified
- `node --test tests/` was **not run**: the existing 15 tests and the 31-test inventory are Not Verified. Batch B may leave existing tests incompatible until Batch C updates the harness. No test was suppressed, weakened or removed.
- Browser behaviour, computed style and visuals (M-8), and reload restoration (M-7).
- Full architecture-to-implementation conformance. Only the static reading above was done.
- A real local `git status` (no clone is available).
- Batch C (harness H-1 to H-7 and NT-1 to NT-16), T-016, verification and the manual checks were not started.

---

## Batch C (prepared, not applied): T-007 to T-015 (`tests/app.test.cjs` only)

**Status: prepared in the workspace for review. NOT applied to the repository. No test was run by me.** No GitHub write of any kind occurred (read-only GETs of `tests/app.test.cjs`, `script.js`, `index.html`, `styles.css` on `feature/KAN-4`). T-016, verification, manual checks M-1..M-10 and Code Review were not started. T-015 (local run) is **not done**: it needs a real run by the human.

### Artifacts
| Path | Size |
|---|---|
| `AgentOutput/KAN-4/batch-c/app.test.cjs` (complete proposed `tests/app.test.cjs`) | 38,451 bytes, git blob sha `61ae0b40e6d37b113f1e388c2e23bb2aeaa0bc26` (computed from the workspace file) |
| `AgentOutput/KAN-4/batch-c/batch-c.diff` (unified diff vs the current `tests/app.test.cjs`) | 24,771 bytes, 7 hunks, 1 removed line |

Diff base: `tests/app.test.cjs` on `feature/KAN-4` (HEAD `90d6115`), blob sha `43e2e0dc54308c39a8c19f9c04ac91084bb2e457`, 15,654 bytes. The workspace copy used as the diff base hashed to exactly this blob sha before the edits were applied (checked by script). Two temporary helper files in `batch-c/` (a base copy and a build script) were deleted afterwards.

Hunks (old/new ranges): `-10,6 +10,10` (H-3 `cssSource`), `-129,6 +133,8` (H-1 createApp ids), `-136,6 +142,8` (H-2 two lines), `-158,7 +166,11` (H-4 export string; the only removed line is `transactionRepository` without a comma), `-169,6 +181,58` (H-3 helpers after `transactionsFrom`), `-188,6 +252,8` (H-1 ids in the `index.html` test), `-460,3 +526,480` (NT-1..NT-16 appended).

### Edits touching existing code (all planned harness lines)
| Where | Edit | Plan item |
|---|---|---|
| header | `cssSource` read beside `htmlSource` | H-3 |
| `createApp` ids | `+ "history-filter"`, `+ "transaction-filter"` (16 to 18) | H-1 |
| `createApp` after `elements["transaction-type"].value = "Expense";` | `elements["history-filter"].className = "field history-filter hide";` and `elements["transaction-filter"].value = "all";` | H-2 (kept with NT-2) |
| `createApp` export string | `transactionRepository` gets a comma; adds `filterTransactions`, `TRANSACTION_FILTERS`, `TRANSACTION_TYPES`, `getActiveFilter: () => activeFilter` | H-4 |
| after `transactionsFrom` | new helpers `hasClass`, `mixedTransactions`, `seedFrom`, `mixedSeed`, `MIXED_ROWS`/`INCOME_ROWS`/`EXPENSE_ROWS`, `historyRows`, `selectFilter`, `getStartTag`, `getAttribute` | H-3, H-5 |
| existing test 1 (`index.html` test) | `+ "history-filter"`, `+ "transaction-filter"` in the id loop; no assertion changed | H-1 |

Existing tests 2 to 15: byte-identical (scripted block comparison; test 15 is followed only by the new tests). Existing test 1 differs only by the two id lines (scripted check). No existing assertion was weakened, skipped or removed.

### New tests (16): NT-1..NT-16, appended after the 15 existing tests
Count by script: 15 `test(` at line start in the base, 31 in the proposed file. All names are in the file; none is skipped.

### Checks I did (static only)
| Check | Result |
|---|---|
| `node --test tests/app.test.cjs` | **Not run** (no terminal that can run node). **Not Verified.** Human-reported baseline (not verified by me): 15 of 15 passing on `90d6115`. |
| `node --check` | **Not run.** Syntax is **Not Verified**. A heuristic bracket/string/regex scan of the file reported balanced; that is not a substitute for `node --check`. |
| Hand-trace of every new test against `script.js` b259bc18, `index.html` and `styles.css` at `90d6115` | Done by reading (expected balances, row texts, hide/show transitions, regex matches). Not executed. |
| Forbidden fake-DOM APIs (`classList.add/remove/contains`, `querySelector`, `dataset`, `.options`, `event.target` use) | None used (the words `event.target` appear once, in a comment). |
| NT-15 stub contains no assertion | Checked by script. |
| `getTransactionFilter` not used by tests | Checked. |
| No `\|` before a pipe in the regexes | Checked. |

### Not done
No commit, push, branch or PR. No test executed. T-015 run/acceptance, T-016..T-019 not started.

---

## Batch C: application to the repository (orchestrator, user-authorized 2026-12-09)

The user approved the Batch C diff and authorized one commit containing only `tests/app.test.cjs`. The user will supply an independent test run. No test was run by the orchestrator. T-016, Code Review and the PR were not started.

| Step | Result |
|---|---|
| Pre-write check | `feature/KAN-4` head was `90d6115` (Batch B), as expected. The branch's `tests/app.test.cjs` blob was `43e2e0dc...`, which my reverse-applied diff had reproduced earlier. |
| Method | git-data API: create blob (`61ae0b40...`), create tree on the Batch B tree `65d9245d...` with only `tests/app.test.cjs` replaced (new tree `7ec9919c...`), create commit with parent `90d6115`, fast-forward the ref with `force: false`. No earlier commit was amended. |
| Blob check | The API returned blob SHA `61ae0b40e6d37b113f1e388c2e23bb2aeaa0bc26` for the uploaded content, equal to the approved file's SHA. |
| Commit | `bb8222f97f1b937e8c141a38f7f0f1608a7477d6`, "KAN-4: add filter tests and harness changes (T-007..T-015)". Unsigned. It has the `Co-Authored-By: CodeMie Assistant <noreply@epam.com>` trailer. The message states that the author has not run the tests and names `node --test tests/app.test.cjs`. |
| Read-back | At commit `bb8222f`: `tests/app.test.cjs` blob `61ae0b40...`, 38,451 bytes. On branch `feature/KAN-4`: the `tests/` listing shows the same blob. The recursive tree for `7ec9919c...` lists every other file with the same blob SHA as before (`index.html` `9124ee26...`, `script.js` `b259bc18...`, `styles.css` `99d01470...`). |
| Changed files in the commit | `tests/app.test.cjs` only. GitHub reports +544/-1 lines, which matches the approved diff of 7 hunks and one removed line (`transactionRepository` gaining a comma). |
| Branch status | `main...feature/KAN-4`: ahead by 4, behind by 0. Files: `index.html` (+8), `script.js` (+80/-8), `styles.css` (+10), `tests/app.test.cjs` (+544/-1). `main` is unchanged at `521fc3f`. |

Observation: the first contents read of `tests/app.test.cjs` on `feature/KAN-4`, made a moment after the ref update, still returned the old blob `43e2e0dc...`. Reads at the commit SHA, the tree listing and a later read of the `tests/` directory on the branch all returned `61ae0b40...`. I treated the first read as a stale response, and the ref itself reported `bb8222f`.

### Still Not Verified
- `node --test tests/app.test.cjs` on `bb8222f`: the existing 15 tests and the 16 new tests (31 total) have not been run by the orchestrator. The user will supply an independent run. The earlier user-reported 15 of 15 pass was for `90d6115`, before this commit.
- `node --check tests/app.test.cjs`.
- Browser behaviour, computed style and visuals (M-8), reload restoration (M-7), and the other manual checks M-1 to M-10.
- Full architecture-to-implementation conformance.
- A local `git status`.
- T-016 (DR-023 wording edits to `architecture.md`) is not done. Code Review, Verification and the PR have not started. R-1 must still be documented in the Verification report and the PR.


---

## Independent test run (reported by the user; not run by the orchestrator)

| Item | Value |
|---|---|
| Commit | `bb8222f97f1b937e8c141a38f7f0f1608a7477d6` on `feature/KAN-4` |
| Environment | A fresh clone |
| Run by | The user's assistant, outside CodeMie. The orchestrator did not run these commands and relies on the user's report. |
| `node --check tests/app.test.cjs` | OK |
| `node --check script.js` | OK |
| `node --test tests/app.test.cjs` | tests 31, pass 31, fail 0 (15 existing + 16 new, none skipped) |

This supersedes the earlier "Not Verified" status of the 31-test inventory and of the test syntax. It does not cover browser behaviour or the manual checks. M-7 (reload restoration), M-8 (visuals) and the rest of M-1 to M-10 remain outstanding, as do the full architecture-to-implementation comparison (Code Review and Verification) and a local `git status`.

Stage 5 (Implementation) was approved as complete by the user on 2026-12-09. T-016 was authorized as a prepare-and-show-diff step only.

## T-016 (DR-023 wording in `architecture.md`): prepared, not applied

- **Authorization:** the user authorized preparing the edits and showing the diff before anything is committed. Applying them needs the user's approval of the diff.
- **Files:** `AgentOutput/KAN-4/t016/architecture.proposed.md` (72,307 bytes) and `AgentOutput/KAN-4/t016/t016.diff`. `architecture.md` itself (72,029 bytes) is unchanged.
- **Scope:** four single-line wording changes, on current lines 94 (E12), 96 (E14), 100 (E18) and 305 (§8 Data flow, Key points). Line count is unchanged. No count (15/16/31), AD, NT or H id, requirement text, R-1 or R-2 text changed.
- **Plan wording vs file:** the plan's quoted E12, E14 and E18 passages were adapted to the exact text in the file (for example the E14 replacement cites `design-review.md` §12.3 d and §13 and `impl-plan.md` V-5).
- **Correction during preparation:** my first proposed copy had a stray backslash in the E18 text (`button\'s`). I found it while reading the diff and fixed it before presenting.
- **Not edited:** `requirements.md` (13,324 bytes), `design-review.md`, `.claude/`, and nothing in the repository.
