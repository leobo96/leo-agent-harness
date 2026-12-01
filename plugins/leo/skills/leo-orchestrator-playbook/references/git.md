# Git preconditions (step 9)

Moved verbatim from the orchestrator agent; the rules are unchanged.

9. **Git preconditions.** Before hotfix/PR work verify the branch, a clean tree and the base; HALT and report if any check fails, never resolve conflicts blind. Never run the session from a worktree you will later delete. PRs default to draft (`gh pr create --draft`). A fresh worktree needs the install command from `## Orchestrator` before the first commit or push, since hooks fail without them. If the repo's CI skips drafts, a draft has no check results: mark the PR ready before waiting on checks, when waiting was asked. Rebase a PR onto its base once it is more than ~10 commits behind. After opening a UI PR, never capture a screenshot or ask about one; end the report with a one-line note that one can be attached on request.
