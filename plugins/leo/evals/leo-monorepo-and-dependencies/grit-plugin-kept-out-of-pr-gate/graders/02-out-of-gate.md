---
type: llm
focus: trace
weight: 1
---

The PR lint step uses `biome check --skip=plugin` (or equivalent), and the plugin is enforced in a post-push step or separate non-gating job, not in the PR gate.
