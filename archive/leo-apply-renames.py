#!/usr/bin/env python3
"""Apply archive/leo-renames.tsv to one or more paths: rename files, folders and symlinks, then rewrite references.
Usage: leo-apply-renames.py <path>... [--dry-run]   (paths: repo roots, folders or single files; .git and node_modules are skipped)"""
import os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SKIP = {".git", "node_modules", ".turbo", ".next", "pilot", "worktrees"}
TEXT_EXT = {".md", ".mdx", ".json", ".jsonc", ".yml", ".yaml", ".sh", ".py", ".ts", ".tsx", ".js", ".mjs", ".cjs", ".txt", ".toml", ".tsv"}

def load():
    rows = []
    for line in open(os.path.join(HERE, "leo-renames.tsv")):
        if line.startswith("#") or not line.strip():
            continue
        kind, old, new, mode = line.rstrip("\n").split("\t")
        rows.append((old, new, mode))
    return rows

def build_patterns(rows):
    words = sorted([r for r in rows if r[2] == "word"], key=lambda r: -len(r[0]))
    slash = sorted([r for r in rows if r[2] == "slash"], key=lambda r: -len(r[0]))
    pats = []
    if words:
        look = r"(?<![A-Za-z0-9_-])(?:%s)(?![A-Za-z0-9_-])" % "|".join(re.escape(w[0]) for w in words)
        m = {w[0]: w[1] for w in words}
        pats.append((re.compile(look), lambda x, m=m: m[x.group(0)]))
    for old, new, _ in slash:
        pats.append((re.compile(r"(?<=/)%s(?![A-Za-z0-9_-])|(?<![A-Za-z0-9_/-])%s(?=\.md)" % (re.escape(old), re.escape(old))), lambda x, n=new: n))
    return pats

def rewrite(text, pats):
    """Lines carrying the marker `renames-skip` (a migration note that lists old names) are left as they are."""
    out = []
    for line in text.splitlines(keepends=True):
        if "renames-skip" not in line:
            for rx, fn in pats:
                line = rx.sub(fn, line)
        out.append(line)
    return "".join(out)

def walk(path):
    if os.path.isfile(path) or os.path.islink(path):
        yield path, [], [path]
        return
    for dp, dns, fns in os.walk(path):
        dns[:] = [d for d in dns if d not in SKIP]
        yield dp, dns, fns

def main():
    args = [a for a in sys.argv[1:] if a != "--dry-run"]
    dry = "--dry-run" in sys.argv
    if not args:
        sys.exit(__doc__)
    rows = load(); pats = build_patterns(rows)
    names = {}
    for old, new, mode in rows:
        names[old] = new; names[old + ".md"] = new + ".md"
    changed = []
    def note(kind, a, b=""):
        changed.append((kind, a, b))
    # 1. content, symlink targets
    for root in args:
        for dp, dns, fns in walk(root):
            for entry in list(dns) + list(fns):
                p = entry if os.path.isabs(entry) or entry == root else os.path.join(dp, entry)
                if os.path.islink(p):
                    tgt = os.readlink(p); new = rewrite(tgt, pats)
                    if new != tgt:
                        note("symlink", p, new)
                        if not dry:
                            os.remove(p); os.symlink(new, p)
            for fn in fns:
                p = fn if os.path.isabs(fn) or fn == root else os.path.join(dp, fn)
                if os.path.islink(p) or os.path.splitext(p)[1] not in TEXT_EXT or os.path.basename(p) == "leo-renames.tsv":
                    continue
                try:
                    s = open(p, encoding="utf-8").read()
                except (UnicodeDecodeError, OSError):
                    continue
                t = rewrite(s, pats)
                if t != s:
                    note("text", p)
                    if not dry:
                        open(p, "w", encoding="utf-8").write(t)
    # 2. rename paths, deepest first
    for root in args:
        paths = []
        for dp, dns, fns in walk(root):
            for entry in list(dns) + list(fns):
                paths.append(entry if os.path.isabs(entry) or entry == root else os.path.join(dp, entry))
        for p in sorted(paths, key=lambda x: -x.count(os.sep)):
            base = os.path.basename(p)
            if base in names and os.path.lexists(p):
                dst = os.path.join(os.path.dirname(p), names[base])
                if os.path.lexists(dst):
                    note("CONFLICT", p, dst); continue
                note("rename", p, dst)
                if not dry:
                    inrepo = subprocess.run(["git", "-C", os.path.dirname(p) or ".", "ls-files", "--error-unmatch", base], capture_output=True).returncode == 0
                    if inrepo and not os.path.islink(p):
                        subprocess.run(["git", "-C", os.path.dirname(p) or ".", "mv", base, names[base]], check=True)
                    else:
                        os.rename(p, dst)
    for k, a, b in changed:
        print(k, a, ("-> " + b) if b else "")
    print(f"{len(changed)} change(s){' (dry run)' if dry else ''}")

main()
