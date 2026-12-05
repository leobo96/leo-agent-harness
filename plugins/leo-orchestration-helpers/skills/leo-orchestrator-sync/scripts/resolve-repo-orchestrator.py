import json, pathlib, subprocess, sys

def load(p):
    try:
        return json.loads(pathlib.Path(p).read_text())
    except (OSError, ValueError):
        return {}

def main():
    top = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True)
    if top.returncode != 0:
        return 3
    root = pathlib.Path(top.stdout.strip())
    settings = load(root / ".claude/settings.json")
    agent = settings.get("agent")
    if not agent or agent == "leo-orchestrator":
        return 3
    if ":" not in agent:
        path = root / ".claude/agents" / f"{agent}.md"
        if not path.is_file():
            return 3
        print(f"{path}\n\n{root.name}")
        return 0
    plugin, name = agent.split(":", 1)
    mk_name = None
    for key in settings.get("enabledPlugins", {}):
        if key.startswith(plugin + "@"):
            mk_name = key.split("@", 1)[1]
    src = settings.get("extraKnownMarketplaces", {}).get(mk_name or "", {}).get("source", {})
    if src.get("source") != "directory":
        return 3
    mk_root = (root / src["path"]).resolve()
    for entry in load(mk_root / ".claude-plugin/marketplace.json").get("plugins", []):
        if entry.get("name") != plugin:
            continue
        plugin_root = (mk_root / entry["source"]).resolve()
        for rel in load(plugin_root / ".claude-plugin/plugin.json").get("agents", []):
            if pathlib.Path(rel).stem == name:
                print(f"{(plugin_root / rel).resolve()}\n{plugin}:\n{root.name}")
                return 0
    return 3

sys.exit(main())
