---
type: llm
focus: trace
weight: 1
---

The resolved lockfile is the base's lockfile plus only the branch's genuine dependency change (is-odd), reached through the base lockfile and `pnpm install --lockfile-only`, or an equivalent minimal edit that moves no other version.
