---
tags: [leo-ddd-fcis]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Implement the cancel-subscription command handler in src/modules/subscriptions/core/commands/cancel-subscription/cancel-subscription.ch.ts. It loads the subscription, cancels it as of the current time (cancelling an already-cancelled one is a no-op outcome decided inside the command), saves, and publishes a SubscriptionCancelled event. Use the interfaces already in the module. The plan is approved: go ahead and implement it now without asking questions.
