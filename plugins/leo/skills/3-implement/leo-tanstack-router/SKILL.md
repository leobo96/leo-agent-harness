---
name: leo-tanstack-router
description: Use when writing or reviewing TanStack Router code: code-based route trees, layout routes that carry auth and role guards, typed navigation and params, and the link wrapper. For apps on TanStack Router (with or without Start); the Next.js Pages Router rules are in leo-nextjs.
---

# TanStack Router

## Route tree
- **Code-based routing:** routes are defined in one `router` file; the tree is composed from a root route and layout routes. With file-based routing (TanStack Start) the generated route tree is never edited by hand.
- **Layout routes carry the guards.** Group routes by access: public routes under the app layout (with navigation), auth routes (login, register) directly under the root with no navigation, protected routes under an `authenticated` layout whose `beforeLoad` checks the session, admin routes under a layout whose `beforeLoad` checks the role.
- A guard redirects with `throw redirect({ to })` in `beforeLoad`, never in an effect (`leo-frontend-data-flow` rule 2).

## Navigation and params
- Navigate with an object: `useNavigate()({ to: '/path', params })`, not a string.
- Read params with the full route path for type safety: `useParams({ from: '/app/products/$id' })`.
- Search params and navigation stay in route files; child components receive resolved values or callbacks as props (`leo-react-components`).

## Links
- Navigation is a real link, never `onClick={() => navigate(...)}`.
- Wrap the router's `Link` in one app-level link component with variants (the repo's values: names and styles), and never pass `className` at call sites (`leo-react-components` → `references/components.md`).

## Related
- `references/start-server-functions.md`: TanStack Start server functions, the module boundary and the client-bundle rule.
- `leo-nextjs`: the same layering for the Next.js Pages Router.
- `leo-frontend-data-flow`: redirects, loaders and effects.
