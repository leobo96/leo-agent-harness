# Step 7b: open the promotion PR

Moved out of `SKILL.md` to keep the always-read body short; step numbers and cross-references are unchanged.

Runs after the back-port, only when the base was `staging`. Invoking this skill is the
consent to OPEN it as a draft — and nothing more.

```bash
gh pr list --base master --head staging --state open --json number,isDraft,url
```

- **One already open** → don't open another. `✅ promotion #<n> already open (<draft|ready>)`.
- **None open** → open a draft with the ships / risk / what-to-watch body:
  ```bash
  git -C /Users/leobo/Desktop/Repos/plannix log --oneline --no-decorate origin/master..origin/staging
  gh pr create --draft --base master --head staging --title "Staging" --body "..."
  ```
  Body: "Promotes staging → master (N commits)" + one bullet per commit (`#<pr> <title>`),
  then any risk or post-deploy action the commits carry. A PR whose title, branch and
  body carry no `DEV-\d+` goes through `list_projects` (team `DEV`, state `started`) and
  gets asked about ONE PR AT A TIME with AskUserQuestion (up to 4 PRs per call, one
  question each): likely 2-3 projects plus "No Linear issue". Never offer Belfort/Helix
  projects (labels only). Group the answers per project, create one issue each
  (`save_issue`, team `DEV`, Italian, status untouched, PR links inside), and list the PRs
  under it; "No Linear issue" PRs stay in a `### No Linear issue` section. Add
  `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
  `✅ opened promotion #<n> staging → master (draft, N commits)`.
- `origin/master..origin/staging` empty → skip, no line.
- **Never** `gh pr ready`, watch its checks, or merge it. The prod promotion is Leo's call
  (a master merge fires Deploy PROD); this step ends at "draft opened".

