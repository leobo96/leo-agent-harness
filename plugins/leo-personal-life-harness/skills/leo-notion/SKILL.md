---
name: leo-notion
description: Use when reading or editing Notion pages, data sources, comments or files from a shell with the official `ntn` CLI, including setup and headless auth.
---

# Notion from the terminal (`ntn`)

`ntn` is Notion's official CLI. Prefer it for quick page reads, Markdown edits and arbitrary API calls; use Notion MCP where the client already has an authenticated connection.

## Setup
- Install: `curl -fsSL https://ntn.dev | bash` (macOS/Linux), `npm install --global ntn`, or `winget install --exact --id Notion.ntn` (Windows).
- Authenticate: `ntn login` (browser approval; the token goes in the system keychain).
- Headless or CI: set `NOTION_API_TOKEN` to a personal access token in the runner's secret store; never commit it.
- Check: `ntn whoami`, `ntn doctor`, `ntn --version`.

## Commands
- Read a page as Markdown: `ntn pages get <page-id>` (`--json` for the raw object).
- Create: `ntn pages create --parent page:<id> --content $'# Title\n\nBody'`.
- Replace a page's content: `ntn pages edit <page-id> --content ...`; add `--allow-deleting-content` only when child pages or databases may be removed.
- Data sources: `ntn datasources resolve <database-id>`, then `ntn datasources query <data-source-id> --json` (with `--filter` or `--sort` when needed).
- Search and raw API: `ntn api v1/search query=roadmap`, `ntn api v1/users`; `ntn api ls` lists the supported endpoints, and `-d @file.json` sends a JSON body.
- Files: `ntn files create < photo.png`, `ntn files list`.
- Trash: `ntn pages trash <page-id>`.

## Agent rules
- **Read before write:** get the page or query the data source, show the intended change, and confirm destructive actions (trash, content replacement, bulk edit).
- **Markdown first:** `pages create` and `pages edit` take Notion-flavored Markdown, so compose Markdown instead of building blocks by hand.
- **Stable output:** pass `--json` or `--plain` for parsing; never scrape colored output.
- **Pin the API version only when needed:** `--notion-version` (or `NOTION_API_VERSION`); otherwise let the CLI default.
- **Never print or commit the token:** `NOTION_API_TOKEN` belongs in the environment of the calling process.
