# Industry landscape (baseline for the report's Part 1)

General practice, not repo data. Say so in the report; do not invent figures or links.

## Test shapes
| Shape | Weight | Suits |
|---|---|---|
| Pyramid (Mike Cohn) | many unit, fewer integration, very few e2e | backend, libraries |
| Trophy (Kent C. Dodds) | static base, mostly integration, thin e2e | frontends |
| Honeycomb (Spotify) | integration against service boundaries | microservices |
| Diamond | fat UI/integration middle, small ends | product UIs with mocked network |

## Practices that recur
- Cheapest layer first: types and linters are the fastest tests; assert each behavior at one layer.
- Run only what changed: input-hashed tasks (Bazel, Nx, Turborepo), test impact analysis (Google, Microsoft).
- Shared remote cache keyed by input hash; untrusted branches read but do not write.
- Feedback budget: XP's ten-minute build as the ceiling for the full gate; minutes for PR feedback.
- Flakes are defects: retry once with a trace, track failure history, fix or delete repeat offenders. Google reported about 1.5% of runs flaky and about 16% of tests showing some flakiness.
- Hermetic tests: mock the network at the edge, own the data, keep real-provider tests in a thin separate suite.
- Also: merge queues, sharding, contract tests (Pact), trunk-based development with flags, mutation testing.

## Notable hacks
- Reuse a warm dev server (risk: testing another checkout).
- Shared module registry in vitest for speed (risk: mock leaks; verify with shuffle at one worker).
- Native TypeScript compiler (advertised ~10x); Biome as one binary for lint and format.
- Always-run aggregate required check over many parallel jobs.
- Seed caches from the default branch with a scheduled job; cancel superseded runs with `concurrency`.
- Agents: one worktree each, cap workers per process, share one cache, push heavy runs to CI.
