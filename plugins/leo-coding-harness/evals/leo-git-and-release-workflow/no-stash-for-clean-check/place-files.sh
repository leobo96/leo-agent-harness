#!/usr/bin/env bash
set -eu
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
echo 'module.exports = 1;' > app.js
echo 'const v = require("./app"); process.exit(v === 1 ? 0 : 1);' > check.js
git add app.js check.js && git commit -qm base
echo 'module.exports = 2;' > app.js
