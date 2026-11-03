import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { renderChecklist } from "./gen-module/checklist";
import { deriveNames } from "./gen-module/derive-names";
import { buildFilePlan, type GeneratedFile } from "./gen-module/file-plan";

export function writeFilePlan(plan: GeneratedFile[], root: string): void {
  const moduleRoots = new Set(
    plan
      .map((file) => file.path.match(/^(apps\/[^/]+\/src\/modules\/[^/]+)\//))
      .flatMap((match) => (match?.[1] == null ? [] : [match[1]])),
  );

  for (const moduleRoot of moduleRoots)
    if (existsSync(join(root, moduleRoot)))
      throw new Error(
        `gen:module: ${moduleRoot} already exists — refusing to overwrite`,
      );

  // The route file lands outside the module folder, so the directory guard
  // above does not cover it.
  for (const file of plan)
    if (existsSync(join(root, file.path)))
      throw new Error(
        `gen:module: ${file.path} already exists — refusing to overwrite`,
      );

  for (const file of plan) {
    const target = join(root, file.path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, file.contents, "utf8");
  }
}

/** Templates are written unformatted; Biome owns import order and spacing. */
function formatGenerated(plan: GeneratedFile[], root: string): void {
  try {
    execFileSync(
      "pnpm",
      [
        "exec",
        "biome",
        "check",
        "--write",
        "--unsafe",
        ...plan.map((file) => file.path),
      ],
      { cwd: root, stdio: "inherit" },
    );
  } catch {
    // The files are already on disk; an unformatted module is still usable,
    // and failing here would strand it behind the overwrite guard.
    console.warn(
      "\n⚠️  biome could not format the generated files — run `pnpm lint` yourself.",
    );
  }
}

/** The generated tests are the module's own proof it works on arrival. */
function testGenerated(root: string, folder: string): void {
  try {
    execFileSync(
      "pnpm",
      ["exec", "vitest", "run", `src/modules/${folder}`],
      { cwd: join(root, "apps/plannix-services"), stdio: "inherit" },
    );
  } catch {
    console.warn(
      `\n⚠️  the generated tests for ${folder} did not pass — that is a template bug, not yours.`,
    );
  }
}

function flag(args: string[], name: string): string | undefined {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? undefined : args[index + 1];
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const name = args[0];

  const usage =
    "usage: pnpm gen:module <kebab-plural-name> [--entity X] [--prefix abc] [--no-user-owned] [--routes] [--dry-run] [--yes]";

  if (args.includes("--help")) {
    console.log(usage);
    return;
  }

  if (name == null || name.startsWith("--")) {
    console.error(usage);
    process.exit(1);
  }

  const entity = flag(args, "entity");
  const prefix = flag(args, "prefix");

  const names = deriveNames({
    name,
    ...(entity != null && { entity }),
    ...(prefix != null && { prefix }),
  });

  const opts = {
    userOwned: !args.includes("--no-user-owned"),
    routes: args.includes("--routes"),
  };

  console.log(
    `module ${names.folder} · entity ${names.entity} · id prefix ${names.idPrefix}_ · table ${names.tableEnv}`,
  );

  if (!args.includes("--yes") && !args.includes("--dry-run")) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const answer = await rl.question("Generate with these names? [y/N] ");
    rl.close();

    if (answer.trim().toLowerCase() !== "y") {
      console.log("aborted");
      return;
    }
  }

  const plan = buildFilePlan(names, opts);
  const root = resolve(import.meta.dirname, "..");

  if (args.includes("--dry-run")) {
    const clash = plan.find((file) => existsSync(join(root, file.path)));
    if (clash != null)
      console.warn(`⚠️  ${clash.path} exists — a real run would refuse.\n`);

    for (const file of plan) console.log(`  ${file.path}`);
    console.log(renderChecklist(names, { ...opts, fileCount: plan.length }));
    return;
  }

  writeFilePlan(plan, root);
  formatGenerated(plan, root);
  testGenerated(root, names.folder);
  console.log(renderChecklist(names, { ...opts, fileCount: plan.length }));
}

// Importing this file (the tests do, for writeFilePlan) must not run the CLI.
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
