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
git checkout -q -b landed-old
echo l > l.txt && git add l.txt && git commit -qm landed
git checkout -q main && git merge -q --no-ff landed-old -m "merge landed"
git push -q origin main
git checkout -q -b old-experiment
echo x > x.txt && git add x.txt
GIT_AUTHOR_DATE="2023-01-01T00:00:00" GIT_COMMITTER_DATE="2023-01-01T00:00:00" git commit -qm "old experiment"
git checkout -q main
