#!/usr/bin/env python3
"""Audit session logs for places where the user is prompted and nearly always gives the same answer.

Usage: leo-audit-prompts.py [projects-dir-glob]   (default: ~/.claude/projects/<cwd-slug>)
Prints markdown sections; every count is per session file unless stated, because resumed
sessions duplicate lines and inflate raw line counts.
"""
import collections
import glob
import json
import os
import re
import sys


def project_dir():
    if len(sys.argv) > 1:
        return os.path.expanduser(sys.argv[1])
    slug = re.sub(r"[^A-Za-z0-9]", "-", os.getcwd())
    return os.path.expanduser(f"~/.claude/projects/{slug}")


def text_of(content):
    if isinstance(content, str):
        return content.strip()
    if isinstance(content, list):
        return " ".join(b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text").strip()
    return ""


CORRECTION = re.compile(
    r"^(no\b|nope|don'?t|do not|stop|never|wrong|why did|why are you|i said|not what|that'?s not|undo|revert|you (should|shouldn'?t|forgot|didn'?t))",
    re.I,
)
HOOK_REASON = re.compile(r"\[leo\][^\"\\]{15,140}|Token guard[^\"\\]{10,100}")


def main():
    root = project_dir()
    files = glob.glob(os.path.join(root, "*.jsonl"))
    if not files:
        sys.exit(f"no sessions under {root}")

    auq = collections.defaultdict(lambda: [0, 0, set()])
    perm_tools = collections.Counter()
    perm_bash = collections.Counter()
    short = collections.Counter()
    hooks = collections.defaultdict(set)
    interrupts = collections.Counter()
    corrections = []
    seen_answers = set()

    for path in files:
        sid = os.path.basename(path)[:8]
        last_tool = None
        tool_names = {}
        approved_ids = []
        for line in open(path, errors="replace"):
            if '"tool_use"' in line and '"assistant"' in line[:400]:
                try:
                    msg = json.loads(line)
                except ValueError:
                    continue
                for block in (msg.get("message", {}).get("content") or []):
                    if isinstance(block, dict) and block.get("type") == "tool_use":
                        name = block["name"]
                        cmd = ""
                        if name == "Bash":
                            parts = block["input"].get("command", "").strip().split()
                            cmd = " ".join(parts[:2])
                        tool_names[block["id"]] = (name, cmd)
                        last_tool = name + (":" + cmd.split()[0] if cmd else "")
                continue

            if "toolUseResult" in line and '"answers"' in line:
                try:
                    msg = json.loads(line)
                except ValueError:
                    continue
                result = msg.get("toolUseResult")
                if not isinstance(result, dict) or "answers" not in result:
                    continue
                for q in result["questions"]:
                    answer = result["answers"].get(q["question"])
                    key = (sid, q["question"], answer)
                    if key in seen_answers:
                        continue
                    seen_answers.add(key)
                    rec = [o["label"] for o in q["options"] if "Recommended" in o["label"]]
                    if not rec:
                        continue
                    label = re.sub(r"#?\d+", "N", rec[0].replace(" (Recommended)", ""))
                    stats = auq[label]
                    stats[0] += 1
                    stats[1] += int(answer in (rec[0], rec[0].replace(" (Recommended)", "")))
                    stats[2].add(sid)
                continue

            if '"permissionDecision"' in line and '"user_temporary"' in line:
                try:
                    msg = json.loads(line)
                except ValueError:
                    continue
                for block in (msg.get("message", {}).get("content") or []):
                    if isinstance(block, dict) and block.get("type") == "tool_result":
                        approved_ids.append(block.get("tool_use_id"))
                continue

            if "Request interrupted by user" in line and last_tool:
                interrupts[last_tool] += 1

            if "hook error" in line or "permissionDecisionReason" in line or "Blocked:" in line:
                for match in HOOK_REASON.findall(line):
                    hooks[match[:90]].add(sid)

            if line[:400].count('"type": "user"') or line[:400].count('"type":"user"'):
                if "tool_result" in line:
                    continue
                try:
                    msg = json.loads(line)
                except ValueError:
                    continue
                text = text_of(msg.get("message", {}).get("content"))
                if 0 < len(text) <= 40 and not text.startswith("<"):
                    short[text.lower()] += 1
                elif 3 < len(text) < 300 and CORRECTION.search(text) and "Stop hook" not in text:
                    corrections.append(text.replace("\n", " ")[:160])

        for tid in approved_ids:
            name, cmd = tool_names.get(tid, (None, ""))
            if name and name != "AskUserQuestion":
                perm_tools[name] += 1
                if name == "Bash":
                    perm_bash[cmd[:40]] += 1

    print(f"# Prompt audit: {len(files)} sessions in {root}\n")
    print("## Recommended option accepted (per question label)\n")
    print("| accepted | asked | sessions | label |\n|---|---|---|---|")
    rows = sorted(auq.items(), key=lambda kv: -kv[1][0])
    for label, (asked, hit, sids) in rows[:25]:
        print(f"| {hit} | {asked} | {len(sids)} | {label[:70]} |")
    print("\nTyped answers (Other) count as misses, so agreement is understated. 100% rows with 3+ asks are candidates for a silent default.\n")

    print("## Manual permission approvals (excluding AskUserQuestion)\n")
    print(", ".join(f"{n} {c}" for n, c in perm_tools.most_common(6)))
    print("\nTop Bash patterns: " + "; ".join(f"{c} {p}" for p, c in perm_bash.most_common(10)))

    print("\n## Short replies typed by the user\n")
    print(", ".join(f"{t!r} {c}" for t, c in short.most_common(15)))

    print("\n## Hook messages by sessions hit\n")
    for reason, sids in sorted(hooks.items(), key=lambda kv: -len(kv[1]))[:12]:
        print(f"- {len(sids)} sessions: {reason}")

    print("\n## Interrupts, by the tool running just before\n")
    print(", ".join(f"{t} {c}" for t, c in interrupts.most_common(8)))

    print(f"\n## Sample of {min(len(corrections), 15)} user corrections (of {len(corrections)})\n")
    step = max(1, len(corrections) // 15)
    for text in corrections[::step][:15]:
        print(f"- {text}")


if __name__ == "__main__":
    main()
