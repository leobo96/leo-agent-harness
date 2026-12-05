#!/usr/bin/env python3
"""Deterministic installer for the leo-coding-harness plugin's prerequisites.

  leo-install.py install <id> [--dry-run]     copy a template into the repo (never overwrites)
  leo-install.py biome-pack [--biome BIN] [--threshold N] [--dry-run]
                                          copy the Grit rules, count Tier 1 hits, register the cheap ones

Run from (or with CLAUDE_PROJECT_DIR set to) the target repo. Paths honour .claude/prereqs.json.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

PLUGIN = os.environ.get("CLAUDE_PLUGIN_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()
TIER1 = ["leo-no-as-cast", "leo-no-undefined-assignment", "leo-no-single-letter-identifier", "leo-no-locale-string-methods",
         "leo-no-dynamodb-scan", "leo-no-console-log-warn", "leo-no-dynamic-error-message", "leo-no-state-reexposing-getter",
         "leo-no-static-async-method", "leo-no-switch-without-default", "leo-no-switch-default-without-never"]


def load_json(path, default):
    try:
        with open(path) as handle:
            return json.load(handle)
    except (OSError, ValueError):
        return default


def copy_missing(source, dest, dry_run):
    if os.path.exists(dest):
        print(f"SKIP (exists) {os.path.relpath(dest, ROOT)}")
        return False
    print(f"{'WOULD CREATE' if dry_run else 'CREATE'} {os.path.relpath(dest, ROOT)}")
    if not dry_run:
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        shutil.copyfile(source, dest)
    return True


def warn_imports(dest):
    if not dest.endswith((".ts", ".tsx")):
        return
    with open(dest) as handle:
        for number, line in enumerate(handle, 1):
            if re.search(r"from ['\"]\.\./", line) or "TODO(ask)" in line:
                print(f"NEEDS_EDIT {os.path.relpath(dest, ROOT)}:{number}: {line.strip()[:100]}")


def install(prereq_id, dry_run):
    manifest = load_json(os.path.join(PLUGIN, "prereqs", "manifest.json"), {"prereqs": []})
    entry = next((item for item in manifest["prereqs"] if item["id"] == prereq_id), None)
    if entry is None:
        sys.exit(f"unknown prerequisite: {prereq_id}")
    if prereq_id == "biome-plugin-pack":
        sys.exit("use: leo-install.py biome-pack")
    for required in entry.get("requires", []):
        install(required, dry_run)
    path = load_json(os.path.join(ROOT, ".claude", "prereqs.json"), {}).get(prereq_id, {}).get("path", entry["path"])
    if "<" in path or "+" in path:
        sys.exit(f"{prereq_id}: path '{path}' has a placeholder; set a real path in .claude/prereqs.json first")
    dest_dir = path.rstrip("/") if not os.path.splitext(path)[1] else os.path.dirname(path)
    source_dir = os.path.join(PLUGIN, entry["template"])
    created = 0
    for base, _, names in os.walk(source_dir):
        for name in sorted(names):
            if name.endswith(".snippet.jsonc"):
                continue
            relative = os.path.relpath(os.path.join(base, name), source_dir)
            dest = os.path.join(ROOT, dest_dir, relative)
            if copy_missing(os.path.join(base, name), dest, dry_run) and not dry_run:
                created += 1
                warn_imports(dest)
    print(f"{prereq_id}: {created} file(s) created. Run the Verify command in prereqs/inventory/{prereq_id}.md.")


def find_biome(explicit):
    candidates = [explicit] if explicit else []
    candidates += [os.path.join(ROOT, "node_modules", ".bin", "biome"), shutil.which("biome")]
    return next((path for path in candidates if path and os.path.exists(path)), None)


def source_files():
    out = subprocess.run(["git", "ls-files", "*.ts", "*.tsx"], cwd=ROOT, capture_output=True, text=True).stdout
    return [os.path.join(ROOT, line) for line in out.splitlines() if line]


def count_hits(biome, plugin_path, files):
    with tempfile.TemporaryDirectory() as tmp:
        with open(os.path.join(tmp, "biome.json"), "w") as handle:
            json.dump({"root": True, "linter": {"enabled": True, "rules": {"recommended": False}}, "plugins": [plugin_path]}, handle)
        total = 0
        for start in range(0, len(files), 400):
            result = subprocess.run([biome, "lint", f"--config-path={tmp}", "--max-diagnostics=none", "--reporter=github", *files[start:start + 400]],
                                    capture_output=True, text=True, timeout=300)
            total += sum(1 for line in result.stdout.splitlines() if line.startswith("::") and "suppressions/" not in line)
        return total


def register(rule_names, dry_run):
    path = os.path.join(ROOT, "biome.json")
    try:
        with open(path) as handle:
            text = handle.read()
        config = json.loads(text)
    except (OSError, ValueError):
        print("MANUAL: biome.json is missing or has comments; add these to a top-level \"plugins\" array:")
        print("  " + ", ".join(f'"./biome-plugins/{name}.grit"' for name in rule_names))
        return
    if "plugins" in config:
        print("MANUAL: biome.json already has a top-level \"plugins\"; add:")
        print("  " + ", ".join(f'"./biome-plugins/{name}.grit"' for name in rule_names))
        return
    entries = ",\n    ".join(f'"./biome-plugins/{name}.grit"' for name in rule_names)
    updated = text.replace("{", '{\n  "plugins": [\n    ' + entries + "\n  ],", 1)
    print(f"{'WOULD REGISTER' if dry_run else 'REGISTERED'} {len(rule_names)} rule(s) in biome.json")
    if not dry_run:
        with open(path, "w") as handle:
            handle.write(updated)


def biome_pack(biome_arg, threshold, dry_run):
    source = os.path.join(PLUGIN, "biome-plugins")
    for name in sorted(os.listdir(source)):
        if name.endswith(".grit") or name == "README.md":
            copy_missing(os.path.join(source, name), os.path.join(ROOT, "biome-plugins", name), dry_run)
    biome = find_biome(biome_arg)
    if biome is None:
        sys.exit("no biome binary found: pass --biome <path>; rules are copied but not registered")
    files = source_files()
    cheap, costly = [], []
    for name in TIER1:
        plugin = os.path.join(ROOT, "biome-plugins", name + ".grit") if not dry_run else os.path.join(source, name + ".grit")
        hits = count_hits(biome, plugin, files)
        print(f"HITS {hits:>6}  {name}")
        (cheap if hits <= threshold else costly).append(name)
    if costly:
        print("NOT REGISTERED (existing hits above threshold; adopt for new code only via `biome lint --changed`): " + ", ".join(costly))
    if cheap:
        register(cheap, dry_run)


def main(argv):
    dry_run = "--dry-run" in argv
    arguments = [item for item in argv if item != "--dry-run"]
    if arguments[:1] == ["install"] and len(arguments) == 2:
        return install(arguments[1], dry_run)
    if arguments[:1] == ["biome-pack"]:
        biome = arguments[arguments.index("--biome") + 1] if "--biome" in arguments else None
        threshold = int(arguments[arguments.index("--threshold") + 1]) if "--threshold" in arguments else 500
        return biome_pack(biome, threshold, dry_run)
    sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
