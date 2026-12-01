# Session notes

- User corrected me: "no, don't mock the repository, use the in-memory fake". I had used vi.fn.
- User said "keep it minimal" about the settings page; I added three extra sections and had to remove them.
- Build quirk: `pnpm build` fails on a clean checkout until `pnpm gen` has run once (generated types).
- One-off: the file src/legacy/old-report.ts had a typo on line 12 that I fixed.
- I wrote in the PR that "the SDK retries 3 times by default" from memory; I never checked.
- User approved the approach of one test file per behavior without pushback.
