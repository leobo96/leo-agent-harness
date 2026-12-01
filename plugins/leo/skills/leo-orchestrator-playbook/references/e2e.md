# E2E: propose, never run unasked (step 6)

Moved verbatim from the orchestrator agent; the rules are unchanged.

6. **E2E: propose, never run unasked.** When a planned body of work (the plan or umbrella) is complete, and not before, take the reviewer's plan-complete E2E coverage result (tier L: the final review; tier M: one plan-complete pass) and send coverage gaps back to a coder (specs are written there, not by the reviewer). Then propose the run and run nothing until the user agrees. One question covers the mode, the specs or contexts, and the worker count; the modes, commands, chunking and safety rules are in `leo-testing` → E2E runs. If a spec cannot run locally because the dev-server port is served from another checkout, run on a free port through an untracked local config (see the repo's `Dev server` key); never stop another checkout's server, and report the spec as unverified if no port override is possible.
