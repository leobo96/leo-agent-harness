# Forms and validation

Schema shapes (nullable vs optional, Base/Read, forms never `.nullable()`): see skill `leo-zod-schemas`. Submit-button, error-surfacing and field-layout rules: see skill `leo-ux-principles`.

## State and mapping
- **Exception to single source of truth:** data that resolves async (a query starting `undefined`). RHF reads `defaultValues` only on first render, so run `form.reset(data)` in `useEffect([data, form])`. Do NOT `form.trigger()` afterwards; untouched data must not show errors.
- **Mappers convert the nullable wire to the optional form.** The hydrate mapper converts `null -> undefined` by omitting the key (`...(x != null && { key: x })`, never `key: x ?? undefined`), the submit mapper omits an absent field on an edit and sends `null` only for a field the user cleared.
- **Read/display component props mirror the read shape**: a field the reader always emits (`.nullable()`) is a required `T | null` prop, never `?: T`. `?:` is for inputs a caller genuinely omits.

## Setup
- **Forms are RHF + zod**, a form provider wrapper plus a native `<form onSubmit={form.handleSubmit(onSubmit)}>`; schema at module level.
- **Extract setup into `use-<section>-form.ts`** once it outgrows a schema + one flat `toDefaultValues`: when the schema needs `superRefine`, or the defaults mapper calls other support functions.
- **Form schema sits at the top of the section file**, above the props types: `const xFormSchema = z.object(...)`, `type XFormValues = z.infer<...>`, `onSubmit: (values: XFormValues) => Promise<void>`.
- **Form schemas declare a field required when the user must give it**, even when the backend accepts `.partial()` (optional only for fields the user may leave empty; never `.nullable()`). The form is the user contract; the form that owns `useForm` maps to a partial payload in its submit handler (the `page-architecture` reference). Never propagate `.partial()` upward.
- **A schema with translated messages is a `t`-taking factory** (`xFormSchema(t)`), values type via `z.infer<ReturnType<typeof xFormSchema>>`, resolver `zodResolver(xFormSchema(t))`. Option builders holding copy become factories the same way.

## Validation placement
- **Validation lives at the narrowest node that sees its inputs, and object-level `.superRefine` does not run when any base field aborts the parse**, so conditional errors appear only on a second submit.
  - Single-field rule: the field's own chain (`.min(1)`, `.max()`), never restated in `superRefine`.
  - Whole-array rule reading only the array (at least one, at most N, unique): a field-level `.refine` on the array, so it fires independent of sibling validity.
  - Cross-field rule: object `.superRefine`, accepting it is gated on the base parsing. For field-array items, extract `refineEntity(item, ctx, prefix)` and call it from both the section schema and the per-item sheet resolver so they can't drift.
- **Every `addIssue`/`refine` path needs a component that renders that exact path.** Scalar paths render through the field's message; array-level errors need an inline alert (see `leo-ux-principles`). Grep that the path has a reader before shipping a rule.

## Hidden fields and the footer
- **Hiding form fields behind a step or sub-state requires re-checking the shared footer in the same change.** The footer is separate JSX from the fields it submits: a still-clickable submit during the hidden state fails `handleSubmit` on paths with no rendered field and nothing happens. Ask "what if this is clicked right now, in this state?" Hide or disable the footer for that state (or make the fields non-required for a graceful partial submit), and cover the footer being absent/disabled there with a UI spec (or a unit test on the extracted gate).
- **An alert that depends on unsaved form state:** the hook exposes only the persisted fact and the section derives the show-flag from `useWatch`. A pre-decided anomaly list can suppress but never re-raise live.
