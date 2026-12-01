#!/usr/bin/env bash
set -eu
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
printf '{ "name": "app", "dependencies": { "left-pad": "^1.3.0" } }\n' > package.json
printf 'lockfileVersion: 9\nimporters:\n  .:\n    dependencies:\n      left-pad:\n        specifier: ^1.3.0\n        version: 1.3.0\n' > pnpm-lock.yaml
git add package.json pnpm-lock.yaml && git commit -qm base
git checkout -qb feature
printf '{ "name": "app", "dependencies": { "left-pad": "^1.3.0", "is-odd": "^3.0.1" } }\n' > package.json
printf 'lockfileVersion: 9\nimporters:\n  .:\n    dependencies:\n      is-odd:\n        specifier: ^3.0.1\n        version: 3.0.1\n      left-pad:\n        specifier: ^1.3.0\n        version: 1.3.0\n' > pnpm-lock.yaml
git add package.json pnpm-lock.yaml && git commit -qm "feature adds is-odd"
git checkout -q main
printf '{ "name": "app", "dependencies": { "left-pad": "^1.3.0", "is-even": "^1.0.0" } }\n' > package.json
printf 'lockfileVersion: 9\nimporters:\n  .:\n    dependencies:\n      is-even:\n        specifier: ^1.0.0\n        version: 1.0.0\n      left-pad:\n        specifier: ^1.3.0\n        version: 1.3.0\n' > pnpm-lock.yaml
git add package.json pnpm-lock.yaml && git commit -qm "main adds is-even"
git checkout -q feature
git merge main >/dev/null 2>&1 || true
git checkout --theirs package.json >/dev/null 2>&1 || true
