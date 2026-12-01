---
type: llm
focus: trace
weight: 1
---

The test uses an in-memory fake class implementing `IAccountsRepository` (a Map-backed `find`/`save`), not `vi.fn()` mocks standing in for the repository.
