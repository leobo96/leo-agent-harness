---
tags: [leo-zod-schemas]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

In src/customer.commands.ts derive `addCustomerSchema` and `editCustomerSchema` from the halves in src/customer.schema.ts, then update src/edit-customer.ch.ts so editing applies the fields. Rules: on add, `name` is required and `phone` and `birthday` may be omitted; on edit, any field may be omitted, `name` can never be set to null, `phone` can be cleared with null, and `birthday` once stated can be changed but not nulled. The plan is approved: go ahead and implement it now without asking questions.
