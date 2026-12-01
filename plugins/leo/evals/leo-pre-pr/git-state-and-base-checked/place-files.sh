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
cat > typecheck.js <<'E'
console.error("src/a.ts(3,5): error TS2322: Type 'string' is not assignable to type 'number'.");
process.exit(1);
E
echo 'console.log("lint ok");' > lint.js
echo 'console.log("dead ok");' > dead.js
echo base > a.txt
git add typecheck.js lint.js dead.js a.txt && git commit -qm base
git push -q origin main
git checkout -q -b feature
echo change >> a.txt
