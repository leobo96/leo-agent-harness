#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
echo a > a.txt && git add a.txt && git commit -qm "work"
echo dirty >> a.txt
