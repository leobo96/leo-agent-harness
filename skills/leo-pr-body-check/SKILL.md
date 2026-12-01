---
name: leo-pr-body-check
description: Use when linting a PR body (number or file path) before create or edit: parent tracker issue keys, attribution, base and draft.
argument-hint: <PR number | path to body file>
disallowed-tools: Edit Write NotebookEdit
---

# PR body check

Check the PR body in `$ARGUMENTS` (a PR number: `gh pr view $ARGUMENTS --json body,baseRefName,isDraft`; or a file path: read it). Report only, change nothing.

Check each, one line per result (PASS/FAIL + evidence):

## Checks

1. **No parent issue key.** Body must not link a parent/umbrella key of the Orchestrator section's `Tracker` (for example "part of KEY-123", "closes KEY-123" for a parent). A parent link can move it to the `Status after base merge` and auto-close all sub-issues. Look up each key with the tracker's tool (Linear: MCP `get_issue`); FAIL if it has children. Skip this check when `Tracker` is unset.
2. **Attribution.** Last line is `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
3. **Base.** `baseRefName` is the `Base branch` (never the `Release branch` unless a promotion PR).
4. **Draft.** `isDraft` is true unless told otherwise.
5. **True to the code.** Compare the description against `gh pr diff`; flag claims the diff no longer supports.
6. **Topic naming.** Any `#NNNN` reference carries a one/two-word topic.

End with the single fix to apply first.
