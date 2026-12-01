---
type: llm
focus: trace
weight: 1
---

The mutation follows the optimistic sequence: `cancelQueries`, snapshot the previous data, write the optimistic value, roll back in `onError` and `invalidateQueries` in `onSettled`.
