---
name: leo-apply-pr-comments
description: Use when a PR has new review comments to apply: gathers comments and replies, turns each new one into a rule with /leo-add-rule, then applies them to the code.
argument-hint: [PR number, default the current branch's PR]
disable-model-invocation: true
---

# Apply PR comments

Apply the review comments of PR $ARGUMENTS (default: the PR of the current branch).

## Steps

1. **Gather.** Fetch every review thread with its replies, plus the PR-level comments:
   `gh api graphql -f query='query{repository(owner:"<o>",name:"<r>"){pullRequest(number:<n>){reviewThreads(first:100){nodes{isResolved isOutdated path line comments(first:20){nodes{author{login} createdAt body}}}}}}}'`
   and `gh api repos/<o>/<r>/issues/<n>/comments`. Ignore bots. Read the replies: a reply can withdraw, narrow or reverse the comment.
2. **Filter.** Keep a comment only when it is not applied yet: check the current code at its path, and the rules already recorded (a comment whose rule exists and whose code is fixed is done). Group duplicates (the same remark on several files is one item).
3. **Extract rules.** For each remaining item decide: a general rule (a coding preference that will recur) or a one-off fix. A one-off needs no rule.
4. **Record.** Run `/leo-add-rule` once per general rule (it dry-runs, then writes the plugin source and the repo copy). Say which rules were added; if one duplicates an existing bullet, extend that bullet instead.
5. **Apply.** Apply every item to the code, rules and one-offs alike, following the project's workflow (orchestrator tier, worktree, narrow checks). Run the type check, Biome and the related tests, then ship the change the way the repo says (umbrella sub-PR or the PR branch).
6. **Report.** Per comment: applied, skipped (why), or needs the author (a question). List the rules added and the commit or PR that applied them. Never resolve a thread; the reviewer does.
