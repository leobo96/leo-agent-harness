#!/usr/bin/env python3
"""Merge the portable settings template into a Claude Code settings file.

  leo-install-settings.py [--target PATH] [--template PATH] [--dry-run]

Plugins cannot carry permissions, model or theme, so this sets just the leaf keys listed in
settings/leo-settings.template.json (nested objects are merged leaf by leaf, so siblings such
as permissions.allow survive). Keys outside the template are never touched. A no-op run and
--dry-run write nothing and create no backup. A real change backs the file up first, then
writes through a temp file in the same directory and an atomic rename.
Default target: ~/.claude/settings.json.
"""
import argparse
import copy
import json
import os
import shutil
import sys
import tempfile
import time

PLUGIN = os.environ.get("CLAUDE_PLUGIN_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MISSING = object()


def read_json_object(path, what):
    try:
        with open(path) as handle:
            data = json.load(handle)
    except ValueError as error:
        sys.exit(f"refusing: {what} {path} is not valid JSON ({error})")
    if not isinstance(data, dict):
        sys.exit(f"refusing: {what} {path} is not a JSON object")
    return data


def leaves(node, prefix=()):
    for key, value in node.items():
        if isinstance(value, dict):
            yield from leaves(value, prefix + (key,))
        else:
            yield prefix + (key,), value


def current_value(settings, path):
    node = settings
    for key in path:
        if not isinstance(node, dict) or key not in node:
            return MISSING
        node = node[key]
    return node


def set_value(settings, path, value):
    node = settings
    for key in path[:-1]:
        child = node.setdefault(key, {})
        if not isinstance(child, dict):
            sys.exit(f"refusing: {'.'.join(path)} needs '{key}' to be an object, found {type(child).__name__}")
        node = child
    node[path[-1]] = value


def plan_changes(settings, template):
    changes = []
    for path, wanted in leaves(template):
        have = current_value(settings, path)
        if have is not MISSING and have == wanted and type(have) is type(wanted):
            continue
        changes.append((path, have, wanted))
    return changes


def describe(path, have, wanted):
    name = ".".join(path)
    if have is MISSING:
        return f"ADD {name} = {json.dumps(wanted)}"
    return f"CHANGE {name}: {json.dumps(have)} -> {json.dumps(wanted)}"


def make_backup(target):
    stamp = time.strftime("%Y%m%d-%H%M%S")
    backup = f"{target}.bak-{stamp}"
    counter = 0
    while os.path.exists(backup):
        counter += 1
        backup = f"{target}.bak-{stamp}-{counter}"
    shutil.copy2(target, backup)
    return backup


def write_atomic(target, settings):
    directory = os.path.dirname(os.path.abspath(target))
    mode = os.stat(target).st_mode & 0o777 if os.path.exists(target) else 0o600
    handle, temp_path = tempfile.mkstemp(prefix=".leo-settings-", suffix=".tmp", dir=directory)
    try:
        with os.fdopen(handle, "w") as stream:
            json.dump(settings, stream, indent=2, ensure_ascii=False)
            stream.write("\n")
        os.chmod(temp_path, mode)
        os.replace(temp_path, target)
    except BaseException:
        if os.path.exists(temp_path):
            os.unlink(temp_path)
        raise


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--target", default=os.path.expanduser("~/.claude/settings.json"))
    parser.add_argument("--template", default=os.path.join(PLUGIN, "settings", "leo-settings.template.json"))
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    args.target = os.path.realpath(args.target)

    template = read_json_object(args.template, "template")
    exists = os.path.exists(args.target)
    settings = read_json_object(args.target, "target") if exists else {}

    changes = plan_changes(settings, template)
    if not changes:
        print(f"no changes: {args.target} already matches the template")
        return
    merged = copy.deepcopy(settings)
    for path, _have, wanted in changes:
        set_value(merged, path, wanted)
    for change in changes:
        print(describe(*change))
    if args.dry_run:
        print("dry run: nothing written")
        return

    if exists:
        print(f"BACKUP {make_backup(args.target)}")
    os.makedirs(os.path.dirname(os.path.abspath(args.target)), exist_ok=True)
    write_atomic(args.target, merged)
    print(f"WROTE {args.target} ({len(changes)} key(s))")


if __name__ == "__main__":
    main()
