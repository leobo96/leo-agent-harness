# Test value

A test earns its CI minutes and upkeep only if its red catches a regression nobody would otherwise see. It follows refactors, protects a user outcome, and is never edited just to turn green. Repo values come from the repo's `## Orchestrator` section.

1. **Classify a red before touching it:** regression, outdated, flaky or unclear, with evidence; the class goes in the commit (`Test-red: outdated by #123, note separator`). About half of reds are outdated tests and one in five is a real regression; an unclassified fix hides the regression.
2. **Regression: fix the product, leave the test.** If the test must change with the product, the commit says so.
3. **Outdated: the commit names the intended change that made the test wrong** and why the new assertion still protects the same user outcome. Otherwise "update the test" means "edit until green".
4. **Flaky: quarantine within the repo's `Flaky quarantine window`** (`test.fixme` plus a tracker ticket); never retry until green. A CI retry is not a fix.
5. **Weakening a test needs a second reviewer:** removing an `expect`, widening a regex, raising a timeout, adding `.catch` or a silent guard.
6. **A new test names the regression it prevents with the user's verb** ("renaming an account shows the new name"), never the mechanism.
7. **Assert results:** data sent, state shown after the refetch, a URL only when the destination is the claim, a reachable control. Never classes, colours, DOM structure, skeleton timing or retyped copy (copy assertions come verbatim from the glossary, never retyped).
8. **Select by role and accessible name, exact, inside page objects.** A missing accessible name is fixed in the UI: it is an accessibility bug too.
9. **Log every catch** in the repo's `Test catch log`: a red that caught a real bug gets a row. Each quarter, a test with zero catches in 90 days and at least two repairs is deleted or rewritten.
10. **Critical journeys carry the repo's `Critical journeys marker`** (a tag or file suffix), run on every base-branch push including a phone viewport, and are never quarantined or deleted without the product owner's ok.

Keys: `Flaky quarantine window`, `Test catch log`, `Critical journeys marker`. Unset key: say so and apply the rule without it.
