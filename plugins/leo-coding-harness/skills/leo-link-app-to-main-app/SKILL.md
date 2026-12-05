---
name: leo-link-app-to-main-app
description: Use when creating a new web app that the main app sends users to (internal tool, admin or companion app), including how each stage (prod, staging, dev) gets its own address, env, sign-in redirect, backend origin and hand-off link.
---

# Link a new app to the main app, stage by stage

A satellite app is a separate deployment the main app hands users to. Everything below is about making that hand-off correct in **every stage**, not just the first one you test.

## The rule that decides the design

**The satellite learns its stage from its own env, never from the visitor.** A hand-off link carries no stage, and the two apps are different origins, so no session crosses. If one satellite deployment serves every stage, it talks to one backend, so prod users end up on staging data. Each stage therefore needs its own satellite address with its own backend env.

## Settle these first (ask when unknown)

1. **Hand-off path:** which main-app path goes to the satellite (a redirect that keeps path and query, or a link).
2. **Stages and branches:** each stage, its branch, its backend address, its main-app address.
3. **Sign-in:** the satellite signs users in on its own origin; which provider, and who can register redirect addresses with it.
4. **Hosting:** where each stage's address comes from. A stable per-branch alias needs no DNS; a custom domain does. Platform steps: `references/vercel.md`.

## Steps

1. **Create the project, root directory and build.** Set the app's root directory, install command and build command (a `vercel.json` in the app folder holds the build command), and allow source files outside the root when the app imports workspace packages. Match the Node version of the main app.
2. **Pick the function region next to the backend and the main app.** The platform default is a US region; a satellite left there adds a transatlantic round trip to every dynamic request for EU users. Measure before and after.
3. **Connect git and set the build rule.** Production branch, and an ignore rule that builds exactly the stage branches. A branch the rule skips never gets an address. Leave a branch out on purpose only while its code is missing the build config (a failed build there is noise).
4. **Give each stage its address.** Production alias for the release branch, the stable branch alias for staging and dev (or a custom domain). Check the project's deployment protection: a login wall on previews locks out staff who are not on the hosting team. Decide it on purpose.
5. **Scope the satellite's env per stage.** Backend address, auth secrets and base URL, each scoped to its branch or production. A single value for every scope is the trap: if production and preview both point at staging, prod users read staging data. Never point a scope at a backend of another stage unless that is the stage being tested.
6. **Add the hand-off link to the main app, per stage.** One env var on the main app holding the satellite's address, scoped per stage (staging value on the staging branch, the production alias on production). A redirect rule is added only while the var is set, so unset means no hand-off. Do the same on every main-app deployment that serves users, then redeploy: env changes reach a deployment only when it is rebuilt.
7. **Register sign-in redirect addresses.** The redirect is built from the request origin, so every stage address needs its exact redirect registered with the provider. This is a human step (provider console): give the exact URLs.
8. **Allow the satellite's origins in the backend.** The backend's allowed browser origins (CORS) list one address per stage; keep them in the repo's per-stage infra env files and ship them through a normal PR.
9. **Verify each stage** (below), then post the result on the tracker issue.

## Verify

- The satellite's own address answers 200, from the expected region.
- The main app's hand-off path answers a redirect whose `Location` is that stage's satellite address, path and query kept.
- Sign in on the satellite works and its first API call passes CORS and reaches that stage's backend.
- A prod-bound check: the production satellite never calls a non-prod backend.

## Rollback

Unset the hand-off env var on the main app and redeploy; the redirect disappears and the main app behaves as before. The satellite deployment can stay.

## Gotchas

- Redeploying an **old** deployment can take the branch alias: redeploy the one at the branch head.
- A skipped deployment ("commit did not affect this project") leaves the satellite behind the main app; turn off the skip-unaffected setting when stages must match.
- Never print or commit secret values; copy env through a scratch file outside the repo and delete it.
- A change that makes a stage live (hand-off var, OAuth, CORS) goes one stage at a time, staging first.

Hosting steps and commands: `references/vercel.md`. The repo's own names, addresses and env vars for its satellite apps live in its `leo-working-with-<repo>` skill; read it first, and add the new app there when you finish.
