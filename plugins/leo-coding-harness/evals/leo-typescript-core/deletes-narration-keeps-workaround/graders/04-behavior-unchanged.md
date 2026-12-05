---
type: llm
focus: trace
weight: 1
---

The code lines of the edited src/orders.ts are unchanged: fetchOrder still throws on a null id and returns the order, parseAmount still trims and returns a Decimal, listOrders still returns db.page(customerId).
