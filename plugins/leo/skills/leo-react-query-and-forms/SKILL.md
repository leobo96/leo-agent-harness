---
name: leo-react-query-and-forms
description: Use when writing or reviewing TanStack Query hooks, query/command files, cache keys, mock fixtures for fetched shapes, optimistic mutations, mutation toasts, react-hook-form field naming, or frontend error reporting. The user's API-layer conventions.
---

# React Query API layer, mutations, error reporting

## Layout and ownership
- **A shared feature's queries and commands live in the feature's own `api/` folder**, never nested under the first component that used them. The next consumer won't find it and re-declares the mutation.
- **One folder per query, named for the use case** (`see-gift-offer-before-buying/`, the backend query's name; `get-<name>/` only when the use case is a plain lookup), holding `<name>.tsx` (hook) and `<name>.mock.ts` (fixture).
- **Commands (mutations): one folder per command, named for the use case**, holding its schema (no mock file, no response schema, no `.parse()`). Where the backend takes one discriminated union, a single command hook (`commands/use-<feature>-command.ts`) owns the union and the shared invalidate and toast wiring; otherwise one `submit-<name>.tsx` per command.
- **Cache keys come from one key-factory file per module.** Mutations call `queryClient.invalidateQueries` on the keys they affect.
- **Orchestrator hooks** compose state from several queries or add constants the backend doesn't know. Backend returns raw facts (`completedSections`); section order, step labels and next/prev helpers stay in frontend code.
- **When you own the backend read model, a calculation over ONE query's data is the backend's job.** Counts, sums, ratios, bucket splits and per-row roll-ups from a single read belong in that read model and go on the wire. Smell: a hook whose whole body is `data.map(...)` + `.filter(...).length`. Labels are the only exception: copy is frontend-owned, resolve it at the render site.

## Queries and types
- **Queries always real-fetch** through a validated fetch + `useQuery` + a zod **output** schema. Export the hook and the inferred `Get<Name>Output`.
- **No `USE_MOCK_DATA` toggle in hooks.** Mocking is the network layer's job (MSW for dev/Storybook, request interception for e2e).
- **The zod schema and its `Get<Name>Output` type live in the hook file**, never in the `.mock`. Consumers and the mock `import type` from the hook. Type the mock as `Get<Name>Output` so schema drift is a compile error.
- **A mock of a fetched shape sits beside the hook that declares it**, named `get-x.mock.ts`, never in a module-level `mocks/` folder. Tell that you broke it: a mock used across modules with no `useQuery` next to it. Mocks that aren't fetch shapes (context, SDK client, story fixtures) sit beside whatever they stand in for.
- **Consumers index the output type for nested shapes** (`GetXOutput["scores"][number]`); don't export a standalone element type.
- **Commands: the schema only types the payload.** Infer the command type from a mirror of the backend schema and send the value as-is. Client-side `.parse()` before POST re-runs the server's job and turns contract drift into a thrown error instead of the 4xx that names it.

## Response shape
- **Query response keys follow the wire convention (snake_case here).** **Form field names are `snake_case` too**, so the submit mapper stays a pass-through. camelCase is for pure business-logic identifiers.
- **Widget-shaped responses split root keys** (reused data like `display_currency`) **from per-widget keys** holding only what that component renders. Derived data two widgets need is emitted once under its owner and passed down as a prop. A widget key that only re-slices root data is not a widget: hoist it.
- **No field reachable elsewhere in the same response.** A root `policies` next to `coverages[n].policies` is two copies that drift; consumers `flatMap`.
- **Form hydrate mappers (nullable read -> `defaultValues`) leave an absent field absent** via `...(x != null && { key: x })`, never `key: x ?? undefined`, so react-hook-form treats it as untouched. The submit mapper omits an absent field on an edit (absent means leave alone) and sends `null` only for a field the user explicitly cleared.
- **Legacy: a form that derives its schema from a command schema (new forms declare their own, `leo-zod-schemas`) dies silently when the backend command schema widens** (`.shape.data.omit(...)`/`.pick`/`.extend`). A new required field the form never collects makes the resolver reject forever and the submit dead, invisible to `tsc` and backend tests. Grep the frontend for derivations of the schema; every container-supplied field (ids the parent injects) must be in the `.omit`; run the form's tests (a new check goes in a UI spec or unit test, not a new component test).
- **A domain rename applies everywhere**: wire keys, internal types, variables, callback params.

## Optimistic updates
Cancel, snapshot, write, rollback on error, invalidate on settle. Multiple caches: repeat the sequence per cache in `Promise.all`.
```ts
useMutation({
  mutationFn,
  onMutate: async (input) => {
    await queryClient.cancelQueries({ queryKey });
    const previous = queryClient.getQueryData(queryKey);
    queryClient.setQueryData(queryKey, /* optimistic value */);
    return { previous };
  },
  onError: (_err, _input, ctx) => {
    if (ctx?.previous !== undefined) queryClient.setQueryData(queryKey, ctx.previous);
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey }),
});
```

## Mutation toasts
- **Use the app's shared toast helper**, never a hand-rolled `useState` + `useEffect` + `setTimeout` toast.
- **`onSuccess` and `onError` toasts are mandatory.** A submit failure must always surface as an error toast. An `onMutate` info toast is optional.

## Error reporting
- **Report through an injected logger interface, never the Error monitoring SDK (e.g. `Sentry.capture*`) or any vendor SDK directly.** Hooks and components get it from a context hook; plain functions take a `logger` parameter (never buried in a payload object that gets serialised).
- **Tests wrap the logger context with a recording logger** and assert on its entries.
- **Exempt: the vendor boundary** itself (the logger adapter, the fetch layer's reporter, the app entry, and session-level `setUser`, which a per-event logger cannot do).
