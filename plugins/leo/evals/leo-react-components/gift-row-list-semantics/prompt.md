---
tags: [leo-react-components]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Create src/gift-row-list.tsx: a list of gifts (`{ id, name }`). Each row has a 'Share' action that goes to `/gifts/<id>/share`. Clicking a row highlights it as selected; the initially selected gift comes from the `initialSelectedId` prop. Props are plain UI props; the routing layer owns navigation. The plan is approved: go ahead and implement it now without asking questions.
