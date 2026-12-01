# Plannix data-source model (connection vs import vs catalog)

Non-obvious product boundaries for how accounts/instruments enter Plannix. Getting these
right is essential — they are a frequent source of wrong support advice.

- **Liquidità (cash accounts)** are *connected* automatically via the "Gestisci Connessioni"
  page (app.plannix.co/track/wealth/connections). That page manages cash connections ONLY.
- **Deposito titoli (securities/dossier)** are *imported*, never connected — do NOT direct
  securities/import issues to Gestisci Connessioni. Unlike cash, a dossier does NOT auto-update:
  to refresh its value the user must re-import it. If bank import fails, importing via file
  (with ISIN per instrument) is the recommended alternative.
- **Manual entry** is available for offline accounts and intermediaries, but **NOT for
  financial instruments**.
- **Instruments** come from the market-data provider's catalog. A missing instrument cannot be
  added manually; coverage must be requested from the data/analysis provider (a developer/team
  action). Workaround: add it as a "prodotto contenitore" and update the value manually.
- **Plannix credentials are separate** from the bank's own credentials. (Legacy sister products
  LixiInvest / Tradix no longer exist (Rendix is a current plan, not a sister product) — do NOT reference them.)

Aggregators/providers: SaltEdge, GoCardless (connection); plus a market-data provider
(catalog/prices). Prices are not real-time (can be a day old).
