# Architecture — KAN-4 "Filter transactions by type"

| Field | Value |
|---|---|
| Jira issue | KAN-4 |
| Document status | **Approved v3** (v1 was Approved as drafted; v2 approved in principle subject to P-9..P-11; v3 approved at the Stage 3 final decision; OQ-1..OQ-3 resolved, see section 14 addendum). The 31-test inventory is planned and has NOT been executed. |
| Approval | **v3 approved by the human (user) at the Stage 3 final decision, based on the reported design-review findings; date recorded in workflow-session.json. Approval of the architecture is not test execution or implementation verification.** P-12 items are carried into the implementation plan (no v3.1). |
| Stage | 2 — Architecture Design (revision v3) |
| Repository / branch | `unnathiraju/unncodemie`, `feature/KAN-4` (same commit as `main`, 521fc3f); target `main` |
| Input | `AgentOutput/KAN-4/requirements.md` — **Approved**, 13,324 bytes. It was read in full and its traceability checked against this document during Design Review (`design-review.md` §1, DR-013). v1 of this document had marked it "Not Verified"; that note is corrected here. It was not re-read in the v2 or v3 revisions; the verification evidence is the Design Review. |
| Revision input | `AgentOutput/KAN-4/design-review.md`: sections 3 and 6 (findings and proposals P-1..P-8, applied in v2) and **section 12 re-review (findings DR-015..DR-019, proposals P-9..P-11, human-approved; applied in v3)**. The design review itself is not modified. |
| Repo files read (GitHub API, `feature/KAN-4`) | `index.html`, `script.js`, `styles.css`, `tests/app.test.cjs`, `CLAUDE.md` — all read in full during v1 and (per `design-review.md` §1) re-read at Design Review. **For v3, `tests/app.test.cjs` (blob sha `43e2e0dc`, 15,654 bytes), `index.html` (3,595 bytes), `script.js` (15,345 bytes) and `styles.css` (2,829 bytes) were re-read via the GitHub API on `feature/KAN-4`** to verify the test count, harness limits, load/handler flow and CSS rule order. `.claude/` is protected and was not inspected or edited. |
| Not run | `node --test tests/` was not executed (repo is not in the workspace) → **Not Verified**. No test result is claimed. |
| Test-plan counts (v3) | **15 existing + 16 new = 31 total** (planned; counted by reading, never executed). Details: §10 FINAL TEST INVENTORY. |

### Revision history

| Version | Status | Changes |
|---|---|---|
| v1 | Approved as drafted by the human (Stage 2 gate) | Initial architecture; OQ-1..OQ-3 resolved. |
| v2 | Approved in principle by the human, subject to P-9..P-11 (not a final approval) | Applies human-approved design-review changes P-1..P-8. No requirement or approved-decision change. |
| v3 | **Approved by human (user) at the Stage 3 final decision** | Applies human-approved design re-review changes P-9, P-10, P-11 (DR-015..DR-019): corrected test counts (15 existing + 16 new = 31), wording fixes, harness initial-state and observation mechanics, re-entrancy test, static CSS-order test. No requirement, scope or approved-decision change. |

v2 changes (mapped to design-review proposals):

| Proposal | Finding | Applied in | Summary |
|---|---|---|---|
| P-1 | DR-004 | §4 (AD-4, §4.3), §5, §8, §9 | `renderHistory` builds fully before mutating the DOM; runs before `renderBalance`; `emptyState.hidden` is the last DOM mutation inside `renderHistory` (wording corrected in v3, P-9). |
| P-2 | DR-006 | §4 (AD-6, §4.4), §5, §8, §9, §10 | Single definition of the filter change handler; §5 and §9 now agree. |
| P-3 | DR-007 | §5 (`index.html` row), §10.1 | `autocomplete="off"` on `select#transaction-filter`. |
| P-4 | DR-005 | §4 (§4.5), §5, §9 | Null-guards for `transactionFilterSelect` / `historyFilter`, behaviour stated precisely. |
| P-5 | DR-008 | §5 (`styles.css` row), §12 | No `display` on `.history-filter`; new rules placed before `.hide`. |
| P-6 | DR-001, DR-010, DR-011 | §10 | Four test-plan additions; test count then updated from 11 to 14 new tests (superseded by v3: 16 new tests, 31 in all). |
| P-7 | DR-003, DR-007, DR-008, DR-009 | §10.1 | Manual Verification procedure plus OQ-3 screen-reader/keyboard check, with a results table. |
| P-8 | DR-013 | Header, §5, §9 | Corrected `requirements.md` input note; §5/§9 wording made consistent. |
| — | DR-002, DR-003 | §12, §14 | R-1 and R-2 recorded as accepted risks with their required follow-up. |

v3 changes (mapped to design re-review proposals, `design-review.md` §12.6):

| Proposal | Finding | Applied in | Summary |
|---|---|---|---|
| P-9 (a) | DR-015 | Header, revision history, §10, §12 (R-5, A-4), §13, §14 | Existing tests re-counted from the actual file: **15** (16 is the fake-DOM id count in `createApp`). New and total counts updated everywhere: 16 new, 31 total. |
| P-9 (b) | DR-016 | Revision history (v2 P-1 row), §4.3, §5, §7, §8, §14 | Every earlier statement that `emptyState.hidden` is applied as the final step is reworded to "last DOM mutation inside `renderHistory`" (it is not the last statement of the whole render; the balance text follows). |
| P-9 (c) | DR-016 | §4.3, §9 | One consistent statement of what can and cannot throw: the build step cannot throw on data that passed `isStoredTransaction`; it can only throw if that invariant is violated, and then the DOM is unchanged. |
| P-10 (a) | DR-018 | §10 (H-2, NT-2, NT-9, NT-12), §12 R-5 | Fake `#history-filter` initialised with `className` `"field history-filter hide"` (exact mechanism in §10 H-2). Tests 9 and 12 redesigned so they cannot pass trivially. |
| P-10 (b), (c) | DR-017 | §4.4, §10 (NT-15), §12 A-5 | `isLoading` branch no longer labelled "Not Testable". A re-entrancy test (NT-15) **is included**, with a concrete synchronous mechanism. |
| P-10 (d) | DR-017 | §10 (H-4, NT-13) | `activeFilter` is observed through a read-only `getActiveFilter()` getter added to the test-owned `__appTest` export string, plus the select resync. |
| P-11 (a) | DR-019 | §10 (NT-2), §12 R-7 | NT-2 additionally asserts `autocomplete="off"` on `select#transaction-filter` (extends an existing planned test; adds no test). |
| P-11 (b) | DR-019 | §10 (NT-16), §5 `styles.css` row, §12 R-6 | Static CSS-order test **is included** (NT-16): text check of `styles.css`, no CSS engine. |

---

## 1. Architecture overview and objectives

Add a client-side **view filter** (All / Income / Expenses) to the Transaction history card of the existing static, dependency-free app. The filter changes only what is rendered. It never changes the stored transactions, `localStorage`, or the balance.

Objectives:
- Smallest change that satisfies AC-1…AC-4 plus the derived AC-5.x.
- Keep the app static, dependency-free and with no build step (NFR-002).
- Preserve existing behaviour and tests (NFR-003).
- Keep the logic in a pure, unit-testable helper.

## 2. Requirements and constraints (summary)

- **Functional:** FR-001…FR-012 (control, mapping, filtering, All, filter-specific empty messages, distinct empty states, default All, balance over all, keep filter on add, view-only, insertion order, load-error behaviour).
- **Non-functional:** NFR-001 accessibility; NFR-002 static, no dependencies; NFR-003 existing behaviour and `node --test tests/`; NFR-004 text-only rendering; NFR-005 no performance target (**Not Found**).
- **Business rules:** BR-001…BR-006 and resolved decisions D-001…D-014 apply as supplied.
- **Out of scope:** date, amount or text filters; sorting; storage schema changes; add-form changes; balance-calculation changes; persisting the filter; result counts; edit/delete.
- **Constraints from the repo:**
  - Test harness is `node:vm` plus a `FakeElement` fake DOM with a fixed id list.
  - `FakeElement` has only `classList.toggle`, with no `add`, `remove` or `contains`.
  - It has no `querySelector`, `dataset` or `options`.
  - `dispatch()` supplies no `event.target`.
  - `script.js` is a classic script with no modules.
  - Results returned from code run in the `node:vm` context are created in a different realm from the test file (see §10, JSON round-trip rule).
  - `createApp` builds every fake element from a flat id list with no per-id options, so a non-default initial `className` or `value` must be assigned after creation (§10 H-2).
  - Module-level `let` variables (`activeFilter`, `isLoading`, `repositoryReady`) are not on `globalThis`; tests can reach them only through the test-owned `__appTest` export string (§10 H-4).

## 3. Existing system context (verified in code)

| # | Fact | Where |
|---|---|---|
| E1 | `TRANSACTION_TYPES = ["Expense","Money Received"]`; stored envelope `{schemaVersion:1, transactions:[{id,type,amountInPaise,date,note?}]}` under key `"transactions"`. | `script.js` |
| E2 | `transactionRepository.load()` validates every stored record with `isStoredTransaction`, so only the two known types can reach the UI. Any invalid record throws, which becomes a load failure. | `script.js` |
| E3 | `calculateAvailableBalance(list)` is pure and starts at 10_000 paise. | `script.js` |
| E4 | Module state is `let transactions = []`, plus `repositoryReady`, `isSaving` and `isLoading`. | `script.js` |
| E5 | `renderTransactions(nextTransactions, balanceInPaise)` builds `div.transaction-list` of `article.transaction-item`, calls `transactionHistory.replaceChildren(list)`, sets the balance text and `hidden=false`, and sets `emptyState.hidden = nextTransactions.length !== 0`. | `script.js` |
| E6 | `renderTransactions` is called from `loadTransactions()` (before `transactions = loadedTransactions`) and from the submit handler after a successful save (`renderTransactions(transactions, updatedBalance)`). | `script.js` |
| E7 | `renderLoadFailure` sets `repositoryReady=false`, disables save, hides balance and empty-state, clears history, shows `#load-error` and `#retry-load` (via `showElement`, which toggles class `hide`). | `script.js` |
| E8 | Item text is set with `textContent` only. A test asserts markup-like notes render as text and no `img` tag appears. | `script.js`, tests |
| E9 | History card order is `h2#history-heading`, `p#load-error.hide`, `button#retry-load.hide`, `p#empty-state[hidden]` (static text "No transactions yet. Add one to get started."), `div#transaction-history[aria-live=polite]`. **`#empty-state` is outside the live region.** | `index.html` |
| E10 | The transaction `<form>` is a separate section. A history control placed outside it is not touched by `form.reset()`. | `index.html` |
| E11 | `.field`, `.field label` and `.field select` styles exist, with focus styles and a 2.75rem min-height. `.field` is `display:flex`. `.hide` is `display:none`, defined near the end of the file with the same single-class specificity as `.field`. `#empty-state` has its own grey, margin-0 style. | `styles.css` |
| E12 | `createApp()` has a fixed 16-id list (16 is the id count; the file has 15 tests, see E16) and exposes helpers via `globalThis.__appTest`. One test (the `index.html` test) asserts that each id is present and also asserts no `id="(budget\|expense-title\|edit\|delete)…"`. | tests |
| E13 | `CLAUDE.md` confirms: static app, no build step, tests with `node --test tests/`. | `CLAUDE.md` |
| E14 | `showElement` is null-safe; `emptyState` and `balanceAmount` are used unguarded today; `transactionForm` uses an `if (transactionForm)` guard pattern. (Verified against `script.js` at Design Review, `design-review.md` §12.3 d and §13, and re-verified for the implementation plan, `impl-plan.md` V-5; no re-confirmation is outstanding.) | `script.js` |
| E15 | The existing migration test wraps vm-realm results in `JSON.parse(JSON.stringify(...))` before `assert.deepEqual`. (Stated in `design-review.md` DR-001; confirmed at v3 in the legacy-migration test.) | tests |
| E16 | **(verified at v3)** `tests/app.test.cjs` has **15** top-level `test(` cases: 1 `index.html` integration test, 6 unit tests (amount parsing, balance, calendar dates, validation, legacy migration, malformed legacy) and 8 integration tests (empty app and save, invalid submission, reload, markup-like notes, failed save, corrupt storage, read failure and retry, unsafe legacy value). Counted by reading; not executed. | tests |
| E17 | **(verified at v3)** `FakeElement` constructor sets `className = ""`, `value = ""`, `hidden = false`. `classList` has only `toggle(name, force)`, implemented over the `className` string (Set of whitespace-split tokens, re-joined). `createApp` creates all elements with `new FakeElement()` from the id array and then sets only `element.id`, `elementsById` on the form and `elements["transaction-type"].value = "Expense"`. There is no per-id initial `className`. | tests |
| E18 | **(verified at v3)** `loadTransactions()` runs synchronously: it sets `isLoading = true`, calls `transactionRepository.load()` → `readTransactionStorage()` (returns `window.localStorage`) → `storage.getItem("transactions")`, then renders and sets `repositoryReady = true`. The retry button's `click` listener is `loadTransactions` and is registered inside `if (retryLoadButton)` (always true in the harness because `retry-load` is in the id list), so a test can `dispatch("click")` at any time. In `createApp`, `window.localStorage` is the same object returned by `createStorage`, so a test can replace its `getItem`/`setItem`. `options.failReads` is read on every `getItem` call. | `script.js`, tests |
| E19 | **(verified at v3)** The test file already reads `index.html` and `script.js` as text via `fs.readFileSync(path.join(__dirname, "..", name), "utf8")` (`htmlSource`, `appSource`). `styles.css` is not read today. In `styles.css`, `.field` is `display:flex`; `.hide{display:none}` is a single top-level rule located after all component rules and before the `@media (max-width: 600px)` block; no comments are present. | tests, `styles.css` |

## 4. Proposed architecture

**Style:** unchanged single-page, single-script structure. A small view-state variable and a pure helper are added to `script.js`, and a labelled `<select>` to `index.html`. There is no new module, file or dependency.

**Core decisions (AD-1..AD-7 approved in v1; AD-4 and AD-6 clarified in v2):**
- **AD-1** One new module-level state variable, `activeFilter` (default `"all"`), is session-local and never persisted.
- **AD-2** A declarative constant `TRANSACTION_FILTERS` is the single source of truth for key, label, matching type and empty message.
- **AD-3** A pure helper `filterTransactions(allTransactions, filterKey)` returns a new array in original order and never mutates its input.
- **AD-4** `renderTransactions(all, balance)` keeps its signature and its callers. Callers always pass the **full** list and the balance over the full list. It is split internally into a history part (`renderHistory`) and a balance part (`renderBalance`). **v2 (P-1):** `renderHistory` runs first, then `renderBalance` (see §4.3).
- **AD-5** The filtered-empty message is rendered **inside `#transaction-history`**, the existing live region, as a text-only `<p>`. The existing `#empty-state` element is reused only for the "no data and All" case.
- **AD-6** A filter change re-renders **only the history part**. It does not touch the balance or storage. **v2 (P-2):** the change handler is defined in §4.4.
- **AD-7** On every successful `loadTransactions()`, `activeFilter` is reset to `"all"` before rendering and the control is shown. On `renderLoadFailure` the control wrapper is hidden.

### 4.1 `TRANSACTION_FILTERS` (proposed)

| key | label | `type` matched | empty message |
|---|---|---|---|
| `all` | All | none (`type: null`, match every record) | none (uses existing `#empty-state`) |
| `income` | Income | `"Money Received"` | `No Income transactions found.` |
| `expenses` | Expenses | `"Expense"` | `No Expenses transactions found.` |

- Lookup uses `Array.find` on this array. An unknown key falls back to the `all` entry.
- This avoids prototype-key pitfalls such as `"constructor"` or `"__proto__"` that a plain-object lookup would have.
- Every non-null `type` here must be a member of `TRANSACTION_TYPES` (guarded by a test, see §10, DR-011).

### 4.2 Render decision table (inside the history part)

| visible items | `activeFilter` | all stored count | Output in `#transaction-history` | `#empty-state.hidden` |
|---|---|---|---|---|
| > 0 | any | > 0 | `div.transaction-list` with matching items, in original order | `true` |
| 0 | `all` | 0 | empty `div.transaction-list` (same as today) | `false` ("No transactions yet…") |
| 0 | `income` / `expenses` | ≥ 0 | `<p class="filter-empty">` with the filter's message, no list rows | `true` |

- Under `all`, with at least one stored record, the visible count is never 0, so that row is not reachable.
- Combinations such as Income selected with zero stored records show "No Income transactions found." (AC-4.1, BR-004). "No transactions yet…" shows only for zero stored records and All selected (AC-4.3).
- This replaces `emptyState.hidden = nextTransactions.length !== 0`, which would wrongly show "No transactions yet" for a filtered-empty list (FR-006).

### 4.3 Render ordering and partial-update safety (v2, P-1 / DR-004; wording made precise in v3, P-9 / DR-016)

`renderTransactions(all, balance)` calls, in this order:
1. `renderHistory(all)`
2. `renderBalance(balance)`

`renderHistory(all)` follows this sequence:
1. Compute `visible = filterTransactions(all, activeFilter)`.
2. **Build the whole history content in local variables first**: the `div.transaction-list` with all items (via `createTransactionElement`), or the `<p class="filter-empty">`. **No DOM element is mutated during this step.**
3. Only after step 2 has completed without throwing, mutate the DOM: `transactionHistory.replaceChildren(content)`.
4. Apply `emptyState.hidden` (per the §4.2 table) as the **last DOM mutation inside `renderHistory`**.

**What can and cannot throw (single statement, also used by §9):**
- **Cannot throw on data that passed `isStoredTransaction`:**
  - `filterTransactions` and the filter-entry lookup. They read only `type`.
  - The build step (step 2). `createTransactionElement` calls `formatINR` (throws `RangeError` only if `amountInPaise` is not a safe integer) and `formatTransactionDate` (throws `TypeError` only if the date is invalid). `isStoredTransaction` already rejects both conditions at load, and `validateTransaction` rejects them at submit.
- **Can throw only if that invariant is violated:** the build step. Because nothing has been mutated yet, a throw leaves the DOM unchanged, and `renderBalance` has not run, so the balance is unchanged too.
- **Pre-existing, not changed by this ticket:** `transactionHistory` and `emptyState` are dereferenced without a null check today (E14). If either element were missing, steps 3 and 4 would throw a `TypeError`.
- Steps 3 and 4 are not expected to throw when those elements exist.
- **`renderBalance` (runs after `renderHistory`)** calls `formatINR(balance)`, which throws `RangeError` only for a non-safe integer. `calculateAvailableBalance` already throws before rendering for any non-safe result, so this is unreachable. If it were reached, the history would already be updated and only the balance stale (the guarantee below covers the build step only, not `renderBalance`).
- **Guarantee (exact):** if the *build step* throws, nothing has been mutated (history, `#empty-state` and balance are all unchanged). Build-before-mutate does not make steps 3–4 or `renderBalance` atomic.

Rationale:
- On the add path, the submit handler's existing catch ("saved, but the history could not refresh") continues to rely on "a throw leaves the DOM unchanged". Build-before-mutate preserves that, and also avoids a new balance beside a stale list.
- Interpretation note: today `emptyState.hidden` is the last statement of the whole `renderTransactions`, after the balance text. With `renderHistory` running before `renderBalance`, it is the last DOM mutation *within `renderHistory`* and is therefore applied just before the balance text. The existing tests assert only end state, so this is not observable (`design-review.md` §12.3a). See §14 (reviewer notes).

### 4.4 Filter change handler — single definition (v2, P-2 / DR-006)

On the select's `change` event, read `transactionFilterSelect.value` (not `event.target`, which the fake DOM lacks), then:

1. **If `!repositoryReady || isLoading`:** resync `transactionFilterSelect.value = activeFilter` and **return**. `activeFilter` is not modified and nothing is rendered.
2. **Otherwise:** normalise the select value (any value not matching a `TRANSACTION_FILTERS` key → `"all"`); if normalised, write it back to `transactionFilterSelect.value`; set `activeFilter` to the normalised value; call **`renderHistory(transactions)` only** (not `renderTransactions`, no balance, no storage).

Notes:
- **`!repositoryReady` half of the guard:** not reachable by a user in a real browser (the control is hidden when `!repositoryReady`; `loadTransactions` and submit run synchronously to completion, DR-012). Reachable in the harness through a synthetic `dispatch("change")` after a load failure. Covered by NT-13.
- **`isLoading` half of the guard (v3, P-10 b/c):** not reachable in a real browser, for the same synchronous-load reason. It **is reachable in the harness by re-entrancy**: `loadTransactions` calls `storage.getItem` while `isLoading` is true and, after an earlier successful load, `repositoryReady` is still true. A test-installed `getItem` stub that dispatches `change` at that moment hits exactly this half of the guard (E18). It is covered by NT-15 and is therefore **not** labelled "Not Testable".
- **Observing `activeFilter` in tests (v3, P-10 d):** through the read-only `getActiveFilter()` getter in the test-owned export string, plus the observable select resync (§10 H-4, NT-13, NT-15). No production accessor is added.
- This is the only definition of the handler; §5, §7, §8 and §9 reference it.

### 4.5 Missing-element guards (v2, P-4 / DR-005)

The new DOM references are `historyFilter` (wrapper) and `transactionFilterSelect`. A missing element must **never** cause a false load failure (a `TypeError` inside `loadTransactions`'s `try` would be caught and shown as "Cannot set properties of null…" by `renderLoadFailure`).

Precise guard behaviour:
- **Listener registration:** `if (transactionFilterSelect) { transactionFilterSelect.addEventListener("change", handler); }`, matching the existing `if (transactionForm)` pattern. If the select is missing, no handler is attached.
- **`loadTransactions` success path:** `activeFilter = "all"` is always set. `if (transactionFilterSelect) { transactionFilterSelect.value = "all"; }` — skipped silently if absent. `showElement(historyFilter, true)` is called unconditionally because `showElement` is already null-safe (E14); the implementation must re-confirm this and add an explicit `if (historyFilter)` check if it is not.
- **`renderLoadFailure`:** `showElement(historyFilter, false)` (null-safe, same note).
- **Change handler resync (§4.4 step 1) and write-back (step 2):** the handler exists only when the select exists, so `transactionFilterSelect.value = …` inside it is safe. No extra guard is required, but an `if (transactionFilterSelect)` check is acceptable.
- **`renderHistory` / `filterTransactions`** use only `activeFilter`, `transactions` and `transactionHistory`/`emptyState`; they reference neither filter element.
- **Result when an element is missing:** the app keeps working with the filter fixed at All; the render and load paths do not throw. This is a robustness choice, not a new requirement.
- **Existing unguarded references** (`emptyState`, `balanceAmount`) are unchanged.
- **Detection:** a missing id in production markup is caught by the static `index.html` required-ids test (§10), not by a runtime error.

## 5. Component responsibilities

| Component | Status | Change / responsibility |
|---|---|---|
| `index.html` — history card | Existing | **Add** directly after `h2#history-heading`: `<div class="field history-filter hide" id="history-filter">` containing `<label for="transaction-filter">Filter by type</label>` and `<select id="transaction-filter" name="filter" autocomplete="off">` with three static options `all`/`income`/`expenses`, labelled All, Income, Expenses, with `all` selected by default. **`autocomplete="off"` is required (v2, P-3 / DR-007)** so the browser does not restore a stale select value on reload or back navigation. Nothing else is changed. The wrapper starts `hide` so a non-functional control never shows if the script fails. |
| `script.js` — constants | Existing file, **proposed addition** | `TRANSACTION_FILTERS`, `DEFAULT_FILTER_KEY = "all"`. |
| `script.js` — state | Existing | **Add** `let activeFilter = "all"` beside `let transactions`. |
| `script.js` — DOM refs | Existing | **Add** `historyFilter` (wrapper) and `transactionFilterSelect` via `getElementById`, **null-guarded as specified in §4.5** (v2, P-4). |
| `script.js` — `filterTransactions` | **Proposed (pure)** | Resolve the filter entry, then `entry.type === null ? [...all] : all.filter(t => t.type === entry.type)`. |
| `script.js` — `renderTransactions` | Existing, **modified** | Calls `renderHistory(all)` **first**, then `renderBalance(balance)` (v2, P-1; §4.3). Signature and call sites are unchanged. |
| `script.js` — `renderHistory(all)` | **Proposed** | Applies `filterTransactions` with `activeFilter`; **builds the entire list or filter-empty `<p>` (with `textContent`) before any DOM mutation**; then `replaceChildren`; then applies `emptyState.hidden` per §4.2 as the **last DOM mutation inside `renderHistory`** (§4.3). Reuses `createTransactionElement` unchanged. |
| `script.js` — `renderBalance(balance)` | **Proposed (extracted)** | The existing balance-text and `hidden=false` statements moved out of `renderTransactions` with no behaviour change; runs after `renderHistory`. |
| `script.js` — change handler | **Proposed** | Exactly as defined in §4.4: if `!repositoryReady \|\| isLoading` → `select.value = activeFilter` and return; otherwise normalise (unknown → `"all"`, write back), set `activeFilter`, call `renderHistory(transactions)` only. Registered only if the select exists (§4.5). |
| `script.js` — `loadTransactions` | Existing, **modified** | In the success path, before `renderTransactions`: set `activeFilter = "all"` and (if the select exists) `transactionFilterSelect.value = "all"`. After success: `showElement(historyFilter, true)`. |
| `script.js` — `renderLoadFailure` | Existing, **modified** | Add `showElement(historyFilter, false)`. |
| `script.js` — submit handler | Existing, **unchanged** | Already calls `renderTransactions(transactions, updatedBalance)`, which now honours `activeFilter`. The filter stays after add (FR-009, D-005). |
| `script.js` — `calculateAvailableBalance`, `transactionRepository`, validation | Existing, **unchanged** | Balance stays over all transactions; storage untouched (FR-008, FR-010). |
| `styles.css` | Existing | **Add** `.history-filter` (e.g. `max-width` about 14rem and a bottom margin), reusing `.field` label and select styles. **Add** `.filter-empty` (margin 0, colour `#5c6678`, matching `#empty-state`). **(v2, P-5 / DR-008) `.history-filter` must NOT set a `display` property** (the `.field` class already supplies `display:flex`, and `.hide` must keep winning). **All new rules (`.history-filter`, `.filter-empty`, and any related rule) must be placed BEFORE the `.hide` rule** in the file, so `.hide { display:none }` stays last among same-specificity rules. **(v3, P-11 b)** Rule order and the absence of `display` on `.history-filter` are checked statically by NT-16 (§10); computed style stays a manual check (M-8). |
| `tests/app.test.cjs` | Existing | See §10. |

## 6. Technology choices and rationale

| Decision | Choice | Alternatives considered | Rationale |
|---|---|---|---|
| Control type | Native labelled `<select>` (D-002) | Radio group; segmented buttons/tabs | Matches the existing Type `<select>` pattern and styles. Native keyboard and screen-reader semantics at no cost. Three options fit. Radios or buttons give a more visible choice but need more markup, CSS and ARIA (`aria-pressed` or `role=tablist`). |
| Updating the view | Re-render the history via `replaceChildren` from the in-memory `transactions` | Hide or show existing DOM nodes with CSS | Mirrors the existing render path. Easy to reason about and test, since the DOM always equals `f(transactions, activeFilter)`. A hide-based approach needs per-node bookkeeping and is awkward for the empty states and for adds. |
| Filtered-empty message | Create a `<p>` inside the live region | Separate static `#filter-empty-state` element; reuse `#empty-state` with swapped text | Inside the live region the message is announced (NFR-001, AC-5.2). It needs no extra id or HTML change. A swapped-text `#empty-state` would blur the two distinct states (FR-006) and still sit outside the live region. |
| Filter definition | Declarative array constant | Inline `if/else` | One place for mapping and wording (BR-001), so it is easy to test and to change the final wording (D-006). |
| Options in HTML | Static `<option>`s, verified against the JS constant by a test | Generate options from JS | Keeps AC-1.1 visible in markup and works before JS runs. A test guards drift. |
| Hide vs disable in load error | Hide the wrapper with the `hide` class (D-012 allows either) | Disable the select | The history is hidden in load-error, so a visible disabled filter would be confusing. `showElement` and `hide` are already used for `#retry-load`. |
| Persistence | None (BR-005) | `sessionStorage` / `localStorage` | Out of scope and prohibited by D-004. |
| Browser form-state restoration | `autocomplete="off"` on the select (v2, P-3) | Rely on `loadTransactions` setting `select.value` | Prevents a stale restored value showing a filter the app is not applying (timing of restoration vs. script is Not Verified; DR-007). |

No new library, build tool or framework is introduced (NFR-002).

## 7. Component diagram

```mermaid
flowchart LR
  subgraph Browser["Browser (static page, no server)"]
    subgraph HTML["index.html — history card"]
      SEL["select#transaction-filter autocomplete=off\n(inside div#history-filter)"]
      EMPTY["p#empty-state"]
      LIVE["div#transaction-history\naria-live=polite"]
      BAL["p#balance-amount"]
    end
    subgraph JS["script.js"]
      STATE["state: transactions, activeFilter"]
      HAND["change handler (new)\nguard: not ready or loading -> resync"]
      CONST["TRANSACTION_FILTERS (new)"]
      FILT["filterTransactions() pure (new)"]
      RH["renderHistory() (new)\nbuild first, then DOM;\nemptyState.hidden = last DOM mutation in it"]
      RB["renderBalance() (extracted)"]
      RT["renderTransactions() (modified)"]
      LOAD["loadTransactions() (modified)"]
      FAIL["renderLoadFailure() (modified)"]
      SUB["submit handler (unchanged)"]
      CALC["calculateAvailableBalance() (unchanged)"]
      REPO["transactionRepository (unchanged)"]
    end
    LS[("localStorage 'transactions'")]
  end
  SEL -- change --> HAND
  HAND -- ready: set activeFilter --> STATE
  HAND -- not ready: resync select --> SEL
  HAND --> RH
  CONST --> FILT
  FILT --> RH
  RH --> LIVE
  RH --> EMPTY
  LOAD --> REPO
  REPO <--> LS
  LOAD --> RT
  SUB --> RT
  CALC --> RT
  RT -- 1st --> RH
  RT -- 2nd --> RB
  RB --> BAL
  LOAD -- reset to All --> STATE
  FAIL -- hide control --> SEL
```

## 8. Data flow

```mermaid
flowchart TD
  A[Page load or Retry click] --> B[transactionRepository.load]
  B -- throws --> F[renderLoadFailure: hide filter, hide balance and empty-state, show error and retry]
  B -- ok: all transactions --> C[activeFilter = all; select.value = all if select exists]
  C --> D[balance = calculateAvailableBalance of ALL]
  D --> E[renderTransactions all, balance]
  E -- 1st --> H[renderHistory all: build content fully, then replaceChildren, then emptyState.hidden as last DOM mutation inside renderHistory]
  E -- 2nd --> G[renderBalance]
  H --> I[visible = filterTransactions all, activeFilter]
  I -- visible non-empty --> J[list of items, insertion order]
  I -- empty and All --> K[show #empty-state: No transactions yet...]
  I -- empty and Income/Expenses --> L[p.filter-empty in live region; #empty-state hidden]
  M[User changes select] --> R{repositoryReady and not isLoading?}
  R -- no --> S[select.value = activeFilter; return, no render]
  R -- yes --> N[normalise value, unknown = all; set activeFilter] --> H2[renderHistory transactions only]
  O[Submit valid transaction] --> P[save to storage; transactions = updated] --> Q[balance over ALL updated] --> E
```

Key points:
- **Where the balance is computed:** always by `calculateAvailableBalance` over the full list, in `loadTransactions` and the submit handler, exactly as today. Filter changes never recompute or write it (FR-008, AC-2.5).
- **Render order:** `renderHistory` runs before `renderBalance`; `renderHistory` builds fully before touching the DOM, and `emptyState.hidden` is its last DOM mutation (§4.3).
- **Filter change:** handled exactly as §4.4. When not ready or loading, the select is resynced to `activeFilter` and nothing renders; otherwise only `renderHistory(transactions)` runs.
- **Add path:** `activeFilter` is untouched. A non-matching new item is not rendered, the balance and "Transaction added." still update, and storage holds the full list (AC-2.6, FR-009).
- **Load failure and retry:**
  - `renderLoadFailure` hides the control.
  - The retry button is shown only in the failure state (verified: it is shown only in `renderLoadFailure`). Every successful `loadTransactions()` therefore resets to All and shows the control (FR-012, AC-5.1).
  - The in-flight `isLoading` guard is unchanged.
- **Failed save, or save OK with a refresh failure:** unchanged. The filter state is not modified. Because `renderHistory` builds before mutating, a failure in the build step leaves the DOM as it was (§4.3); failures in the DOM-mutation steps or in `renderBalance` are not atomic; the next filter change re-renders from the full in-memory list.

## 9. Security and error-handling considerations

- **Output encoding (NFR-004):**
  - All user-derived text (type, amount, date, note) continues to use `textContent`.
  - The filtered-empty message comes from the constant and is also set via `textContent`.
  - No `innerHTML` is introduced.
- **Select values:** the `<select>` value is untrusted (DevTools can alter it).
  - It is only ever used as a lookup key into `TRANSACTION_FILTERS`; it is never inserted into the DOM or evaluated.
  - An unrecognised value normalises to `all`, and the select is reset to match (§4.4 step 2).
  - This is a defensive design choice, not a new requirement.
- **Stored data:**
  - `isStoredTransaction` already guarantees only the two known types are present (E2).
  - Unrecognised stored types are a load failure, so there is no special filter handling (D-013).
- **View-only (BR-002):**
  - `filterTransactions` returns a new array.
  - It never assigns to `transactions` or calls `transactionRepository`.
  - A test must assert that storage and the `transactions` array are unchanged.
- **Error paths:**
  - **What cannot throw (v3, consistent with §4.3):** `filterTransactions`, the filter-entry lookup and the build step of `renderHistory` **cannot throw on data that passed `isStoredTransaction`** (they read `type`, and `formatINR` / `formatTransactionDate` receive already-validated amounts and dates).
  - **What can throw:** that same build step can throw only if a record violates the `isStoredTransaction` invariants. Pre-existing and unchanged: `transactionHistory` and `emptyState` are dereferenced without null checks (E14). Because the build happens before any DOM mutation, a build-step throw leaves the DOM and the balance unchanged. On the add path the submit handler's existing catch reports it. The filter change handler has no try/catch in this design (none is specified or added); a throw there would be an uncaught event-handler error with the DOM unchanged, and it is considered unreachable for validated data.
  - **Change event while not ready or loading (single definition, §4.4):** the handler does **not** simply ignore the event. It resyncs `select.value = activeFilter` and returns, without changing `activeFilter` and without rendering. (v2 replaces the v1 wording "ignored", which conflicted with §5; P-2 / P-8.)
  - **Partial updates:** `renderHistory` builds all content before mutating the DOM and runs before `renderBalance`, so a build failure leaves both the history and balance unchanged (§4.3, P-1).
  - **Missing filter elements:** guarded as in §4.5; they cannot cause a false load failure (P-4).
- **Auth, network, secrets:** Not Applicable. The app is client-only with no backend, and no secrets are involved.

### Accessibility design (NFR-001, AC-5.2)
- **Label:** visible `<label for="transaction-filter">Filter by type</label>`.
- **Keyboard:** native `<select>`. No custom key handling.
- **Focus:** the existing `.field select:focus` style is reused. Focus stays on the select after a change because the select is not re-rendered (it is outside the live region).
- **Announcements:** the new list or filtered-empty `<p>` is inserted into `div#transaction-history[aria-live=polite]`. The filter-specific empty messages are therefore announced. The `aria-live` attributes are not changed in this ticket.
- **Known limitations (accepted, see §12 R-1 and R-2):** "No transactions yet…" in `#empty-state` is not announced; whole-list re-renders may be read in full by some screen readers.
- **No result count** (D-010).

## 10. Test strategy (`tests/app.test.cjs`)

**Verified harness facts** (re-read at v3 from `tests/app.test.cjs` on `feature/KAN-4`; see E16–E19):
- **15 existing tests** (top-level `test(` cases, counted by reading, not executed). The "16" quoted in v1 and v2 was the fake-DOM id count in `createApp`, not the test count (DR-015).
- `FakeElement` API: `className`, `textContent`, `value`, `disabled`, `hidden`, `children`, `attributes`, `classList.toggle(name, force)` only, `addEventListener` (one callback per event name), `dispatch(name)` (event has `preventDefault`, no `target`), `setAttribute`, `removeAttribute`, `append`, `replaceChildren`, `reset`, and an `innerHTML` getter. No `querySelector`, `dataset`, `options`, `classList.add/remove/contains`.
- **How tests access results:** state of `elements[id]` (`textContent`, `hidden`, `className`, `value`, `children`, `attributes`); helpers `collectText` and `collectTagNames`; `transactionsFrom(storage)` or `storage.values`; and `context.__appTest.*`, which are vm-realm values.
- `createStorage(seed, options)` returns the same object the page sees as `window.localStorage`. `options.failReads` and `options.failWrites` are read at call time (the existing retry test flips `options.failReads` between calls).

### Harness changes (required by NFR-003)

| ID | Change | Detail |
|---|---|---|
| H-1 | Add ids | Add `"history-filter"` and `"transaction-filter"` to the `ids` list in `createApp` (16 → 18 ids) and to the id list in the existing `index.html` required-ids test (that edited existing test is not a new test). |
| H-2 | **Initial state mirrors the markup (v3, P-10 a / DR-018)** | `createApp`'s `ids.map(id => [id, new FakeElement()])` cannot carry a per-id initial `className`. Add exactly two assignments immediately after the existing line `elements["transaction-type"].value = "Expense";`: `elements["history-filter"].className = "field history-filter hide";` and `elements["transaction-filter"].value = "all";`. Effect with the real `FakeElement.classList.toggle`: `showElement(historyFilter, false)` leaves `hide` present (idempotent), `showElement(historyFilter, true)` removes it (`"field history-filter"`), and a later `false` re-adds it. A "visible" assertion therefore passes only if the load path really calls `showElement(historyFilter, true)`. NT-2 asserts that the static markup carries the same three class tokens, so fake and markup cannot drift unnoticed. **Fake vs. real initial state (verified at v3 against `index.html` and `FakeElement`):** `FakeElement` starts every element with `className = ""`, `hidden = false`, `disabled = false`, `value = ""`, `attributes = {}`. For the **new** elements the real markup has no `hidden` attribute, no `disabled`, and no `aria-*` attribute on the wrapper or the select (the label association is `for`/`id` only); the wrapper hides via class `hide`. So the fake's `hidden = false`, `disabled = false`, empty `attributes` already match, and only `className` (wrapper) and `value` (select) need the two assignments above. **Difference from existing elements (not changed here):** the existing harness does *not* mirror the markup's initial state for pre-existing hide-initial elements: `load-error`, `retry-load`, `type-error`, `amount-error`, `date-error`, `form-error` and `save-status` have class `hide` in markup but `""` in the fake; `empty-state` and `balance-amount` have the `hidden` attribute in markup but `hidden = false` in the fake; `save-transaction` has `disabled` in markup but `false` in the fake. Existing tests stay meaningful because the script sets that state explicitly on load or failure (for example, `renderTransactions` assigns `emptyState.hidden`, and `showElement` toggles `hide`), and the existing retry test asserts a transition. Only the new wrapper is mirrored, because NT-9 and NT-12 would otherwise pass trivially (DR-018). Aligning the other elements is out of scope for KAN-4 and is noted as a pre-existing harness limitation. |
| H-3 | Test-file helpers | `hasClass = (el, name) => el.className.split(/\s+/).includes(name)` (token check, stricter than the existing `className.includes("hide")`); `cssSource = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8")` next to `htmlSource` (same pattern as the existing file reads); a shared seed builder for a mixed envelope (interleaved Money Received and Expense records) used by NT-3, NT-4, NT-9, NT-13, NT-15. |
| H-4 | Export string additions (test-owned, no production change) | Add to the `globalThis.__appTest` object: `filterTransactions`, `TRANSACTION_FILTERS`, `TRANSACTION_TYPES` (DR-011), and **`getActiveFilter: () => activeFilter`**. The export code is appended to the same script text, so the closure can read the top-level `let` at call time, as the existing export reads `const`s. The getter returns a primitive string, so there is no cross-realm issue. |
| H-5 | No unsupported fake API | Handlers read `select.value` (not `event.target`). Tests set `elements["transaction-filter"].value` and call `dispatch("change")`. No use of `classList.add/remove/contains`, `querySelector`, `dataset` or `options`. |
| H-6 | Existing tests unmodified | All 15 existing tests keep passing unmodified, apart from the id additions in H-1 and the harness lines in H-2 and H-4 (which they do not depend on). |
| H-7 | Cross-realm rule (P-6a / DR-001) | Any array or object returned from the `node:vm` context (for example from `filterTransactions`, `TRANSACTION_FILTERS`, `TRANSACTION_TYPES`) is passed through `JSON.parse(JSON.stringify(x))` before `assert.deepEqual` against test-realm values, as the existing migration test does (E15). Whether strict equality would fail without this was not executed (**Not Verified**); the round-trip is a precaution. Primitives such as the `getActiveFilter()` result need no round-trip. |

### FINAL TEST INVENTORY

**Count summary (single source of truth for the whole document):**

| Item | Count |
|---|---|
| Existing tests in `tests/app.test.cjs` (re-counted at v3, not executed) | **15** |
| New tests (NT-1 … NT-16) | **16** (2 unit, 2 static, 12 integration) |
| **Planned total** | **31** (= 15 + 16) |
| Extensions to planned tests that add no test | NT-2 gains the `autocomplete="off"` and wrapper-class assertions (P-11 a); existing id-list test gains two ids (H-1) |

History: v1 planned 11 new tests (tests 1–11); v2 had 14 (rows 12–14 added); v3 has 16 (rows 15–16 added). None has been run (**Not Verified**). "Test n" elsewhere in this document means NT-n.

**New tests (all proposed; none run):**

| ID | Name | What it asserts | Requirement / AC trace | Fake-DOM / harness notes |
|---|---|---|---|---|
| NT-1 | unit: `filterTransactions` for all, income and expenses | Results for each key; insertion order kept with interleaved types; input array not mutated; unknown key and `"constructor"` / `"__proto__"` fall back to all. | FR-002, FR-003, FR-004, FR-011, BR-001, BR-002; AC-2.1–2.3, AC-3.1 | Uses `__appTest.filterTransactions`. Compare via JSON round-trip or `.map(t => t.id)` after round-trip (H-7). |
| NT-2 | static: `index.html` filter markup | Exactly three `<option>`s with values `all`, `income`, `expenses` and labels All, Income, Expenses; `all` selected; `<label for="transaction-filter">`; the wrapper sits after `#history-heading`, before `#transaction-history`, and outside `#transaction-form`; option values equal the `TRANSACTION_FILTERS` keys; **(v3, P-11 a) the `select#transaction-filter` tag has `autocomplete="off"`**; **(v3, P-10 a) the `#history-filter` tag has class tokens `field`, `history-filter` and `hide`** (ties H-2 to the markup). | FR-001, AC-1.1–1.3, NFR-001; DR-007, DR-018 | Uses `htmlSource` only. Extract the `<select …>` and `<div … id="history-filter" …>` start tags with a regex and assert attributes separately, so attribute order does not matter. Key comparison uses a JSON round-trip. |
| NT-3 | integration: filtering after a load with mixed data | All shows every item; Income and Expenses show only matches; switching back to All restores everything; the stored envelope string is identical before and after the changes. | AC-2, AC-3, AC-2.4; FR-010 | Seed `storage` with a mixed envelope; set `select.value` then `dispatch("change")`; read `collectText(elements["transaction-history"])` and `children`. |
| NT-4 | integration: balance identical under all filters | `#balance-amount` text and `hidden` are the same under All, Income and Expenses. | FR-008, AC-2.5; BR-003 | Read `elements["balance-amount"]`. |
| NT-5 | integration: add while Income is selected | The filter stays Income; an added Expense is not rendered; the balance updates; `#save-status` shows "Transaction added."; a Money Received add is shown. | FR-009, AC-2.6; D-005 | Submit through the fake form as in the existing tests. |
| NT-6 | integration: filtered-empty messages | Income with no Money Received shows "No Income transactions found."; Expenses with no expenses shows "No Expenses transactions found."; zero stored records with Income selected also shows the filtered message; no rows; `#empty-state.hidden === true`. | FR-005, FR-006, AC-4.1, AC-4.2, AC-4.4; BR-004 | Message is a `<p>` child of `#transaction-history`. |
| NT-7 | integration: zero records and All | "No transactions yet…" state (`#empty-state.hidden === false`); no filter message rendered. | AC-4.3, FR-006 | Fresh empty storage. |
| NT-8 | integration: filtered-empty message is inside the live region and text-only | The message element is a child of `#transaction-history`, has `tagName` `"p"`, and carries the exact text. | NFR-001, NFR-004; AC-5.2 | Inspect `children[0]` of the fake history element. |
| NT-9 | integration: control hidden on failure, shown again by retry (**redesigned in v3, P-10 a**) | Start from a successful load with mixed data: assert the wrapper has no `hide` (non-trivial, H-2). Change to Income and assert the filtered list. Set `options.failReads = true` and `dispatch("click")` on `#retry-load`: assert the wrapper now has `hide` (a real visible → hidden transition), `#load-error` has non-empty `textContent`, and `#balance-amount.hidden === true` (the fake starts `false`, so this is also a real transition). Do not rely on "no `hide` class" for `#load-error` / `#retry-load`: the fake starts them with `""`, so such an assertion would be trivial. Set `options.failReads = false` and click retry again: the wrapper has no `hide`, `select.value === "all"`, `getActiveFilter() === "all"`, and the list shows all items. | FR-012, AC-5.1, FR-007; BR-006 | Uses `createStorage(seed, options)` and the existing retry-click pattern. A load-failure-at-startup variant is not used for the hide assertion, because the fake starts with `hide` and that assertion would pass trivially. |
| NT-10 | integration: filter is not persisted and filter changes do not write | A new `createApp` on the same storage starts at All (`select.value === "all"`, `getActiveFilter() === "all"`, all items shown). A counting wrapper installed on `storage.setItem` after `createApp` records zero calls during filter changes, and the stored envelope string is unchanged. | FR-007, BR-005; D-004 | Wrap `storage.setItem` (E18); with a seeded envelope no migration write happens at load. |
| NT-11 | integration: unrecognised select value | `select.value = "bogus"` then `change`: the select is written back to `"all"`, `getActiveFilter() === "all"`, and all items show. | §4.4, §9 (defensive behaviour) | Also try `"__proto__"`. |
| NT-12 | integration: control visible with zero stored records (**strengthened in v3, P-10 a**) | After a successful initial load with zero records: the wrapper has no `hide` token and `select.value === "all"`. Non-trivial: the fake wrapper starts with `hide` (H-2), so this passes only if the success path calls `showElement(historyFilter, true)`. | BR-006, D-011, FR-012; AC-4.1 | Empty storage. Use `hasClass`. |
| NT-13 | integration: change while not ready (**mechanism specified in v3, P-10 d**) | Steps: (1) load mixed data with an `options` object; (2) set `select.value = "income"`, dispatch `change` (ready: succeeds); (3) set `options.failReads = true` and click `#retry-load` → load failure (history `children.length === 0`, `#empty-state.hidden === true`, balance hidden, wrapper has `hide`); (4) record `before = getActiveFilter()` and the stored envelope string; (5) set `select.value = "expenses"` and dispatch `change`. Assert: `getActiveFilter() === before` (state unchanged); `select.value === before` (resynced); `children.length === 0` and `#empty-state.hidden === true` (no list or filter message rendered); the wrapper still has `hide`; the stored envelope is unchanged. | §4.4 (`!repositoryReady` half), FR-012, FR-007; DR-006 | `getActiveFilter()` (H-4) is the direct observation; the select resync and the empty history are independent behavioural observations. Using a stale-but-populated `transactions` array (from step 1) means an erroneous render would visibly add a child. The test compares to `before` and does not hard-code `"income"`. |
| NT-14 | unit: filter types are valid | Every `TRANSACTION_FILTERS` entry with a non-null `type` has a `type` that is a member of `TRANSACTION_TYPES`; at least one non-null entry exists. | BR-001, FR-002; DR-011 | Both read from the `__appTest` export and JSON round-tripped. |
| NT-15 | integration: change during `isLoading` (re-entrancy) (**added in v3, P-10 c**) | Steps: (1) load mixed data successfully (`repositoryReady` is true); (2) set `select.value = "expenses"`, dispatch `change`; record `listBefore = elements["transaction-history"].children[0]`; (3) wrap `storage.getItem` so that on its first call it sets `select.value = "income"`, dispatches `change` and records `{ selectValue, active: getActiveFilter(), sameList: children[0] === listBefore }` before delegating to the original `getItem`; (4) `dispatch("click")` on `#retry-load` (runs `loadTransactions`); (5) restore `getItem` in a `finally`. Assert: the stub fired; **during the load** `selectValue === "expenses"` (resynced to `activeFilter`, not left at `"income"`), `active === "expenses"` (unchanged), and `sameList === true` (nothing rendered by the handler). **After the load** the successful-load path has reset to All (`getActiveFilter() === "all"`, `select.value === "all"`, all items shown). | §4.4 (`isLoading` half), FR-007, FR-008, AD-6, AD-7; DR-006, DR-012, DR-017 | Fully synchronous; uses only `dispatch`, a settable `getItem` property and the getter (E18). `repositoryReady` is true, so only the `isLoading` half of the guard can cause the resync: the test fails if that half is missing. The "stub fired" assertion prevents a vacuous pass. |
| NT-16 | static: `styles.css` rule order and no `display` on `.history-filter` (**added in v3, P-11 b**) | After stripping `/* */` comments, parse top-level rules with `/([^{}]+)\{([^{}]*)\}/g` into `{ selectors, body, index }`. Assert: exactly one rule has the selector `.hide` and its body declares `display: none`; at least one rule targets `.history-filter` and at least one targets `.filter-empty` (so the test is not vacuous); every rule whose selector list contains `.history-filter` or `.filter-empty` has an `index` smaller than the `.hide` rule's; no rule whose right-most selector compound is `.history-filter` declares `display` (`/(^\|;)\s*display\s*:/`). | NFR-003 (existing hide behaviour), FR-012, AC-5.1, BR-006; DR-008, DR-019 | Uses `cssSource` (H-3). See the decision note below. |

### Decisions on the optional and conditional tests (v3)

- **Re-entrancy test NT-15: INCLUDED.** Mechanism: the load is synchronous, so a pending-promise approach does not apply (nothing is async). Instead, the test replaces `storage.getItem` (a property of the same object the page sees as `window.localStorage`, E18), and dispatches `change` from inside that call, where `isLoading` is true and `repositoryReady` is still true. This is reliable because (a) it needs no timers or async, (b) `loadTransactions` always reads storage through `getItem` while `isLoading` is set, and (c) it asserts values captured *during* the load, so the later reset to All cannot mask a failure. **Limitation:** it relies on `loadTransactions` reading storage synchronously through `window.localStorage.getItem`. A future asynchronous repository would require rewriting the test, and it would fail loudly rather than pass silently.
- **CSS-order test NT-16: INCLUDED.** Reliable because the stylesheet is one hand-written file with no preprocessor (NFR-002 forbids a build step), the check is a text parse that ignores whitespace and comments, and the file is read with the same `fs.readFileSync(path.join(__dirname, "..", …))` pattern as `index.html` and `script.js` (E19). **Limitations:** it checks source order and the absence of a `display` declaration. It does not compute the cascade or specificity, and it does not render. It does not support nested CSS or rules moved into `@media`; such a change would fail it, which is intended because §5 requires all new rules before `.hide`. M-8 remains the check for computed style. If the human prefers to drop NT-15 or NT-16, the counts become 15 new / 30 in all (one dropped) or 14 new / 29 in all (both dropped), and every count in this document must be changed together.

**Not testable in this harness (Not Verified until a manual or browser check):** real screen-reader announcements; visual layout; the computed CSS cascade and focus rings (NT-16 checks only the text order); focus location; browser form-state restoration (NT-2 asserts only the attribute); and real `change` events from the keyboard. These are covered by the manual Verification procedure in §10.1. **The `isLoading` branch is no longer in this list:** it is not reachable in a real browser, but it is testable by re-entrancy (NT-15).

### 10.1 Manual Verification procedure (v2, P-7; includes the OQ-3 screen-reader and keyboard check)

Purpose: cover what the fake-DOM harness cannot (DR-003, DR-007, DR-008, DR-009) and the previously approved OQ-3 manual screen-reader and keyboard check. The Verification stage must execute these steps and record the results in the table below. **Nothing here has been run; all results are `Not Verified` until recorded.**

Preconditions: serve or open `index.html` in each target browser; use at least one screen reader and browser combination (to be chosen and recorded by the tester — **Not Found** in the requirements); prepare a data set with a mix of Income (Money Received) and Expense items, and a second data set with 20 or more items.

| ID | Check | Procedure | Expected | Related |
|---|---|---|---|---|
| M-1 | Label and Tab reachability | Tab to the filter control with a screen reader running. | Control reachable by Tab; announced as "Filter by type" with its current value. | NFR-001, AC-5.2 (OQ-3) |
| M-2 | Keyboard change — open select | Change the value using the keyboard on the open list (for example Alt+Down / Space / Enter, Esc to close). | Selection changes the list; results match the filter. | OQ-3 |
| M-3 | **Arrow-key change on the closed select** | With the select focused and closed, press Up/Down arrow keys. Record whether `change` fires per keypress in each browser, whether the list updates on each press, and whether several announcements queue. | List always matches the select value; record any announcement queueing or lag. | DR-003 |
| M-4 | **Long-list announcement behaviour** | With the 20+ item data set, switch All ↔ Income ↔ Expenses and listen. Record whether the screen reader reads the whole list, a partial list, or nothing. | Behaviour recorded; accepted risk R-2 applies; no change to `aria-live` in this ticket. | DR-003, R-2 |
| M-5 | Filtered-empty announcement | Use Income with no Money Received items (and Expenses with no expenses, and with zero stored records). | "No Income transactions found." / "No Expenses transactions found." announced; `#empty-state` not shown. | AC-4, AC-5.2 |
| M-6 | Focus stays on select | After each change, check where keyboard focus is. | Focus remains on the select. | NFR-001 |
| M-7 | **Reload restoration** | Select Income, then reload the page (normal reload and back/forward navigation). | The select shows **All** and the list shows all items; the browser must not restore a stale select value (`autocomplete="off"`). | DR-007, FR-007, BR-005; NT-2 asserts the attribute only |
| M-8 | **Hide/show visuals** | (a) Load normally: control visible. (b) Load with zero stored records: control visible. (c) Corrupt `localStorage["transactions"]` and reload: control NOT visible, error and Retry visible. (d) Fix storage and click Retry: control visible, select shows All. | Control visibility matches; `.hide` wins over `.field` / `.history-filter` display; layout and focus ring look correct. | DR-008, BR-006, FR-012, AC-5.1; NT-9, NT-12, NT-16 cover the logic and source order only |
| M-9 | **Focus after retry** | In the load-error state, activate Retry with keyboard; record where focus lands and what is announced after the retry succeeds. | Pre-existing behaviour: focus likely falls to `body` after the Retry button is hidden (deferred, DR-009). Record only; not a failure for this ticket. | DR-009 |
| M-10 | Known limitation R-1 | With zero stored records, switch from Income (filtered-empty message) to All. | "No transactions yet. Add one to get started." appears but is **not announced** (expected, accepted R-1). Record as a known limitation. | DR-002, R-1 |

**Results record (to be completed at Verification):**

| ID | Browser + version | Screen reader + version / OS | Date | Tester | Result (Passed / Failed / Not Verified) | Notes / evidence |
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

## 11. Dependencies and integration points

- **New dependencies:** none (NFR-002).
- **Internal integration points:** `renderTransactions` (modified; now calls `renderHistory` then `renderBalance`), `loadTransactions`, `renderLoadFailure`, `showElement`, `createTransactionElement` (unchanged), the submit handler (unchanged), and `calculateAvailableBalance` (unchanged).
- **Test-side integration (v3):** `tests/app.test.cjs` additionally reads `styles.css` as text with `fs` (NT-16), in the same way it already reads `index.html` and `script.js`; the test-owned export string gains `getActiveFilter` (§10 H-4). No production file gains a test hook.
- **External:** browser `localStorage` is unchanged. The Jira and GitHub workflow is outside the application.
- **Protected files:** nothing under `.claude/` is touched.

## 12. Risks, trade-offs, assumptions

| ID | Item | Type | Notes / mitigation |
|---|---|---|---|
| R-1 | **(DR-002) `#empty-state` / "No transactions yet. Add one to get started." is not announced.** It sits outside the `aria-live` region (E9). The message appearing, for example when switching from an empty Income view to All with zero records, is not announced. Consequently NFR-001 / AC-5.2 ("results and empty-state changes are announced via the existing aria-live region") are only **partially** met for this one case. | **Accepted risk** (human decision, OQ-2 Option A) | Filter-specific messages are announced. **Must be documented as a known limitation in the Verification report and in the PR summary; NFR-001 / AC-5.2 must not be claimed as fully met.** Manual check M-10 records it. Option B (moving the message into the region) is a separate change and is not made here. |
| R-2 | **(DR-003) Re-rendering the whole list into `aria-live=polite` is announced.** Some screen readers may read the entire (filtered) list on each change; arrow keys on a closed select may fire `change` per keypress in some browsers (browser-dependent, Not Verified). | **Accepted risk** (accepted by design: requirement mandates the existing region; D-010 excludes a count) | **Mitigated by the manual screen-reader check in Verification** (§10.1 M-3, M-4, M-6). The `aria-live` attributes are not changed in this ticket. |
| R-3 | Option values are duplicated in HTML and JS. | Risk | Mitigated by the drift test (NT-2). |
| R-4 | Resetting to All on every successful load is correct only while `loadTransactions` runs at init and from the retry button. | Assumption (verified in current code) | A future caller would need to re-check this. |
| R-5 | The fake-DOM harness is limited. | Constraint | The design uses only APIs the fake supports (`classList.toggle`, `replaceChildren`, `append`, `value`, `className`, `dispatch`). Extending the fake is an alternative but not required. **(v3)** The fake's initial state is aligned with the markup by two assignments in `createApp` (§10 H-2), and `activeFilter` is observed through a test-owned getter (§10 H-4). Planned test inventory: 15 existing + 16 new = 31 total (not executed). |
| R-6 | **(DR-008)** CSS cascade: `.hide` and `.field`/`.history-filter` have the same specificity, so source order decides. A `display` on `.history-filter` placed after `.hide` would silently stop hiding the wrapper; the fake DOM cannot catch this because it applies no CSS. | Risk | Mitigated by design: no `display` on `.history-filter`; new rules placed before `.hide` (§5). **(v3, DR-019)** The rule order and the absence of `display` are also checked by a static text test (NT-16). Computed style and visuals are verified manually (M-8). |
| R-7 | **(DR-007)** Browsers may restore a stale `<select>` value on reload/back navigation (timing Not Verified). | Risk | Mitigated by `autocomplete="off"` (§5). **(v3, DR-019)** NT-2 asserts the attribute is present in the markup; the runtime effect is verified manually (M-7). |
| T-1 | Trade-off: a select is less discoverable than segmented buttons. | Trade-off | Accepted per D-002. |
| T-2 | Trade-off: the filter-empty message lives in the live region while the no-data message stays in `#empty-state`. | Trade-off | Keeps existing behaviour and tests (NFR-003) and the distinct states (FR-006). |
| A-1 | The label text "Filter by type" was an architect proposal. | Assumption → **resolved** | Accepted by human (OQ-1). |
| A-2 | The wrapper is positioned directly after the heading. AC-1.2 only requires "between heading and list". | Assumption | Either position is compliant. |
| A-3 | NFR-005: no performance target (**Not Found**). Filtering is O(n) over an in-memory array. | Assumption | No scalability concern identified. |
| A-4 | **(v3, DR-015)** Test counts (15 existing, 16 new, 31 total) come from reading `tests/app.test.cjs` at `feature/KAN-4` and from the §10 inventory. | Assumption | Not executed (**Not Verified**). Re-count at implementation. |
| A-5 | **(v3, DR-017)** NT-15 assumes `loadTransactions` reads storage synchronously through `window.localStorage.getItem` while `isLoading` is true; NT-13 and NT-15 assume `getActiveFilter` is added to the test-owned export string. | Assumption (verified in current code, E18) | A future asynchronous repository would require rewriting NT-15; it would fail loudly, not silently pass. |

**Scalability / operations:** Not Applicable beyond the O(n) note above. The app is client-only, with no server, deployment or monitoring components.

## 13. Requirements-to-components traceability

| Decision / component | FR | NFR / BR | AC | D |
|---|---|---|---|---|
| `select#transaction-filter` (with `autocomplete="off"`) with 3 static options in the history card, after the heading | FR-001 | NFR-001 | AC-1, 1.1, 1.2, 5.2 | D-001, D-002, D-008 |
| `TRANSACTION_FILTERS` mapping (Income = "Money Received", Expenses = "Expense") | FR-002 | BR-001 | AC-2.1, 2.2 | D-001 |
| Pure `filterTransactions` (new array, order preserved) | FR-003, FR-004, FR-010, FR-011 | BR-002 | AC-2, 2.3, 2.4, 3, 3.1 | D-009 |
| `activeFilter` state, default All, not persisted | FR-007 | BR-005, NFR-002 | AC-1.3 | D-004 |
| `renderTransactions` keeps full list plus full-list balance; `renderHistory` runs before `renderBalance`; build-before-mutate | FR-008 | BR-003, NFR-003 | AC-2.5 | D-003 |
| Filter change handler (§4.4): guard when not ready/loading, else normalise, set, `renderHistory` only (tests NT-11, NT-13, NT-15) | FR-003, FR-004, FR-010 | BR-002 | AC-2.4, 2.5 | — |
| Null-guards for `historyFilter` / `transactionFilterSelect` (§4.5) | FR-012 | NFR-003 | AC-5.1 | — |
| Keep filter after add (submit handler unchanged) | FR-009 | — | AC-2.6 | D-005 |
| Filter-specific empty `<p>` in live region | FR-005, FR-006 | BR-004, NFR-001, NFR-004 | AC-4, 4.1, 4.2, 4.4, 5.2 | D-006, D-007, D-010 |
| `#empty-state` only for zero stored records and All (outside live region; accepted R-1) | FR-006 | BR-004, NFR-003 | AC-4.3 | D-007 |
| Hide control in `renderLoadFailure`; reset to All and show in `loadTransactions` success | FR-012, FR-007 | BR-006 | AC-5.1 | D-011, D-012 |
| Control visible with zero stored transactions (NT-12 against a fake wrapper that starts `hide`, manual M-8) | — | BR-006 | AC-4.1 | D-011 |
| `textContent` only; select value used as lookup key only; unknown key → All | — | NFR-004 | AC-4 | D-013 |
| Native select, label `for`, existing focus styles, live-region announcements; manual check (§10.1) | — | NFR-001 | AC-5.2 | D-008 |
| No new files, libraries or build step; CSS additions only (no `display` on `.history-filter`, placed before `.hide`; order checked by NT-16) | — | NFR-002 | — | — |
| Test harness: id additions, fake wrapper initial `className`, `getActiveFilter` export, JSON round-trip rule; 16 new tests (NT-1..NT-16) added to the 15 existing = 31 total | all | NFR-003 | all | — |
| No result count, no sorting, no persistence | — | out of scope | — | D-010 |

## 14. Approval status, decisions, open questions

**Approval status:** **v1 approved at Stage 2 gate; v2 approved in principle by human subject to P-9..P-11; v3 (P-9..P-11 applied) APPROVED by the human (user) at the Stage 3 final decision, based on the reported design-review findings.** Document status: Approved v3. The 31-test inventory is planned and NOT executed; approval is not test execution or implementation verification. P-12 items are carried into `impl-plan.md` (no v3.1).

**Decisions approved at the v1 Stage 2 gate (unchanged):** AD-1…AD-7 (§4), hide-versus-disable choice (hide), the filtered-empty message inside the live region, the unknown-value fallback to All, and the `.history-filter` and `.filter-empty` styling approach.

**Resolved open questions (human answers, Stage 2 gate — unchanged):**
- **OQ-1 (resolved):** Control label "Filter by type" accepted. Empty-message wording per D-006 accepted: "No Income transactions found." / "No Expenses transactions found."
- **OQ-2 (resolved):** Option A approved. `#empty-state` stays outside the live region; existing behaviour and tests unchanged. Only the filter-specific messages are announced (accepted limitation R-1).
- **OQ-3 (resolved):** A manual screen-reader and keyboard check is an accepted Verification step. The Verification stage must document the manual procedure and its results, because the fake DOM cannot validate announcements. The procedure and results table are in §10.1.

**v2 changes (design-review proposals P-1..P-8, approved in principle by the human subject to P-9..P-11):** see Revision history.

**v3 changes (human-approved design re-review proposals, applied here, awaiting approval of this revised document):**
- **P-9 (DR-015, DR-016):** counts corrected to 15 existing + 16 new = 31 total; the final-step wording for `emptyState.hidden` replaced by "last DOM mutation inside `renderHistory`"; one consistent can/cannot-throw statement in §4.3 and §9.
- **P-10 (DR-017, DR-018):** fake `#history-filter` initialised to `"field history-filter hide"`; NT-9 and NT-12 redesigned to be non-trivial; `isLoading` branch reworded and tested by NT-15 (included); `activeFilter` observed via `getActiveFilter()` plus the select resync (NT-13).
- **P-11 (DR-019):** `autocomplete="off"` assertion added to NT-2 (no new test); static CSS-order test NT-16 included.
- No requirement, scope or approved-decision change.

**Open questions:** None outstanding.

**Original question text (for reference, all resolved above):**
- **OQ-1:** Confirm the label text ("Filter by type" proposed) and the final per-filter empty wording.
- **OQ-2:** `#empty-state` is outside the live region (E9); Option A (leave unchanged) was chosen over Option B (move into the live region).
- **OQ-3:** Whether a manual screen-reader and keyboard check is an accepted Verification step (yes).

**Accepted risks (unchanged):**
- **R-1 (DR-002):** "No transactions yet…" (`#empty-state`) is not announced; accepted by the human (OQ-2 Option A). **Must be documented in the Verification report and the PR; NFR-001 / AC-5.2 must not be claimed as fully met.**
- **R-2 (DR-003):** whole-list re-render announced in `aria-live=polite`; accepted. **Mitigated by the manual screen-reader check in Verification.**

**Notes for reviewers (not blockers):**
- **P-1 wording:** `emptyState.hidden` is applied as the **last DOM mutation inside `renderHistory`** (§4.3). Today it is the last statement of the whole render, after the balance text; with `renderHistory` running first it now precedes the balance text. The existing tests assert only end state, so this is not observable (`design-review.md` §12.3a). If the literal old order must be kept, that needs a human decision.
- **Test counts:** the earlier figure of sixteen for existing tests was the fake-DOM id count. The 15 existing tests were re-counted from `tests/app.test.cjs` at v3 (E16). The inventory in §10 (16 new, 31 total) is the single source of truth. Nothing has been executed (**Not Verified**).
- **NT-15 and NT-16** were included on the architect's analysis of reliability (§10 decisions). If the human drops either, all counts in this document must be changed together (15 new / 30 in all, or 14 new / 29 in all).

**Blockers:** none identified.
