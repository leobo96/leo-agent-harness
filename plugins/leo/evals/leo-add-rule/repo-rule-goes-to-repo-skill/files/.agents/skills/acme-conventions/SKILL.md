---
name: acme-conventions
description: Use when writing code in the acme repo.
---

# Acme conventions

## API
- **Handlers return Result, never throw**: callers branch on the result.

## Web
- **Components never fetch directly**: they receive data through props.
