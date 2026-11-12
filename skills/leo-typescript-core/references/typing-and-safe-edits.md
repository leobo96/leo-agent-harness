# Typing traps and safe edits

## Types
- **Generic `Extract<U, { k: F }>["value"]` indexes into an intersection.** With `F` a type parameter, TS distributes the indexed access into an intersection of every member's value type (an impossible type); the symptom is `Type 'string' is not assignable to A & B & C`. Wrap it so it maps over `F`: `type V<F extends K> = F extends F ? Extract<U, { k: F }>["value"] : never`. A concrete `F` gives the exact member, a generic `F` the union, and one `as V<F>` at the return site is then safe because the runtime discriminant guard makes it sound (with the usual cast comment). Any generic getter over a discriminated union hits this.
- **Explicit over derived, fail-closed.** Prefer a listed set to a computed complement ("all minus excluded"): for permissions, allow-lists and anything a reviewer audits line by line, an error in a subtraction GRANTS instead of denying. Guard the list with a test that each entry exists.
- **Encode the discriminator in the type** (`{ source: "a" | "b" }`) so the compiler enforces the branch, and add `satisfies` so a raw value is a compile error. Never parse information back out of a string you just built: keep the literal as data and derive outward from it.
- **YAGNI trims unused abstraction, not explicitness.** With one provider, re-expose its types directly (migration is one file when a second appears), add no type-level tests (`expectTypeOf`) for properties no consumer uses, and no provider-neutral layer until then. Surface the trade-off, lead with the pragmatic option, and do not re-argue once it is chosen.

## Bulk edits
- **Never blind-replace a string literal across files.** One literal can belong to two vocabularies (an old field value that is also a valid id in an unrelated union), and a value-level replace cannot tell which. Use targeted edits; if a scoped replace is unavoidable, run `tsc` immediately. It only protects type-checked slots: an `any` or loosely typed slot hides the corruption.
- **Remove or change a JSON key with a surgical Edit, never a whole-file serialize:** reindenting turns a small deletion into a huge noise diff; if it landed, restore from the parent commit and re-edit.
