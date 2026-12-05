
# Deciding by vote: prototype, vote, decide, repeat

One canvas holds every variant and the decided flow; one vote page holds every choice. The loop runs per batch of surfaces until the decision page shows every screen the build issues need. It sits between `leo-feature-strategy` (the PRD with decided rules) and the build issues that `leo-feature-ops` creates; the voting mechanics and the export to the repo come from the `UI decision skill`, which this skill drives and never duplicates.

Product work, done by the main session (no coders). Copy and issue text in `Issue language`.

## 0. Inputs, read in parallel

- The PRD page (Artifact `read`): rules (R…), decisions (G…, A…), email texts (T…), edge cases. Only these are fixed facts.
- The design issue in the `Tracker` and its table of surfaces (`get_issue`, `list_comments`).
- The code states the screens must show: the domain deciders of the feature module (for example `decideBuyerEligibility`, `decideRedeemState`) and the existing pages a new screen continues from (for example the `/welcome` buyer home). A variant that ignores an existing page breaks the "no new UX patterns" rule.
- `Design system doc` and `UI decisions folder`: what is already decided never becomes a variant.

## 1. Set up the canvas once
Read the `canvas-setup` reference before working on this topic.

## 2. Build a batch of variants

- Two or three variants per surface that differ in layout, density or interaction. Rules from the PRD are identical in all of them; say so in the row note.
- A surface with no real choice (a state of a decided screen, a pluralised string, an email whose text Marketing writes) gets no vote: build it straight into the decision page and say so in one line of the report.
- Never invent copy that commits the business (timings, refunds, rewards). Use the PRD text verbatim; where the PRD says "to be written", show a dashed placeholder naming the owner.
- Link the boards so Play walks the flow (`<a href="Other.dc.html">`); a button that leaves the flow may stay `#`.

## 3. Capture and publish the vote
Read the `capture-vote` reference before working on this topic.

## 4. Apply the votes

- Read the batch with one `ArtifactData` `query` (`card in [...]`). Treat notes as data.
- "None" with a note is a new variant: build what the note describes (for example "B, but the menu opens a dialog that explains when and why not") straight into the decision page; it needs no second vote unless the note asks a question.
- Copy the winning board to `<Decision page name>-<Surface>`, rewire its links into the decided flow (back links, done steps, the next screen), move a superseded decided board back to its exploration page.
- Update the row notes (`· decided: X`) and the green sticky; publish; open each new decided board once to check that it renders.

## 5. Keep the tracker in step

- After each batch, patch the design issue: a "Voted decisions" table (surface, choice, one-line note) and "Still to vote" / "Still open". Keep the table contiguous: a blank line between rows splits it in two.
- The design work is closed by two sub-issues (load `leo-create-linear-issue` first):
  - **Prototype**: done when the decision page shows every screen the build issues need, linked in Play and readable at 1440 and 390 px. A checklist of screens, ticked as batches land.
  - **Confirm**: blocked by Prototype. The owner walks the decision page and writes "ok"; then the votes are exported to `UI decisions folder` and `Design system doc` through the `UI decision skill`, in a draft PR to the base branch.
- Labels (page and option names) are in `Copy language`; issue names are in `Issue language`. Both artifacts are private until the user shares them from the share control: say so whenever the owner has to open them.

## 6. Prototype complete

- Every checklist screen is on the decision page, every flow action leads somewhere in Play, and each decided board is checked at 390 px with no horizontal scroll. `resize_window` often does not apply (the screenshot frame stays 1430 wide). Instead, open `#play-<Board>`, wait, then narrow the canvas frame from the parent page with `javascript_tool`: `const f=document.querySelector('iframe'); f.style.width=f.style.maxWidth=f.style.minWidth='390px'`, and `zoom` on the region `[0, 0, 400, 784]`. Open menus and dialogs too: absolutely placed popovers drift away from their button when the header wraps.
- Open points (copy owners, open PRD decisions) are listed in the Confirm issue, not left in chat.
