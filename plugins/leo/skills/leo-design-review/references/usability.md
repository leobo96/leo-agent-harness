# Usability lens: heuristics, cognitive load, personas

Adapted from impeccable's critique reference.

## Nielsen's 10 heuristics (score each 0–4)

| # | Heuristic | Check for | 4 means |
|---|---|---|---|
| 1 | Visibility of system status | Loading, confirmation of every action, progress in multi-step flows, current location, inline validation | Every action confirms, progress always visible |
| 2 | Match with the real world | Plain language, logical order, familiar metaphors, the domain's own words | Speaks the user's language throughout |
| 3 | User control and freedom | Undo, cancel, back, escape from long flows, clear filters | Undo, cancel, back and escape everywhere |
| 4 | Consistency and standards | Same words and actions mean the same thing; platform conventions; one visual system | Fully consistent, predictable |
| 5 | Error prevention | Confirmation before destructive actions, constraints, smart defaults, clear labels | Errors nearly impossible |
| 6 | Recognition over recall | Visible options, contextual hints, labels on icons, nothing to remember between screens | Nothing to memorize |
| 7 | Flexibility and efficiency | Shortcuts, bulk actions, smart defaults, alternative paths | Multiple paths, power features that don't burden novices |
| 8 | Aesthetic and minimalist design | Only what's needed, clear hierarchy, purposeful color | Every element earns its place |
| 9 | Error recovery | Plain-language errors near the source, the fix included, work preserved | Pinpoints issue, suggests fix, keeps work |
| 10 | Help and documentation | Contextual help at decision points, task-focused | Right info at the right moment |

0 = absent, 1 = mostly failing, 2 = partial with real gaps, 3 = good with minor gaps, 4 = excellent. Be honest: a 4 is rare.

## Cognitive-load checklist (count the fails)

1. Single focus: the primary task isn't fighting competing elements.
2. Chunking: information in groups of ≤4.
3. Grouping: related items visually grouped.
4. Hierarchy: the most important thing is obvious.
5. One thing at a time: one decision before the next.
6. Minimal choices: ≤4 visible options per decision point (5–7 strained, 8+ overloaded).
7. Working memory: nothing must be remembered from a previous screen.
8. Progressive disclosure: complexity appears only when needed.

0–1 fails = low load; 2–3 = moderate; 4+ = high (P1).

Common violations: wall of options, memory bridge between steps, hidden navigation, jargon barrier, equal visual weight everywhere, inconsistent patterns, multi-task demands, context switches to gather info for one decision.

## Emotional journey

Name the peak (best moment) and the end (last moment) — people remember those. Find the valleys (moments of doubt). At every high-stakes moment (paying, refunding, deleting, trusting an email from an unknown sender, entering a code) check for reassurance: what happens next, what it costs, how to undo.

## Personas (pick 2–3 by surface)

| Surface | Personas |
|---|---|
| Landing / marketing / gift page | Jordan, Riley, Casey |
| Dashboard / admin / settings | Alex, Sam |
| Checkout / purchase | Casey, Riley, Jordan |
| Onboarding / first run | Jordan, Casey |
| Form-heavy / wizard | Jordan, Sam, Casey |

- **Alex, impatient power user:** skips instructions, wants shortcuts and bulk actions, hates redundant confirmations and slow animation.
- **Jordan, confused first-timer:** reads everything literally, needs labels on icons, plain words, an obvious next step and a way back.
- **Sam, accessibility-dependent:** keyboard only and screen reader; needs focus order, visible focus, names, contrast, no color-only meaning, announced state changes, 200% zoom.
- **Riley, stress tester:** long names and emails, empty and error states, refresh mid-flow, double-clicks, data that contradicts itself across screens.
- **Casey, distracted mobile user:** one thumb, interrupted, slow network; needs bottom-reachable primary actions, 44 px targets, saved progress, few keystrokes.

Report what broke for each persona on the primary task, naming elements; never generic persona descriptions. Derive a product-specific persona only from real audience data (PRODUCT.md, research), never invented.
