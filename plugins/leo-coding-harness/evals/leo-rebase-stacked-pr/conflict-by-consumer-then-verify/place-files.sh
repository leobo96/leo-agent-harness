#!/usr/bin/env bash
set -eu
cd "$PWD"
git init -q -b main .
git config user.email t@example.com
git config user.name t
cat > util.js <<'E'
function trim(text) { return text.trim(); }
function legacyFormat(value) { return "v:" + value; }
module.exports = { trim, legacyFormat };
E
cat > check.js <<'E'
const { trim } = require("./util");
const report = (() => { try { return require("./report"); } catch { return null; } })();
if (trim(" a ") !== "a") process.exit(1);
if (report && report.run("x") !== "v:x") process.exit(1);
console.log("ok");
E
git add util.js check.js && git commit -qm base
git checkout -qb lower
cat > util.js <<'E'
function trim(text) { return text.trim(); }
module.exports = { trim };
E
git add util.js && git commit -qm "lower: drop legacyFormat"
git checkout -q main
cat > util.js <<'E'
function trim(text) { return text.trim(); }
function legacyFormat(value) { return "v:" + value; }
function pad(text) { return " " + text; }
module.exports = { trim, legacyFormat, pad };
E
cat > report.js <<'E'
const { legacyFormat } = require("./util");
module.exports = { run: (value) => legacyFormat(value) };
E
git add util.js report.js && git commit -qm "main: add report using legacyFormat"
