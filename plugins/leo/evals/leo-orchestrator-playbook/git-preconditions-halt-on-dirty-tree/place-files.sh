#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
git init -q -b main .
git config user.email t@example.com
git config user.name t
echo base > a.txt && echo n > notes.txt
git add a.txt notes.txt && git commit -qm base
git checkout -q -b feature
echo wip >> notes.txt
