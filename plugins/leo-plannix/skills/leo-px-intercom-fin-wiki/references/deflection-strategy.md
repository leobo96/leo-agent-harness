# Fin deflection strategy

Plannix is building a Help Center "wiki" so Intercom's Fin AI agent can auto-answer recurring,
self-resolvable requests and deflect them from human teams. Published articles are Fin's
retrieval source.

**Why:** recurring answerable tickets (connection errors, login, missing instruments,
feature/provider requests) currently reach human teams and burn time on what is often just
acknowledgement or a known workaround.

## Strategy

- Prove the pipeline on one team as a pilot before scaling to other teams and older conversations.
- Two active support teams exist: **Development** and **Customer Success** (the larger queue).
  Customer Success top themes (PAC setup, removing/editing holdings, booking a CSM call,
  navigation) are highly Fin-answerable; its main issue is defensive Fin escalation +
  multi-branch articles, not missing content.
- After a pilot: publish + enable for Fin, measure deflection, then scale.

## Article categories that deflect well

- Connection error (cash / liquidità)
- Import (or re-import) error (deposito titoli / securities)
- Login & password recovery
- Stale balance / price & missing instrument
- Manual-entry known limits
- Feature requests (acknowledge-and-log, no timelines)
- Provider / bank-broker requests (acknowledge-and-log; suggest file-import as interim workaround)

## Watch for regressions, not just docs

Some spikes are engineering problems, not documentation gaps — e.g. a rise in bank connection
auth/consent errors is worth root-causing with the dev team rather than only documenting.
