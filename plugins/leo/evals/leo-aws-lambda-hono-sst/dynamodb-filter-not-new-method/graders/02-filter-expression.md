---
type: llm
focus: trace
weight: 1
---

The open-status filtering is passed down as a filter on the db query (the existing `filter` option) instead of filtering in memory after fetching every order.
