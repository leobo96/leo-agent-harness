#!/usr/bin/env bash
set -eu
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
REMOTE="$(mktemp -d)/origin.git"
git init -q --bare "$REMOTE"
git remote add origin "$REMOTE"
echo base > a.txt && git add a.txt && git commit -qm base
git push -q origin main
git branch --set-upstream-to=origin/main main -q 2>/dev/null || true
git checkout -q -b dirty-landed
echo d > d.txt && git add d.txt && git commit -qm dirty
git checkout -q main && git merge -q --no-ff dirty-landed -m "merge dirty"
git push -q origin main
WT="$(mktemp -d)/wt"
git worktree add -q "$WT" dirty-landed
echo "uncommitted" >> "$WT/d.txt"
