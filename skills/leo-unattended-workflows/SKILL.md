---
name: leo-unattended-workflows
description: Use before writing the spec for anything scheduled, headless, cron-driven, or cloud-run (routines, remote triggers, scheduled agents). Probes and reports the real capability surface before the spec is written.
---

# Unattended and cloud workflows

Before specing anything scheduled, headless, or cloud-run, probe and REPORT the real
capability surface, then spec against only what was confirmed and list assumed-unavailable
capabilities explicitly (cloud sandboxes lack things local sessions take for granted).
Report each by name: (1) git worktrees creatable, (2) `gh auth status` incl. push/PR
scopes, (3) network egress resolves, (4) PushNotification reaches a real device,
(5) ScheduleWakeup blocks or re-invokes later, (6) MCP servers connected vs failed.
