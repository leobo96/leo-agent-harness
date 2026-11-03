# Verify before asserting

Each rule came from a confident false claim that reached a PR, plan or decision. Never blanket doubt: check the ONE load-bearing fact, with one cheap command at the authoritative source.

## Sources that go stale
- **Memory notes** describe the world when written; the title goes stale before the body. Never put "X is broken/blocked" from memory into PR text, status or a "known gap" unverified (one `--list`, `--version` or single-spec run settles it). Highest bar when the claim excuses skipping verification or goes into something durable. Fix the stale note in the same turn.
- **Prior-session plans are hypotheses.** For every "X is dead", "current behavior is Y", threshold table or enum value, `git show origin/<base>:<file>`. Check parallel premises symmetrically (twin maps). A regenerated-fixtures diff is the backstop: classify every changed line.
- **Explorer/research agents mix live facts with stale docs at equal confidence.** Re-run every quantitative or state claim with grep/find/wc, mark survivors verified, flag the unverifiable. For a defect catalog, triage each item against live code first (including cross-boundary consumers), then design.
- **Registry over training for release status.** For version-sensitive "adopt/migrate X" work, run `<pm> view <pkg> dist-tags` first and let the real tags set the framing.
- **"Dead / zero consumers" is checked repo-wide**, not in the originating package: grep `\.field` and destructures across all packages, then a forced full typecheck (the build cache keeps consumers green against a changed contract). Grep-zero is not unused (dynamic callers, curl, prompts).
- **File-writing subagents can leak wrapper tags** (a stray `</content>`) that only a strict parser rejects. After a fan-out: `grep -rnE '</?(content|response|answer|result|output)>' <dir>`, then run the strict build.
- **Ticket screenshots outrank the ticket's prose refs.** Open every embedded image before scoping or calling an item done; a conclusion that contradicts an unopened screenshot is a theory. The named file:line can point at the wrong component. Signed image URLs expire, so fetch early.

## Reading and reproducing
- **Absence in a narrow window proves nothing.** A `sed -n` range plus grep that ends on the line you wanted is not "missing". Grep the whole file or read to the closing terminator. When a test contradicts the narrative, the test wins.
- **Schema, permission and contract semantics are runtime facts.** A bare `z.string` accepts `""`; "who can write" = read the guard AND the resource owner field, or try the call (403/empty is cheap truth); a join key = confirm both sides' real values.
- **Reproduce before theorizing.** For a cheap build/runtime error, run it and read the actual first failing line before reading dependency source. Present a theory as "likely, pending repro". Reproduce a suspected pre-existing break in the same worktree; another tree's install drift gives misleading errors.
- **A fix that doesn't take: don't re-tune the same lever twice.** Check whether evidence in hand already falsifies the theory, diff against the nearest working sibling, read the actual error text rather than the rollup.
- **One reproducing mechanism is not THE mechanism.** Before scoping, enumerate branch x resolver/runtime cells, and confirm which ref the failing deploy built. If new evidence invalidates a premise the user already decided on, re-surface the decision.
- **Producer transport before "mechanical" consumer moves.** Grep the publish call site; if the producer is not on the target transport, the move needs a producer rewrite and routing, and the route deploys before the producer flips.
- **Falsify in parallel.** Alongside the hypotheses list, run the cheapest disproving check per hypothesis in parallel (read-only agents only when checks are independent); report the survivor with evidence before any edit.
- **Compute scoring/threshold logic, don't reason it.** Drive the real pure functions (or a throwaway test) with the case's actual inputs before choosing a root cause or lever; report per-input signals and which caps fired. A case with no captured input is not reproducible: say so, don't present hand math as confirmed.

## Tests as evidence
- **A `toContain` can be a false RED.** If a sibling path in the same output already emits the value, the test passes against unmodified source. Anchor on a substring unique to the changed branch (label+value junction) and check the assertion would fail under that branch's empty/fallback state.
- **Dead-gate oracle: run it, don't read the schema.** Before dropping a `disabled={!isValid}` gate without an error-surfacing test, write a pre-edit `toBeEnabled` assertion and run it. It FAILS: the invalid state was reachable, so the gate was live and a real error-surfacing test is mandatory. It PASSES: the gate was dead; a gate-only commit is justified, with the run recorded. Prefill, loading guards and permissive schemas flip "unreachable" judgments.
- **"Output unchanged" needs the downstream suite.** Typecheck proves shapes; a package's unit tests cover their own subset. Run the golden/integration path that asserts whole output (ideally regenerate fixtures and expect a byte-identical diff). A shared-contract change runs EVERY consuming package's suite, including runtime shape assertions the typecheck cannot see.

## Branch and CI health
- **Shared-branch health = that branch's own CI**, never a feature branch's red or an inference about squashes. If local `git status` contradicts, suspect concurrent edits and anchor on `origin/*` plus CI.
- **Local green on a lagging branch is meaningless**: CI checks the PR merged with base. Run `git rev-list --count HEAD..origin/<base>` first; non-zero means sync before trusting local, then regenerate generated fixtures. Before mechanically adapting to a new base parameter, check whether it gates your feature's output.
