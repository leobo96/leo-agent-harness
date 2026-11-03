# Persisted variants and command composition

## Removing a persisted variant
- **Removing an enum value, union `kind` or branch gates on who PRODUCES it, never on who consumes it.** A faithful reader or defensive branch handles every variant whether or not anything emits it, so it proves nothing. Enumerate every authoring path (form serializer, parser/AI producer, seeds, internal tooling) and confirm none constructs it; grep for code that builds the value, not just references it.
- **Pure removal vs rename have opposite migration needs.**
  - Pure removal: a default `z.object` strips the undeclared discriminator on read (verify no `.strict`), so no heal is needed.
  - Rename that adds a REQUIRED field: every legacy row lacks it, the parse fails, and a read-boundary sanitizer that drops corrupt records loses the whole record silently. Add a remap in the sanitizer, composed before the parse, plus a round-trip test feeding an old-shape row through schema + sanitizer. A lossy guess is fine when transient (the next write re-serializes from the intact source).
- After the change, run a forced root check: a typed dropped field surfaces across consumer packages, but a persisted-row parse failure surfaces only in a runtime or round-trip test.
- The adding twin (every routing allowlist must admit a new event type) is in `leo-aws-lambda-hono-sst` -> `references/change-safety-backend.md`.

## Adding a field to a live add-command
- A required add-field breaks BOTH rollout orders: back end first rejects an old client's payload (missing field, 400); front end first fails to parse an old back end's read response. No safe order exists, and unit, component, e2e and type checks all stay green.
- Ship `.optional()` and coalesce where the entity is built from the raw command: `?? default` when a sensible default exists, `?? null` when "unknown" is a real, distinct state (ask the product owner before assuming a default is correct). Edit commands are already `.partial()`.
- The read schema stays required (or `.nullable()`) because the producer always emits the key; asymmetry between add-optional and read-required is correct. Flag it in design review for any new field threaded through an existing add command.

## `unwrapNullable` limits
- It maps over `schema.shape` at the top level only. A field that is itself an object or union keeps its inner `.nullable()` fields, so `Required.extend(unwrapNullable(Nullable).shape)` can reject input a hand-written command accepts (an omitted inner field).
- Before composing an add-command, check the nullable half for object/union fields. If one exists, keep the command hand-written or `.extend` an explicit override for that field. Verify with a `safeParse` probe of the omitted-inner-field case, not by reading.
- It also rejects explicit `null`, but that only blocks the unwrap: a command whose callers send `null` composes the halves verbatim (`{ ...Required.shape, ...Nullable.shape }`), which keeps null-acceptance and survives `.partial()` for an amend. Reach for `unwrapNullable` only when the command wants absent-or-a-value.
