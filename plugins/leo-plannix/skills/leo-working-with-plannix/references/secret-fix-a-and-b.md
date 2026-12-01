## 5. Fix bug A — dispatch the workflow

`.github/workflows/set-secret.yml` resolves `source=github` through an **explicit env
map** (`secrets` is not indexable). A name missing from that map fails the run's own
guard, even when the repo secret exists.

```bash
gh secret list | rg "<SECRET_NAME>"          # repo secret present?
rg -n "<SECRET_NAME>" .github/workflows/set-secret.yml   # map line present?
```

Missing map line → add it (one line), and it must be on a **dispatchable ref**. Never
use `source=input` for a token: the value stays readable in run history.

```bash
gh workflow run set-secret.yml --ref <branch-or-staging> \
  -f stage=<stage> -f name=<SECRET_NAME> -f source=github
gh run watch <run-id> --exit-status
```

**Verify from the run log, not a local CLI call** — the runner holds the prod credentials:

```bash
gh run view <run-id> --log | awk -F'\t' '$2=="Set secret"' | tail -20
```

Proof is `STAGE: <stage>` plus `✔ Setting "<NAME>"`. `✔ Reloaded N functions` updates
already-deployed functions; it does NOT create a missing bind.

## 6. Fix bug B — stack edit + deploy

One line in the function's `bind:` array (plus the `use(SharedStack)` destructure).
Bind only what that function resolves — don't bind a whole family "for symmetry".

Do not run the root check yourself (`Typecheck policy: pre-push hook`). If the worktree is fresh, `pnpm install`
first or the pre-push type-check hook cannot run. That hook runs full-repo `pnpm check`
on every `git push` and has **no bypass** (`--no-verify` does not skip it); pre-existing
errors on the base branch will block an unrelated push — report that, don't route around it.

No test covers Lambda bind wiring. Say so plainly rather than implying test coverage.
