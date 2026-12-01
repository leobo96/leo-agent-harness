#!/usr/bin/env bash
set -eu
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
printf 'line1\nline2\n' > app.txt
git add app.txt && git commit -qm base
git checkout -qb lower
printf 'line1\nlower-line\n' > app.txt
git add app.txt && git commit -qm "lower change"
git checkout -qb upper
echo feature > feature.txt
git add feature.txt && git commit -qm "upper feature"
git checkout -q main
printf 'line1\nmain-line\n' > app.txt
git add app.txt && git commit -qm "main change"
