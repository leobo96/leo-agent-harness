---
name: leo-pb
description: Use when asked for a progress bar, "pb", or where the current task or plan stands: prints one block of 20 cells with the percent and the done, in-progress and not-started steps, then one next action. Optional percent argument draws a bar for that number only.
disable-model-invocation: true
---

# Progress bar

Show a progress bar for where the current work stands. Output only the bar block, no preamble.

## Steps
1. Take the steps from the task list or plan in this conversation. With none, infer 3 to 7 steps from the work so far.
2. Count done, in progress and total.
3. Print exactly this shape (20 cells, `█` done, `░` left, percent = done / total rounded):

```
[████████░░░░░░░░░░░░] 40%  (2/5 steps)
✓ step done
▶ step in progress
○ step not started
```

4. Last line: `Next: <one concrete action>`.

If an argument is a number from 0 to 100, draw a bar for that percent and skip the step list.
