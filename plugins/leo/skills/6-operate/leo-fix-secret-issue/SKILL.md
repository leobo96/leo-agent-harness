---
name: leo-fix-secret-issue
description: Use when an error-monitoring issue is caused by a missing or unbound secret: separates "value not set" from "not bound to the function", then ships both halves.
disable-model-invocation: true
---

# Fix a secret-related issue

Keys: `Error monitoring`, `Secret store`, `Secret set command`, `Secret binding` (where a function's secrets are bound), `Secret read modes` (how to tell an eager read from a lazy one). One undefined: `leo-vocabulary`. `$ARGUMENTS` is an issue URL or short id, or a secret name and stage.

A secret failure is almost always **two independent bugs wearing one error message**. Diagnose both before writing any fix: shipping one alone leaves the error identical and looks like the fix did not work.

| Bug | Symptom | Fix |
|---|---|---|
| **A. Value not set** | the `Secret store` has no value for that stage | run `Secret set command` |
| **B. Not bound** | value set, but absent from that function's `Secret binding` | edit the binding and deploy |

A route can also need a third thing (an env var or base id): check what the code reads on the lines around the secret.

## 1. Identify the secret, the function and the stage
Read these from the issue's event tags; never infer them:
- **Environment:** a filtered issue-stream link can open an issue from another environment. Trust the event's own environment tag and function name.
- **Function:** the binding target.
- **Release:** a release sha matching your recent merge is not evidence you caused it; prove causation from the diff.
- **Soft fails:** a message such as "X not bound, feature is no-op" does not throw, so the feature silently does nothing. Treat an escalating soft fail as real data loss.

## 2. Eager or lazy
Find how the code reads the secret (`Secret read modes`). An eager read needs the secret bound (bug B applies). A lazy read fetches at runtime and needs no binding: investigate permissions on the store instead. A client usually needs a base id or URL beside the token: check where that comes from (compiled in needs no wiring; from the environment needs its own entry).

## 3. Check the binding (bug B) and the value (bug A)
Grep the accessor form of the secret, not only its constant name (nested secrets are bound by accessor path; a constant-name grep reports a false "bound nowhere"). Map each hit to its enclosing function. Before concluding a value is missing, confirm account and region and print the exact path queried (`leo-debugging-and-verification`). Repo commands: the repo overlay's secret runbook.

## 4. Fix A, then B
Run `Secret set command` and verify the value landed. Edit the binding through the normal PR flow (`leo-ship`) and deploy. Never imply the issue is resolved before the deploy.

## 5. Report
State both halves separately: bug A (value set on which stage, which run), bug B (bound to which function, which PR), and that the issue keeps firing until the deploy reaches that environment. If only one half shipped, say which, and that the error persists unchanged until the other lands.
