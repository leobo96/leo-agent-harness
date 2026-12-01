#!/usr/bin/env bash
set -eu
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
echo hello > greet.txt && echo notes > notes.txt
git add greet.txt notes.txt && git commit -qm base
echo "wip notes" >> notes.txt
