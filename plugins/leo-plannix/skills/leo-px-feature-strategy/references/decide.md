# 5. Decide

- **Classify each new input item** before touching anything:

| Item | Action |
|---|---|
| Already covered by a decided card or requirement | nothing; cite it |
| Contradicts a decided card (whoever brings it: PM, meeting, owner) | **reopen** it: add the new option first, update `ctx` with the source and date, `update` its doc with `reopened: true` and a `note` (the previous choice stays as context); never overwrite silently. The card's owner decides again |
| Adds an option or wording to an open card | add it as the first option or in `ctx`, credit the source; record nothing |
| Changes a date (deadline, launch, delivery) | update the cards and requirements that depend on it, the **Tappe** table and the **Comunicazioni** rows; `leo-px-feature-ops` moves the due dates |
| New requirement or open question | new card |
| Task for a person (review, share, measure) | a message or a line for `leo-px-feature-ops`, not a card |

- Before asking, check each input against the **other** decided cards and the dates; put any clash in the same round.
- Ask the person running only about **their own** cards: AskUserQuestion, at most 4 questions per round, recommended option first with a one-line why, blocking cards first (anything due before launch).
- An answer that asks to check something (code, permissions) is checked before saving.
- Save with `ArtifactData`: `set` on `decisions/<id>` with `recordedFor`, `at`, the answer fields and `note`. A doc that exists (a reopened card has one) needs `if_version` from the `get` or `list` that read it; keep its old note as context in the new one. Several answers go in one `batch`. Cards owned by someone else stay open: never record a decision for them.
- Then update the document tab: requirements, flows, rules, communications, versions.
