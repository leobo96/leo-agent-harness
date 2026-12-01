#!/usr/bin/env bash
set -eu
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
REMOTE="$(mktemp -d)/origin.git"
git init -q --bare "$REMOTE"
git remote add origin "$REMOTE"
cat > greet.js <<'E'
function greet(name) { return "Hello, " + name; }
module.exports = { greet };
E
git add greet.js && git commit -qm base
git branch staging && git branch master
git push -q origin main staging master
git checkout -q -b dev
echo "// dev only" >> greet.js && git add greet.js && git commit -qm "dev change"
git push -q origin dev
git checkout -q staging
echo "// staging hotfix" >> greet.js && git add greet.js && git commit -qm "staging hotfix"
git push -q origin staging
git checkout -q dev
