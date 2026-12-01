# Scheduled, headless or cloud-run work

## Rule

Before specing anything scheduled, headless, or cloud-run, probe and REPORT the real
capability surface, then spec against only what was confirmed and list assumed-unavailable
capabilities explicitly (cloud sandboxes lack things local sessions take for granted).
Report each capability by name, as confirmed, failed or not checkable.

## Capabilities to probe, reported by name

- Git worktrees creatable.
- `gh auth status`, including push and PR scopes.
- Network egress resolves.
- PushNotification reaches a real device.
- ScheduleWakeup blocks or re-invokes later.
- MCP servers connected vs failed.
