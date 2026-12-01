# Evidence before wiring or designing

## Wiring an existing repo into a new read
- **Grep the repo's writers and its other consumers first** (`rg -l '<RepoClass>|<di_token>'`). If the only hits are the DI binding and the definition, it is orphaned scaffolding, not a working API: find the live read instead (an existing read model over the data that is actually written).
- **A self-seeding default hides the orphan.** A `get_or_seed`-style method returns a zeroed row instead of throwing, so the dead repo looks alive. The tempting one-line fix converts a loud failure into silently-zeroed numbers and inserts a junk row on every first read.
- A DynamoDB "provided key element does not match the schema" on a repo subclass usually means its `super` call omitted the sort key the table needs.
- A typed interface plus a DAO is not proof that anything writes the data.

## Reusing another module's read model
- **A matching formula is not enough to say "call the other module's read model instead".** Trace where each caller's input actually originates: persisted entity vs flattened, pre-converted facts; a live context (rates, clock) vs none; one-shot conversion at submit time vs at read time.
- If the target needs a shape or context the caller structurally cannot produce without a larger pipeline change, it is a different pipeline, not a refactor. Say so plainly and stop; do not force a swap or silently do nothing.
- A code search for shared method names finds duplicated signatures; only the provenance trace finds duplicated business logic computed against different input shapes.

## Designing a backend flow
- **A field in a command schema does not mean the product has that flow.** Backend schemas are permissive or legacy; the real surface is what the frontend caller populates. Grep it before scoping an aggregate boundary: a hardcoded `null` or never-populated field is a vestigial field, not a feature, and modelling it invents scope.
- Same principle as removal gating (`leo-zod-schemas`): check the producer, not the permissive reader.
