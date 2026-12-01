# Step 7b: open the promotion PR

Moved out of `SKILL.md` to keep the always-read body short; step numbers and cross-references are unchanged.

Runs after the back-port, only when the base was `<base>`. Invoking this skill is the
consent to OPEN it as a draft — and nothing more.

```bash
gh pr list --base <release> --head <base> --state open --json number,isDraft,url
```

- **One already open** → don't open another or edit it. `✅ promotion #<n> already open (<draft|ready>)`.
- **None open** → follow `leo-promote` in its default mode (`BASE=<release>`, `HEAD=<base>`), steps 1 to 4 of its "Open/update" section, step by step, the same way step 7 follows the back-port command. It owns the body (one section per the tracker ID, risk, error-monitoring list), the one-PR-at-a-time `AskUserQuestion` for PRs with no the tracker ID, and the `gh pr create --draft`. Do not keep a second copy of that procedure here.
  `✅ opened promotion #<n> <base> → <release> (draft, N commits)`.
- `origin/<release>..origin/<base>` empty → skip, no line.
- **Never** `gh pr ready`, watch its checks, or merge it. The prod promotion is the developer's call
  (a <release> merge fires Deploy PROD); this step ends at "draft opened".
