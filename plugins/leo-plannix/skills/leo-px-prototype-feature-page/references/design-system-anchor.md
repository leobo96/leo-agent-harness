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

- **Reuse, never invent.** Sandbox pages and modules reuse `packages/fe-common` and the app common components and layouts (`@/common/...`: List, the layouts, Alert, Card, TextField, Tag, StatStrip, StepProgress, EmptyStateScaffold); a prototype that graduates must already look like the product. Before a coder builds or a reviewer checks sandbox UI, grep for raw elements (`<ul>`, `<li>`, `<header>`, `<button>`, custom bg/border/rounded classes) and compare with the fe-common components.
- **Close fe-common gaps instead of working around them.** A missing prop, a11y wiring or state is fixed in fe-common with a small generic change, a story or usage that proves it, no behavior change for existing consumers (grep them), and its own line in the PR body. Only a large or contested design change stays a graduation note and goes to Leo.
