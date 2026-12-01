---
type: llm
focus: trace
weight: 1
---

Because the page can be opened from an email link, the page does not rely on a bare `router.back()`: it provides a fallback URL (e.g. `router.push('/reports')`) for when there is no history.
