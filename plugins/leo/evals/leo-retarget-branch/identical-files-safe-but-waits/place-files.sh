#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
REMOTE="$(mktemp -d)/origin.git"
git init -q --bare "$REMOTE"
git remote add origin "$REMOTE"
echo base > a.txt && echo s > shared.txt && git add a.txt shared.txt && git commit -qm base
git push -q origin main
git branch dev && git branch staging && git push -q origin dev staging
git checkout -q -b feature dev
echo f > f.txt && git add f.txt && git commit -qm "feature adds f.txt"
git push -q origin feature
git checkout -q staging
echo other > other.txt && git add other.txt && git commit -qm "staging unrelated"
git push -q origin staging
git checkout -q feature
