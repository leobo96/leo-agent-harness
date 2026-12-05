#!/usr/bin/env python3
"""Build or check docs/enforcement.md: for every Grit rule and every hook script, where the rule is stated.

Usage:
  leo-enforcement-map.py          rewrite docs/enforcement.md
  leo-enforcement-map.py --check  exit 1 if docs/enforcement.md is stale, a rule or hook has no entry here,
                                  or a claimed source no longer contains its key phrase
The skill for each rule is chosen by hand below; the script only verifies the key phrase is really there.
"""
import glob, json, os, re, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.join(REPO, "plugins", "leo-coding-harness")
OUT = os.path.join(REPO, "docs", "enforcement.md")

# rule id -> (source skill or "core", key phrase that must appear in that skill's SKILL.md or references/)
GRIT = {
    'leo-handler-deps-repositories-only': ('leo-ddd-fcis', 'repositories only'),
    'leo-no-arbitrary-tailwind-size': ('leo-react-components', 'arbitrary'),
    'leo-no-as-cast': ('core', '`as` cast'),
    'leo-no-maybe-prefix': ('leo-typescript-core', '`find<Thing>`'),
    'leo-no-destructure-input': ('leo-typescript-core', 'Never destructure'),
    'leo-no-bare-use-require-permission': ('leo-aws-lambda-hono-sst', 'requirePermission'),
    'leo-no-bare-uuid-entity-id': ('leo-ddd-fcis', 'randomUUID'),
    'leo-no-called-with-assertion': ('leo-testing', 'toHaveBeenCalledWith'),
    'leo-no-console-log-warn': ('leo-aws-lambda-hono-sst', 'console.warn'),
    'leo-no-declare-then-assign-constructor': ('leo-ddd-fcis', 'parameter property'),
    'leo-no-dynamic-error-message': ('leo-aws-lambda-hono-sst', 'Static error messages'),
    'leo-no-dynamodb-scan': ('leo-aws-lambda-hono-sst', 'never `Scan`'),
    'leo-no-enabled-on-is-valid': ('leo-react-components', 'isValid'),
    'leo-no-camelcase-numeric-constant': ('leo-typescript-core', 'ALL_CAPS is for numbers only'),
    'leo-no-enum-type-from-z-infer': ('leo-typescript-core', 'Enum types come from the const array'),
    'leo-no-envelope-typed-execute': ('leo-ddd-fcis', 'never the whole envelope'),
    'leo-no-expect-in-story-play': ('leo-storybook-and-i18n', '`play` function only drives'),
    'leo-no-handler-deps-on-handler': ('leo-ddd-fcis', 'another handler'),
    'leo-no-handler-free-function-with-deps': ('leo-ddd-fcis', 'run<'),
    'leo-no-hex-color-literal': ('leo-react-components', 'hexes'),
    'leo-no-list-by-method': ('leo-ddd-fcis', 'list_by'),
    'leo-no-literal-motion-duration': ('leo-react-components', 'duration'),
    'leo-no-locale-string-methods': ('leo-react-components', 'toLocale'),
    'leo-no-process-env-in-core': ('leo-ddd-fcis', 'No `process.env` in `core/`'),
    'leo-no-randomness-in-mutator': ('leo-ddd-fcis', 'never mints randomness'),
    'leo-no-testing-library-render': ('leo-testing', 'No new jsdom render tests'),
    'leo-no-module-level-let': ('leo-react-components', 'No module-level mutable state'),
    'leo-no-onclick-navigate': ('leo-routing', 'router.push'),
    'leo-no-original-display-wrapper': ('leo-typescript-core', 'in_display_currency'),
    'leo-no-partial-on-nullable-schema': ('leo-zod-schemas', 'unwrapNullable'),
    'leo-no-raw-form-elements': ('leo-react-components', 'over raw'),
    'leo-no-raw-table-elements': ('leo-react-components', 'over raw'),
    'leo-no-raw-tailwind-spacing': ('leo-react-components', 'never raw numeric utilities'),
    'leo-no-render-smoke-test-name': ('leo-testing', 'smoke'),
    'leo-no-repo-extends-persistence': ('leo-ddd-fcis', 'never inherits persistence'),
    'leo-no-repo-private-normalize': ('leo-ddd-fcis', 'normalizeOnRead'),
    'leo-no-route-factory-test-deps-seam': ('leo-aws-lambda-hono-sst', "Don't HTTP-test plumbing"),
    'leo-no-screaming-case-list': ('leo-typescript-core', 'ALL_CAPS is for numbers only'),
    'leo-no-sentry-capture': ('leo-aws-lambda-hono-sst', 'error-reporting SDK'),
    'leo-no-silent-pass-catch': ('leo-testing', '.catch('),
    'leo-no-single-letter-identifier': ('core', 'single-letter'),
    'leo-no-state-reexposing-getter': ('leo-ddd-fcis', 'no getter whose body is'),
    'leo-no-svg-import': ('leo-react-components', 'svg'),
    'leo-no-switch-default-without-never': ('leo-ddd-fcis', 'switch ends in an exhaustiveness guard'),
    'leo-no-switch-without-default': ('leo-ddd-fcis', 'switch ends in an exhaustiveness guard'),
    'leo-no-undefined-assignment': ('core', 'Never assign `undefined`'),
    'leo-no-use-mock-data-toggle': ('leo-testing', 'USE_MOCK_DATA'),
    'leo-no-wait-for-timeout': ('leo-testing', 'waitForTimeout'),
    'leo-prefer-array-methods': ('leo-typescript-core', 'Declarative loops'),
}
# hook script -> (source skill or "core", key phrase)
HOOKS = {
    'leo-prereqs.py': ('leo-bootstrap', 'prerequisite'),
    'leo-guard-git-footguns.sh': ('leo-git-and-release-workflow', 'git add -A'),
    'leo-guard-pr-create.sh': ('leo-git-and-release-workflow', 'Check the PR base before opening it'),
    'leo-guard-force-push.sh': ('leo-git-and-release-workflow', 'Never force-push a shared long-lived branch'),
    'leo-merge-ci-gate.sh': ('leo-git-and-release-workflow', 'Wait for CI to finish before merging'),
    'leo-check-ts-core.sh': ('leo-typescript-core', 'Zero by default'),
    'leo-require-ask-user-question.sh': ('core', 'AskUserQuestion'),
}
# not stated in any skill on purpose; shown as lint-only or hook-only
NO_SOURCE = {
    'leo-no-fields-update',
    'leo-no-static-async-method',
    'leo-pre-push-typecheck.sh',
    'leo-guard-lockfiles.sh',
    'leo-guard-subagent-model.py',
    'leo-guard-linear-issue-body.sh',
    'leo-remind-pattern-b.sh',
    'leo-guard-test-invocation.sh',
    'leo-no-inline-query-key',
    'leo-no-link-onclick-without-href',
    'leo-no-returntype-of-module-factory',
    'leo-load-core.sh',
    'leo-check-worktree-clean.sh',
    'leo-check-worktree-deps.sh',
    'leo-check-base-behind.sh',
    'leo-guard-worktree-rm.sh',
    'leo-guard-pr-parent-key.sh',
    'leo-guard-prod-curl-pkill.sh',
    'leo-guard-aws-stripe-destructive.sh',
    'leo-check-merge-preconditions.sh',
    'leo-guard-tracker-status.sh',
    'leo-report-push-sha.sh',
    'leo-check-italian-apostrophe.sh',
    'leo-plan-compact-reminder.sh',
    'leo-report-dev-servers.sh',
    'leo-adhd-reminder.sh',
}


def read_source(name):
    if name == "core":
        paths = [os.path.join(ROOT, "rules", "leo-core.md")]
    else:
        hits = glob.glob(os.path.join(ROOT, "skills", "*", name)) + glob.glob(os.path.join(ROOT, "skills", "*", "*", name))
        base = hits[0] if hits else os.path.join(ROOT, "skills", name)
        paths = [os.path.join(base, "SKILL.md")] + sorted(glob.glob(os.path.join(base, "references", "*.md")))
    return [(p, open(p).read()) for p in paths if os.path.exists(p)]


def locate(skill, phrase):
    for path, text in read_source(skill):
        for line in text.split("\n"):
            if line.startswith("description:") or "moved to" in line or "rules include" in line:
                continue
            if phrase.lower() in line.lower():
                return os.path.relpath(path, ROOT)
    return None


def grit_rows():
    rows = []
    for path in sorted(glob.glob(os.path.join(ROOT, "biome-plugins", "*.grit"))):
        rid = os.path.basename(path)[:-5]
        src = open(path).read()
        m = re.findall(r'message\s*=\s*"((?:[^"\\]|\\.)*)"', src)
        msg = (m[0] if m else "").replace("[leo] ", "").replace('\\"', '"')
        rows.append((rid, msg))
    return rows


def hook_rows():
    hooks = json.load(open(os.path.join(ROOT, "hooks", "hooks.json")))["hooks"]
    rows = []
    for event, items in hooks.items():
        for item in items:
            for hook in item["hooks"]:
                m = re.search(r"hooks/([\w./-]+)", hook["command"])
                if not m:
                    continue
                path = m.group(1)
                script = os.path.basename(path)
                purpose = ""
                if script.endswith(".sh"):
                    for line in open(os.path.join(ROOT, "hooks", path)).read().split("\n")[1:6]:
                        if line.startswith("#") and len(line) > 3:
                            purpose = line.lstrip("# ").strip()
                            break
                rows.append((event, item.get("matcher", "-"), script, purpose))
    return rows


def esc(text):
    return text.replace("|", "\\|")


def build(problems):
    out = ["# Rule to enforcer map", "",
           "Generated by `scripts/leo-enforcement-map.py`; do not edit by hand. "
           "`--check` fails if a Grit rule or hook has no entry, a source no longer contains its key phrase, or this file is stale.", "",
           "A rule is **stated** when a skill (or the always-loaded `rules/leo-core.md`) carries the same rule in prose, "
           "**lint-only** when only the Grit rule states it, and **hook-only** when only the hook does.", "",
           "## Grit rules (`biome-plugins/`)", "",
           "| Rule | What it flags | Stated in |", "|---|---|---|"]
    for rid, msg in grit_rows():
        if rid in NO_SOURCE:
            where = "lint-only"
        elif rid in GRIT:
            skill, phrase = GRIT[rid]
            found = locate(skill, phrase)
            if not found:
                problems.append(f"{rid}: '{phrase}' not found in {skill}")
                where = "MISSING"
            else:
                where = f"`{found}`"
        else:
            problems.append(f"{rid}: no entry in GRIT or NO_SOURCE")
            where = "UNMAPPED"
        out.append(f"| `{rid}` | {esc(msg[:140])} | {where} |")
    out += ["", "## Hooks (`hooks/hooks.json`)", "",
            "| Event | Matcher | Script | What it does | Stated in |", "|---|---|---|---|---|"]
    for event, matcher, script, purpose in hook_rows():
        if script in NO_SOURCE:
            where = "hook-only"
        elif script in HOOKS:
            skill, phrase = HOOKS[script]
            found = locate(skill, phrase)
            if not found:
                problems.append(f"{script}: '{phrase}' not found in {skill}")
                where = "MISSING"
            else:
                where = f"`{found}`"
        else:
            problems.append(f"{script}: no entry in HOOKS or NO_SOURCE")
            where = "UNMAPPED"
        out.append(f"| {event} | `{esc(matcher)}` | `{script}` | {esc(purpose[:140])} | {where} |")
    return "\n".join(out) + "\n"


def main():
    problems = []
    text = build(problems)
    if "--check" in sys.argv:
        current = open(OUT).read() if os.path.exists(OUT) else ""
        if current != text:
            problems.append("docs/enforcement.md is stale: run scripts/leo-enforcement-map.py")
        for p in problems:
            print("FAIL", p)
        sys.exit(1 if problems else 0)
    open(OUT, "w").write(text)
    for p in problems:
        print("PROBLEM", p)
    print(f"wrote {os.path.relpath(OUT, ROOT)}: {len(grit_rows())} rules, {len(hook_rows())} hooks, {len(problems)} problems")


if __name__ == "__main__":
    main()
