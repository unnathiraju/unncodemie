# KAN-4 Pull Request Preparation (Stage 8)

Status: **Draft - Not Approved**. Nothing has been staged, committed, pushed or created.

## 1. PR metadata
- Title: `[AI-generated] KAN-4: Filter transaction history by type (All / Income / Expenses)`
- Label (required with title prefix): `ai-generated`
- Source branch: `feature/KAN-4` (verified checked out; HEAD 2c293df)
- Target branch: `main`
- Repo: `C:/Users/lakshmiunnathi_gadda/Desktop/unnathi capstone projects/unncalude`; remote `origin` = https://github.com/unnathiraju/unnclaude.git
- Proposed commit message:
```
KAN-4: Filter transaction history by type

Add a "Filter by type" control (All / Income / Expenses) to the history
view with filter-specific empty state, accessible status text and
rollback on render failure. Filtering is view-only: balance and stored
transactions are unchanged. Add unit, integration and static tests.

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
```
Note: the workflow rule names the trailer `Co-Authored-By: Claude Code <noreply@anthropic.com>`, while the session attribution reminder specifies `Claude Sonnet 5.5`. Needs the approver's choice (Not Verified which is intended).

## 2. Repository preflight
| Check | Result |
|---|---|
| Workspace root | Verified (matches above) |
| Status | Only 4 modified files, nothing staged, no untracked files (AgentOutput/ is git-ignored, `.gitignore:1`) |
| Ancestry | Verified: local `main` (2c293df) is ancestor of HEAD; HEAD == main, so the working-tree diff is the whole ticket change |
| Remote state | **Notice:** `origin/main` is 8d705c4; local `main` is 1 commit ahead (2c293df, "Add VS Code workspace settings and Atlassian MCP config", .vscode/mcp.json + settings.json), unpushed. Pushing `feature/KAN-4` would put that commit into the PR unless main is pushed first or the user accepts it. Needs a decision |
| `feature/KAN-4` on remote | Not present (ls-remote shows only `main`) |
| GitHub MCP | Not Found (`.mcp.json` configures Jira/Atlassian only) |
| `gh` CLI | Available at `C:\Program Files\GitHub CLI\gh`; authenticated as `unnathiraju` (keyring; no token shown) |
| Label `ai-generated` on repo | **Blocked/Not Found:** label does not exist in `unnathiraju/unnclaude` (checked via `gh label list`). Creating it is a repo-changing action needing explicit authorization; otherwise `gh pr create --label` fails and the PR must not be created partially identified |
| Line endings | `core.autocrlf=true`, no `.gitattributes`: the LF->CRLF warnings are the expected autocrlf conversion on Windows (CR-006); informational, no content change |
| Changelog convention | None (no CHANGELOG or README). Entry below is a proposal only, with no version/date |

## 3. PR description

### Summary
Adds a "Filter by type" dropdown (All / Income / Expenses) to the Vidyarthi Khataa transaction history so users can view only money received or only expenses. Filtering is purely a view concern: balance, storage and the transaction model are untouched, and the selected filter persists while adding transactions or retrying a failed load. Jira: KAN-4.

### Changes Made
- `index.html` (+11): filter label/select (`#history-filter`, `autocomplete="off"`, outside the form), `#filter-status` (role=status, visually hidden), `#filter-error` (role=alert), `#filter-empty-state`.
- `script.js` (+~100): `FILTER_OPTIONS`/`FILTER_MESSAGES`, safe own-property key resolution (unknown keys fall back to All), pure `filterTransactions`, filtering inside `renderTransactions`, change handler with rollback on render failure, cached balance (`lastBalanceInPaise`), filter disabled on load failure and re-enabled on retry.
- `styles.css` (+~24/-2): filter empty-state/spacing, `.field select:disabled`, clip-based `.visually-hidden`.
- `tests/app.test.cjs` (+385): 19 new tests (4 unit, 13 integration, markup and CSS static) plus harness additions.
- No files added, deleted or renamed. No `.claude/` paths touched. Diff stat: 4 files, +518/-2.

### Test Evidence
Re-run by the PR agent on 2026-12-08, Node v24.22.3:
- `node --test tests/app.test.cjs` -> exit 0 (tail showed): tests 34, pass 34, fail 0, cancelled 0, skipped 0.
From verification-report.md (Stage 7):
- `node --test` -> 34 pass, 0 fail.
- `node --check script.js` -> passed.
- `node --test tests/` -> **Failed** (exit 1): Node v24 treats the directory as a module (CR-005, pre-existing, unrelated).
- grep for innerHTML/eval/secrets: no matches.
- No CI run confirmed; CI not cited. Lint/type-check/static analysis: Not Applicable (none configured).

### Known Limitations
- Not Verified (manual, AD-9/CR-004): screen-reader announcement and double-announcement with the `aria-live` list; Firefox reload/back select restore; 600px layout, focus ring and disabled-select appearance. Mutation resistance/coverage also Not Verified (no tooling).
- `node --test tests/` fails on Node v24 (CR-005); use `node --test tests/app.test.cjs` or `node --test`. Updating CLAUDE.md is out of scope.
- Low items left open (optional): CR-001 (empty store + Income announces "No income transactions found." while "No transactions yet" is shown), CR-002 (filter computed twice; unreachable `FILTER_MESSAGES.all.empty`), CR-003 (rollback does not re-render).
- DR-010/AD-10 (accepted): "Transaction added." still shows when the active filter hides the new item.
- CR-006: LF->CRLF warnings are autocrlf-driven; informational.
- Out of scope: persisting the filter, changing storage schema/balance logic, docs (none exist), workflow config changes.
- NFR-005 target not specified in requirements (Not Applicable).

### Reviewer Checklist
- [ ] Requirements and acceptance criteria (AC-001..004, FR-001..009) are satisfied.
- [ ] Implementation matches approved architecture and design addendum AD-1..AD-10.
- [ ] Secrets and sensitive values are excluded.
- [ ] Error handling and missing-input scenarios (empty store, no match, unknown value, load/render failure) are covered.
- [ ] Unit and integration test results have been reviewed.
- [ ] Generated documentation: Not Applicable (no generator).
- [ ] Changelog and known limitations are accurate.
- [ ] Source/target branches and changed-file list match the actual diff.
- [ ] Manual AD-9 checks performed or explicitly accepted as Not Verified.

## 4. Changelog entry (proposal; no existing convention, no version/date)
```
### Added
- Transaction history can be filtered by type (All, Income, Expenses) with a filter-specific empty message and accessible status text (KAN-4). Balance and stored data are unaffected.

### Known issues
- "Transaction added." is still shown when the active filter hides the newly added transaction.
```

## 5. Planned file list to stage (exact, only after approval)
1. `index.html`
2. `script.js`
3. `styles.css`
4. `tests/app.test.cjs`

## 6. Readiness
- Gates: Stage 7 report has no Failed applicable checks; no Critical/High findings. Manual checks Not Verified (accepted-risk decision pending).
- Outstanding before any commit/push/PR (each needs explicit authorization):
  1. Approve this draft, commit message and trailer wording.
  2. Decide on unpushed local `main` commit 2c293df (push main first, or accept it in the PR diff).
  3. Authorize creating the missing `ai-generated` label (or PR creation is Blocked).
  4. Separate authorization for commit, push of `feature/KAN-4`, and `gh pr create` (target `main`).
- PR URL: none; PR not created.
