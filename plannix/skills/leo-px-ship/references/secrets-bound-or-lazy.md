## 3b. Secrets: bound or lazy?

Runs when the diff adds a secret name (`infra/config/secrets.ts` `SECRET_NAMES`), a
`bind:` entry, or a `getSecret(`/`getSecretLazy(` call. Bound vs lazy decides whether a
missing value breaks one route or the whole Lambda
(`.docs/raw-sources/apps/plannix-services/.docs/LAZY_SECRETS.md`).

```bash
git -C <worktree> diff origin/<base>...HEAD -- infra apps packages | grep -nE '^\+.*(bind:|getSecret\(|getSecretLazy\(|"[A-Z0-9_]+",)'
```

For each new or newly-read secret, classify it:
- **Lazy** (`getSecretLazy`, no `bind:` entry): deploy-safe. If unset, only its call
  site fails. `✅ secret X lazy (unset → only <route> fails)`.
- **Bound** (in a `bind:` array): SST resolves it at init, so if it is unset on any stage
  the deploy takes down EVERY route on that function. Confirm it is set on each stage the
  merge deploys to (`staging` base → staging, plus prod on promotion). Check the PR body's
  deploy notes or a green `Set Secret` run. Not confirmed → STOP before merging:
  `❌ secret X bound but not confirmed set on <stages> → set it first`.
