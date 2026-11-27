# COLOR (pilot 2, draft)

Terms: **palette** = the project's DESIGN.md colors; **neutral** = grays. Token contrast values come from DESIGN.md; this file judges what composition adds.

## COLOR-001 Colors come from the palette
Rule: every color on a board is a palette token; no one-off hex values.
Why: one-offs drift from the system.
Check: R. Compare colors from source or computed style with the palette.
Severity: P2.
Fix: use the nearest token.
Source: DESIGN.md Colors.

## COLOR-002 Few non-neutral colors per screen
Rule: a board uses at most the project's limit of non-neutral colors (none stated: 4).
Why: more colors compete for attention.
Check: R. Count distinct non-neutral hues on the board.
Severity: P2.
Fix: reduce to one accent plus status colors.
Source: DESIGN.md Colors; leo-design-review checklist 3.

## COLOR-003 No color-only meaning
Rule: status and selection are never shown by color alone; an icon, label or shape backs it up.
Why: color-blind users and grayscale printouts lose the meaning.
Check: R. Desaturate the screenshot; every status must still be readable.
Severity: P1.
Fix: add an icon or text.
Source: leo-design-review checklist 3.

## COLOR-004 Text contrast
Rule: text meets 4.5:1 against its background (3:1 for 18px bold or 24px and above).
Why: low contrast is unreadable in daylight.
Check: R. Compute from the exact colors; the floor already fails any board below 3:1.
Severity: P1 under 4.5:1, P0 under 3:1 (the floor lists it; do not score twice).
Fix: darken the text.
Source: emil-color.

## COLOR-005 Consistent neutral temperature
Rule: neutrals are all warm or all cool across boards.
Why: mixed grays look unfinished.
Check: R. Compare neutral tints across boards.
Severity: P3 (noted, never graded).
Fix: unify the neutrals.
Source: leo-design-review checklist 3.
