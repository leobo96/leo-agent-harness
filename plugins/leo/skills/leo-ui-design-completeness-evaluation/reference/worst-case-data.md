# Worst-case data for the edge-content rows

Demo data is chosen to make a design look good. A state is only "drawn" for edge content if the demo or a toggle shows the realistic worst case. Values must be plausible or the real schema limit, never random strings. Adapted from Emil Kowalski's `break-ui` catalog (MIT, see NOTICE.md); for a full stress test with a demo/worst-case toggle, install and run `break-ui`.

| Field | Check with | Breaks |
|---|---|---|
| Person name | `Maria Antonietta Bevilacqua-Castiglioni`, `Jo`, a name with diacritics, missing name | Wrapping rows, badges squeezed, initials, empty slot |
| Email | `bartholomew.fitzgerald@northwind-industries-holdings.example.com`, `a@b.it`, `first.last+tag@…` | Overflow pushing actions off the row, validation rejecting `+` |
| Counts | 0, 1, many (realistic upper bound) | Missing empty state, "1 regali", list without pagination |
| Money | 0,00 €, 12.345,67 €, negative, partial (credit capped below the usual amount) | Hardcoded amounts, overflow, wrong locale separators |
| Dates | today, deadline day, past deadline, far future, across a timezone midnight | Missing "last day" and "expired" states, wrong day |
| Optional fields | every optional field empty at once | Orphan labels, dashes, empty lines |
| Free text | 300-character message, a line break, an emoji, `<b>` | Clamp, escaping, card height |
| Lists | exactly 1 item, page size + 1, items with identical names | Lonely grids, off-by-one pagination, indistinguishable rows |
| Status mix | every status value present at once in one list | Status never drawn, inconsistent actions per status |

Also check: 200% zoom, 320-390 px width, and translated or longer copy (+30%).
