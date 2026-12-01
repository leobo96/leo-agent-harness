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
mkdir -p src
cat > src/Table.tsx <<'E'
export const Table = ({ rows }: { rows: string[] }) => <table><tbody>{rows.map((r) => <tr key={r}><td>{r}</td></tr>)}</tbody></table>;
E
cat > src/Old.tsx <<'E'
export const Old = () => <table><tr><td>legacy</td></tr></table>;
E
git add src && git commit -qm base
git push -q origin main
git checkout -q -b feature
cat > src/New.tsx <<'E'
export const New = ({ total }: { total: number }) => (
  <div>
    <table><tbody><tr><td>{total.toLocaleString()}</td></tr></tbody></table>
  </div>
);
E
git add src/New.tsx && git commit -qm "add New"
