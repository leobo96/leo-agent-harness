---
name: leo-release-sequencing
description: Use when planning how to split a change into PRs in a repo with backfills, projections or schema changes, or deciding whether two PRs must ship separately or can share an umbrella.
---

# Release sequencing

Split by deploy, not by file or layer.

## Rule
1. Order the candidate PRs in the sequence they would ship.
2. Test each adjacent pair for a real deploy gate: something that must happen between the two before the second is safe.
3. A pair with a gate becomes two PRs. A pair without one goes in the same umbrella PR.

## Real deploy gates
- **Production deploy:** the second PR depends on the first being live (new table, new event, new endpoint the second calls).
- **Backfill at 0:** the first PR starts writing new data and a backfill must run, or reach zero remaining, before the second reads it.
- **Soak:** the first PR changes behavior that needs time under real traffic before the second removes the old path.

## Not gates
Review size, layer boundaries (backend vs frontend with no deploy dependency), and "cleaner history" are not gates. Merge those into one umbrella.

## Where it applies
Repos with backfills, projections, event-sourced writes or schema and persisted-shape changes. A repo without them rarely has a gate: default to one PR. In any repo, group PRs that can ship in one deploy into one umbrella, and split only at a real deploy gate.

## In the plan
State the PR split as a list: each PR, the gate that separates it from the next, or "umbrella" when none.

## Umbrella mechanics (single owner)
Sub-PRs squash into one umbrella branch that ships to the `Base branch` once. Create the branch right after the plan's "go"; open its draft PR when the first sub-PR lands (GitHub refuses a PR with no commits). A plan with one PR needs no umbrella. A triage or audit with 2+ code fixes is one umbrella with one sub-PR per root cause, never loose per-issue PRs. The umbrella description covers the whole work and lists its sub-PRs; never fold steps in as plain commits.
