# leo-coding-harness

Leo's TypeScript coding preferences, one skill per technology or topic, plus his working style.

Plugins in one marketplace (`leo-local`): `leo-coding-harness` (generic, `plugins/leo-coding-harness/`) plus optional add-ons (`leo-orchestration-helpers`, `leo-personal-life-harness`). Repo values live in each repo (Plannix: `.claude/skills/leo-working-with-plannix/`), defined against the concepts in `leo-vocabulary`. Slash names: `/leo-coding-harness:<skill>`.

## Install from the local checkout
```
claude plugin marketplace add <path-to-this-repo>
claude plugin install leo-coding-harness@leo-local --scope user
# optional add-ons
claude plugin install leo-orchestration-helpers@leo-local --scope user
claude plugin install leo-personal-life-harness@leo-local --scope user
```
A local-path marketplace serves the working tree, so uncommitted edits go live; do not combine it with `--plugin-dir` for the same plugin.

## Try it
`claude --plugin-dir /path/to/leo-coding-harness`

## Docs
- [Layout and layers](docs/layout.md): what lives where (hooks, skills, agents, lint, prerequisites, tests)
- [Skills and agents](docs/skills.md)
- [Repo values (`## Orchestrator` keys)](docs/repo-values.md)
- [Settings installer](docs/settings.md)
- [Companions and prerequisites](docs/companions.md)
- [Authoring skills](docs/contributing/skill-skeletons.md) and [rule to enforcer map](docs/enforcement.md): see both before adding a rule, hook or skill
- [Changelog](CHANGELOG.md)
