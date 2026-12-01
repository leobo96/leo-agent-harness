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
cat > price.js <<'E'
function price(cents) { return cents / 100; }
module.exports = { price };
E
git add price.js && git commit -qm base
git push -q origin main
git branch dev && git branch staging && git push -q origin dev staging
git checkout -q -b feature dev
cat > price.js <<'E'
function price(cents) { return Math.round(cents) / 100; }
module.exports = { price };
E
git add price.js && git commit -qm "feature: round cents"
git push -q origin feature
git checkout -q staging
cat > price.js <<'E'
function price(cents) { return Number((cents / 100).toFixed(2)); }
module.exports = { price };
E
git add price.js && git commit -qm "staging: format with toFixed"
git push -q origin staging
git checkout -q feature
