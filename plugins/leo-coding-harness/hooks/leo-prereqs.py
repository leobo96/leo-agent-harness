#!/usr/bin/env python3
"""Prerequisite scanner for the leo-coding-harness plugin.

  leo-prereqs.py session   SessionStart hook: report missing prerequisites.
  leo-prereqs.py list      Print missing prerequisites as JSON (used by the bootstrap skill).
  leo-prereqs.py gate      PostToolUse hook: when the edited file relies on a missing
                       prerequisite, tell Claude to create it first (once per session).

Detection is content-based (grep), so a util found anywhere counts as present.
Per-repo overrides live in .claude/prereqs.json: {"<id>": {"path": "...", "ignore": true}}.
"""
import fnmatch
import json
import os
import re
import hashlib
import subprocess
import sys
import tempfile
import time

PLUGIN = os.environ.get("CLAUDE_PLUGIN_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()
def _vendored_duplicate():
    if "/.agents/plugins/leo-coding-harness/" not in os.path.abspath(__file__):
        return False
    try:
        cfg = os.path.join(os.environ.get("CLAUDE_CONFIG_DIR") or os.path.expanduser("~/.claude"), "settings.json")
        plugins = json.load(open(cfg)).get("enabledPlugins") or {}
        return any(k.startswith("leo-coding-harness@") and v for k, v in plugins.items())
    except (OSError, ValueError, AttributeError):
        return False


SKIP_DIRS = ("node_modules", ".git", "dist", ".next", "build", ".turbo")
RUN_TIMEOUT_SECONDS = 20
SESSION_RUN_TIMEOUT_SECONDS = 4
SESSION_CACHE_TTL_SECONDS = 1800


def load_json(path, default):
    try:
        with open(path) as handle:
            return json.load(handle)
    except (OSError, ValueError):
        return default


def is_git_repo():
    return os.path.exists(os.path.join(ROOT, ".git"))


def run(cmd):
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=RUN_TIMEOUT_SECONDS)


def list_files(patterns):
    if is_git_repo():
        anywhere = [p for pat in patterns for p in ((pat, f"*/{pat}") if "/" not in pat and not pat.startswith("*") else (pat,))]
        out = run(["git", "ls-files", "--cached", "--others", "--exclude-standard", "--", *anywhere]).stdout
        return [line for line in out.splitlines() if line]
    found = []
    for base, dirs, names in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for name in names:
            rel = os.path.relpath(os.path.join(base, name), ROOT)
            if any(fnmatch.fnmatch(name, pattern) or fnmatch.fnmatch(rel, pattern) for pattern in patterns):
                found.append(rel)
    return found


def grep_any(regex, files, exclude=()):
    if is_git_repo():
        cmd = ["git", "grep", "-lE", "-e", regex, "--", *files, *[f":(exclude){glob}" for glob in exclude]]
        return run(cmd).returncode == 0
    cmd = ["grep", "-rlE", *[f"--exclude-dir={d}" for d in SKIP_DIRS], *[f"--include={g}" for g in files], *[f"--exclude={g}" for g in exclude], "-e", regex, "."]
    return bool(run(cmd).stdout.strip())


def file_mentions(files, regex):
    expanded = []
    for entry in files:
        expanded += [entry] if os.path.exists(os.path.join(ROOT, entry)) else list_files([entry])
    for rel in expanded:
        try:
            with open(os.path.join(ROOT, rel)) as handle:
                if re.search(regex, handle.read()):
                    return True
        except OSError:
            continue
    return False


def project_deps():
    deps = set()
    for rel in list_files(["package.json"]):
        data = load_json(os.path.join(ROOT, rel), {})
        for key in ("dependencies", "devDependencies", "peerDependencies"):
            deps.update(data.get(key, {}))
    return deps


def applies(entry, deps):
    rule = entry.get("applies")
    if not rule:
        return True
    if "anyDep" in rule and not deps.intersection(rule["anyDep"]):
        return False
    if "anyFile" in rule and not list_files(rule["anyFile"]):
        return False
    return True


def present(detect):
    if "allOf" in detect:
        return all(present(part) for part in detect["allOf"])
    if "grep" in detect:
        spec = detect["grep"]
        return grep_any(spec["re"], spec["files"], spec.get("exclude", ()))
    if "configMentions" in detect:
        spec = detect["configMentions"]
        return file_mentions(spec["files"], spec["re"])
    if "fileExists" in detect:
        return bool(list_files(detect["fileExists"]))
    return True


def missing_prereqs(only=None):
    manifest = load_json(os.path.join(PLUGIN, "prereqs", "manifest.json"), {"prereqs": []})
    overrides = load_json(os.path.join(ROOT, ".claude", "prereqs.json"), {})
    deps = project_deps()
    result = []
    for entry in manifest["prereqs"]:
        if only is not None and entry["id"] not in only:
            continue
        if overrides.get(entry["id"], {}).get("ignore"):
            continue
        if not applies(entry, deps) or present(entry["detect"]):
            continue
        path = overrides.get(entry["id"], {}).get("path", entry["path"])
        result.append({**entry, "path": path})
    return result


def is_ts_project():
    return bool(list_files(["tsconfig.json"]))


def session_cache_path():
    stamp = "|".join(str(os.path.getmtime(path)) if os.path.exists(path) else "-" for path in (
        os.path.join(PLUGIN, "prereqs", "manifest.json"),
        os.path.join(ROOT, ".claude", "prereqs.json"),
    ))
    key = hashlib.sha1(f"{ROOT}|{stamp}".encode()).hexdigest()[:16]
    return os.path.join(tempfile.gettempdir(), f"leo-prereqs-session-{key}.json")


def cached_missing():
    path = session_cache_path()
    try:
        if time.time() - os.path.getmtime(path) < SESSION_CACHE_TTL_SECONDS:
            return load_json(path, None)
    except OSError:
        pass
    return None


def session():
    global RUN_TIMEOUT_SECONDS
    RUN_TIMEOUT_SECONDS = SESSION_RUN_TIMEOUT_SECONDS
    missing = cached_missing()
    if missing is None:
        try:
            missing = missing_prereqs() if is_ts_project() else []
        except subprocess.TimeoutExpired:
            return
        with open(session_cache_path(), "w") as handle:
            json.dump(missing, handle)
    if not missing:
        return
    auto = ", ".join(item["id"] for item in missing if item["mode"] == "AUTO")
    ask = ", ".join(item["id"] for item in missing if item["mode"] == "ASK")
    lines = [f"[leo] {len(missing)} prerequisite(s) the rules assume are missing from this repo."]
    if auto:
        lines.append(f"AUTO (install from template, no questions): {auto}")
    if ask:
        lines.append(f"ASK (need a repo decision first): {ask}")
    lines.append("Install with skill leo:leo-bootstrap (all, or one id). Opt out per id in .claude/prereqs.json. "
                 "When code you write relies on a missing one, create it first.")
    emit("SessionStart", "\n".join(lines))


def emit(event, text):
    print(json.dumps({"hookSpecificOutput": {"hookEventName": event, "additionalContext": text}}))


def gate():
    payload = json.load(sys.stdin)
    file_path = payload.get("tool_input", {}).get("file_path") or payload.get("tool_response", {}).get("filePath")
    if not file_path or not os.path.isfile(file_path) or not file_path.endswith((".ts", ".tsx")):
        return
    try:
        with open(file_path) as handle:
            content = handle.read()
    except OSError:
        return
    rel = os.path.relpath(file_path, ROOT)
    manifest = load_json(os.path.join(PLUGIN, "prereqs", "manifest.json"), {"prereqs": []})
    candidates = []
    for entry in manifest["prereqs"]:
        trigger = entry.get("triggers")
        if not trigger:
            continue
        if not any(fnmatch.fnmatch(rel, glob) or fnmatch.fnmatch(os.path.basename(rel), glob) or fnmatch.fnmatch("/" + rel, "*" + glob.lstrip("*")) for glob in trigger["path"]):
            continue
        if re.search(trigger["re"], content):
            candidates.append(entry["id"])
    if not candidates:
        return
    marker_dir = os.path.join(tempfile.gettempdir(), f"leo-prereqs-{payload.get('session_id', 'x')}")
    os.makedirs(marker_dir, exist_ok=True)
    fresh = [cid for cid in candidates if not os.path.exists(os.path.join(marker_dir, cid))]
    for cid in fresh:
        open(os.path.join(marker_dir, cid), "w").close()
    notes = [f"- `{item['id']}` ({item['mode']}): {item['rule']}. Default path: {item['path']}." for item in missing_prereqs(only=set(fresh))]
    if notes:
        emit("PostToolUse", f"{rel} relies on a prerequisite this repo lacks. Create it first with skill leo:leo-bootstrap:\n" + "\n".join(notes))


def list_missing():
    print(json.dumps([{key: item[key] for key in ("id", "kind", "mode", "path", "template", "rule", "skills")} for item in missing_prereqs()], indent=2))


if __name__ == "__main__":
    if sys.argv[1:2] in (["session"], ["gate"]) and _vendored_duplicate():
        sys.exit(0)
    {"session": session, "gate": gate, "list": list_missing}.get(sys.argv[1] if len(sys.argv) > 1 else "", lambda: sys.exit("usage: leo-prereqs.py session|gate"))()
