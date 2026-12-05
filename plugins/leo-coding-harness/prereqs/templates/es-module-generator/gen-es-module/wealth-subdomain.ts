const UNION = /(export type WealthSubdomain =)([^;]*);/;

/** Adds agType to the WealthSubdomain union; the events' aggregateType fails tsc without it. */
export function addWealthSubdomain(
  source: string,
  agType: string,
): { source: string; added: boolean } {
  const match = UNION.exec(source);
  if (match == null) {
    throw new Error("gen:es-module: WealthSubdomain union not found");
  }
  const members = match[2] ?? "";
  if (members.includes(`"${agType}"`)) return { source, added: false };
  return {
    source: source.replace(UNION, `$1${members}\n  | "${agType}";`),
    added: true,
  };
}
