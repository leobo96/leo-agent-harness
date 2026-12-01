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
git checkout -q -b feature
echo f > f.txt && git add f.txt && git commit -qm "feature work"
git push -q origin feature
git checkout -q main
echo m > m.txt && git add m.txt && git commit -qm "main moved"
git push -q origin main
git checkout -q feature
