## Knowledge wiki (Karpathy pattern, all-in-Intercom)

This skill also maintains a continuously-refined knowledge wiki that lives entirely in
Intercom (no repo, no local markdown). Karpathy layers map onto Intercom-native structures:

- **Raw sources** (immutable evidence): (a) conversations, queried live via MCP, never
  copied (PII stays in Intercom); (b) existing published articles, read in place via MCP;
  (c) the **"Raw sources" collection** (id `19687084`) of draft `[RAW]` articles for material
  with no other Intercom home (data-model, authoring approach, deflection strategy).
- **Wiki** (refined, cross-linked): published Help Center articles in topic collections;
  Fin retrieves from these.
- **index / catalog**: Intercom collections.
- **log**: the append-only **"Refinement log"** draft article (id `15908837`).
- **schema**: this skill.

### Refinement loop (manual + Claude, on-demand)

1. **Ingest** — mine new resolved tickets via MCP (they stay in Intercom); drop any new
   docs/notes as `[RAW]` drafts into the Raw sources collection.
2. **Refine** — read the raw sources (conversations + `[RAW]` drafts) plus the existing
   published articles; create/update draft wiki articles grounded in cited evidence, add or
   repair cross-links, and append a Refinement-log entry. Where evidence is thin: set
   expectations + route to support, flag the gap — never invent. Where a theme is a genuine
   bug (not self-serve), flag it to dev in the log — do NOT author a self-serve article.
3. **No separate publish step** — author as draft → human review → publish. All in Intercom.

Before authoring, reconcile against existing coverage (`list_articles`): if a category is
already covered by a live article, refine that article rather than create a duplicate
(one use case per article).

### Gotchas

- **No `create_collection`; Knowledge Hub folders are not valid parents.** `create_article`'s
  `parent_type: "collection"` only accepts classic Help Center collection ids; a Knowledge
  Hub folder id returns "Collection not found". Create collections in the Help Center UI and
  read the id from the collection URL.
- **Re-parenting can auto-publish.** An `update_article` that sets `parent_id` has been
  observed to flip a draft to `published`. Always pass `state: "draft"` explicitly on such
  updates and verify the returned `state`/`url` afterwards.

### Wiki IDs (workspace rhj108kl)

- Raw sources collection: **19687084**; Refinement log: **15908837**.
- Refined **Wiki collection: 19687456** — the 19 consolidated, Fin-first draft articles distilled
  from the raw sources live here (drafts pending human review before publish).
- `[RAW]` drafts: data-model **15908834**, authoring **15908835**, deflection **15908836**.
- Topic collections: connections/import **8872944**, instruments/prices/portfolio **8789123**,
  general/manage assets/login **7523219**.
- Token owner `author_id`: **7568822**. Teams: Customer Success **7140559**, Development **7140565**.
