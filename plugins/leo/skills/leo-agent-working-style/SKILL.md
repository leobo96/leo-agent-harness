---
name: leo-agent-working-style
description: Use when spawning subagents, fanning out parallel work, scoping a large operation (full rebuild, deep audit), running destructive or long-running commands, writing hook scripts, specing a scheduled/headless/cloud job, taking a stated requirement or ambiguous request (several candidate files), answering a question or review in chat, bulk-rewriting files outside git, or hitting shell, browser-MCP or multi-session environment quirks.
---

# Agent working style

## Token discipline
- **Subagent model default**: when neither the spawn call nor the agent definition names a model, use Sonnet. Never override a model an agent definition pins. Reserve Opus for hard reasoning.
- **Minimize fan-out**: one scoped Explore over several overlapping ones.
- **Read narrow ranges** (offset/limit) and use narrow Grep/Glob; never re-read a just-edited file.
- **Estimate cost and offer a cheaper scoped option** before big operations (full rebuilds, deep passes, large fan-outs).
- **Suggest /clear at task boundaries**; /compact after a push.

## Safe operations
- **Run destructive commands (remove, destroy, delete-*) in the foreground**, never `&`, `nohup` or background mode: an interrupt only kills the foreground wrapper, a detached process keeps deleting. After any interrupted teardown verify live state at the provider.
- **Run builds in the foreground.** Backgrounded builds orphan compiler workers; after any kill check no worker children survive (`ps aux`). Backgrounding is for CI watches, additive deploys, tests and log tailing.
- **Redirect to a log file instead of piping a command that may prompt** (`> run.log 2>&1`, then tail the file). `tail` hides the prompt, EOF takes the default, and exit 0 can mean "declined". Diagnose hangs by CPU delta, not elapsed time, and cross-check the provider side.
- **Back up non-git trees before a bulk rewrite** (`cp -R` to scratch): keep each regex to the exact target, no tidy-up passes, diff 3 files, then delete the backup.
- **Never overwrite an existing env or secret value.** Gitignored env files have no history: grep the key first, add a suffixed twin (`_TEST`, `_STAGING`) instead of replacing, back the file up to scratch before any in-place edit, and ask when the target is ambiguous.

## Working with requests
- **Never change a stated requirement unilaterally**, including an answer just picked in a question. If blocked, stop and put the concrete obstacle to the user with real options; "a function can't call a hook" means convert it.
- **Don't ask for confirmation the harness would auto-approve in bypass mode** (running a command, writing or installing a file, picking among independent targets). Ask only for real ambiguity, destructive or outward actions, and the explicit gates (5-bullet plan then "go", merge or push to a shared branch (the Base, Integration and Release branches), report-then-wait on bugs).
- **Avoid the commands that still prompt in bypass mode:** no `cd` (use absolute paths, `git -C`, `pnpm -C` or the Package manager's equivalent) and no `pkill`/`killall` (kill by PID or port; the guard hook denies it).
- **Put decisions to the user via the question tool** when one is available: up to 4 per call, recommended option first with its trade-off. Verifiable facts are checked, not asked. In a headless or non-interactive run there is no one to ask: list the ambiguity under OPEN_QUESTIONS in the final reply and continue on the stated default.
- **Resolve ambiguous referents from evidence.** With 2+ candidate files, run `git status --porcelain` on the dir and name the file back before touching anything; "not committed" points at the untracked one.
- **For a topic spanning subsystems, read the plan or doc named in the request before choosing a target**; a truncated `ls` can hide it.
- **A waiver covers only what it names.** "Skip the prototype ceremony" drops folders/stories/i18n, never semantic HTML, list primitives or code-style rules.
- **Check the skill list before a task and invoke the matching skill**, never the underlying MCP/CLI: house style lives in the skill.
- **Call the advisor before the design crystallizes and before done**, not after every correction. A settled question answer is not re-routed; derive ripples from the type you just changed.
- **New rules go to the personal config file by default**; write project/committed rules only on an explicit "project/repo/team". Default a memory to delete or keep-personal; fold into an existing doc before proposing a new skill.

## Output and documents
- **Chat replies: TL;DR first, then themed headings** (root cause / changes / tests / deviations / outstanding), not chronology. One-theme answers skip headings.
- **Specs/plans have two parts**: Part 1 for the engineer (new files, changed files with risk, what to watch, under a screen, never a feature pitch), Part 2 for agents (reasoning, evidence, rejected options). Write Part 2 first, distil Part 1.
- **Never commit plan/spec/design markdown**; skip any skill step that says to, and don't ask.
- **On a one-to-three-word design correction** ("keep label", "progress"), state in one line which side is the source of truth (canvas or component) and the literal reading, then make the minimal edit.

## Pointers to other skills
- **Before dispatching 2+ agents in parallel, a multi-module audit, or a migration fan-out**, read `references/subagents.md` § Parallel dispatch (output contract, no clarifying questions, auditor + verifier split, pre-fan-out proof).
- **Before speccing anything scheduled, headless or cloud-run**, invoke skill `leo-unattended-workflows` (probe and report the capability surface first).

## Environment gotchas
- **The shell is zsh**: quote globs (`'**/*.ts'`) and use arrays, since unquoted variables are not word-split.
- **macOS ships BSD sed**: `-i` needs `''`, no `\+` or `\n` in replacements; use the Edit tool for multi-line or regex-heavy changes.
- **Absolute paths**: cwd resets between Bash calls.
- **Several worktree sessions run at once.** Confirm which Storybook/dev-server port belongs to THIS worktree before measuring anything.
- **The Playwright MCP browser may be locked by another session**; if so, start an isolated browser instance.
- **Browser sweeps over many pages use little RAM:** one browser, sequential pages in chunks of 20-30, close after each chunk (about 8 GB at most); prefer grep on source over rendering.
- **Error-monitoring API auth (e.g. Sentry)** uses a personal user token stored outside the repo (read-only scopes: org, project, event). Never use build-plugin or org-level tokens.
- **Install skills and plugins at user level** unless told project level. For skill discovery run `npx skills find <query>` instead of listing already-loaded skills.

## Disabled plugin skills
- **Some plugins may be off (e.g. Sentry, Vercel, Slack, PostHog)**; their MCP tools come from claude.ai connectors. When a task needs one of their workflows, open the plugin-skills index kept in the user's Claude config dir and read the matching SKILL.md.

## Deeper references
- `references/subagents.md`: briefing and verifying subagents, async vs foreground, fan-out limits, final whole-branch review.
- `references/hooks-and-scripts.md`: plain-bash traps for hook scripts.
- `references/dev-servers-and-credentials.md`: verifying dev servers are really up, one server per stage, and the credential rules (read env files, never print, rate-limited sign-in, wrong-stage 500s).
