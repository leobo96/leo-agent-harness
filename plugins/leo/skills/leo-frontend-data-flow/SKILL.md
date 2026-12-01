---
name: leo-frontend-data-flow
description: Use when writing or reviewing frontend code that fetches, caches, persists, saves or redirects on server data: persisted query caches, one-time links, navigation inside effects, panels and forms that save, and the failure and slow-response cases a save or payment spec needs. Anti-race rules from real incidents.
---

# Frontend data flow (anti-race)

Four rules that prevent blank pages, redirect loops, steps that advance by themselves and silently lost input. Repo values (the keys below) come from the repo's `## Orchestrator` section (`references/repo-concepts.md` in `leo-git-and-release-workflow`).

## 1. A persisted cache is an allowlist
- Persist to disk (IndexedDB, localStorage) only the query keys a page paints on a warm reload. Prefer the repo's `Persisted cache allowlist` file over a denylist.
- A one-time link (payment-portal session, signed URL) is a mutation, never a query: a restored query entry sends the user back to the provider.
- A redirect never decides on an entry that may come from disk; use a fresh fetch (`fetchQuery`), not `ensureQueryData`, which trusts a stale or restored entry.

## 2. No navigation in an effect that reads query data
- Navigate in response to an action (mutation `onSuccess`, click handler) or in the route loader after a fresh fetch, then `redirect`.
- Gate redirects use `replace`, never `push`, so Back does not land on the redirect again.
- No: `useEffect(() => { if (data) navigate(toRoute(data.id)) }, [data])`: a cached draft loops the page against its gate. Yes: `onSuccess: () => router.push(pendingUrl)`.

## 3. A panel or form that saves waits for the server before closing
- Close in the mutation's success path (`await mutateAsync(values)`), never `mutate(values); onClose()`.
- While saving the button is loading (disabled, `aria-busy`); on failure the panel stays open with the error inside it and the input intact.

## 4. Critical flows inject latency and failure
- Every save, send and payment spec has one "server fails" case (500) and one "slow response" case, using the repo's `Network fault helpers` (route stubs that fail or delay a request).
- Assert the button is busy during the delay and that exactly one request was sent. Mocks that answer instantly and never fail are how these bugs pass CI.

## Keys this skill reads
- `Persisted cache allowlist`: the file that lists persisted key prefixes.
- `Network fault helpers`: the e2e helpers for failing and slowing a route.
Unset key: say so and apply the rule without it.
