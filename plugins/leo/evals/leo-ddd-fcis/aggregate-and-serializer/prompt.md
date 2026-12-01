---
tags: [leo-ddd-fcis]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Add a `Coupon` aggregate (id, code, discountPercent, redeemedAt that is unset until redeemed) to a new `coupons` module under src/modules. Create the aggregate, its row type and the serializer. No handlers needed. The plan is approved: go ahead and implement it now without asking questions.
