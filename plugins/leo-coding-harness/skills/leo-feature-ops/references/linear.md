# Linear mechanics that bite

| Symptom | Fix |
|---|---|
| `#1` in an issue table became a link to an unrelated PR | write "Punto 1", never `#n` |
| A patch fails with "not found" around an issue ID | issue IDs are stored as `<issue …/>` tags: `get_issue`, copy the stored text, anchor on plain text, or rewrite the whole description |
| A new milestone shows last | the MCP cannot reorder milestones: tell the user to drag it into place |
| The resource label still shows an old version | the MCP cannot rename resources: tell the user to rename it |
| An issue's status should be one the repo lists in `Human-only statuses` | human-only: say so, never change it (the owner of the rule is `Human-only statuses`) |
| An issue already has its own children | fold it into the milestone's macro (stage 1): children re-parented, content moved, marked duplicate |
| A patch on a table row with issue IDs garbles the table | rewrite the whole description instead of patching it |
