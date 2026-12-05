# sourced by tests/run.sh; uses its helpers and variables
echo "== generic skills name concepts, not products"
check "no product name outside an example, a file named for it, or a tool-scoped skill" "$(python3 - "$ROOT" <<'PY'
import os, re, sys
root = sys.argv[1]
products = ["Linear", "Sentry", "CloudWatch", "Slack", "Mixpanel", "Intercom", "Vercel", "Airtable", "Belfort", "Helix", "Bruno", "PostHog", "Better Auth", "Plannix", "Deciso", "fe-common", "px-ui-decision", "Mobbin", "Refero", "saltedge", "Gestisci", "BACKENDV2", "Schermate", "Testo da scrivere", "px2"]
pattern = re.compile(r"\b(" + "|".join(products) + r")\b")
exempt = ("leo-create-linear-issue", "leo-vocabulary", "leo-component-library-extraction", "leo-sst-ops", "leo-find-skills")
hits = []
for base in ("skills", "agents", "rules"):
    for dirpath, _, files in os.walk(os.path.join(root, base)):
        for name in files:
            path = os.path.join(dirpath, name)
            if not name.endswith(".md") or any("/" + e + "/" in path for e in exempt):
                continue
            for number, line in enumerate(open(path), 1):
                marker = re.search(r"e\.g\.|for example|such as", line, re.I)
                for match in pattern.finditer(line):
                    if marker and marker.start() < match.start():
                        continue
                    if match.group(1).lower().replace(" ", "-") not in path.lower():
                        hits.append("%s:%d:%s" % (os.path.relpath(path, root), number, match.group(1)))
print("\n".join(hits[:20]))
PY
)" ""
