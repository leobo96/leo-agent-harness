---
name: leo-frontend-checklist
description: Use when auditing changed frontend files against the Front-End Checklist rule corpus through its MCP server (zero deps); report only.
argument-hint: [path | glob | workflow-slug]   (default: changed frontend files)
disallowed-tools: Edit Write NotebookEdit
---

# Front-End Checklist Audit

Audit frontend code against the [Front-End Checklist](https://frontendchecklist.io) corpus
(~480 rules across accessibility, SEO, performance, HTML, CSS, JS, images, security, testing,
privacy, i18n) using its hosted MCP server.

`$ARGUMENTS` = optional scope. A path, a glob, a workflow slug, or empty.
Empty = the current branch's frontend diff vs the repo's base branch (`origin/<Base branch>`, Orchestrator key).

**Report-only.** Never edit, stage, or commit. Findings go in the response; fixes wait for
the user's explicit go-ahead (the user's personal CLAUDE.md § Debugging discipline).

## Precondition: the MCP server

Requires the `frontend-checklist` MCP server (`https://mcp.frontendchecklist.io`,
streamable HTTP, no auth). If its tools aren't available this session, say so and stop —
don't fall back to auditing from memory, which is exactly what the rule corpus exists to
replace. Add it with:

```
claude mcp add --transport http frontend-checklist https://mcp.frontendchecklist.io
```

## Step 1 — Resolve scope

| `$ARGUMENTS` | Scope |
|---|---|
| empty | `git -C <repo> diff --name-only origin/<Base branch>...HEAD` filtered to `.tsx`, `.ts`, `.css`, `.html` under the frontend roots named in the Orchestrator `Frontend paths` key (detected from package.json workspaces when unset) |
| a path/glob | Just those files |
| `launch-checklist`, `seo-audit`, `performance-quick-wins`, `accessibility-essentials` | Run `get_checklist_rules` for that workflow and assess the branch diff against it |
| a URL | `audit_url` against the live page instead of source |

Use absolute paths and `git -C` (the user's personal CLAUDE.md § Git safety). If the diff is empty,
say so and stop. Cap at ~15 files — if the diff is larger, audit the 15 with the most
changed lines and name what you skipped.

## Step 2 — Review

For each file, pass its contents to `review_code` with `minPriority: "high"`.
Batch independent calls in one message.

Then close the gaps `review_code`'s static heuristics miss — it is explicitly
non-exhaustive, so a clean result is "no provable static issue", not "clean":

- `search_rules` for the patterns actually present in the diff (a form, a modal, a table,
  an animation, an image, a `target="_blank"`)
- `get_rule` / `check_rule` on any rule you want to assert against specific code

## Step 3 — Filter against this repo's reality

Drop findings before reporting when:

- **The repo's linter already enforces it.** Check the lint config: an a11y rule it enforces is
  already a lint error, so reporting it is noise; one it switches off is fair game. Plannix: Biome
  `preset: "recommended"` is on, so the a11y group is live
  except these, switched off per-package in `biome.json`: `noSvgWithoutTitle`,
  `useKeyWithClickEvents`, `useButtonType`, `noStaticElementInteractions` (web + fe-common),
  plus `useSemanticElements`, `useFocusableInteractive` (fe-common). Those six ARE fair game —
  nothing catches them today.
- **It's a Next.js metadata false positive.** Missing `<head>`/canonical/OG tags in a
  component file is not a finding — check for `metadata` / `generateMetadata` exports first.
- **It's a React fragment judged as a document.** No `<html>`/`<head>`/`<body>` in the
  snippet means document-level rules don't apply.
- **It's a decorative image.** `alt="" aria-hidden="true"` is correct, not a defect.
- **It contradicts a repo convention.** Plannix: `next/image` is banned in favour of the
  fe-common `<Image>` wrapper; a rule demanding raw `<img>` attributes may already be
  handled inside that wrapper — check before reporting.
- **It's sandbox code.** Plannix: `apps/web/src/@/modules/sandbox/**` is exempt from lint and
  dead-code rules (generally: any path the repo exempts from lint); skip it unless `$ARGUMENTS` names it explicitly.

Be conservative. The upstream skill's own stance: prefer fewer strong findings over
speculative breadth, and prefer silence over weak nitpicks.

## Step 4 — Report

Lead with the verdict, then findings ranked Critical → High → Medium. Cap the reported
list at 5; if more survived the filter, say how many and offer the rest.

Per finding: `file:line`, the rule title, one line on why it matters *here*, and the fix.
Use `fix_rule` for remediation steps rather than improvising, and `explain_rule` only if
the user asks why.

Close with one concrete next action — the single highest-value fix, named as a file and
an edit. If nothing survived, say "clean" plus which categories were actually covered,
so the result isn't mistaken for broader assurance than it is.

## What this does NOT cover

Say so explicitly when reporting, so it isn't read as a full audit:

- **Runtime/rendered checks** — Core Web Vitals, real contrast ratios, computed styles,
  focus order in a live DOM. Static source review can't see them. That needs Lighthouse CI
  or axe-core in the e2e suite — both new dependencies, both a separate decision.
- **A CI gate.** This runs when invoked. It will not block a bad PR at 2am.
