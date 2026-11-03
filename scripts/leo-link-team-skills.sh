#!/usr/bin/env bash
# Symlinks every tracked .agents/skills/<name> into the (gitignored) .claude/skills/ so agents can preload them.
set -eu
root="$(git rev-parse --show-toplevel)"
mkdir -p "$root/.claude/skills"
for skill in "$root"/.agents/skills/*/; do
  name="$(basename "$skill")"
  [ -e "$root/.claude/skills/$name" ] || ln -s "../../.agents/skills/$name" "$root/.claude/skills/$name"
done
ls "$root/.claude/skills" | wc -l | xargs echo "skills linked:"
