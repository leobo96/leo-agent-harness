# Lambda handlers

## Shape
- Entry file = `export const main = wrapHandler(...)`: read env, resolve deps, call a handler function, format the response. Nothing else.
- The wrapper owns env-var access, auth, body/query validation, response formatting, error capture and trace tags. Add tags through the wrapper's argument, not the SDK scope.
- Entry-point wiring (Lambda consumer, route, cron: the wiring layer, not a DDD command or query handler) takes deps as arguments (`runConsumer(deps, msg)`), so it tests without the registry. A command or query handler stays a class (`leo-ddd-fcis`).
- A queue/cron/webhook entry is the same plumbing as a route with a different trigger.

## Errors
- No try/catch around repo calls. Optional read: `repo.find()` returns `undefined`; the consumer decides what a miss means.
- Static message plus context: `throw new InternalError("Order not found", { orderId })`. Never interpolate ids into the message (it fragments error grouping).

## Logging
- Logging lives in the wiring layer; a command or query handler never logs (`leo-ddd-fcis`). Take a `Logger` port as a dependency (registry token, `deps.logger`, or a parameter on a static helper). An entry point without a registry passes the concrete reporter adapter.
- Skip-and-warn for recoverable anomalies: `logger.log("warning", "Short stable message", { extra: {...} })`. `console.warn` only reaches the log group and is invisible to trend monitoring.
- Never call the error-reporting SDK (`captureMessage`/`captureException`/`setUser`) from domain, integration or route code. Exactly two files import it: the logger adapter and the runtime init/wrapper. Tests assert on a `RecordingLogger.entries`.
- **Level**: `warning` only for something that shouldn't normally happen. A legitimate outcome of a legitimate input (deleting an unreferenced item) is `info`. Ask "would I want this to trend as a problem?"
- **No `console.log` narrating a loop body.** Emit one log for the decision that matters (nothing matched, unexpected shape); keep the mutation silent.
- **One aggregate log per loop, never one per failure.** Collect in the `catch`, report once after:
```ts
const failures: { id: string; error: string }[] = [];
// in catch: failures.push({ id, error: String(error) });
if (failures.length > 0) {
  logger.log("warning", `Failed for ${failures.length} of ${items.length}`, { extra: { failures } });
}
```
  - A per-item helper must not aggregate; it returns/omits the failure and the loop's owner reports.
  - Only exemption: iteration over a fixed array declared in source (count capped by code, not data). A loop that is "small in practice" or capped by a runtime constant (`MAX_X_PER_RUN`) still aggregates. "Each emission is distinct" is not an exemption: `failures` carries the per-item detail in one issue. Applies to `info` success logs too.

## Naming command files
- A command file is the kebab-case of its command class (`CancelAllNurtureEmailsCommand` -> `cancel-all-nurture-emails.ch.ts`), also in Lambda glue. Never name it after the trigger that reaches it today (`user-created.ts`): the trigger is the likeliest thing to change.

## Placement
- Glue is its own subtree; repos and domain logic stay in the domain source tree. Glue reaches domain code through the same alias every other consumer uses.
- A file exports what it defines. Never `import { x }` then `export { x }`. The single carve-out is a module's own `index.ts` (its export list); keep module-scope side effects out of anything reachable from an index and use `import type` where only the shape is needed.
- **To drop aws-sdk v2, migrate the imports to v3, never just delete the dependency** (clean resolve failure; v2 is untree-shakable at ~88% of a bundle). v3 needs `return await` inside `try` or the rejection escapes the catch; an export-star barrel propagates a heavy dependency to every consumer.
- **Error-monitoring AI (e.g. Sentry) "Degraded HTTP"/"Blocking" hits on fire-and-forget egress in Lambda (SDK diagnostics, beacons) are freeze/thaw span artifacts:** latency exceeding the parent transaction is the tell; ignore them.
