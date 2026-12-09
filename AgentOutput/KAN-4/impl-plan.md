# Implementation Plan — KAN-4 "Filter transactions by type"

| Field | Value |
|---|---|
| Jira issue | KAN-4 — Filter transactions by type (Story, Medium) |
| Stage | 4 — Implementation Planning |
| **Document status** | **Draft — Awaiting Human Approval** |
| **Approval** | **Not Approved.** Creating this plan is not approval. No implementation, commit, push or PR is authorized by it. |
| Artifact path | `AgentOutput/KAN-4/impl-plan.md` |
| Repository / branch | GitHub `unnathiraju/unncodemie`, source `feature/KAN-4`, target `main`. HEAD of `feature/KAN-4` read via the GitHub API: `521fc3f53107d26394461d9ec63ea4efaf1aaddf` (same commit as the `main` baseline named in the task). |
| Not done in this stage | No production code, test or `.claude/` file was edited. No commit, push or PR. `requirements.md`, `architecture.md`, `design-review.md` and `workflow-session.json` were NOT modified. Tests were NOT run (`node --test tests/` = **Not Verified**). |

## 1. Context

### 1.1 Inputs and versions

| Input | Version / state as read | Notes |
|---|---|---|
| `AgentOutput/KAN-4/requirements.md` | Approved (draft v2 approved), 13,324 bytes, read in full | FR-001..FR-012, NFR-001..NFR-005, BR-001..BR-006, D-001..D-014, AC-1..AC-5.2. |
| `AgentOutput/KAN-4/architecture.md` | **v3, approved by the human at the Stage 3 final decision** (per `workflow-session.json`), 71,918 bytes, read in full | AD-1..AD-7, §4.1–4.5, §5, §10 (H-1..H-7, NT-1..NT-16), §10.1 (M-1..M-10), §12–14. **Inconsistency, see §7 (U-1):** the file is 71,918 bytes, but `design-review.md` §13 recorded 71,684 bytes when it reviewed v3, and the document's own §14 and revision-history row still say "NOT yet approved / Awaiting Human Approval" while its header says "Approved v3". The 234-byte difference cannot be explained from the artifacts (**Not Verified**). |
| `AgentOutput/KAN-4/design-review.md` | Complete, no blockers, 80,560 bytes, read in full (§13 = re-review of v3) | DR-001..DR-023; P-12 carried into this plan. |
| `AgentOutput/KAN-4/workflow-session.json` | Read only, not modified | Records the human decisions and the P-12 items. |
| Repo files (GitHub API, `feature/KAN-4`) | `index.html` (blob `f3e659b5`, 3,595 B), `script.js` (`45caaf84`, 15,345 B), `styles.css` (`f348a166`, 2,829 B), `tests/app.test.cjs` (`43e2e0dc`, 15,654 B), `CLAUDE.md` (`52abd56e`, 1,820 B), `.gitignore` (`4c5f2067`), `.github/workflows/doc-sync.yml` (`bd263430`) | Re-read in full for this plan. `.claude/` not inspected (protected). |

### 1.2 Human decisions treated as fixed (not re-opened)

- Control label **"Filter by type"**; empty wording **"No Income transactions found."** / **"No Expenses transactions found."**
- `#empty-state` stays **outside** the `aria-live` region (OQ-2 Option A).
- Manual screen-reader and keyboard check accepted at Verification (**M-1..M-10**; DR-007 needs M-7, DR-008 needs M-8).
- Accepted risks **R-1** (DR-002: "No transactions yet…" not announced) and **R-2** (DR-003). Deferred: **DR-009**, **DR-014**.
- Test inventory fixed: **15 existing + 16 new (NT-1..NT-16) = 31**, planned and **NOT executed**.
- P-12 items (1)–(6) are incorporated below (§1.4).

### 1.3 Repository facts verified for this plan (statement anchors; line numbers not recorded)

| # | Fact | File |
|---|---|---|
| V-1 | History card order: `h2#history-heading`, `p#load-error.load-error.hide[role=alert]`, `button#retry-load.retry-load.hide`, `p#empty-state[hidden]`, `div#transaction-history[aria-live=polite]`. The new wrapper goes directly after `h2#history-heading`. The existing amount/note inputs already carry `autocomplete="off"`. | `index.html` |
| V-2 | `renderTransactions(nextTransactions, balanceInPaise)` builds `div.transaction-list`, calls `transactionHistory.replaceChildren(list)`, sets `balanceAmount.textContent = formatINR(balanceInPaise)`, `balanceAmount.hidden = false`, then `emptyState.hidden = nextTransactions.length !== 0`. | `script.js` |
| V-3 | `loadTransactions()` (guard `if (isLoading) return;`): in `try` it calls `transactionRepository.load()`, then `calculateAvailableBalance(loadedTransactions)`, then `renderTransactions(loadedTransactions, loadedBalance)`, **then** `transactions = loadedTransactions; repositoryReady = true; saveButton.disabled = false; showElement(loadError,false); showElement(retryLoadButton,false)`. `catch` calls `renderLoadFailure(error)`. | `script.js` |
| V-4 | `renderLoadFailure` sets `repositoryReady=false`, disables save, hides balance and empty-state, `transactionHistory.replaceChildren()`, sets `loadError.textContent`, `showElement(loadError,true)`, `showElement(retryLoadButton,true)`. | `script.js` |
| V-5 | `showElement = (element, visible) => { if (element) { element.classList.toggle("hide", !visible); } }` is null-safe. `emptyState` and `balanceAmount` are used unguarded. `transactionForm` and `retryLoadButton` listeners use `if (...)` guards; `retryLoadButton.disabled` inside `loadTransactions` is unguarded. | `script.js` |
| V-6 | The submit handler calls `renderTransactions(transactions, updatedBalance)` after a successful save, inside a try whose catch reports "saved, but the history could not refresh". It is unchanged by this ticket. | `script.js` |
| V-7 | `transactionRepository.load()` wraps `storage.getItem("transactions")` in a try/catch that rethrows a storage error. A throw inside a test-installed `getItem` is therefore reported as a load failure (basis for P-12 item 4). | `script.js` |
| V-8 | Top-level `let transactions = [];` is followed by `repositoryReady`, `isSaving`, `isLoading`. Top-level `const TRANSACTION_TYPES = ["Expense","Money Received"]` exists. | `script.js` |
| V-9 | `styles.css`: `.field{display:flex}`; `.hide{display:none}` is a single top-level rule located after `.transaction-note` and before `@media (max-width: 600px)`; no comments; `#empty-state{margin:0;color:#5c6678}`. | `styles.css` |
| V-10 | `tests/app.test.cjs` has **15** top-level `test(` cases (1 `index.html` test, 6 unit, 8 integration). `createApp` has a **16**-id list. `FakeElement` has only `classList.toggle`; `dispatch()` supplies no `event.target`; `addEventListener` keeps one callback per event. `elements["transaction-type"].value = "Expense";` precedes `vm.runInContext(...)`, and the export object ends with `transactionRepository` (no trailing comma). `htmlSource` and `appSource` are read with `fs.readFileSync(path.join(__dirname, "..", name), "utf8")`; `styles.css` is not read today. The single `index.html` test holds both the id loop and the `doesNotMatch(/id="(?:budget|expense-title|edit|delete)…"/i)` assertion. | `tests/app.test.cjs` |
| V-11 | `CLAUDE.md`: static app, no build step, tests with `node --test tests/`. It says `AgentOutput/<ISSUE_KEY>/` is git-ignored, but `.gitignore` contains only `.claude/` (see U-2). | `CLAUDE.md`, `.gitignore` |
| V-12 | No `CHANGELOG`, `README` or `docs/` file in the repository tree. `.github/workflows/doc-sync.yml` skips its check when `scripts/doc_sync.py` / `scripts/doc_sync/__main__.py` do not exist; neither exists in the tree. The tree also holds `reference/claude-run/KAN-4/*` (an earlier run's artifacts); it is **not** an input and must not be edited. | repo tree |

### 1.4 P-12 items and where each is incorporated

| P-12 # | Item | Incorporated in |
|---|---|---|
| 1 | Widen the NT-16 display check (class OR id, compound selectors, case-insensitive `display`, top-level mobile override before `.hide`) | **T-010** (acceptance criteria AC-a..AC-g), also T-002 |
| 2 | Reset to All only after `load()` succeeds | **T-006** (AC-a..AC-c); verified by NT-15 in **T-014** |
| 3 | DR-021 disposition | **§6 decision OD-1** (proposal: Accept); effect on **T-005** |
| 4 | NT-15 `getItem` stub recording-only | **T-014** (AC-c..AC-e) |
| 5 | H-2 together with NT-2 | **T-008** (one task) |
| 6 | DR-023 wording corrections in `architecture.md` | **T-016** (needs explicit approval before editing) |

## 2. Task Breakdown

Priority: P0 = required for acceptance; P1 = required but not on the critical path; P2 = optional or documentation. All tasks are **Not Started**. No task is Completed.

Batches (each independently approvable, see §3.1): **A** markup + CSS · **B** script logic · **C1** test harness and static/unit tests · **C2** integration tests and local run · **D** architecture wording (documentation) · **E** verification and PR-stage documentation.

| Task ID | Priority | Task | Affected Files | Dependencies | Acceptance Criteria | Status | Batch |
|---|---|---|---|---|---|---|---|
| **T-001** | P0 | **Add the history filter markup.** Insert directly after `h2#history-heading`: `<div class="field history-filter hide" id="history-filter">` containing `<label for="transaction-filter">Filter by type</label>` and `<select id="transaction-filter" name="filter" autocomplete="off">` with exactly three static options `all`/`income`/`expenses`, labelled All, Income, Expenses. Nothing else in the file changes (no change to `#empty-state`, `#transaction-history` or any `aria-live` attribute). The wrapper is outside `<form id="transaction-form">`. | `index.html` (history-card `<section class="history-card">`) | None | (a) Wrapper tag carries class tokens `field`, `history-filter`, `hide` and id `history-filter`. (b) Label text is exactly "Filter by type" with `for="transaction-filter"`. (c) The select tag has `id="transaction-filter"` and `autocomplete="off"`. (d) Exactly three options, values and labels as above; `all` is the first option (and is the default selection; whether to add an explicit `selected` attribute is open item OD-5, recommended **yes**, so NT-2 can assert it deterministically). (e) The wrapper sits after `#history-heading` and before `#transaction-history`, and outside the form. (f) `git diff` of `index.html` shows only this insertion. (g) The new ids do not match the existing `doesNotMatch` pattern (V-10). | Not Started | A |
| **T-002** | P0 | **Add CSS rules for the new elements, before `.hide`.** Add `.history-filter` (e.g. `max-width` about 14rem and a bottom margin; label/select reuse the existing `.field` styles) and `.filter-empty` (margin 0, colour `#5c6678`, matching `#empty-state`). Place **both rules before the `.hide` rule** (e.g. directly after `.transaction-note`, V-9). | `styles.css` | None | (a) No rule whose selector names `history-filter` (as class or id, alone or compound) declares `display` in any letter case. (b) Every rule whose selector names `history-filter` or `filter-empty` appears before the single `.hide` rule in source order. (c) No `@media` rule is added for these classes (a mobile override, if ever needed, is a top-level rule before `.hide`). (d) The `.hide` rule and all existing rules are byte-for-byte unchanged. (e) No comments added (NT-16 strips them, but the file has none). (f) Computed style and visuals remain **Not Verified** until M-8. | Not Started | A |
| **T-003** | P0 | **Add filter definitions, state, DOM refs and the pure helper.** Add `const DEFAULT_FILTER_KEY = "all"` and `const TRANSACTION_FILTERS` (array: `all`/All/`type:null`; `income`/Income/`"Money Received"`/"No Income transactions found."; `expenses`/Expenses/`"Expense"`/"No Expenses transactions found."). Add `let activeFilter = "all"` beside `let transactions`. Add `historyFilter` and `transactionFilterSelect` via `document.getElementById`. Add pure `filterTransactions(allTransactions, filterKey)`: resolve the entry with `Array.find` (unknown key, including `"constructor"`/`"__proto__"`, falls back to the `all` entry); return `[...all]` when `entry.type === null`, else `all.filter(t => t.type === entry.type)`; never mutate the input, never touch storage. Optional: freeze `TRANSACTION_FILTERS` (DR-011, optional). | `script.js` (constants near `TRANSACTION_TYPES`; state near `let transactions`; refs in the existing `getElementById` block; helper before `renderTransactions`) | T-001 | (a) The `TRANSACTION_FILTERS` strings match the fixed wording character for character. (b) Every non-null `type` is a member of `TRANSACTION_TYPES`. (c) `filterTransactions` returns a new array in original order for all three keys and for unknown keys. (d) No `innerHTML`, no new global beyond those listed, no new file or dependency. (e) Declarations precede the final `loadTransactions();` call (no TDZ error). (f) `filterTransactions` and `TRANSACTION_FILTERS` are top-level declarations so the test-owned export string (H-4) can reach them. | Not Started | B |
| **T-004** | P0 | **Split rendering with build-before-mutate.** Extract `renderBalance(balanceInPaise)` (the existing `balanceAmount.textContent` and `hidden=false` statements, no behaviour change). Add `renderHistory(all)`: (1) `visible = filterTransactions(all, activeFilter)`; (2) build the whole content in local variables (`div.transaction-list` via the unchanged `createTransactionElement`, or `<p class="filter-empty">` with `textContent` from the filter entry), with **no DOM mutation**; (3) `transactionHistory.replaceChildren(content)`; (4) apply `emptyState.hidden` per the §4.2 table as the **last DOM mutation inside `renderHistory`**. Modify `renderTransactions(all, balance)` to call `renderHistory(all)` **first**, then `renderBalance(balance)`; keep its signature and all callers (`loadTransactions`, submit handler) unchanged. | `script.js` (`renderTransactions`) | T-003 | (a) Decision table: visible>0 → list, `emptyState.hidden=true`; visible=0 and `all` → empty `div.transaction-list`, `emptyState.hidden=false`; visible=0 and Income/Expenses → `<p class="filter-empty">` with the exact message, no list rows, `emptyState.hidden=true` (also when zero records are stored). (b) The filtered-empty `<p>` is a child of `#transaction-history` and is set via `textContent` only. (c) The balance is always computed by the callers over the full list; `renderHistory` never touches the balance. (d) If the build step throws, nothing has been mutated (DOM and balance unchanged); this guarantee is not claimed for steps 3–4 or `renderBalance`. (e) Existing callers and tests need no change. (f) `emptyState.hidden` is no longer `nextTransactions.length !== 0`. | Not Started | B |
| **T-005** | P0 | **Add the filter change handler and missing-element guards (architecture §4.4, §4.5).** Register `transactionFilterSelect.addEventListener("change", handler)` only `if (transactionFilterSelect)`. Handler reads `transactionFilterSelect.value` (not `event.target`): (1) if `!repositoryReady \|\| isLoading` → `transactionFilterSelect.value = activeFilter; return;` (no state change, no render); (2) otherwise normalise (any value not equal to a `TRANSACTION_FILTERS` key → `"all"`), write the normalised value back to the select if it changed, set `activeFilter`, and call `renderHistory(transactions)` only (no `renderBalance`, no storage call). No try/catch is added (none specified). Apply the DR-021 disposition from OD-1 (proposal: Accept, no code difference). | `script.js` (near the existing `if (retryLoadButton)` listener block) | T-003, T-004 | (a) The handler does not call `renderTransactions`, `renderBalance`, `calculateAvailableBalance`, `transactionRepository.save` or `setItem`. (b) With the select missing, no listener is attached and nothing throws. (c) An unknown select value (including `"bogus"`, `"__proto__"`) results in `activeFilter === "all"` and the select written back to `"all"`. (d) When not ready or loading, `activeFilter`, the list and `#empty-state` are unchanged and the select shows `activeFilter`. (e) The handler is the single definition used by §4.4 (no second copy of the guard logic). (f) OD-1 disposition recorded in `implementation-notes.md`. | Not Started (decision OD-1 requested at plan approval) | B |
| **T-006** | P0 | **Integrate the filter into load and load-failure (AD-7, FR-007, FR-012; P-12 item 2).** In `loadTransactions`' `try`, **after `transactionRepository.load()` and `calculateAvailableBalance(...)` have returned without throwing and immediately before `renderTransactions(...)`**: set `activeFilter = "all"` and, `if (transactionFilterSelect)`, `transactionFilterSelect.value = "all"`. After the existing `showElement(retryLoadButton, false)` in the success path: `showElement(historyFilter, true)`. In `renderLoadFailure`, add `showElement(historyFilter, false)`. Do **not** place the reset at the top of `loadTransactions`, before `load()`, or in `finally`/`catch`. | `script.js` (`loadTransactions`, `renderLoadFailure`) | T-003, T-004 | (a) **The reset runs only after `load()` and `calculateAvailableBalance` succeed** (anchor V-3: between `const loadedBalance = …` and `renderTransactions(…)`); on any failure path (`load()` throws, balance throws) `activeFilter` and the select value are not modified. (b) During `transactionRepository.load()` (including inside `storage.getItem`) `activeFilter` still holds its previous value (this is what NT-15 asserts). (c) A missing select or wrapper never causes a false load failure (`showElement` is null-safe, V-5; the select write is guarded). (d) After a successful load the wrapper has no `hide` class, including with zero stored records (BR-006); after a failed load it has `hide`. (e) The submit handler and `calculateAvailableBalance`/`transactionRepository` are unchanged (`git diff` check). (f) Corner case recorded, not a defect: if `renderTransactions` throws after the reset (only possible if stored-data invariants are violated, DR-021), the catch calls `renderLoadFailure`; the next successful load resets again. | Not Started | B |
| **T-007** | P0 | **Test harness foundation (H-1, H-3, H-4, H-5, H-6, H-7).** (H-1) add `"history-filter"` and `"transaction-filter"` to the `ids` list in `createApp` (16 → 18) and to the id loop of the existing `index.html` test (an edit of an existing test, not a new test). (H-3) add `hasClass = (el, name) => el.className.split(/\s+/).includes(name)`; `cssSource = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8")` beside `htmlSource`; a shared mixed-envelope seed builder (interleaved "Money Received"/"Expense"). (H-4) extend the `globalThis.__appTest` export string with `filterTransactions`, `TRANSACTION_FILTERS`, `TRANSACTION_TYPES` and `getActiveFilter: () => activeFilter` (add the missing comma after `transactionRepository`). (H-5) only supported fake-DOM APIs: set `select.value` then `dispatch("change")`; no `classList.add/remove/contains`, `querySelector`, `dataset`, `options`, `event.target`. (H-7) results returned from the vm realm are passed through `JSON.parse(JSON.stringify(x))` before `assert.deepEqual`; primitives (e.g. `getActiveFilter()`) need none. (H-6) the 15 existing tests are not otherwise modified. | `tests/app.test.cjs` (`createApp`, helper area, export string, `index.html` test id loop) | T-001, T-003 | (a) `createApp` has 18 ids; the `index.html` id loop lists both new ids. (b) The export string exposes the four new names; `getActiveFilter()` returns a string primitive. (c) `hasClass`, `cssSource` and the seed builder exist and are used by later tasks. (d) Existing tests differ only by the id additions and the harness lines allowed by H-1, H-2 (T-008) and H-4 (`git diff` check). (e) Test count is still 15 after this task (no new `test(` added here). (f) Expected, not verified until run: `node --test tests/` reports the 15 existing tests passing. | Not Started | C1 |
| **T-008** | P0 | **H-2 together with NT-2 (P-12 item 5; same task by design).** (H-2) add exactly two lines immediately after `elements["transaction-type"].value = "Expense";` in `createApp`: `elements["history-filter"].className = "field history-filter hide";` and `elements["transaction-filter"].value = "all";`. (NT-2, static) using `htmlSource`: exactly three `<option>`s with values `all`,`income`,`expenses` and labels All, Income, Expenses; `all` selected; `<label for="transaction-filter">`; wrapper after `#history-heading`, before `#transaction-history`, outside `#transaction-form`; option values equal the `TRANSACTION_FILTERS` keys (JSON round-trip, H-7); `select#transaction-filter` start tag has `autocomplete="off"`; `#history-filter` start tag has class tokens `field`, `history-filter`, `hide`. Extract the `<select …>` and `<div … id="history-filter" …>` start tags with a regex that tolerates newlines and any attribute order. | `tests/app.test.cjs` | T-001, T-007 | (a) The two H-2 lines are present exactly once and **in the same change set as NT-2** (they must not be committed or approved apart). (b) NT-2 fails if the markup's three class tokens differ from the fake wrapper's initial `className` (the drift guard that justifies H-2). (c) NT-2 asserts every item listed above, with attributes asserted separately so attribute order does not matter. (d) NT-2 counts as 1 new test (extends no existing test; the id-list edit in T-007 adds none). | Not Started | C1 |
| **T-009** | P0 | **Unit tests NT-1 and NT-14.** NT-1: `filterTransactions` for `all`, `income`, `expenses`; insertion order kept with interleaved types; input array not mutated; unknown key and `"constructor"`/`"__proto__"` fall back to all. NT-14: every `TRANSACTION_FILTERS` entry with a non-null `type` has a `type` in `TRANSACTION_TYPES`; at least one non-null entry exists. Compare through JSON round-trip or `.map(t => t.id)` after round-trip (H-7). | `tests/app.test.cjs` | T-003, T-007 | (a) Two new tests, named with the `unit:` prefix. (b) No `assert.deepEqual` between a vm-realm array/object and a test-realm literal without the round-trip. (c) NT-14 is non-vacuous (asserts at least one non-null type). | Not Started | C1 |
| **T-010** | P0 | **NT-16 static CSS-order test, widened per P-12 item 1.** Read `cssSource`; strip `/* */` comments; parse top-level rules with `/([^{}]+)\{([^{}]*)\}/g` into `{selectors, body, index}`; **trim each selector and split selector lists on commas**. | `tests/app.test.cjs` | T-002, T-007 | (a) Exactly one rule has the selector `.hide`, and its body declares `display: none`. (b) At least one rule names `history-filter` and at least one names `filter-empty` (non-vacuous). (c) **Every rule whose selector list names `history-filter` as a class OR an id (e.g. `.history-filter`, `#history-filter`, `.field.history-filter`, `.history-filter label`) has an `index` smaller than the `.hide` rule's**; the same order requirement holds for `filter-empty`. Matching uses a token test such as `/[.#]history-filter(?![\w-])/`. (d) **No such rule declares `display`**, using a regex of the form "start-of-body or semicolon, optional whitespace, `display`, optional whitespace, colon" with the `i` flag, i.e. the alternation group is the plain `(^` + pipe + `;)` with **no backslash before the pipe** (the architecture table prints a backslash before the pipe only because of Markdown table escaping; the test file must not contain it), matched **case-insensitively** (`DISPLAY:`, `Display :` are caught). (e) Because `@media` blocks are flattened by the parse and always land after `.hide`, any mobile/media override naming these classes **fails the order check by design**; the plan requires such an override to be a top-level rule placed before `.hide`. (f) The widened check also flags descendant selectors such as `.history-filter label { display… }` (conservative, safe side; recorded so an implementer is not surprised). (g) Optional, not committed: the implementer sanity-checks the parser against scratch CSS variants (rule after `.hide`; `.field.history-filter{display:flex}`; `#history-filter{display:flex}`; `DISPLAY: block`) and records the outcome in `implementation-notes.md`. NT-16 counts as 1 new test. | Not Started | C1 |
| **T-011** | P0 | **Integration tests NT-3, NT-4, NT-5, NT-11.** NT-3: mixed-data load; Income/Expenses show only matches; back to All restores everything; the stored envelope string is identical before and after. NT-4: `#balance-amount` text and `hidden` identical under All, Income and Expenses. NT-5: add while Income is selected: filter stays Income; an added Expense is not rendered; balance updates; `#save-status` shows "Transaction added."; an added Money Received is shown. NT-11: `select.value = "bogus"` then `change` → select written back to `"all"`, `getActiveFilter() === "all"`, all items shown; also `"__proto__"`. | `tests/app.test.cjs` | T-005, T-006, T-007, T-008 | (a) Four new tests. (b) Observations use `collectText`/`children` of `#transaction-history`, `elements[...]` state and `getActiveFilter()`. (c) NT-5 submits through the fake form as the existing tests do. (d) No fake-DOM API outside H-5 is used. | Not Started | C2 |
| **T-012** | P0 | **Integration tests NT-6, NT-7, NT-8, NT-12.** NT-6: Income with no Money Received → "No Income transactions found."; Expenses with no expenses → "No Expenses transactions found."; zero stored records with Income selected → filtered message; no rows; `#empty-state.hidden === true`. NT-7: zero records and All → "No transactions yet…" state (`#empty-state.hidden === false`), no filter message. NT-8: the filtered-empty element is a child of `#transaction-history`, has `tagName` `"p"` and the exact text. NT-12: after a successful initial load with zero records the wrapper has no `hide` token (`hasClass`) and `select.value === "all"` (non-trivial thanks to H-2). | `tests/app.test.cjs` | T-005, T-006, T-007, T-008 | (a) Four new tests. (b) NT-12 passes only if the success path really calls `showElement(historyFilter, true)` (verified by reasoning: fake wrapper starts with `hide`). (c) Messages are asserted verbatim from the fixed wording. | Not Started | C2 |
| **T-013** | P0 | **Integration tests NT-9 and NT-10.** NT-9: load mixed data (wrapper has no `hide`); change to Income and assert the filtered list; `options.failReads = true` and `dispatch("click")` on `#retry-load` → wrapper has `hide`, `#load-error.textContent` non-empty, `#balance-amount.hidden === true`; `options.failReads = false` and click retry again → wrapper has no `hide`, `select.value === "all"`, `getActiveFilter() === "all"`, all items shown. NT-10: a new `createApp` on the same storage starts at All (`select.value`, `getActiveFilter()`, all items); a counting wrapper on `storage.setItem` installed after `createApp` records zero calls during filter changes and the envelope string is unchanged. | `tests/app.test.cjs` | T-005, T-006, T-007, T-008 | (a) Two new tests. (b) NT-9 does not assert "no `hide`" on `#load-error`/`#retry-load` (trivial with the fake). (c) NT-10 seeds a valid envelope so no migration write occurs at load. | Not Started | C2 |
| **T-014** | P0 | **Guard tests NT-13 and NT-15 (P-12 items 2 and 4).** NT-13 (not-ready half): load mixed data with an `options` object; select Income and `change` (succeeds); `options.failReads = true` and click `#retry-load` → load failure (history `children.length === 0`, `#empty-state.hidden === true`, wrapper has `hide`); record `before = getActiveFilter()` and the stored envelope; set `select.value = "expenses"` and `change`; assert `getActiveFilter() === before`, `select.value === before`, `children.length === 0`, `#empty-state.hidden === true`, wrapper still `hide`, envelope unchanged. NT-15 (`isLoading` half, re-entrancy): load mixed data; select Expenses and `change`; record `listBefore = children[0]`; replace `storage.getItem` with a **recording-only stub** that, on its first call, sets `select.value = "income"`, dispatches `change`, records `{selectValue, active: getActiveFilter(), sameList: children[0] === listBefore}` (and any error thrown by the dispatch) into an outer variable, then delegates to the original `getItem`; `dispatch("click")` on `#retry-load`; restore `getItem` in `finally`. | `tests/app.test.cjs` | T-005, T-006, T-007, T-008 | (a) Two new tests. (b) NT-13 compares to `before` (does not hard-code `"income"`). (c) **The NT-15 stub contains no `assert` call**: `load()` wraps `getItem` in a try/catch (V-7), so a throw inside the stub would surface as a load failure instead of a test failure. (d) All NT-15 assertions run **after** `dispatch("click")` returns, against the recorded values. (e) NT-15 asserts: the stub fired (non-vacuous); during the load `selectValue === "expenses"`, `active === "expenses"`, `sameList === true`; after the load `getActiveFilter() === "all"`, `select.value === "all"`, all items shown. (f) `getItem` is restored in `finally` and the stub fires only once. (g) NT-15 fails if the reset to All sits before `load()` (T-006 AC-a). (h) Optional strengthening, **no new test** (decision OD-4): NT-13 also records `getActiveFilter()` before the failed retry and asserts it is unchanged after it, proving the failure path does not reset. | Not Started | C2 |
| **T-015** | P0 | **Local run, diff review and `implementation-notes.md`.** Run `node --test tests/` against the changed files; record the exact command, exit code and the reported counts (planned: 31 tests = 15 existing + 16 new); inspect the actual diff for scope, unintended changes, secrets, and that nothing under `.claude/` or `AgentOutput/` requirements/architecture/design-review files changed; write `AgentOutput/KAN-4/implementation-notes.md`. | `AgentOutput/KAN-4/implementation-notes.md` (new, Stage 5 artifact); reads all changed files | T-001..T-014 | (a) The recorded outcome is the **actual** run result; never "expected". (b) Planned total 31 is compared with the reported count; any mismatch is reported, not hidden. (c) The diff touches only `index.html`, `styles.css`, `script.js`, `tests/app.test.cjs` (and the notes artifact); no new dependency, build file or `.claude/` change. (d) Each of T-001..T-014 shows its acceptance criteria as met/not met with evidence. (e) If tests cannot be executed in the environment, the result is recorded **Not Verified** and the blocker in §4 (B-2) is reported. | Not Started — **Blocked for acceptance by B-2** | C2 |
| **T-016** | P2 | **Documentation: correct DR-023 wording in `architecture.md` (P-12 item 6).** `architecture.md` is an approved artifact in `AgentOutput/` (not production code), so this task **needs explicit human approval before any edit** and must preserve all other content. Verified wording changes: **(§8 Data flow, "Key points", last bullet)** "Because `renderHistory` builds before mutating, a refresh failure leaves the DOM as it was (§4.3)" → "Because `renderHistory` builds before mutating, a failure in the build step leaves the DOM as it was (§4.3); failures in the DOM-mutation steps or in `renderBalance` are not atomic". **(E12)** "One test asserts `index.html` contains each id. Another asserts no `id="(budget\|expense-title\|edit\|delete)…"`." → "One test (the `index.html` test) asserts that each id is present and also asserts no `id="(budget\|expense-title\|edit\|delete)…"`." **(E14)** "(Stated in `design-review.md` DR-005; the implementation must re-confirm against the code.)" → state that `showElement` null-safety and the unguarded `emptyState`/`balanceAmount` were verified against `script.js` at Design Review (§12.3 d, §13) and re-verified for the plan (V-5); no re-confirmation is outstanding. **(E18)** "The retry button's `click` listener is `loadTransactions` and is registered unconditionally" → "…is registered inside `if (retryLoadButton)` (always true in the harness because `retry-load` is in the id list)". Optional, separate decision OD-3: the stale approval-status text (revision-history v3 row "Awaiting Human Approval", §14 "v3 NOT yet approved", §14 "Document status: Revised v3 — Awaiting Human Approval") versus the header "Approved v3". | `AgentOutput/KAN-4/architecture.md` (sections §8, E12, E14, E18 only; all verified present at the quoted wording) | None (an approval gate, not a code dependency) | (a) Human has explicitly approved this exact edit. (b) Only the four quoted passages change; counts (15/16/31), AD/NT/H ids and all requirement text remain untouched. (c) A diff or byte-size comparison is recorded. (d) `design-review.md` and `requirements.md` are not edited. (e) The `.claude/` tree is not touched. | **Blocked — awaiting human approval** (B-1) | D |
| **T-017** | P0 | **Verification run (Stage 7).** Re-run `node --test tests/` on the reviewed implementation and record the command, exit code and counts; confirm 31 total; run any available lint/static checks (none configured: Not Found in `CLAUDE.md`). | `AgentOutput/KAN-4/verification-report.md` (Stage 7 artifact) | T-015 | (a) Result is `Passed`/`Failed`/`Blocked`/`Not Verified` with evidence. (b) 15 existing + 16 new = 31 is reported against the actual number. (c) A failing result stays `Failed`; a pre-existing unrelated failure is reported separately. | Not Started — **Blocked for acceptance by B-2** | E |
| **T-018** | P0 | **Manual checks M-1..M-10 with a results record.** Execute architecture §10.1 in a real browser with at least one screen reader; fill the results table (browser + version, screen reader + version/OS, date, tester, result, notes). DR-007 is accepted only with M-7; DR-008 only with M-8. | `AgentOutput/KAN-4/verification-report.md` | T-015 | (a) All ten rows are recorded as `Passed`/`Failed`/`Not Verified` with evidence. (b) M-3/M-4 outcomes are recorded for R-2; M-9 is recorded only (DR-009 deferred); M-10 is recorded as a known limitation, not a failure. (c) Any row not executed stays `Not Verified`, never `Passed`. | Not Started — **Blocked by B-3** | E |
| **T-019** | P0 | **Document R-1 in the Verification report and in the PR summary (and the PR changelog).** State that "No transactions yet. Add one to get started." is not announced (outside the live region), so NFR-001/AC-5.2 are **only partially met**; do not claim them fully met. Include R-2 and the M-1..M-10 status. The changelog lives in `pr-summary.md` (the repo has no changelog file, V-12). | `AgentOutput/KAN-4/verification-report.md`, `AgentOutput/KAN-4/pr-summary.md` (Stage 8 artifact) | T-017, T-018 | (a) R-1 text appears in both artifacts. (b) NFR-001/AC-5.2 are described as partially met. (c) Test and manual results are the recorded actuals. (d) No commit/push/PR is performed without its own explicit authorization. | Not Started | E |

## 3. Dependency Order

Execution order (every dependency points to an earlier task; the graph is acyclic, checked in §3.2):

1. **T-001** → 2. **T-002** (independent of T-001; either order) → 3. **T-003** → 4. **T-004** → 5. **T-005** and **T-006** (both need T-003, T-004; any order) → 6. **T-007** → 7. **T-008** → 8. **T-009** and **T-010** (any order) → 9. **T-011**, **T-012**, **T-013**, **T-014** (any order) → 10. **T-015** → 11. **T-016** (any time after explicit approval; independent) → 12. **T-017** and **T-018** (after Stage 6 Code Review is approved) → 13. **T-019**.

### 3.1 Batching recommendation (each batch needs its own approval before production code or test edits)

| Batch | Tasks | Content | Check after the batch (actual results to be recorded, none claimed here) |
|---|---|---|---|
| **A — markup + CSS** (recommended first) | T-001, T-002 | `index.html`, `styles.css` only | `git diff` scope; run `node --test tests/` and expect the 15 existing tests to pass (expectation, **Not Verified**). |
| **B — script logic** | T-003, T-004, T-005, T-006 | `script.js` only | Run `node --test tests/`; the 15 existing tests should still pass because the new element guards make missing test ids harmless (§4.5; expectation **Not Verified**). Reviewer checks T-006 AC-a (reset position). |
| **C1 — harness + static/unit tests** | T-007, T-008, T-009, T-010 | `tests/app.test.cjs` only | Run; expected count 15 + 4 = 19 at this point (NT-1, NT-2, NT-14, NT-16; expectation **Not Verified**). |
| **C2 — integration tests + run + notes** | T-011, T-012, T-013, T-014, T-015 | `tests/app.test.cjs`, `implementation-notes.md` | Run; planned 31. |
| **D — architecture wording (documentation)** | T-016 | `architecture.md` only | Independent; optional; needs explicit approval. |
| **E — verification / PR documentation** | T-017, T-018, T-019 | Stage 7/8 artifacts | Stage gates apply (Code Review approval first). |

If the human prefers fewer approvals, A+B and C1+C2 can be combined; the task boundaries stay valid.

### 3.2 Dependency validity check

All referenced IDs exist (T-001..T-019). Edges: T-003←T-001; T-004←T-003; T-005←T-003,T-004; T-006←T-003,T-004; T-007←T-001,T-003; T-008←T-001,T-007; T-009←T-003,T-007; T-010←T-002,T-007; T-011..T-014←T-005,T-006,T-007,T-008; T-015←T-001..T-014; T-017←T-015; T-018←T-015; T-019←T-017,T-018. T-016 has none. No cycle exists (every edge goes from a higher to a lower task number).

## 4. Blocked Tasks

| ID | Blocked task(s) | Prerequisite | Decision owner | Exact unblocking condition | Blocks implementation? |
|---|---|---|---|---|---|
| **B-1** | T-016 | Explicit approval to edit the approved `architecture.md` (outside production code; the plan only proposes the edits) | Human (user) | The human approves, in a message that names `architecture.md` and the four passages in T-016 (and states whether OD-3 is included). | **No** — documentation only |
| **B-2** | Acceptance of T-015 and T-017 (not the code edits) | An environment that can run `node --test tests/` against the changed files. `design-review.md` §13 states the repo is not in the workspace and the sandbox cannot run node directly; this plan could not confirm otherwise (**Not Verified**). | Human (user) | The human names how tests are run (local run with output pasted back, or an environment where the repo and node are available) and how repo edits are applied (OD-6). Until then results are recorded `Not Verified`, never `Passed`. | **Acceptance only** |
| **B-3** | T-018 | A tester, a browser with version, and a screen reader with version/OS, none of which is specified in the requirements (**Not Found**) | Human (user) | The tester and environments are named and recorded in the §10.1 results table. | **Acceptance only** |

No task is blocked by a missing design decision. OD-1 (DR-021) is a decision requested at plan approval but is **not** a blocker: the recommended disposition (Accept) matches the approved architecture, so approving this plan with that choice unblocks T-005 fully.

## 5. Testing Strategy

**Planned inventory (fixed): 15 existing + 16 new = 31. Planned, not executed.** Expected kinds: 2 unit (NT-1, NT-14), 2 static (NT-2, NT-16), 12 integration.

| New test | Task | Kind | Key evidence / requirement |
|---|---|---|---|
| NT-1 | T-009 | unit | FR-002/3/4/11, BR-001/2; AC-2.1–2.3, AC-3.1 |
| NT-2 | T-008 | static | FR-001, AC-1.1–1.3, NFR-001; DR-007 attribute, DR-018 class tokens |
| NT-3 | T-011 | integration | AC-2, AC-3, AC-2.4, FR-010 |
| NT-4 | T-011 | integration | FR-008, AC-2.5, BR-003 |
| NT-5 | T-011 | integration | FR-009, AC-2.6, D-005 |
| NT-6 | T-012 | integration | FR-005/6, AC-4.1, 4.2, 4.4, BR-004 |
| NT-7 | T-012 | integration | AC-4.3, FR-006 |
| NT-8 | T-012 | integration | NFR-001, NFR-004, AC-5.2 (partial) |
| NT-9 | T-013 | integration | FR-012, AC-5.1, FR-007, BR-006 |
| NT-10 | T-013 | integration | FR-007, BR-005, D-004, AC-1.3 |
| NT-11 | T-011 | integration | §4.4/§9 defensive normalisation (not a requirement) |
| NT-12 | T-012 | integration | BR-006, D-011, FR-012, AC-4.1 |
| NT-13 | T-014 | integration | §4.4 `!repositoryReady` half, FR-012, FR-007 |
| NT-14 | T-009 | unit | BR-001, FR-002, DR-011 |
| NT-15 | T-014 | integration | §4.4 `isLoading` half, FR-007, FR-008, AD-6, AD-7; verifies P-12 item 2 |
| NT-16 | T-010 | static | NFR-003, FR-012, AC-5.1, BR-006; DR-008, DR-019, DR-020 |

- **Edge cases covered:** interleaved types and order (NT-1); zero stored records with Income/Expenses (NT-6) and with All (NT-7); unknown select values (NT-11, NT-1); not-ready change (NT-13); re-entrant change during load (NT-15); wrapper visible with zero records (NT-12); failure then retry (NT-9); no storage write on filter change (NT-10); markup-like text stays text (existing test plus NT-8).
- **Existing tests:** all 15 must remain unmodified except H-1 (ids in the `index.html` test) and the harness lines H-2/H-4 (T-007, T-008).
- **Cross-realm rule:** JSON round-trip before `deepEqual` (H-7).
- **Not testable in this harness (manual, T-018):** real announcements, layout, computed CSS cascade and focus rings, browser form-state restoration, real keyboard `change` events (M-1..M-10).
- **Documentation tasks:** T-016 (architecture wording, approval-gated), T-019 (R-1 in Verification report and PR). The repo has **no changelog, README or generated-docs convention** (V-12); `doc-sync.yml` skips because no generator exists, so generated-documentation checks are **Not Applicable**.
- **Static analysis / lint:** no configuration found in `CLAUDE.md` or the tree; **Not Found / Not Applicable** unless the human names one.

## 6. Requirement Traceability

Legend: T = task. "Test" lists the NT/M items that exercise it.

### 6.1 Functional requirements

| Req | Implemented by | Verified by |
|---|---|---|
| FR-001 | T-001 | NT-2 (T-008); M-1, M-2 |
| FR-002 | T-003 | NT-1, NT-14 (T-009) |
| FR-003 | T-003, T-004, T-005 | NT-1 (T-009), NT-3 (T-011) |
| FR-004 | T-003, T-004, T-005 | NT-1, NT-3 |
| FR-005 | T-003 (wording), T-004 (render), T-002 (`.filter-empty`) | NT-6, NT-8 (T-012); M-5 |
| FR-006 | T-004 | NT-6, NT-7 (T-012) |
| FR-007 | T-001 (default), T-006 (reset), T-003 (state) | NT-9, NT-10 (T-013), NT-15 (T-014); M-7 |
| FR-008 | T-004 (balance untouched by filter), T-005 | NT-4 (T-011), NT-15 |
| FR-009 | T-004 (submit handler unchanged, honours `activeFilter`) | NT-5 (T-011) |
| FR-010 | T-003, T-005 | NT-1, NT-3, NT-10 |
| FR-011 | T-003 | NT-1 |
| FR-012 | T-006, T-001, T-002 | NT-9, NT-12 (T-012/T-013), NT-13 (T-014), NT-16 (T-010); M-8 |

### 6.2 Non-functional requirements and business rules

| Req | Implemented by | Verified by |
|---|---|---|
| NFR-001 | T-001 (label, native select), T-004 (live-region `<p>`) | NT-2, NT-8; M-1..M-6, M-10; **partial by approved decision R-1 → T-019** |
| NFR-002 | All tasks (no new file/dependency/build step) | T-015 diff review (AC-c) |
| NFR-003 | T-007, T-008 (ids, harness); T-015 | Existing 15 tests unmodified; T-015/T-017 runs |
| NFR-004 | T-003, T-004 (`textContent` only) | NT-8; existing markup-like-notes test |
| NFR-005 | Not Found (no target) | Not Applicable — no task required; not a gap |
| BR-001 | T-003 | NT-1, NT-14 |
| BR-002 | T-003, T-005 | NT-1, NT-3, NT-10 |
| BR-003 | T-004 | NT-4 |
| BR-004 | T-004 | NT-6, NT-7 |
| BR-005 | T-003, T-006 | NT-10; M-7 |
| BR-006 | T-006, T-001 | NT-12; M-8 |

### 6.3 Architecture decisions

| AD | Task | Verified by |
|---|---|---|
| AD-1 `activeFilter` | T-003 | NT-10, NT-13, NT-15 (via `getActiveFilter`) |
| AD-2 `TRANSACTION_FILTERS` | T-003 | NT-1, NT-2, NT-14 |
| AD-3 pure `filterTransactions` | T-003 | NT-1 |
| AD-4 `renderTransactions` split; history first | T-004 | NT-3, NT-4, NT-5 |
| AD-5 filtered-empty `<p>` in the live region; `#empty-state` only for 0 stored + All | T-004 | NT-6, NT-7, NT-8 |
| AD-6 filter change re-renders only history | T-005 | NT-3, NT-4, NT-10, NT-11, NT-13, NT-15 |
| AD-7 reset to All on every successful load; control shown; hidden on failure | T-006 (+ T-001, T-002) | NT-9, NT-12, NT-15 |

### 6.4 Acceptance criteria

| AC | Tasks | Tests |
|---|---|---|
| AC-1, 1.1, 1.2, 1.3 | T-001, T-006 | NT-2, NT-10 |
| AC-2, 2.1–2.4 | T-003–T-005 | NT-1, NT-3 |
| AC-2.5 | T-004 | NT-4 |
| AC-2.6 | T-004 | NT-5 |
| AC-3, 3.1 | T-003–T-005 | NT-1, NT-3 |
| AC-4, 4.1–4.4 | T-004 | NT-6, NT-7, NT-8, NT-12 |
| AC-5.1 | T-006, T-001, T-002 | NT-9, NT-12, NT-16; M-8 |
| AC-5.2 | T-001, T-004 | NT-2, NT-8; M-1..M-6; partial (R-1) |

### 6.5 NT, harness, manual checks and review findings

| Item | Task |
|---|---|
| NT-1, NT-14 | T-009 |
| NT-2 (+ H-2) | T-008 |
| NT-3, NT-4, NT-5, NT-11 | T-011 |
| NT-6, NT-7, NT-8, NT-12 | T-012 |
| NT-9, NT-10 | T-013 |
| NT-13, NT-15 | T-014 |
| NT-16 | T-010 |
| H-1, H-3, H-4, H-5, H-6, H-7 | T-007 |
| H-2 | T-008 |
| M-1..M-10 | T-018 |
| R-1 documentation | T-019 |
| R-2 | T-018 (M-3, M-4, M-6); noted in T-019 |
| DR-001 | T-007 (H-7), T-009 |
| DR-004 | T-004 |
| DR-005 | T-005, T-006 |
| DR-006, DR-017 | T-005, T-014 |
| DR-007 | T-001 (attribute), T-008 (NT-2), T-018 (M-7) |
| DR-008, DR-019, DR-020 | T-002, T-010, T-018 (M-8) |
| DR-018 | T-008 |
| DR-021 | OD-1, T-005 |
| DR-022 | T-006 |
| DR-023 | T-016 |
| DR-009, DR-014 | Deferred; M-9 records only (T-018) |

**Traceability gaps: none.** Every FR-001..FR-012, NFR-001..NFR-004, AD-1..AD-7 and NT-1..NT-16 maps to at least one task. NFR-005 has no target (Not Found) and needs no task. AC-5.2/NFR-001 remain partially met by approved decision R-1 and must be reported that way (T-019).

## 7. Risks, Assumptions and Open Items

### 7.1 Open decisions for the human (none is a blocker unless stated in §4)

| ID | Decision | Proposal / recommendation | Needed before |
|---|---|---|---|
| **OD-1** | **DR-021 disposition:** `activeFilter` is set (and the select written back) before `renderHistory(transactions)`. If the build step ever throws (only possible if stored-data invariants are violated, P-9c), the select and `activeFilter` would show the new filter while the list shows the old one until the next render. | **Accept** (recommended): matches the approved §4.4 step 2, adds no code, and the next successful render heals the view. Alternative: set `activeFilter` only after the build step; this would change the approved §4.4 ordering (renderHistory would need a filter argument or two-phase API) and therefore needs an architecture amendment and approval. No test is planned for either choice. | T-005 (Batch B) approval |
| **OD-2** | Approve the exact scope of T-016 (the four DR-023 passages). | Approve as an optional, documentation-only batch; may be skipped without affecting implementation. | T-016 |
| **OD-3** | Also correct the stale approval-status text in `architecture.md` (revision-history v3 row, §14 "NOT yet approved", §14 document status) which contradicts the header "Approved v3"? | Recommended, but it goes beyond P-12; needs its own approval. Not part of DR-023. | T-016 |
| **OD-4** | Optional strengthening of NT-13 (assert the failure path does not change `activeFilter`; no new test, still 31). | Recommended: it covers the "only after success" rule on the failure path, which NT-15 covers only for the in-flight window. | T-014 |
| **OD-5** | Add an explicit `selected` attribute on the `all` option? | Recommended yes (harmless; makes NT-2's "all selected" assertion unambiguous). The architecture says only "with `all` selected by default". | T-001 |
| **OD-6** | How are repo edits applied and tests run? The repo is not in the workspace; GitHub API file writes create commits on the remote branch, which are **not authorized**. | Human to choose: (a) edits made in a local clone by the human or an authorised tool, with `node --test tests/` output returned; or (b) a separate, explicit commit authorization for API writes. Until chosen, test results are `Not Verified` (B-2). | Batch A |
| **OD-7** | Context choice for implementation: keep the current context or start a fresh one. | Pending (recorded `Pending` in `workflow-session.json`). | Implementation start |

### 7.2 Risks and assumptions

| ID | Item | Status |
|---|---|---|
| R-1 | `#empty-state` text is not announced (outside the live region); NFR-001/AC-5.2 only partially met. | **Accepted** (human). Must be documented in the Verification report and PR (T-019). |
| R-2 | Whole-list re-render in `aria-live=polite` may be read in full; arrow keys on a closed select may fire `change` per keypress. | **Accepted** (human). Manual M-3/M-4/M-6 (T-018). |
| R-3 | DR-009 (focus after retry) and DR-014 (hidden new item) | **Deferred**; M-9 records only. |
| R-4 | Test execution is not possible in this planning environment; all 31-test statements are plans. | Open → B-2. |
| R-5 | `.gitignore` contains only `.claude/`, although `CLAUDE.md` says `AgentOutput/` is git-ignored; `AgentOutput/` does not exist on `feature/KAN-4`. The local `.gitignore` state is **Not Verified**. | Open (U-2): at PR stage stage **only** the reviewed files (`index.html`, `script.js`, `styles.css`, `tests/app.test.cjs`); do not add `AgentOutput/` unless the human decides so. |
| R-6 | NT-15 relies on `loadTransactions` reading storage synchronously through `window.localStorage.getItem` (A-5). A future async repository would make it fail loudly. | Accepted by design. |
| R-7 | NT-16 is a text parse: it does not compute the cascade or specificity; media rules naming these classes fail by design; descendant selectors naming `history-filter` are flagged conservatively (T-010 AC-f). | Accepted; M-8 is the real visual check. |
| R-8 | After Batch B and before C1, new ids are absent from the fake DOM; correctness of the existing 15 tests then relies on the §4.5 guards. | Expectation (**Not Verified**); verified when Batch B is run. |
| R-9 | **Corner case of the reset position (T-006 AC-f):** the reset happens before `renderTransactions`; a render throw after it (invariant violation only) leads to `renderLoadFailure` with `activeFilter` already `"all"`. | Accepted; harmless, same family as DR-021. |
| A-1 | Test counts (15 existing, 16 new, 31) are by reading `tests/app.test.cjs` at blob `43e2e0dc`; re-count at implementation. | Assumption (Not Verified by execution). |
| A-2 | The workspace copy of `architecture.md` (71,918 B) is the approved v3 text; its difference from the 71,684 B reviewed in `design-review.md` §13 cannot be explained. | See U-1. |
| A-3 | No new requirement or scope is added by this plan; all behaviours trace to FR/NFR/AD/NT. | Verified in §6. |

### 7.3 Unresolved inconsistencies

- **U-1:** `architecture.md` is 71,918 bytes now versus 71,684 bytes recorded in `design-review.md` §13; its header says "Approved v3" while the revision-history row and §14 still say awaiting/not yet approved. Cause **Not Verified**; no prior copy is available to diff. Impact: none on the plan (the human approved v3 per `workflow-session.json`), but the human should confirm that the approved text is the current one.
- **U-2:** `CLAUDE.md` says `AgentOutput/` is git-ignored; the repo `.gitignore` lists only `.claude/` (R-5).

## 8. Approval and Readiness

| Item | Status |
|---|---|
| Plan status | **Draft — Awaiting Human Approval** |
| Plan approval | **Not Approved.** Plan creation is not approval. |
| Implementation | **Not authorized.** Requires, in order and each explicit: (1) human approval of this plan; (2) a context choice (**keep the current context** or **start implementation in a fresh context**), recorded in the checkpoint (currently Pending); (3) approval of the **exact first batch** (recommended: Batch A, T-001 and T-002) and of each later batch. |
| Commit / push / PR | **Not authorized.** Each needs its own separate, explicit authorization (see OD-6 for the effect on repo edits). |
| `.claude/` | Protected; not touched and not to be touched by any task. |
| `architecture.md` edits | Only via T-016 after explicit approval. |
| Test results | None. `node --test tests/` has not been run; 31 is a planned count. |
| Blockers for starting Batch A | None (B-1 affects only T-016; B-2 and B-3 affect acceptance only; OD-6 should be answered before edits begin). |
| Next stage | Implementation (Stage 5): not started; requires the approvals above. |
