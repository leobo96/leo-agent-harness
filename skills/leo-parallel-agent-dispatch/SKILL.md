---
name: leo-parallel-agent-dispatch
description: Use when dispatching 2+ subagents in parallel (scouts, auditors, implementers), running a multi-module audit, or fanning out a mechanical migration across many files. Sets the output contract, audit/verifier split, and the pre-fan-out proof.
---

# Parallel agent dispatch

Parallel scouts/implementers: send in one message, give a strict output contract, forbid
clarifying questions (ambiguity goes into an `OPEN_QUESTIONS` section of the agent's output,
never back to me as a blocking prompt). Read-only scouts stay read-only: no edits, commits,
or branches. This governs shape once a fan-out is warranted; § Token discipline in
CLAUDE.md still minimizes fan-out.

**Multi-module audits: one auditor per module, then a separate verifier** that re-checks
every classification before any edit. Summarize verified findings in a table and get the user's
go before implementing.

**Before a mechanical migration fans out, prove the target abstraction absorbs every
call-site shape.** Enumerate call sites with a script (not a regex guess), bucket them by
needed capability, and show the target API expressing the 3 hardest buckets as a real
compiled example. A bucket it can't express stops the fan-out: propose the API change
first. Agents get that example as their spec and return file:line per change plus
type-check output. (Skipping this stalled px2-* at 488/529: the shared Card couldn't do
asymmetric padding.)
