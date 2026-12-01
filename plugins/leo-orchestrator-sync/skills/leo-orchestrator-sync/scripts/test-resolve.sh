#!/usr/bin/env bash
set -u
D=$(cd "$(dirname "$0")" && pwd); T=$(cd "$(mktemp -d)" && pwd -P); fail=0
chk(){ if ! eval "$2"; then echo "FAIL: $1"; fail=1; fi; }
R=$T/myrepo; mkdir -p $R/.claude $R/.agents/plugins/pl/00-core/agents $R/.agents/plugins/pl/.claude-plugin $R/.claude-plugin; git -C $R init -q
echo x > $R/.agents/plugins/pl/00-core/agents/orchestrator.md
echo '{"name":"pl","agents":["./00-core/agents/orchestrator.md"]}' > $R/.agents/plugins/pl/.claude-plugin/plugin.json
echo '{"name":"mk","plugins":[{"name":"pl","source":"./.agents/plugins/pl"}]}' > $R/.claude-plugin/marketplace.json
echo '{"agent":"pl:orchestrator","extraKnownMarketplaces":{"mk":{"source":{"source":"directory","path":"."}}},"enabledPlugins":{"pl@mk":true}}' > $R/.claude/settings.json
out=$(cd $R && python3 -I $D/resolve-repo-orchestrator.py); rc=$?
chk "plugin agent exit 0" "[ $rc -eq 0 ]"
chk "path" "[ \"\$(echo \"\$out\" | sed -n 1p)\" = \"$R/.agents/plugins/pl/00-core/agents/orchestrator.md\" ]"
chk "prefix" "[ \"\$(echo \"\$out\" | sed -n 2p)\" = 'pl:' ]"
chk "repo name" "[ \"\$(echo \"\$out\" | sed -n 3p)\" = 'myrepo' ]"
echo '{"agent":"leo-orchestrator"}' > $R/.claude/settings.json
(cd $R && python3 -I $D/resolve-repo-orchestrator.py >/dev/null 2>&1); chk "self agent exit 3" "[ $? -eq 3 ]"
echo '{}' > $R/.claude/settings.json
(cd $R && python3 -I $D/resolve-repo-orchestrator.py >/dev/null 2>&1); chk "unset exit 3" "[ $? -eq 3 ]"
mkdir -p $R/.claude/agents; echo y > $R/.claude/agents/boss.md; echo '{"agent":"boss"}' > $R/.claude/settings.json
out=$(cd $R && python3 -I $D/resolve-repo-orchestrator.py); chk "project agent path" "[ \"\$(echo \"\$out\" | sed -n 1p)\" = \"$R/.claude/agents/boss.md\" ] && [ -z \"\$(echo \"\$out\" | sed -n 2p)\" ]"
(cd $T && python3 -I $D/resolve-repo-orchestrator.py >/dev/null 2>&1); chk "no repo exit 3" "[ $? -eq 3 ]"
rm -rf $T; [ $fail -eq 0 ] && echo PASS
exit $fail
