# leo

Leo's TypeScript coding preferences, grouped by technology, plus his working style.

Two plugins in one marketplace (`leo-local`): `leo` (generic, `plugins/leo/`) and `leo-plannix` (Plannix-specific, `plugins/leo-plannix/`, depends on `leo`). Slash names: `/leo:<skill>` and `/leo-plannix:<skill>`.

## Install from the local checkout
```
claude plugin marketplace add <path-to-this-repo>
claude plugin install leo@leo-local --scope user
claude plugin install leo-plannix@leo-local --scope user   # Plannix work only; installs leo if missing
```
A local-path marketplace serves the working tree, so uncommitted edits go live; do not combine it with `--plugin-dir` for the same plugin.

## Try it
`claude --plugin-dir /path/to/leo`

## Docs
- [Layout and layers](docs/layout.md): what lives where (hooks, skills, agents, lint, prerequisites, tests)
- [Skills and agents](docs/skills.md)
- [Repo values (`## Orchestrator` keys)](docs/repo-values.md)
- [Settings installer](docs/settings.md)
- [Companions and prerequisites](docs/companions.md)
- [Authoring skills](docs/contributing/skill-skeletons.md) and [rule to enforcer map](docs/enforcement.md): see both before adding a rule, hook or skill
- [Changelog](CHANGELOG.md)
