#!/usr/bin/env bash
set -eu
cd "$PWD"
R="$(mktemp -d)/origin.git"
git init -q --bare -b master "$R"
git init -q -b master .
git config user.email t@example.com
git config user.name t
git remote add origin "$R"
echo base > a.txt && git add a.txt && git commit -qm base
git push -q origin master
for b in staging dev; do git checkout -q -b $b master; git push -q origin $b; done
git checkout -q staging; echo x > s.txt; git add s.txt; git commit -qm 'staging work'; git push -q origin staging
