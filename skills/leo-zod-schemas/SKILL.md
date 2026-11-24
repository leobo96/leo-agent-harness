---
name: leo-zod-schemas
description: Use when writing or reviewing zod schemas for entities, add/edit commands, read models, forms, or repo input types. The user's Base/Read pair, Required/Clearable/Stated split, nullable vs optional rules.
---

# Zod schema conventions

## Optional vs nullable
- **Producer schemas are the source of truth for commands; client schemas for queries.**
- **Read schemas are `.nullable()` and always present, never `.optional()`.** The producer emits every key and coalesces absence to `null`. `.optional()` hides whether the producer ran, so a mapper that forgot a field looks like a genuine absence.
- **The query handler coalesces absence to `null`; the schema is only `.nullable()`.** Never bake `.nullish().transform(v => v ?? null)` into a read schema. When one schema serves both a write request and a read response, split it into a standalone write schema and a read schema, and leave the untouched write side byte-identical (not re-derived from the new base).
- **Widen the producer before the schema.** A `.nullable()` field the producer doesn't emit fails to parse in production, and `tsc` cannot catch it. A reduction that truly can't carry a field marks it `.partial()` at that reduction with a comment, never in the shared read schema.
- **Write schemas use `.optional()` for absent-or-a-value. Form schemas use `.optional()` only for fields the user may leave empty, and are never `.nullable()`.** Optionality is a per-boundary contract.
- **Shared chunks (`addressSchema`, `partnerSchema`) are required and non-nullable.** The consuming boundary adds `.optional()` / `.nullable()`.
- The producer's projection schema and the client's query schema for the same read must agree.
- **When a producer can emit null for a degenerate case (0/0, unfilled input), fix both ends:** coalesce at the producer and model it faithfully in the read schema, and guard display code with `x != null`, not a NaN or undefined check.

## Entity schema pair
- `<entity>Schema = <entity>BaseSchema.extend({ ...computed })`. Base holds exactly the fields an add/edit command validates; Read adds everything server-computed or joined (ids, timestamps, conversions, counts).
- The command schema is the oracle for which fields are Base. Never guess from field names. A field only on EDIT is still Base.
- Base uses the Read schema's field names, so Read's consumers keep their wire names.
- A reduction of Read uses `.omit()` / `.extend()` off Read.
- A form schema is a third, independent shape, declared from scratch and never derived from Base/Read.

## Required / Clearable / Stated split
Base splits by what an edit may do to a field:
```ts
export const xRequiredSchema = z.object({ /* no .nullable() */ });
export const xClearableSchema = z.object({ /* null is a real state an edit may return to */ });
export const xStatedSchema = z.object({ /* null only until stated; an edit may omit but never null */ });
export const xNullableSchema = z.object({ ...xClearableSchema.shape, ...xStatedSchema.shape });
export const xBaseSchema = z.object({ ...xRequiredSchema.shape, ...xNullableSchema.shape });
```
- With no Clearable fields: `xNullableSchema = xStatedSchema`. Skip the split when Base has no nullable fields.
- No `.partial()` on Base: it would leak `undefined` into the Read type.
- The halves live in the entity's own schema file, never in a command file, or the next schema re-declares them. Export a half only once something imports it.

## Commands
- **ADD** = `xRequiredSchema.extend(unwrapNullable(xNullableSchema).shape)`. Never hand-copy the field list; a restated list drifts silently.
- **EDIT** = `fields` is `.partial()` (absent means leave alone). A Required field is never `.nullable()` on edit. Clearable fields get `.extend(xClearableSchema.partial().shape)`, Stated fields get `.extend(unwrapNullable(xStatedSchema).shape)`.
- On a Clearable field `null` means clear it, so handlers branch on `!== undefined`, not `!= null`.
- `unwrapNullable` peels `.nullable()` and applies `.optional()` per field, so each becomes absent-or-a-value. `.partial()` on a nullable schema is the trap: it leaves `T | null | undefined`, and a stated null becomes indistinguishable from a value.
- **Deploy order:** a field ADDED to a live command ships `.optional()` for one deploy even if semantically required. Tighten it in the follow-up.
  - A required add-field breaks both rollout orders and no test catches it; coalesce at entity build (`?? default`, or `?? null` when unset is a real state). Read schema stays required.
- **`unwrapNullable` maps top-level fields only**: a nested object or union keeps inner `.nullable()` fields, so composed commands can reject input the hand-written one accepts. Probe with `safeParse`; detail in the reference.
- Commands always carry a zod schema; client command types derive via `z.infer`, never a hand-written union.

## Repo and API input types
- A repo method's input type is declared in the repo file as a derivation of the record (`Omit<X, "id">`, `Partial<X>`), never a hand-copied literal, and without importing zod into the repo layer.
- Before adding a translator between two shapes, check they are not already identical; an identity mapper is dead code that drifts.
- Reserve the `*Row` suffix for the stored item. A client-side input type is named for what it is (`PolicyInput`), and its mapper is exported from the same file.

## Removing a persisted variant (`references/removal-and-composition.md`)
- **Gate removal of an enum value or union kind on its producers, not its consumers**: a defensive reader proves nothing. Pure removal strips on read; a rename adding a required field drops legacy rows unless the sanitizer remaps them first.
- Widening a command schema can silently break forms derived from it (`.shape.data.omit(...)`): grep for derived form schemas when you widen one; see `leo-react-query-and-forms`.
