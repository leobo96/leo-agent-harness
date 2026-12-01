---
name: leo-triage-insights
description: Use when asked to triage insights, act on the /insights report, or find which insights suggestions are net-new. Cross-references every suggestion against the live CLAUDE.md, memory, hooks and skills, keeping only what is genuinely new.
disable-model-invocation: true
---

# Triage Insights

The `/insights` report diagnoses friction from session *history*; its remediation
suggestions are generated blind to the current setup. Read it for the **friction
diagnosis** (what actually went wrong, how often), not its boilerplate fixes. Most
"add this to CLAUDE.md" suggestions are already covered or conflict with a stated
preference.

Announce: "Using leo-triage-insights to cross-reference the report against your setup."

## 1. Gather the four config surfaces

Before judging any suggestion, load what already exists:

- **Personal CLAUDE.md** — `~/.claude/CLAUDE.md`
- **Project CLAUDE.md + rules** — `<repo>/CLAUDE.md`, `<repo>/.claude/rules/`
- **Memory** — `~/.claude/projects/<project>/memory/MEMORY.md` (the index is enough;
  read individual files only when a suggestion looks like it might match one)
- **Hooks & settings** — `<repo>/.claude/settings.json`, `~/.claude/settings.json`
- **Skills** — `<repo>/.agents/skills/`, `~/.claude/skills/` (a suggestion to "build
  a skill/command for workflow X" is moot if the skill already exists)

## 2. Categorize every suggestion

For each suggestion in the report, assign exactly one:

- **Already covered** — a rule, memory, hook, or skill already does this. Cite where
  (file + section). No action.
- **Conflicts** — contradicts a stated preference (e.g. no-local-type-check-gates,
  YAGNI, conservative-memory-promotion, never-merge-without-consent). Reject it and
  name the conflicting rule. Do NOT apply.
- **Net-new** — a real gap. Candidate for action.
- **Stale-premise** — the report inferred a one-session mistake into a general law
  (e.g. "always put remapping at the DB boundary"). Treat as over-generalization;
  reject unless the user confirms it generalizes.

## 3. Recommend, don't mass-apply

Present the categorization as a table (covered / conflicts / net-new / stale), then
for the net-new items give a concrete recommendation. Respect these:

- **Committed/shared files** (project CLAUDE.md, rules, `.agents/skills/`,
  settings.json) are a category jump from personal config — they need explicit
  consent and a commit. Propose; never silently edit.
- **Personal files** (`~/.claude/CLAUDE.md`, memory) can be edited after the user
  agrees to the specific change.
- **Prefer consolidation over addition.** If a net-new item overlaps existing
  memories, fold it in (promote to CLAUDE.md, delete redundant memories, repoint
  `[[links]]`) rather than adding a parallel rule.
- Lean toward **keep-personal / delete-or-fold** over creating new always-loaded
  rules — matches the conservative-memory-promotion and context-bloat preferences.

## 4. The reason /insights keeps re-suggesting

`/insights` is a built-in feature; its prompt can't be edited and it can't read the
config. The durable fix is upstream: when a class of mistake stops appearing in
transcripts (because a guardrail now prevents it), it stops being suggested. So the
best outcome of a triage pass is often *fewer future suggestions*, not more rules.
