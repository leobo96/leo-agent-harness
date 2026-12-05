# Page and module architecture

## Routing split
- **Navigation via callback props.** A module exposes `onBack?: () => void`; the routing layer wires it. No hardcoded URLs in modules, so they render in Storybook and stay framework-portable. (Routing-layer ownership: see core rules in `SKILL.md`.)
- **Multi-step flows are one route** with an orchestrator + step components. Exception: long wizards (10+ steps) where each step has its own submit and independent backend call get one route per step plus a shared orchestrator hook.
- **Index/redirect pages and gates wait for their dependencies.** Gates and redirect pages (no markup of their own) return null while `isLoading`; a page that renders content follows the `loading-states` reference, and the router owns page loading (the `design-tokens-and-layout` reference). Gate on `!isLoading && !allowed`, and compare flags with `flags?.foo === false`, because `?? false` redirects forever while flags load.
- **`router.back()` only when history is guaranteed**; provide a fallback URL.

## Containers and presentationals
- **The page IS the container.** Don't insert a generic `<SectionContainer>` between page and presentational. A page fanning out to many presentationals routes through a `Record<Id, (navigate) => ReactElement>` registry whose entry reads the query + submit and hands each presentational shaped props. Only genuinely special surfaces (different data source, dual submit) keep a small container of their own.
- **Props typed at the top**: export `<Name>Props` (stories import it); `<Name>ContainerProps = Omit<<Name>Props, fieldsTheContainerSynthesizes> & { containerOnly }`, so new presentational props are forced through the container.
- **Prefill prop is `data`**, typed as the read shape (`GetXOutput | undefined`), not the write shape. The container fetches; the presentational owns `useForm`. Wire-to-form and form-to-wire mapping lives in the form/hook that owns `useForm`, not in a mapper the page runs first.
- **A container's `onSubmit` that maps values before calling the mutation is a named function**, not an inline arrow prop. A one-liner with no mapper (`onClick={() => setStep("x")}`) stays inline.
- **A form-to-command mapper with no cross-consumer reuse is inlined in each submit handler of the form that owns `useForm`**, not a module-level `toXCommandInput`. Repeating a 2-3 line object literal across add/edit beats a hop for the reader tracing what `mutate()` sends.
- **A non-trivial optimistic-update mapper** (currency conversion, multi-field coalescing, cross-field invariants) is a static method on a shared class, taking collaborators as plain params so it stays pure and unit-testable. Call it directly at each use site, never wrapped in a container-local `toRow`.
- **Section components render only the form**: `<Layout> -> <Form> -> <form> -> fields + submit`. No width-clamping wrapper div, no `<h1>`, no decorative chrome; those belong to the layout or orchestrator.
- **Data logic lives in hooks, not component bodies.** The component owns state (`useState`), the hook receives it as a param. `useQuery` with `enabled` for reads (even user-triggered); `useMutation` only for writes. Query/select/backend-calculation rules: see skill `leo-react-query-and-forms`.
- **Co-locate schemas and hooks.** No separate `schema.ts` or `lib/`.
- **Nav/section constants carry their own `url`**: `{ id, step, url }`. No `sectionHref(id)` lookup that re-derives it; the URL builder runs once, at the constant.
- **Surface folders mirror the page they back** (`report-page/`, `pending-page/`), siblings of each other, not a generic `_common/components/customer/` bucket. `_common/` is for assets shared across surfaces.

## Module and folder structure
- **A module hosting several user-facing features has one folder per feature plus `_common/`** for assets shared across all. A feature's own sub-components live in `<feature>/_common/components/`, never the module-root `_common/`.
- **A read-model type used by 2+ files across the FE/BE seam (or 2+ features)** lives in `_common/schemas/<name>.schema.ts` as a hand-written TS type; a fetched shape keeps its `Get<Name>Output` in the hook file (`leo-react-query-and-forms`). A one-consumer type stays co-located; don't pre-split speculatively.
- **Form schema, validation and form-to-read mappers stay in the section's own `use-<section>-form.ts`**, not `_common/` (see the forms and validation reference listed in `SKILL.md`).
- **Picker/option constants** consumed by one section's form or sheet get their own file (`<section>-options.tsx`), not folded into the form schema file.
- **Derived/scored business logic** (adequacy, attainment, thresholds) reading output data is an output/report-layer concern, living beside the renderer that displays it. A data-entry section only collects; it doesn't also score.
- **Prefer importing a shared enum directly over a local narrowed re-export**, unless 2+ files consume the narrowed type; then one shared export beside the type it narrows, never the same `Exclude<...>` at each call site.

## Contexts
- **State + actions consumed from several places in the tree are a Context**, not a bare hook re-derived per caller: `createContext` + `<Name>ContextProvider` + `use<Name>Context()` that throws outside the provider. This pairs state with actions in one value object and gives one seam to swap the source (URL, store, mock). A hook wrapping `useRouter()`/`useState()` with no cross-tree sharing stays a plain hook.
- **No module-level mutable state.** Runtime-shared values live in a `useRef`/`useState` owned by a Provider, never a module-scope `let` with hand-rolled listeners: it leaks between tests, survives remounts and hides its owner. Prefer a context over `useSyncExternalStore` for the same reason.
- **Register every new Context in the app's shared test/Storybook provider wrapper**, or every story and component test of a consumer throws "must be used within the provider".

## Nav / list components
- **Start minimal.** A sidebar/section list is a vertical column of links with `aria-current="page"` on the active one. No step badges, progress checkmarks or `navigate` callback prop until a design calls for them; the URL is the only source of "where am I".
