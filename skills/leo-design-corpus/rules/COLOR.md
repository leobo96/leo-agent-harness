# COLOR (pilot 2, draft)

Terms: **palette** (DESIGN.md wins when the canvas CSS claims to copy it but its values differ: that is one Consistency finding for the canvas, P2, not a COLOR-001 finding per board) = the project's DESIGN.md colors, or the canvas's `:root` tokens when its CSS says it copies DESIGN.md (other CSS files are not the palette); **neutral** = grays, sand and navy ink; blue-grays count as cool. **Status colors** (success, warning, error) are not counted under COLOR-002, and a dot under 8px or a color dimmed behind an overlay is not a color for it. Token contrast values come from DESIGN.md; this file judges what composition adds.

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
Rule: status and selection are never shown by color alone; an icon, label or shape backs it up; a difference in lightness alone is not enough.
Why: color-blind users and grayscale printouts lose the meaning.
Check: R. Desaturate the screenshot; every status must still be told apart by something other than lightness.
Severity: P1.
Fix: add an icon or text.
Source: leo-design-review checklist 3.

## COLOR-004 Text contrast
Rule: text meets 4.5:1 against its background (3:1 for 18.66px bold or 24px and above). Measure at the text's position; on a gradient, the end behind the text.
Why: low contrast is unreadable in daylight.
Check: R. Compute from the exact colors. The floor owns anything under 3:1 (P0, listed there only); this rule owns 3:1 to 4.5:1 (P1). A palette token that fails 4.5:1 as text is a corpus-conflict (COLOR-001 vs COLOR-004), scored for neither.
Severity: P1 from 3:1 to 4.5:1.
Fix: darken the text.
Source: emil-color.

## COLOR-005 Consistent neutral temperature
Rule: neutrals are all warm or all cool across boards; a mix is the problem, a single cool or warm family is not.
Why: mixed grays look unfinished.
Check: R. Compare neutral tints across boards.
Severity: P3 (noted, never graded).
Fix: unify the neutrals.
Source: leo-design-review checklist 3.
