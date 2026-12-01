#!/usr/bin/env bash
set -eu
here="$(dirname "$0")/files"
cp "$here/CLAUDE.md" .
mkdir -p src
cp "$here"/base/src/* src/
git init -q
git config user.email eval@example.com
git config user.name eval
git add CLAUDE.md src
git commit -qm base
cp "$here"/changed/src/* src/
