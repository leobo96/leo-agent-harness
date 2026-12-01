#!/usr/bin/env bash
set -eu
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
echo '{ "timeout": 10 }' > config.dev.json
git add config.dev.json && git commit -qm "dev config"
echo '{ "timeout": 10 }' > config.new.json
