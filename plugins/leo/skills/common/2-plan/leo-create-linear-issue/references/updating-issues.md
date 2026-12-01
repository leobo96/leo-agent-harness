# Updating an existing Linear issue

Other sessions and people edit issues while this one runs, so a value read earlier is stale.

- **Use the local Linear MCP** (for example `plugin:linear:linear`), never the claude.ai connector. If only the connector is available, say the local one is not connected instead of calling it.
- **Re-fetch before you state or write.** A status claim needs a fresh `get_issue` plus `list_comments` in the same step; `get_issue` alone omits the comments where test results live. When summarizing a `list_issues` result, check every row against the claim.
- **Every change gets a comment** in the same step: status move, reparent, retitle or description rewrite, saying what changed and why. Never change an issue silently, and never claim "unchanged" without re-reading its status after the change.
- **Closing a parent can complete its sub-issues.** List the children before closing and again after; reopen and comment on any child whose work is not done.
- **A sub-issue joins a cycle only if its parent is in that cycle too.** Creating a sub-issue under an uncycled parent leaves `cycle` unset; flag an existing mismatch instead of silently fixing it.
- **Human-only statuses are the ones the repo's `Orchestrator` section lists** (`Human-only statuses`). Never move an issue to one and never suggest it, including in a closing `Next:` line. Any other status (for example `Done`) is allowed when it fits.
