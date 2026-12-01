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
echo base > a.txt && git add a.txt && git commit -qm base
git push -q origin main
git branch staging && git push -q origin staging
git checkout -q -b feature
mkdir -p src
cat > src/Header.tsx <<'E'
export const Header = () => <img src="/logo.png" />;
E
git add src/Header.tsx && git commit -qm "add header"
