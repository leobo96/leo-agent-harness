import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { renderEsChecklist } from "./gen-es-module/checklist";
import { deriveEsNames, type EsNames } from "./gen-es-module/es-names";
import {
  buildEsFilePlan,
  type GeneratedFile,
  subdomainRoots,
  WEALTH_ES_SRC,
} from "./gen-es-module/file-plan";
import { addWealthSubdomain } from "./gen-es-module/wealth-subdomain";

const WEALTH_EVENT = `${WEALTH_ES_SRC}/_shared/wealth-event.ts`;

export function writeEsFilePlan(
  names: EsNames,
  plan: GeneratedFile[],
  root: string,
): void {
  for (const folder of subdomainRoots(names))
    if (existsSync(join(root, folder)))
      throw new Error(
        `gen:es-module: ${folder} already exists — refusing to overwrite`,
      );

  for (const file of plan) {
    const target = join(root, file.path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, file.contents, "utf8");
  }
}

function registerSubdomain(names: EsNames, root: string): boolean {
  const path = join(root, WEALTH_EVENT);
  const { source, added } = addWealthSubdomain(
    readFileSync(path, "utf8"),
    names.agType,
  );
  if (added) writeFileSync(path, source, "utf8");
  return added;
}

/** Templates are written unformatted; Biome owns import order and spacing. */
function formatGenerated(paths: string[], root: string): void {
  try {
    execFileSync(
      "pnpm",
      ["exec", "biome", "check", "--write", "--unsafe", ...paths],
      { cwd: root, stdio: "inherit" },
    );
  } catch {
    console.warn(
      "\n⚠️  biome could not format the generated files — run `pnpm lint` yourself.",
    );
  }
}

/** The generated tests are the subdomain's own proof it works on arrival. */
function testGenerated(names: EsNames, root: string): void {
  const folders = subdomainRoots(names).map((folder) =>
    folder.replace("apps/wealth-es/", ""),
  );
  try {
    execFileSync("pnpm", ["exec", "vitest", "run", ...folders], {
      cwd: join(root, "apps/wealth-es"),
      stdio: "inherit",
    });
  } catch {
    console.warn(
      `\n⚠️  the generated tests for ${names.name} did not pass — that is a template bug, not yours.`,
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
    "usage: pnpm gen:es-module <kebab-plural-name> [--entity X] [--prefix abc] [--dry-run] [--yes]";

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
  const names = deriveEsNames({
    name,
    ...(entity != null && { entity }),
    ...(prefix != null && { prefix }),
  });

  console.log(
    `subdomain ${names.plural} · module ${names.pluralPascal} · aggregate ${names.entity} · agType ${names.agType} · id prefix ${names.code}_`,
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

  const plan = buildEsFilePlan(names);
  const root = resolve(import.meta.dirname, "..");

  if (args.includes("--dry-run")) {
    const clash = subdomainRoots(names).find((folder) =>
      existsSync(join(root, folder)),
    );
    if (clash != null)
      console.warn(`⚠️  ${clash} exists — a real run would refuse.\n`);
    for (const file of plan) console.log(`  ${file.path}`);
    console.log(
      renderEsChecklist(names, { fileCount: plan.length, addedSubdomain: true }),
    );
    return;
  }

  writeEsFilePlan(names, plan, root);
  const addedSubdomain = registerSubdomain(names, root);
  formatGenerated([...plan.map((file) => file.path), WEALTH_EVENT], root);
  testGenerated(names, root);
  console.log(
    renderEsChecklist(names, { fileCount: plan.length, addedSubdomain }),
  );
}

// Importing this file (the tests do, for writeEsFilePlan) must not run the CLI.
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
