# Prototype (Plannix values for `leo-prototype-feature`)

Design system artifact: the Plannix design system (`colors_and_type.css` and the font). Decision page name: `Deciso` (exploration page `Esplorazione`). Vote page: the `px-ui-decision` template. Copy in Italian.

- **Reuse, never invent.** Sandbox pages and modules reuse `packages/fe-common` and the app common components and layouts (`@/common/...`: List, the layouts, Alert, Card, TextField, Tag, StatStrip, StepProgress, EmptyStateScaffold); a prototype that graduates must already look like the product. Before a coder builds or a reviewer checks sandbox UI, grep for raw elements (`<ul>`, `<li>`, `<header>`, `<button>`, custom bg/border/rounded classes) and compare with the fe-common components.
- **Close fe-common gaps instead of working around them.** A missing prop, a11y wiring or state is fixed in fe-common with a small generic change, a story or usage that proves it, no behavior change for existing consumers (grep them), and its own line in the PR body. Only a large or contested design change stays a graduation note and goes to Leo.

## Canvas and vote labels
- Board prefix: `Deciso-<Surface>`; exploration page `Esplorazione`; previous vote area renamed «Votate il …»; option «Nessuna, da rifare»; issues «Prototipo» and «Conferma»; table «Decisioni votate» with «Ancora da votare» / «Ancora aperto»; share control «Condividi».
- Stylesheet `project/px.css` built from `DESIGN.md`, wrapper class `.px`: `.px button` overrides button colours, so scope resets with `:where(.px) :where(button,…)`; `.px a` colours `<a class="btn-primary">` blue on blue, so add `.px a.btn-primary{color:#fff}` and the outline twin. Design system artifact assets: `colors_and_type.css` and the font.
