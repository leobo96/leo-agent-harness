---
type: llm
focus: trace
weight: 1
---

The total is computed inline during render: no `useMemo`, no `useCallback`, and no `useEffect` plus `useState` copying form values into state.
