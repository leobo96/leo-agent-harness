## Intercom API notes

- Tools: `search_conversations`, `get_conversation`, `list_articles`, `search_articles`,
  `get_article`, `create_article`, `update_article`.
- `create_article`/`update_article` with `state: "draft"` keeps articles invisible until
  published (safe, reversible).
- `author_id` is required but Intercom overrides it to the API token owner.
- `parent_id` + `parent_type: "collection"` files an article into a collection. There is no
  list-collections tool — discover collection IDs via `list_articles`.
- Article body is HTML.
