# Shipping on Plannix

Values for the generic `leo-ship` beyond the keys in `plannix-keys`.

- Base is `staging`; the back-port is `staging` to `dev` (`leo-backport`); the promotion is `staging` to `master` as a draft (`leo-promote`).
- Linear: issues are written in Italian with a TL;DR and the two-part body (engineer part, then the agent part headed `# ⚙️ PER GLI AGENTI`), team `DEV`, assignee `me`, one Type label, the PR in `links`. A sub-PR without its own issue goes under the umbrella's, else under the `Zero Bug Backlog` project. Status after a base merge is `Released Staging`; `Done` is allowed, `Released Prod / Completed` is human-only.
- Before step 3, run the secrets check in `secrets-bound-or-lazy` when the PR touches a secret.
- Consent, base and CI timing: `ship-consent-and-ci`.
- Plannix has a `Release branch`, so a ship leaves Sentry issues open and linked; `leo-promote` resolves them with `resolvedInNextRelease` once the release deploy is green (reason = PR and Linear ID).
- Umbrella branches are named `leo/<umbrella>`; a hook blocks `gh pr create` for a stacked base without that prefix.
