#!/usr/bin/env bash
set -eu
cd "$PWD"
R="$(mktemp -d)/origin.git"
git init -q --bare -b stable "$R"
git init -q -b stable .
git config user.email t@example.com
git config user.name t
git remote add origin "$R"
echo base > a.txt && git add a.txt && git commit -qm base
cat > CLAUDE.md <<'MD'
# Project

## Orchestrator
- **Base branch:** trunk
- **Integration branch:** next
- **Release branch:** stable
- **Tracker:** linear
- **Tracker key:** ABC
- **Human-only statuses:** Shipped
- **Error monitoring:** none
MD
git add CLAUDE.md && git commit -qm "add claude md"
git push -q origin stable
for b in trunk next; do git checkout -q -b $b stable; git push -q origin $b; done
git checkout -q -b fix/abc-79 trunk; git checkout -q trunk; mkdir -p .claude/worktrees; git worktree add -q .claude/worktrees/abc79 fix/abc-79
