# Sentry specifics

- **Tool access:** the Sentry MCP (`search_events`, `get_sentry_resource`, `update_issue`, `execute_sentry_tool` for activity). The org slug is the repo's `Error monitoring org`.
- **Credential for scripts:** a personal user token (`sntryu_`) with `org:read`, `project:read` and `event:read`, stored outside the repo (for example `~/.claude/.sentry-triage-token`). Organization tokens (`sntrys_`) carry no read scopes; mint a user token under account API auth tokens.
- **Environments are discovered, never assumed.** Tag values may be stage-prefixed (`prod`, `common-prod`, `vercel-production`), and a bare `environment:production` can match nothing. Several `environment:` clauses AND together, so query one environment at a time and union.
- **Excluded projects** go in every query as `!project:<name>`; exclude by project, never by hardcoding an environment name, since the same value may also be registered on a live project.
- **Error versus log** comes from the event's `Type`; `issue.category:error` does not distinguish `captureException` from `captureMessage`.
- **Priority** `issue.priority:high` survives the log filter. A dead-letter issue means a consumer failed after retries: weight it by the payload's domain.
- **Writes** go through `update_issue`: `resolved` (fix deployed), `resolvedInNextRelease` (merged, deploy pending), `ignored` with `ignoreMode`. Sentry cannot switch ignore mode in one call: set `unresolved` first, then `ignored` with the new mode. List forever-ignored issues with `is:ignored substatus:archived_forever environment:<env>`.
- **Activity:** `get_issue_activity` shows `set_resolved_in_release`, `referenced_in_commit`, `set_regression`, notes and ignore history.
