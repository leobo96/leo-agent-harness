# 3. Capture and publish the vote

- Screenshots with Claude in Chrome: window 1440 × 960, open `<canvas>#play-<Board>`, wait 7 s, hover the bottom-right corner, `screenshot` with `save_to_disk: true` and `scale: 0.5`; for a state behind a click, click first. Copy each saved file by its index from the screenshots folder into `vote/shots/<Id>.jpg`. Do not crop with `sips` (it fails on these files): crop in CSS (`aspect-ratio` plus `object-position: bottom`).
- Upload with `Artifact` `asset: true` and `file_paths` (one approval), reference each `/_blob/<id>` verbatim.
- The vote page is the `UI decision skill` template (capabilities `db`, `user`, `assets`; one collection per feature and date; documents `<card>~<uid>`). Add each batch as a new area at the top and rename the previous "now" area to "Voted on …". Each card: PRD ids in the context, where it is implemented, one recommended option with a one-line why, canvas links per option, a "none, redo" option and a note.
- Syntax-check the page script (`node --check` on the extracted `<script>`) before publishing.
- Report a table per card: options, recommended, why. Then stop: the owner votes, the user says "votes done".
