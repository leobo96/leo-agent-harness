---
name: leo-design-motion
description: Use when adding, reviewing or debugging UI animation and interaction feel: whether to animate at all, easing and duration, springs, press feedback, popovers and tooltips, drawers and drag-to-dismiss, performance and reduced motion. Reviews come back as a Before, After, Why table.
---

# UI motion and interaction feel

Taste is trained: details nobody notices individually add up to an interface that feels right. Work through the questions in order before writing animation code.

## 1. Should it animate?
| How often users see it | Decision |
|---|---|
| Hundreds of times a day (keyboard shortcuts, command palette) | No animation |
| Tens of times a day (hover, list navigation) | Remove or cut hard |
| Occasional (modal, drawer, toast) | Standard animation |
| Rare (onboarding, celebration) | Delight is fine |

- Never animate keyboard-initiated actions.
- Every animation needs a purpose: spatial consistency, state change, feedback, explanation, or avoiding a jarring jump. "It looks cool" is not enough for something seen often.

## 2. Easing and duration
- **Entering or leaving:** ease-out. **Moving on screen:** ease-in-out. **Hover or colour:** ease. **Constant motion:** linear. Default ease-out.
- Never ease-in for UI: the slow start is the moment the user watches.
- Built-in CSS easings are weak; use custom curves, for example `cubic-bezier(0.23, 1, 0.32, 1)` (ease-out), `cubic-bezier(0.77, 0, 0.175, 1)` (ease-in-out), `cubic-bezier(0.32, 0.72, 0, 1)` (drawer).
- Keep UI animations under 300 ms, except modals and drawers (up to 500 ms). Press feedback 100 to 160 ms, tooltips 125 to 200, dropdowns 150 to 250, modals and drawers 200 to 500.

## 3. Component details
- **Press feedback:** `transform: scale(0.97)` on `:active` (0.95 to 0.98) with a 160 ms ease-out transition.
- **Never start from `scale(0)`.** Start from `scale(0.95)` plus `opacity: 0`.
- **Popovers scale from their trigger** (`transform-origin` from the anchor); modals stay centred.
- **Tooltips:** delay the first, open the next ones instantly with no animation.
- **Prefer CSS transitions over keyframes for UI that can retrigger:** transitions retarget mid-flight, keyframes restart from zero.
- **Blur masks an imperfect crossfade:** `filter: blur(2px)` during the swap, under 20 px.
- **Enter states** use `@starting-style` where supported, else a `data-mounted` attribute; no `useEffect` just to set `mounted`.
- Use percentages in `translate()` so it adapts to content size; `clip-path: inset()` animates reveals, tab colour swaps and hold-to-confirm.

## 4. Performance
- Animate only `transform` and `opacity`; width, height, margin and padding trigger layout.
- Updating a CSS variable on a parent restyles every child; set `transform` on the element instead.
- CSS and WAAPI animations run off the main thread and survive load; JS-driven ones drop frames. Use CSS for fixed motion, JS for dynamic, interruptible motion.
- Motion's shorthand `x`, `y`, `scale` props run on the main thread; use a full `transform` string when frames matter.

## 5. Reduced motion
- `prefers-reduced-motion: reduce` means fewer, gentler animations, not none: keep opacity and colour that aid comprehension, drop movement and position changes.
- Hover effects sit behind `@media (hover: hover) and (pointer: fine)`.

## Review format
Answer a UI review with one markdown table, one row per issue:

| Before | After | Why |
|---|---|---|
| `transition: all 300ms` | `transition: transform 200ms ease-out` | Name the properties; avoid `all` |
| `ease-in` on a dropdown | custom ease-out | Ease-in feels sluggish |

## References
- `references/gestures-springs-materials.md`: springs and interruptibility, drag, momentum, velocity handoff, rubber-banding, materials and depth, typography, the eight foundations.
