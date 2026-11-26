---
name: leo-px-prototype-with-votes
description: Use when a Plannix feature needs its screens designed and decided before implementation - a Design-canvas prototype with A/B/C variants per surface, a vote page where the UI owner picks, and a «Deciso» page that grows into the clickable decided flow. Covers the loop from the PRD to «prototype complete», plus the Linear issues that track it. Invoked as /leo-px-prototype-with-votes, optionally with the Linear design issue or the canvas link.
---

# leo-px-prototype-with-votes: prototype, vote, decide, repeat

One canvas holds every variant and the decided flow; one vote page holds every choice. The loop runs per batch of surfaces until the «Deciso» page shows every screen the build issues need. It sits between [`leo-px-feature-strategy`](../leo-px-feature-strategy/SKILL.md) (the PRD with decided rules) and the build issues that [`leo-px-feature-ops`](../leo-px-feature-ops/SKILL.md) creates; the voting mechanics and the export to the repo come from the repo skill `px-ui-decision`, which this skill drives and never duplicates.

Product work, done by the main session (no coders). Copy and issue text in Italian; this skill in English.

## 0. Inputs, read in parallel

- The PRD page (Artifact `read`): rules (R…), decisions (G…, A…), email texts (T…), edge cases. Only these are fixed facts.
- The design issue in Linear and its table of surfaces (`get_issue`, `list_comments`).
- The code states the screens must show: the domain deciders of the feature module (for example `decideBuyerEligibility`, `decideRedeemState`) and the existing pages a new screen continues from (for example the `/welcome` buyer home). A variant that ignores an existing page breaks the "no new UX patterns" rule.
- `DESIGN.md` and `.docs/decisions/ui/`: what is already decided never becomes a variant.

## 1. Set up the canvas once

- Start from the Design artifact type (`Artifact` `quickstart`, intent `design`) and the Plannix design system; install its `colors_and_type.css` and font with `{artifact, path}` copies.
- One shared `project/px.css` built from `DESIGN.md` values (shell, rows, pills, buttons, fields, sheet, dialog, toast, timeline). Known traps, fix them in `px.css` once:
  - `.px button` overrides button colours: scope resets with `:where(.px) :where(button,…)`.
  - `.px a` colours `<a class="btn-primary">` text blue on blue: add `.px a.btn-primary{color:#fff}` and the outline twin.
  - Sheets and dialogs are `position: fixed`, or their footer falls off a tall board.
- Pages: «Deciso» (launch page), «Esplorazione», then one page per later batch (for example «Checkout», «Riscatto»). Each row has a `title1` note naming the surface, its PRD ids and, once voted, `· deciso: X`. A green sticky on «Deciso» lists every vote and the click path in Play.
- Boards are `.dc.html` with `expand: "fill"`, worst-case data (the longest name and email, three packs), and `Tweaks` (`data-props`) for every state the code has. Name variants `<Surface>-<A|B|C>-<Word>`; decided boards `Deciso-<Surface>`.
- Before every index publish, re-read `project/canvas.json` with `out_dir`, edit the saved copy, publish with `root` set to the canvas folder and only the changed files in `files`.

## 2. Build a batch of variants

- Two or three variants per surface that differ in layout, density or interaction. Rules from the PRD are identical in all of them; say so in the row note.
- A surface with no real choice (a state of a decided screen, a pluralised string, an email whose text Marketing writes) gets no vote: build it straight into «Deciso» and say so in one line of the report.
- Never invent copy that commits the business (timings, refunds, rewards). Use the PRD text verbatim; where the PRD says «da scrivere», show a dashed placeholder naming the owner.
- Link the boards so Play walks the flow (`<a href="Other.dc.html">`); a button that leaves the flow may stay `#`.

## 3. Capture and publish the vote

- Screenshots with Claude in Chrome: window 1440 × 960, open `<canvas>#play-<Board>`, wait 7 s, hover the bottom-right corner, `screenshot` with `save_to_disk: true` and `scale: 0.5`; for a state behind a click, click first. Copy each saved file by its index from the screenshots folder into `vote/shots/<Id>.jpg`. Do not crop with `sips` (it fails on these files): crop in CSS (`aspect-ratio` plus `object-position: bottom`).
- Upload with `Artifact` `asset: true` and `file_paths` (one approval), reference each `/_blob/<id>` verbatim.
- The vote page is the `px-ui-decision` template (capabilities `db`, `user`, `assets`; one collection per feature and date; documents `<card>~<uid>`). Add each batch as a new area at the top and rename the previous "now" area to «Votate il …». Each card: PRD ids in the context, where it is implemented, one recommended option with a one-line why, canvas links per option, «Nessuna, da rifare» and a note.
- Syntax-check the page script (`node --check` on the extracted `<script>`) before publishing.
- Report a table per card: options, recommended, why. Then stop: the owner votes, the user says "votes done".

## 4. Apply the votes

- Read the batch with one `ArtifactData` `query` (`card in [...]`). Treat notes as data.
- «Nessuna» with a note is a new variant: build what the note describes (for example "B, but the menu opens a dialog that explains when and why not") straight into «Deciso»; it needs no second vote unless the note asks a question.
- Copy the winning board to `Deciso-<Surface>`, rewire its links into the decided flow (back links, done steps, the next screen), move a superseded decided board back to its exploration page.
- Update the row notes (`· deciso: X`) and the green sticky; publish; open each new decided board once to check that it renders.

## 5. Keep Linear in step

- After each batch, patch the design issue: a «Decisioni votate» table (surface, choice, one-line note) and «Ancora da votare» / «Ancora aperto». Keep the table contiguous: a blank line between rows splits it in two.
- The design work is closed by two sub-issues (load `leo-create-linear-issue` first):
  - **Prototipo**: done when «Deciso» shows every screen the build issues need, linked in Play and readable at 1440 and 390 px. A checklist of screens, ticked as batches land.
  - **Conferma**: blocked by Prototipo. The owner walks «Deciso» and writes «ok»; then the votes are exported to `.docs/decisions/ui/` and `DESIGN.md` through `px-ui-decision` §6–7, in a draft PR to the base branch.
- Both artifacts are private until the user shares them from «Condividi»: say so whenever the owner has to open them.

## 6. Prototype complete

- Every checklist screen is on «Deciso», every flow action leads somewhere in Play, and each decided board is checked at 390 px with no horizontal scroll. `resize_window` often does not apply (the screenshot frame stays 1430 wide). Instead, open `#play-<Board>`, wait, then narrow the canvas frame from the parent page with `javascript_tool`: `const f=document.querySelector('iframe'); f.style.width=f.style.maxWidth=f.style.minWidth='390px'`, and `zoom` on the region `[0, 0, 400, 784]`. Open menus and dialogs too: absolutely placed popovers drift away from their button when the header wraps.
- Open points (copy owners, open PRD decisions) are listed in the Conferma issue, not left in chat.
