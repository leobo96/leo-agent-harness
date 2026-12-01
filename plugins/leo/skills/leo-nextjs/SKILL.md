---
name: leo-nextjs
description: Use when writing or reviewing Next.js Pages Router code that touches routing, query params, auth, navigation callbacks, or links between pages. The user's split between the pages layer and framework-agnostic modules.
---

# Next.js (Pages Router) conventions

## Rules

- **The routing layer is `pages/*.tsx`.** It owns routing, query params and auth; modules hold UI + logic.
- **Framework-coupled hooks live in pages, never in a module**: `useRouter`, `useSearchParams`, and URL-derived hooks (e.g. reading a coupon from the URL). Modules stay framework-agnostic and reusable in other apps.
- **Navigation callbacks wire to the router in the page.** The module exposes `onBack?: () => void`; the page binds it to `router.back()` or `router.push(url)`.
- **Nav and list links use `<Link>` from `next/link`** with `aria-current="page"` on the active item. An app on a different router uses its own `Link` wrapper instead.
- **`router.back()` only when history is guaranteed**; otherwise provide a fallback URL.
- **Next `<Head>`/`<title>` lives in the page's default export only**, never in the presentational (document concern, not portable UI). Page-header chrome (title/subtitle wrapper) is plain UI: it lives in the presentational and wraps ALL its states (loading and loaded) so the header doesn't flash in.

## References
- `references/hosting-and-scheduling-gotchas.md`: GitHub cron drops runs, Vercel previews behind auth (`vercel curl`), curl-blocking sites, Upstash limits.
