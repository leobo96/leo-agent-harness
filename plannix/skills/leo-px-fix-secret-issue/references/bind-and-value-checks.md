## 3. Check the bind (bug B)

Grep the **accessor form**, not just the `SECRET_NAMES` constant — nested secrets are
bound as `airtable.marketing.secrets.apiToken`, so a constant-name grep reports a false
"bound nowhere". This exact mistake produced a wrong root-cause claim once already.

```bash
git show origin/staging:infra/stacks/frozen/api.ts | rg -n "<SECRET_NAME>|<accessor>"
git show origin/staging:infra/stacks/frozen/api.ts | rg -nE "^export function|new Function\(stack|functionName:"
```

Map each hit to its enclosing function with the second command — `api.ts` holds
main-api, internal-api and public-api, and a hit in one proves nothing about another.

The secret must ALSO be destructured from `use(SharedStack)` in that stack; add it there
too, or the bind won't compile.

## 4. Check the value (bug A)

**Local `aws` CLI usually CANNOT see prod.** Verify the account before believing any result:

```bash
aws sts get-caller-identity --query Account --output text
```

Compare against the Sentry event's `invoked_function_arn` account. If they differ, a
local `ParameterNotFound` is **meaningless** — it proves nothing, and reporting it as
evidence is a false finding. Skip to the workflow-log check below.

If the account matches, note the SST app name is **`backendv2`**, not the repo name:

```bash
aws ssm describe-parameters --region eu-central-1 \
  --parameter-filters "Key=Name,Option=Contains,Values=<SECRET_NAME>" \
  --query 'Parameters[].Name' --output text
```

Path shape: `/sst/backendv2/<stage>/Secret/<NAME>/value`.
