# What went wrong in the first run (evidence; each points to the step that now prevents it)

Moved out of `SKILL.md` unchanged to keep the always-read body short.

- **Reading the corpus three times.** Separate passes for scoring, classifying and split analysis, followed by four C2 split rounds. Cause: classification and verdicts came after splitting. Fix: one read pass emits all three, and splits happen once (steps 2 and 3).
- **A brief with a literal placeholder.** A coder returned `NEEDS_CONTEXT` because its "Rows" section held only `LIST`. Fix: grep the filled brief before dispatch (Dispatch hygiene).
- **Scores by script.** Two analysts counted with regexes, and the user rejected it; later "it is not a per-test read". Fix: readers read every test (step 2).
- **Helpers not opened, long specs partly read.** Readers judged from the spec text alone, and one classifier read only the start and end of four long specs, so C4 and lower-layer calls were off. Fix: the brief requires both, and the report says so (step 2).
- **Duplicate core.** Classifiers proposed one core test per extra spec, and 15 promotions duplicated a goal that already had a core test. Fix: the repo-wide core check (step 2).
- **Stem-only matching.** The merge keyed on (stem, leaf title), while re-bucketing creates core and extra specs with the same name. This was a latent collision risk, not an observed one. Fix: match on path and full title, and fall back only inside a layer (merge).
- **Stale rows.** 69 unit, component and harness rows survived the splits. Fix: rebuild from a fresh list (merge).
- **Loop templates.** The audit counted loop tests once (about 2,730 rows against 3,140 listed). A scorer added loop items to titles, and template rows from older passes could win. Fix: rows come from the list, and templates are searched newest first (merge).
- **`n` overwritten** with a running number, so the core tab showed about 80,000 tests. Fix: never touch `n` (merge).
- **Sibling inheritance.** Unscored rows took the lowest sibling's score as a shortcut. Fix: blank, then score them (merge).
- **A publish that failed silently.** v63 went out with the old content because the patch script failed before saving. Fix: an asserting patch and a grep before publishing (merge).
- **Report files overwritten.** The round-2 note "write to `splits9/r<N>.json`" was carried into round 3. Fix: the report path goes in the per-agent task line (Dispatch hygiene).
- **20 journey contexts run instead of the 3 decided core contexts.** The decision existed only in docs, not in the manifest. Fix: contexts are implemented before validation (steps 5 and 7).
- **The context task ignores extra spec arguments.** A core run matched no tests. Fix: run whole contexts and check the test count is above 0 (step 7).
- **An orphan dev server on the test port.** 17 contexts exited in about 2 seconds. Fix: check the port, and kill by PID, never `pkill` (step 7).
- **Playwright called directly, or one run over several contexts.** Fix: one context at a time through turbo (step 7, `leo-testing`).
- **Validation and rescoring on partial passes.** "we said we would have run all tests at the end"; "complete all, then check together". Fix: steps 6 and 7 follow a finished, committed pass.
- **Run or rescore proposed before the reorganization was done.** "I supposed you already did this job when you proposed me to run". Fix: done-conditions per step.
- **A decided organization left as a documented target.** The core contexts still held every test in the core folders. Fix: apply end to end (step 3).
- **Decisions asked again, and prose questions.** "you need a go?"; "what do you need from me?". Fix: step 0 settles them once, with AskUserQuestion.
- **Everything rescored.** Unchanged specs were rescored. Fix: rescore only changed specs (step 4).
- **Readers spawned on stale lists.** Briefs needed a "locate by stem" fallback, and stale titles were scored against the nearest test. Fix: relist before every reader wave (step 1).
- **Unasked pushes.** "why are you pushing?" Fix: push only when the user asks or the plan has a push step (steps 6 and 8).
- **Spend limits.** They stopped coders three times: 2 coders, then 2 of 4, then all 8. Fix: resume them, then smaller waves (Dispatch hygiene, sizing).
- **Type check red from other coders' half-finished files.** Fix: coders check their own files, and the main session runs the root check once after all coders have landed (steps 3 and 6).
- **Assertions guessed from source.** 10 core failures came from markup that coders guessed wrong. Fix: coders list "inferred, not run" assertions, and validation catches them (steps 3 and 7).
- **Load noise taken for regressions.** Specs failed under full-context load and passed warm. Fix: re-run a failing spec alone, warm, before fixing (step 7).
- **The artifact lagged the data.** The user reviewed v61 while a newer core rescore was unpublished. Fix: publish after every merge (step 4).
