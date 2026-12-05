#!/usr/bin/env bash
set -eu
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
echo '{ "name": "app", "private": true }' > package.json
mkdir -p src/shared
git add package.json && git commit -qm base
