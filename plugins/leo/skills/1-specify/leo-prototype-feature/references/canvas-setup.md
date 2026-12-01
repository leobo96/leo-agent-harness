# 1. Set up the canvas once

- Start from the Design artifact type (`Artifact` `quickstart`, intent `design`) and the `Design system artifact`; install its stylesheet and font.
- One shared stylesheet built from `Design system doc` values (shell, rows, pills, buttons, fields, sheet, dialog, toast, timeline); fix its known traps there once: button resets overriding colours, link colours on primary-button links, and sheets and dialogs that must be `position: fixed` or their footer falls off a tall board.
- Pages: the `Decision page name` page (launch page), an exploration page, then one page per later batch (for example "Checkout", "Redeem"). Each row has a `title1` note naming the surface, its PRD ids and, once voted, `· decided: X`. A green sticky on the decision page lists every vote and the click path in Play.
- Boards are `.dc.html` with `expand: "fill"`, worst-case data (the longest name and email, three packs), and `Tweaks` (`data-props`) for every state the code has. Name variants `<Surface>-<A|B|C>-<Word>`; decided boards `<Decision page name>-<Surface>`.
- Before every index publish, re-read `project/canvas.json` with `out_dir`, edit the saved copy, publish with `root` set to the canvas folder and only the changed files in `files`.
