# Dev servers and credentials

## Dev servers
- **Never say "up" before verifying.** Up means the port is listening, a real request (the sign-in or health page) returns 200, and the log has no panic or heap lines. Say what was and was not tested.
- **Run from the worktree that has the code under test.** The primary checkout is usually on another branch: check `git branch --show-current` and that the feature folder exists. A backend dev server must come from the same branch as the web, or the API contracts mismatch.
- **One dev server per stage and per port.** Stop the old one (by PID or TaskStop) before starting another; never run two dev servers on one worktree (shared build cache).
- **Kill by PID, never `pkill`**, and never leave servers running when removing a worktree.
- **A background-task "completed" notice for a server means it died.** Read the log tail at once; do not report success.
- Check free disk before a long dev session: build caches can grow to several GB, and a full disk shows up as odd framework panics. Deleting the build cache is the first fix for odd bundler behavior once disk is checked.

## Credentials
- **Never ask the user where a credential or token is, and do not hunt a secret store first.** Read the repo's gitignored env files (and the per-environment files beside them), sign in, go. Never print secret values: read one key with `grep '^KEY=' file` into an env var.
- **Sign-in endpoints are rate limited:** one attempt per credential; on a failure stop and report, never retry in a loop, and do not override file credentials with command-line ones without checking.
- **A 500 from a raw API host is a wrong-stage error until the host is confirmed**, not a handler bug; a prod-account list that returns 0 may simply be the wrong region.
- **Verify a token against its source before posting with it** (for example compare a hash prefix with what the analytics or tracker tool reports); never trust the file a token came from.
- Prod writes still get one confirmation first.

## Error-monitoring API auth
Use a personal user token stored outside the repo with read-only scopes (org, project, event). Never use a build-plugin or org-level token.
