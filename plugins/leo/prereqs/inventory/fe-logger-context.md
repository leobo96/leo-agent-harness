## fe-logger-context
- **required-by**: react-query-and-forms, "Report through an injected logger; tests wrap with a recording logger".
- **why**: hooks and components get the Logger from context, never the vendor SDK.
- **detection**: `$G 'useLogger' --include='*.tsx' --include='*.ts' .` and `$G 'createContext<Logger' --include='*.tsx' .`
- **kind** wrapper · **mode** AUTO (frontend with React only)
- **template**: `templates/fe-logger-context/logger-context.tsx` (+ `logger-context.test.tsx`)
- **Adapt**: import path of `logger.port`.
- **Where to place**: default `src/shared/logging/`; beside `logger-port`.
- **How to implement**: 1. Copy. 2. Mount `<LoggerProvider logger={vendorLogger}>` at the app root. 3. Register `NoopLoggerProvider` in `test-providers`.
- **Usage**:
```tsx
const logger = useLogger();
const submit = useMutation({ mutationFn, onError: (error) => logger.error(error, { tags: { feature: "invoice" } }) });
// test: render(<LoggerProvider logger={recording}><Form /></LoggerProvider>)
```
- **Verify**: `tsc --noEmit && vitest run logger-context`; the test needs the automatic JSX runtime.
- **Verification status**: tested without a DOM (vitest 5.0.5 + `react-dom/server` `renderToString`, React 19: provided logger reaches the hook, throws outside a provider, `NoopLoggerProvider`) and type-checked (strict, react-jsx). The test config needs the automatic JSX runtime; a browser or CT run is not exercised.
