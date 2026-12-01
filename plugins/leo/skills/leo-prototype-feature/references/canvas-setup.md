# 1. Set up the canvas once

- Start from the Design artifact type (`Artifact` `quickstart`, intent `design`) and the `Design system artifact`; install its `colors_and_type.css` and font with `{artifact, path}` copies.
- One shared `project/px.css` built from `DESIGN.md` values (shell, rows, pills, buttons, fields, sheet, dialog, toast, timeline). Known traps, fix them in `px.css` once:
  - `.px button` overrides button colours: scope resets with `:where(.px) :where(button,…)`.
  - `.px a` colours `<a class="btn-primary">` text blue on blue: add `.px a.btn-primary{color:#fff}` and the outline twin.
  - Sheets and dialogs are `position: fixed`, or their footer falls off a tall board.
- Pages: the decision page (launch page), "Exploration", then one page per later batch (for example "Checkout", "Redeem"). Each row has a `title1` note naming the surface, its PRD ids and, once voted, `· decided: X`. A green sticky on the decision page lists every vote and the click path in Play.
- Boards are `.dc.html` with `expand: "fill"`, worst-case data (the longest name and email, three packs), and `Tweaks` (`data-props`) for every state the code has. Name variants `<Surface>-<A|B|C>-<Word>`; decided boards `Decided-<Surface>`.
- Before every index publish, re-read `project/canvas.json` with `out_dir`, edit the saved copy, publish with `root` set to the canvas folder and only the changed files in `files`.
