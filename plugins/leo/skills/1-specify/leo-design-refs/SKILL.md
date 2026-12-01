---
name: leo-design-refs
description: Use when asked for reference design for a UI element or screen (for example "sponsor credit in the footer"): searches Mobbin and Refero with the same intent, drops off-target results, reports at most five references and two or three options with a recommendation. Does not build anything.
disable-model-invocation: true
---

# Design references

Input: what to design (the argument).

## Steps
1. Read the repo's product and design docs (`Product knowledge` and `Design system doc`, when set) so the search matches the product.
2. Run all searches in one message, both tools, with the same `task_intent` (`output_destination: code`):
   - Mobbin `search_screens` with `platform: ios`, and `search_sections` for website parts (footers, headers). One screen or pattern per query, no style words like "modern" or "clean".
   - Refero `refero_search_screens` for `ios` and for `web`. Use `refero_search_styles` only when the question is visual direction.
3. Look at the returned images. Drop results that are off-target (big multi-column footers when the ask is a one-line credit, dark themes, marketing pages).
4. Report at most 5 references, best first: app or site, link (`mobbin_url` or `ReferoURL`), and one line on what to borrow (placement, size, weight, spacing, copy).
5. End with 2 or 3 concrete options for this product, recommendation first. Build nothing: the user picks, then the normal brainstorm, spec, plan flow applies.

Show every Mobbin `ai_usage_notice` word for word when one is returned.

- **Show options before building, with the reference screens beside them,** then prototype early and visually: people react to something on screen better than to a description.
- **Short fragments mid-conversation ("minimal", "just the link") are design preferences first.** Save them to the repo's `Product knowledge` doc; ask only when the scope is truly unclear.

## References
- `references/research-method.md`: the reference-first method (layers, rules, flow) for new screens, redesigns and landing pages.
