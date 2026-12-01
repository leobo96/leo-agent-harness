# Craft audit: Persuade pages and redesigns

Mirror of gstack design-review `sections/craft-audit.md` (MIT; gstack adapted it from Elaya's redesign-skill and ai-design-skills, MIT, © 2026 Elaya). Run it on every Persuade page, or when the user asked for a redesign or craft audit. gstack's `gstack-design-lint` is not available: judge these by eye and say so.

## What to check

**Claims come from the user, never from you.** Testimonials, customer names and logos, results, uptime, prices and guarantees appear only when supplied. Missing proof: leave the slot out or mark it `[Needs proof: …]` in the warning color. A believable invented claim is worse than an obvious placeholder.

**Illustrative content looks real.** No placeholder people or brands (John Doe, Acme, Nexus); distinct avatars; varied dates. No round sample numbers (99.99%, 50%, 10x) in claims. No buzzwords (elevate, seamless, effortless, supercharge, streamline, revolutionize, unlock, empower, unleash, next-gen, game-changer, delve, tapestry). Sentence-case headings. Errors say what happened and what to do, never "Oops!". No exclamation marks in success messages.

**Ship floor (full documents).** `<title>`, meta description, favicon; `og:title`/`og:description` on shareable pages (`og:image` only from a supplied URL). Skip-to-content link first. Landmarks (`header`, `nav`, `main`, `footer`). Alt text on meaningful images, `alt=""` on decorative. Marketing footer links privacy and terms. Required fields and email format validate inline with `aria-invalid` and `aria-describedby`. No `href="#"` or made-up paths; a control with no target renders disabled. `aria-current="page"` on the current nav item. A designed 404 with a way back; every page has a way out; cookie consent where required.

**Motion.** Content visible by default (script adds the hidden start state only after the observer is set). Reveal with IntersectionObserver, never an unthrottled scroll listener. Animate transform, opacity, filter, clip-path only; blur ≤14px. Nothing grows from `scale(0)` (start ≥0.85); data bars wipe left-to-right 0.7-1.1 s. Stagger 30-80 ms within one section. Named easing curves. Loops pause off-screen; reduced motion shows the final state; full-height sections use `100dvh`.

## Persuade checks (a failed check is a deferred High)
1. **One primary action**, named; nothing competes above the fold; the closing CTA repeats it.
2. **Named objections**, each answered where it arises.
3. **Proof beside each claim**, supplied, never a metric row; unsupported → cut or `[Needs proof: …]`.
4. **A risk reversal** the business really offers; never invented.
5. **Index/noindex decision**: ad-only or time-bound pages are `noindex`.

**Conversion rules.** A page behind an ad repeats the ad's promise in the hero. One primary CTA. Benefit first and specific ("Cut weekly reporting from 4 hours to 15 minutes", never "save time"). A high-friction offer moves the FAQ up.

## Fix order (fix mode)
Within one impact level, biggest visible gain at least risk first: type, color, hover/active/focus states, layout and spacing, motion, components, loading/empty/error states, copy, type-scale polish. Stay inside the existing stack: no framework or styling migration.
