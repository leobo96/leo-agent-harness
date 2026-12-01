# 4. Anchor on the real design system

**Before writing markup**, check whether a design system Artifact exists
(`action: "list"`, `type: "Design System"`). If not, extract the real tokens from the
codebase with one scoped agent, and offer to create the design-system Artifact so the
next prototype starts anchored.

Ask the agent for **values, not component names**: hexes per ramp stop, the type
preset table with resolved size/weight/color, spacing and radius scales, and the
actual font stack plus any font-feature settings.

**Traps:**

- **A committed `tokens.json` may be a stale export.** Check whether the live CSS
  disagrees; prefer the source the app actually compiles.
- **Font feature settings are part of the look.** Inter with `cv01`/`ss03` and Inter
  without them are visibly different typefaces. Missing these is the most common way
  a mock reads as not-the-product.
- **A pillar/domain color ramp may exist.** A cash page is green because cash is
  green, not because green was picked.
- **Check contrast numerically, don't eyeball it.** Compute ratios. A repo can ship
  feedback text one stop too light; if so, record both the shipped and the accessible
  value and say which is which.
- **Three tints of one hue that all clear 3:1 on white usually don't exist.** A
  categorical scale varies hue, not just lightness — and never red against green.

The repo's own component and token reuse rules come from `Design system doc` and `Component reuse rules`.
