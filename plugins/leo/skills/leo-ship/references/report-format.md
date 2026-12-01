# Report

Moved out of `SKILL.md` unchanged to keep the always-read body short.

**Emit ONLY the checklist below — no prose, no preamble, no summary paragraph, no closing line.** One
line per item, `✅` succeeded / `❌` failed, skipped, or owed. Under ~80 chars, detail
inline.

**Both actions — the squash-merge AND the back-port — always get their own line.**
Neither is ever silent, neither folds into the other.

Base `<integ>` (no back-port owed):

```
✅ worktrees clean (3 checked)
✅ pnpm check + tests green
✅ merged #3205 "title" → <integ> (abc1234)
✅ checks 12/12
✅ worktree removed .claude/worktrees/foo
✅ branch deleted work/foo (local + remote)
✅ no back-port owed
```

Base `<base>` (back-port ran):

```
✅ merged #3210 "hotfix title" → <base> (def5678)
✅ checks 12/12
✅ worktree removed .claude/worktrees/bar
✅ branch deleted work/bar (local + remote)
✅ back-ported <base> → <integ> (2 commits incl. this PR, 9abc012)
✅ opened promotion #3212 <base> → <release> (draft, 3 commits)
✅ tracker ABC-123 → project "Payments" (existing) → the repo's `Status after base merge`
```

Umbrella sub-PR (squashed into the umbrella, stacked siblings rebased):

```
✅ merged #4551 "fold hedge funds" → work/x-umbrella (6d3ea27)
✅ branch deleted work/x-1-fold (local + remote)
✅ ticked #4551 in umbrella #4550
✅ rebased 4 stacked sub-PRs onto umbrella (#4552 #4553 #4554 #4555; 0 context-shifted)
✅ no back-port owed (umbrella #4550 owes it on landing)
✅ tracker ABC-3020 (umbrella #4550's issue) ← #4551 linked
```

Step 2 ran (no PR existed):

```
✅ opened #3226 "fix(cash): time out saltedge requests" → <integ> (draft)
✅ checks 12/12
✅ merged #3226 → <integ> (abc1234)
✅ branch deleted work/saltedge-timeout (local + remote)
✅ no back-port owed
```

Checks failed, merge withheld (step 5 stop — no further steps run):

```
✅ opened #3230 "fix(cash): dedupe reconcile events" → <integ> (draft)
❌ checks 11/12 (e2e-ui red) → not merged, fix or confirm override
```

Rules:
- A `❌` line MUST name the cause on the same line — `❌ checks 11/12 (e2e-ui red)`,
  `❌ worktree kept (uncommitted changes)`, `❌ back-port stopped (dirty tree) → run
  /leo-backport manually`.
- Dirty non-blocking worktrees get one line naming them:
  `⚠️ 2 worktrees dirty (gen-module, model-ptf-reframe) — not blocking`.
- Killed dev servers get their own line, only when some were found:
  `✅ killed 2 dev servers in worktree (storybook :6006, :6007)`. None → no line.
- the tracker always gets one line after a merge, saying what happened to issue + project:
  `✅ tracker ABC-3012 (created) → project "Portfolios reconcile" (new) → the repo's `Status after base merge``,
  `✅ tracker ABC-123 → project "Payments" (existing) → the repo's `Status after base merge``,
  `❌ tracker ABC-3013 created, project left unattached (declined)`.
- The merge line and the back-port line are mandatory whenever the merge happened.
  Other lines appear only for steps that actually ran — never pad.
- **End the report after the checklist.** No `Next:`, `Then:` or `Opportunity:` line: the reader asks for the next step
  when they want it. The ONLY text allowed outside the checklist is a blocked-guard-rail stop (step 1, 2, or 4) or the
  step-5 checks-failed stop, each a single `❌ <reason>` line.
