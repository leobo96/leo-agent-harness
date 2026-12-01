# Execute the umbrella (only after the user's go)

Use this after step 6 of `SKILL.md` got an explicit yes on the umbrella and the sub-PR split. Until then nothing here runs.

1. Create the umbrella (`leo-stored-shape-migration` → `references/release-sequencing.md`, Umbrella mechanics).
2. One coder per sub-PR: branch off the umbrella, PR into the umbrella (the coder the routing table names), a reviewer on each. Squash each sub-PR into the umbrella; sub-PRs never reach the Base branch.
3. STOP with the umbrella ready and its checks green, then ask the user.

Merging the umbrella into the Base branch, the back-port to the Integration branch (when the Orchestrator section sets one) and the Tracker updates happen only after the user explicitly says to ship it. Approving the plan or the split is NOT consent to merge into staging, and neither is an earlier `/goal` consent, which covers only that goal's own work.

Rules: no customer data in plan files or PR bodies; every fix gets a red-first test or a stated reason it has none.
