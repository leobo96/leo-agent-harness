# SST stacks and env/config

## New env var checklist
1. Declare the name in the single env-name list.
2. Add the `Secret`/`Parameter` in the owning stack and its shared wiring.
3. Update the generated env typings.
4. Restart `sst dev`.

## Config bridge
- **STAGE-derived values and convention-named table names live in a shared infra config module** (static-config / table-config), consumed through a path alias. The stack `environment:` block carries only true per-deployment env.
- Smells: `process.env.SST_STAGE === "prod" ? a : b` inside a stack; passing `xTable.tableName` in `environment:`.
- Make the config module a plain subdirectory reachable by alias, not a workspace package.

## Composition root
- Validate required env vars where the registry/container is built; a missing one throws at cold start, not mid-request.
- Composition-root construction stays spelled out at each Lambda entry (`new EnvManager({ envVarNames })`, `new Registry(env.db)`): a helper that hides what is built and what can throw defeats grep.
- Factories take collaborators, never static config: no table names, price ids, stage strings or secrets in a factory's arguments. A repo gets its table name from the DB wrapper's table spec.

## Secrets
- Binding a secret makes every invocation of that function require it; an unset bound secret takes the whole Lambda down.
- Bind only what every invocation reaches. Rarely used secrets are read lazily at first use (`getSecretLazy`), with no per-stage placeholder values.
- Secrets stay inside the client/service that calls the vendor. Never expose one through a public client-side env prefix.
- One key per ingress: never share a server-to-server secret across services or stages, and never put it in a public-prefixed (client-bundled) env var; a leak then forces rotating every consumer at once.

## Integrations
- Depend on an integration's service, not its raw client. A client used by one service is constructed in that service's constructor.
