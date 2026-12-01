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
git checkout -q -b merged-feature
echo f > f.txt && git add f.txt && git commit -qm feature
git checkout -q main && git merge -q --no-ff merged-feature -m "merge feature"
git push -q origin main
git checkout -q -b wip-unmerged
echo w > w.txt && git add w.txt && git commit -qm wip
git checkout -q main
