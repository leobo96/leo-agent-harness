#!/usr/bin/env node
// Prod Sentry triage for plannix-inc. Run through the Triage script key of leo-triage-errors (see leo-working-with-plannix).
// Token: ~/.claude/.sentry-triage-token (user token, sntryu_, scopes org:read project:read event:read)
// Usage: node leo-sentry-triage.mjs [--period 7d] [--all]

import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const ORG = "plannix-inc";
const EXCLUDED_PROJECT = "aws-backend";
const API = "https://sentry.io/api/0";

const args = process.argv.slice(2);
const period = args.includes("--period") ? args[args.indexOf("--period") + 1] : "7d";
const includeLogs = args.includes("--all");

const token = readFileSync(join(homedir(), ".claude/.sentry-triage-token"), "utf8")
  .split("\n")
  .find((line) => line.startsWith("SENTRY_AUTH_TOKEN="))
  ?.slice("SENTRY_AUTH_TOKEN=".length)
  .trim()
  .replace(/^["']|["']$/g, "");

if (!token) {
  console.error("No SENTRY_AUTH_TOKEN in ~/.claude/.sentry-triage-token");
  process.exit(1);
}
if (!token.startsWith("sntryu_")) {
  console.error(
    `Token starts "${token.split("_")[0]}_" — needs a USER token (sntryu_).\n` +
      "Org tokens (sntrys_) carry no read scopes. Mint at:\n" +
      "https://sentry.io/settings/account/api/auth-tokens/",
  );
  process.exit(1);
}

async function api(path) {
  const response = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} on ${path}: ${await response.text()}`);
  }
  return response.json();
}

// Step 1 — discover prod environments rather than assuming their names.
async function prodEnvironments() {
  const projects = await api(`/organizations/${ORG}/projects/`);
  const names = new Set();
  for (const project of projects) {
    if (project.slug === EXCLUDED_PROJECT) continue;
    for (const environment of project.environments ?? []) {
      if (environment.toLowerCase().includes("prod")) names.add(environment);
    }
  }
  return [...names];
}

const BUCKETS = { prod: "prod", "common-prod": "CDN", "vercel-production": "FE" };

// Step 2 — one query per env (multiple environment: clauses AND together), then union.
async function fetchIssues(environment) {
  const query = new URLSearchParams({
    query: `is:unresolved !project:${EXCLUDED_PROJECT}`,
    statsPeriod: period,
    sort: "freq",
    limit: "30",
    environment,
  });
  const issues = await api(`/organizations/${ORG}/issues/?${query}`);
  return issues
    .filter((issue) => issue.project?.slug !== EXCLUDED_PROJECT)
    .map((issue) => ({ ...issue, environment }));
}

const isDlq = (issue) =>
  /DLQ|dead-letter/i.test(`${issue.title ?? ""} ${issue.culprit ?? ""}`);

// An issue's error-vs-log nature comes from the latest event's `type`, not the issue.
// Sentry rate-limits these, and a swallowed 429 would misclassify an error as a log.
async function eventType(issue) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(`${API}/issues/${issue.id}/events/latest/`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.ok) return (await response.json()).type ?? "unknown";
    if (response.status !== 429) return "unknown";
    const retryAfter = Number(response.headers.get("retry-after")) || 2 ** attempt;
    await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000));
  }
  return "rate-limited";
}

// Bounded concurrency keeps the whole set under Sentry's per-issue rate limit.
async function mapLimited(items, limit, fn) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await fn(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

// Severity tracks user/revenue impact, never raw event count.
const severity = (issue) => {
  const users = issue.userCount ?? 0;
  const isError = issue.eventType === "error";
  if (isDlq(issue) && /stripe|billing|subscription|payment/i.test(issue.title)) return "P0";
  if (isError && users > 10) return "P0";
  if (isError && users > 0) return "P1";
  if (isDlq(issue)) return "P1";
  if (isError) return "P2";
  if (users > 0) return "P2";
  return "P3";
};

const main = async () => {
  const environments = await prodEnvironments();
  const results = await Promise.all(environments.map(fetchIssues));

  // Dedup by short-ID, but keep every env an issue appeared under.
  const merged = new Map();
  for (const issue of results.flat()) {
    const existing = merged.get(issue.shortId);
    if (existing) existing.environments.add(issue.environment);
    else merged.set(issue.shortId, { ...issue, environments: new Set([issue.environment]) });
  }

  const issues = [...merged.values()];
  const types = await mapLimited(issues, 5, eventType);
  issues.forEach((issue, index) => {
    issue.eventType = types[index];
  });

  const kept = [];
  const excluded = [];
  for (const issue of issues) {
    const keepReason =
      issue.eventType === "error"
        ? null
        : issue.eventType === "rate-limited"
          ? "⚠ type unverified (rate-limited)"
          : issue.priority === "high"
            ? "kept: Sentry priority=high"
            : isDlq(issue)
              ? "kept: DLQ arrival"
              : undefined;
    if (keepReason === undefined && !includeLogs) excluded.push(issue);
    else kept.push({ ...issue, keepReason });
  }

  const order = { P0: 0, P1: 1, P2: 2, P3: 3 };
  kept.sort((a, b) => order[severity(a)] - order[severity(b)]);

  console.log(`\n## Prod Sentry triage — last ${period}\n`);
  console.log("| Issue | Title | Bucket | P | Events | Users | Last seen | Why |");
  console.log("|---|---|---|---|---|---|---|---|");
  for (const issue of kept) {
    const buckets = [...issue.environments].map((env) => BUCKETS[env] ?? env).join("/");
    const title = (issue.title ?? "").slice(0, 60).replace(/\|/g, "\\|");
    console.log(
      `| [${issue.shortId}](${issue.permalink}) | ${title} | ${buckets} | ${severity(issue)} ` +
        `| ${issue.count} | ${issue.userCount ?? 0} | ${issue.lastSeen} | ${issue.keepReason ?? ""} |`,
    );
  }

  const tally = kept.reduce((acc, issue) => {
    const key = severity(issue);
    return acc.set(key, (acc.get(key) ?? 0) + 1);
  }, new Map());

  console.log(
    `\n**Rollup:** ${issues.length} unresolved prod issues · ` +
      ["P0", "P1", "P2", "P3"].map((p) => `${p}: ${tally.get(p) ?? 0}`).join(" · ") +
      ` · ${excluded.length} excluded as log-type (--all to include).`,
  );
};

await main();
