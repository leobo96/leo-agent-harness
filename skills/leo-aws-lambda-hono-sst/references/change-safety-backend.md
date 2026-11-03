# Adding, removing and auditing backend surface

## Events and queues
- **A new event type must be admitted at every hardcoded routing allowlist.** Event-bus rules match `detail.type` against string lists the type-checker cannot see, so a type that compiles and publishes is silently dropped at the gate you forgot. Walk the delivery chain and confirm each gate names it:
  - publisher (source + detail type)
  - the event map, internal event schema and discriminator
  - the per-stage ingress rule pattern
  - for a cross-bus consumer: the forwarder's filter list AND any consumer-stack rule carrying its own separate list
  - the consumer's `switch` / `if type ===` case
- Grep each stack file's type list yourself; a green root check verifies none of them. Removal is the twin rule (gate on the producer: `leo-zod-schemas`).
- **Triaging a DLQ flood: compare the queue's `maxReceiveCount` with the consumer's retry assumption.** A `1` in front of idempotent, retry-assuming code dead-letters every transient throttle. Raise it only if every side effect is idempotent across redeliveries, blame the line first (a deliberate fail-fast value is not silently raised), and state the trade-off: visibility timeout gates retry latency, so N retries can be many minutes.
- **Rule-to-queue deliveries carry the event envelope verbatim as the body**, with no sender metadata or message attributes, so body/attribute-based attribution falls to "Unknown". Attribute by detail type and never synthesize a queue name (one type can match several rules). When a deployed fix does not stop a flood, pull a fresh event body before re-theorizing.
- **Before escalating a sync-to-async gate to a product decision, read how the immediate consumer behaves.** Polling, refetch loops, "granted async" comments or a disabled-until-ready state mean it already tolerates async: the gate passes with evidence. Escalate only if the consumer reads the value synchronously.

## Routes and API-client tests
- **Removing or relocating a route deletes or repoints its API-client request in the same PR.** Grep the URL fragment in the client collection; the nightly run against the live gateway otherwise fails on a 404. Same for retiring a Lambda.
- **Zero frontend consumers does not mean a route is dead.** Operator and internal endpoints are curled by hand and never appear in the web app. Ask before retiring; the options are build the replacement first, keep it (trim the stack), or retire the capability with explicit sign-off. Never silently delete.

## Auditing across the backend
- **Grep every backend source tree.** The server tree and the Lambda-glue tree (listeners, consumers, webhook receivers, workers) compile, search and test separately, each with its own tsconfig and vitest `include`. Answer "where is X used" from a root-level grep and sanity-check the count against it; a single-tree sweep silently omits every handler, and a plan that removes binds on that basis breaks unguarded Lambdas. Run glue tests from the glue directory.
