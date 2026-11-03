---
description: Lint a PR body (number or file path) before create/edit — parent issue keys, attribution, base, draft
argument-hint: <PR number | path to body file>
---

Check the PR body in `$ARGUMENTS` (a PR number: `gh pr view $ARGUMENTS --json body,baseRefName,isDraft`; or a file path: read it). Report only, change nothing.

Check each, one line per result (PASS/FAIL + evidence):

1. **No parent issue key.** Body must not link a parent/umbrella Linear key ("part of DEV-NNNN", "closes DEV-NNNN" for a parent). A parent link moves it to Released Staging and Linear auto-closes all sub-issues. Look up each DEV key with the Linear MCP `get_issue`; FAIL if it has children.
2. **Attribution.** Last line is `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
3. **Base.** `baseRefName` is `staging` (never `master` unless a staging→master promotion).
4. **Draft.** `isDraft` is true unless told otherwise.
5. **True to the code.** Compare the description against `gh pr diff`; flag claims the diff no longer supports.
6. **Topic naming.** Any `#NNNN` reference carries a one/two-word topic.

End with the single fix to apply first.
