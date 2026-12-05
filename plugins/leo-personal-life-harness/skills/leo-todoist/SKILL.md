---
name: leo-todoist
description: Use when reading or changing Todoist tasks, projects, labels, sections or comments from a shell with the official `td` CLI, including setup and headless auth.
---

# Todoist from the terminal (`td`)

`td` is Todoist's official, open-source CLI. Prefer it over browser automation or ad-hoc API calls: it authenticates once and prints stable JSON.

## Setup
- Install: `npm install --global @todoist/cli`.
- Authenticate once: `td auth login` (opens the browser; the token goes in the OS credential manager).
- Headless or CI: save a token once with `td auth token <token>`, or provide it to that command from the runner's secret store; never write the token into the repo or a log.
- Check: `td auth status`, `td --help`.

## Commands
- Capture with natural language: `td add "Buy milk tomorrow p1 #Shopping"`.
- Capture for an agent to parse back: `td task add "Buy milk" --due 2026-12-06 --project Shopping --priority p2 --json`.
- Read: `td today`, `td inbox`, `td upcoming 14`, `td task list --project Work --json`, `td completed --json`.
- Projects, labels and sections: `td project list --json`, `td label list --json`, `td section list --project Work --json`.
- Change: `td task update`, `td task move`, `td task reschedule`, `td task complete`, `td comment add`.
- Open an entity from a URL: `td view <url>`.

## Agent rules
- **Parse with `--json`** (or `--ndjson`); add `--full` only for fields the default omits, and `--ids-only` when only ids are needed. Never scrape the human table.
- **Use structured flags, not prose**, when creating: `td task add` beats `td add` for dates, projects, labels and priorities.
- **Read before write:** list the project and matching tasks first, and confirm with the user before completing, deleting or bulk-editing tasks. Try `--dry-run` first where the command supports it.
- **One identity at a time:** pass `--user <id|email>` when several accounts are stored; never switch the default account silently.
- **Never print or commit the token:** `td config view` masks it, and `--show-token` is for local debugging only.
