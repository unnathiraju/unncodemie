# Requirements: KAN-4 – Filter transactions by type

| Field | Value |
|---|---|
| Jira key | KAN-4 |
| Title | Filter transactions by type |
| Jira status / type / priority | To Do / Story / Medium |
| Document status | Approved |
| Approval | Approved by human (user) in the orchestrator conversation, Stage 1 approval gate (draft v2); approval date recorded in workflow-session.json |
| Artifact path | AgentOutput/KAN-4/requirements.md |
| Repository | unnathiraju/unncodemie |
| Source branch | feature/KAN-4 (same commit as main 521fc3f) |
| Target branch | main |

---

## 1. Jira Reference and Sources Reviewed

**Story (verbatim):** "As a Employee, I want to filter my transaction history by income or expenses, so that I can quickly review one kind of transaction."

| Source | Status |
|---|---|
| Jira KAN-4 | Reviewed and confirmed (Story, To Do, Medium). No comments, linked issues, or attachments. |
| index.html | Reviewed |
| script.js | Reviewed |
| styles.css | Not independently reviewed |
| tests/app.test.cjs | Facts supplied to the analyst; behaviour **Not Verified**; no tests were run |
| Confluence, other documents, mockups | Not Found |

## 2. Business Objective and Scope

**Objective:** Let an employee review one kind of transaction (income or expenses) quickly, without scanning the full history.

**In scope**
- A type filter control (All / Income / Expenses) in the Transaction history section.
- Filtered display of the transaction list, including filter-specific empty messages.
- Interaction of the filter with adding transactions, the balance display, and the load-error state.
- Accessibility of the new control and its results.
- New automated tests for the above.

**Out of scope**
- Date, amount, or text filters.
- Sorting.
- Storage schema changes.
- Changes to the add-transaction form.
- Changes to balance calculation.
- Persisting the filter selection.
- Result counts.
- Edit or delete of transactions.

## 3. Jira Acceptance Criteria and Derived Sub-Criteria

### 3.1 Jira acceptance criteria (verbatim)

| ID | Criterion |
|---|---|
| AC-1 | The history has options for All, Income, and Expenses. |
| AC-2 | Selecting an option shows only matching transactions. |
| AC-3 | Selecting All shows the full history. |
| AC-4 | If there are no matching transactions, a clear empty message appears. |

### 3.2 Derived sub-criteria (derived, not in Jira; approved with draft v2)

| ID | Criterion (derived) | Parent |
|---|---|---|
| AC-1.1 | The control offers exactly three options, labelled All, Income, Expenses. | AC-1 |
| AC-1.2 | The control is located inside the Transaction history section, between the heading and the list. | AC-1 |
| AC-1.3 | On load, All is selected. | AC-1 |
| AC-2.1 | Selecting Income shows only transactions of type "Money Received". | AC-2 |
| AC-2.2 | Selecting Expenses shows only transactions of type "Expense". | AC-2 |
| AC-2.3 | Displayed filtered transactions keep the same (insertion) order as in the unfiltered list. | AC-2 |
| AC-2.4 | Filtering does not change stored data; switching back to All restores every transaction. | AC-2, AC-3 |
| AC-2.5 | The available balance is unchanged by any filter selection. | AC-2 |
| AC-2.6 | After adding a transaction, the active filter stays selected. A new item that does not match is not shown, and the balance still updates. | AC-2 |
| AC-3.1 | Under All with at least one stored transaction, every stored transaction is displayed. | AC-3 |
| AC-4.1 | Income selected and no "Money Received" transactions: message "No Income transactions found." is shown. | AC-4 |
| AC-4.2 | Expenses selected and no "Expense" transactions: message "No Expenses transactions found." is shown. | AC-4 |
| AC-4.3 | The existing message "No transactions yet. Add one to get started." appears only when zero transactions are stored and All is selected, never as the filtered-empty message. | AC-4 |
| AC-4.4 | When the filtered-empty message is shown, no transaction rows are shown. | AC-4 |
| AC-5.1 | During the load-error state the control is hidden or disabled; after a successful retry it appears with All selected. | derived (FR-012) |
| AC-5.2 | The control has an accessible label, is keyboard operable, and result and empty-state changes are announced via the existing aria-live region. | derived (NFR-001) |

## 4. Functional Requirements

| ID | Requirement | Jira AC | Origin |
|---|---|---|---|
| FR-001 | A control in the Transaction history section offers exactly three options: All, Income, Expenses. | AC-1 | Jira |
| FR-002 | Mapping: Income = transactions of type "Money Received"; Expenses = transactions of type "Expense"; All = every transaction. | AC-1, AC-2 | Jira + approved decision D-001 |
| FR-003 | Selecting Income or Expenses shows only the matching transactions. | AC-2 | Jira |
| FR-004 | Selecting All shows the full history. | AC-3 | Jira |
| FR-005 | When no transactions match under Income or Expenses, a filter-specific empty message is shown: "No Income transactions found." / "No Expenses transactions found." | AC-4 | Jira + D-006 |
| FR-006 | The filtered-empty message is distinct from the existing "No transactions yet. Add one to get started.", which remains only for zero stored transactions under All. Existing code shows the empty state whenever the rendered list is empty, so passing a filtered list unchanged would wrongly show it. | AC-4 | Derived |
| FR-007 | All is selected on load. The choice is not persisted across reloads. | AC-1, AC-3 | Derived |
| FR-008 | The available balance is always computed over ALL transactions and does not change with the filter. | AC-2 | Derived |
| FR-009 | After adding a transaction the active filter stays. A non-matching new item is not shown, but the balance still updates. | AC-2 | Derived |
| FR-010 | Filtering changes display only, never stored data. | AC-2, AC-3 | Derived |
| FR-011 | Filtered results keep the same (insertion) order as the unfiltered list. | AC-2 | Derived |
| FR-012 | During the load-error state the control is hidden or disabled. After a successful retry it appears with All selected. | AC-1 | Derived |

## 5. Non-Functional Requirements

| ID | Requirement | Evidence source |
|---|---|---|
| NFR-001 | Accessibility: the control has an accessible label and is keyboard operable. Results and the empty state are announced via the existing aria-live region. | D-008 |
| NFR-002 | The app stays static and dependency-free, with no build step. | Existing project structure (index.html, script.js, styles.css) |
| NFR-003 | Existing behaviour is preserved. Tests run with `node --test tests/`. New tests are added. Any new element id used by script.js via `getElementById` must be added to both index.html and the test fake-DOM id list. | Facts supplied about tests/app.test.cjs; **Not Verified** |
| NFR-004 | Transaction text is rendered as text (no HTML injection), consistent with existing code. | script.js (reviewed) |
| NFR-005 | Performance: no target specified. | Not Found |

## 6. Business and Validation Rules

| ID | Rule | Status |
|---|---|---|
| BR-001 | Type-to-filter mapping: Income = "Money Received"; Expenses = "Expense"; All = no type restriction. | Confirmed (D-001) |
| BR-002 | The filter is a view-only concern: it never alters the stored transactions array or storage content. | Confirmed (D-005, FR-010) |
| BR-003 | The balance is derived from all transactions regardless of the active filter. | Confirmed (D-003) |
| BR-004 | The empty-state message depends on the active filter and on whether any transactions are stored. | Confirmed (D-006, D-007) |
| BR-005 | The filter selection is session-local; default All; not persisted. | Confirmed (D-004) |
| BR-006 | The filter control is available whenever the app is not in the load-error state, including with zero transactions. | Confirmed (D-011, D-012) |

## 7. Facts, Constraints from Existing Code, Assumptions, Decisions

**Confirmed facts (from reviewed index.html and script.js, and Jira)**
- `renderTransactions(nextTransactions, balanceInPaise)` sets `emptyState.hidden = nextTransactions.length !== 0`.
- The balance starts at 10_000 paise.
- Transactions are held in a module-level `transactions` array.
- Unrecognised stored transaction types already cause a load failure, so the filter never encounters them.
- The existing empty message is "No transactions yet. Add one to get started."
- The aria-live region already exists.

**Facts supplied but not verified:** the structure of tests/app.test.cjs, including the fake-DOM id list and the run command `node --test tests/`. No tests were run in Stage 1.

**Assumptions**
- A-001: The two transaction types in use are "Money Received" and "Expense" only (consistent with the load-failure behaviour for other types).
- A-002: styles.css needs at most minor styling for the new control. It was not independently reviewed, so this is unverified.

**Decisions:** see section 12 (D-001 to D-014).

## 8. Error Scenarios and Edge Cases

| # | Scenario | Expected behaviour |
|---|---|---|
| E-1 | Zero stored transactions, All selected | Existing "No transactions yet. Add one to get started." (FR-006) |
| E-2 | Zero stored transactions, Income or Expenses selected | Filter-specific message (FR-005); the control remains visible (D-011) |
| E-3 | Transactions exist but none of the selected type | Filter-specific message; no rows shown |
| E-4 | Add a transaction that does not match the active filter | Not shown; balance updates (FR-009, FR-008) |
| E-5 | Add a transaction that matches the active filter | Shown in insertion order (FR-011) |
| E-6 | Switch Income → All | Full history restored in original order (FR-004, FR-010) |
| E-7 | Load-error state | Control hidden or disabled; after successful retry it appears with All selected (FR-012) |
| E-8 | Page reload after choosing Income | All selected again (FR-007) |
| E-9 | Unrecognised stored type | Already a load failure; filter never sees it (D-013) |
| E-10 | Transaction text containing HTML characters | Rendered as text (NFR-004) |
| E-11 | Keyboard-only use | Control operable by keyboard; changes announced (NFR-001) |

## 9. Dependencies and Constraints

- Static site: index.html, script.js, styles.css; no build step or new dependencies (NFR-002).
- Tests: tests/app.test.cjs via `node --test tests/` (NFR-003).
- New element ids must be added to index.html and the test fake-DOM id list (NFR-003).
- The existing `renderTransactions` empty-state logic must accommodate the distinct filtered-empty message (FR-006).
- Workflow configuration under `.claude/` is protected and must not be changed by this ticket.
- No external dependencies, linked Jira issues, or design mockups found (Not Found).

## 10. Unresolved Questions

None outstanding.

## 11. Requirements Traceability Matrix

| Jira AC | FR | NFR / BR | Derived criteria |
|---|---|---|---|
| AC-1 | FR-001, FR-002, FR-007, FR-012 | NFR-001, BR-001, BR-005, BR-006 | AC-1.1, AC-1.2, AC-1.3, AC-5.1, AC-5.2 |
| AC-2 | FR-002, FR-003, FR-008, FR-009, FR-010, FR-011 | NFR-001, NFR-004, BR-001, BR-002, BR-003 | AC-2.1 to AC-2.6 |
| AC-3 | FR-004, FR-007, FR-010 | BR-002, BR-005 | AC-3.1, AC-2.4 |
| AC-4 | FR-005, FR-006 | NFR-001, BR-004 | AC-4.1 to AC-4.4 |
| (cross-cutting) | – | NFR-002, NFR-003, NFR-005 | AC-5.2 |

## 12. Resolved Decisions

Source: human approval of the suggested defaults for former questions Q-001 to Q-014.

| ID | Former | Decision |
|---|---|---|
| D-001 | Q-001 | Labels are All / Income / Expenses; Income = "Money Received", Expenses = "Expense", All = every transaction. |
| D-002 | Q-002 | The control is a labelled `<select>` inside the history card, between the heading and the list. |
| D-003 | Q-003 | The balance is computed over all transactions and is unaffected by the filter. |
| D-004 | Q-004 | Default is All; the filter is not persisted across reloads. |
| D-005 | Q-005 | After adding a transaction the filter is kept; a non-matching item is hidden and the balance updates. |
| D-006 | Q-006 | Per-filter empty wording: "No Income transactions found." / "No Expenses transactions found." Accepted default; the final wording is noted as an accepted default. |
| D-007 | Q-007 | The filtered-empty message is distinct from "No transactions yet. Add one to get started." |
| D-008 | Q-008 | Accessibility requirements are as stated in NFR-001. |
| D-009 | Q-009 | Filtered results keep insertion order. |
| D-010 | Q-010 | No result count is displayed. |
| D-011 | Q-011 | The control is always visible when not in the load-error state, including with zero transactions. |
| D-012 | Q-012 | The control is hidden or disabled during the load-error state. |
| D-013 | Q-013 | No special handling of unrecognised types (already a load failure). |
| D-014 | Q-014 | The "Employee" wording is treated as generic; no code impact. |

## 13. Open Questions

None outstanding.

## 14. Approval Status

| Item | Status |
|---|---|
| Requirements draft | v2 |
| Approval | Approved by human (user) in the orchestrator conversation, Stage 1 approval gate (draft v2) |
| Approval date | Recorded in workflow-session.json |
| Document status | Approved |
| Commit / push / PR | Not authorized; not performed |
| Next stage | Architecture Design, requires separate explicit approval |
