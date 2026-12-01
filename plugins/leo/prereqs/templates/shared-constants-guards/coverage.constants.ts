// Serves typescript-core: one shared const array, its derived type, and its isXType guard; copy this shape per list.

// TODO(ask): replace with a real taxonomy that 2+ apps read.
export const coverageTypes = ["life", "health", "disability"] as const;

export type CoverageType = (typeof coverageTypes)[number];

export function isCoverageType(value: unknown): value is CoverageType {
  return coverageTypes.some((type) => type === value);
}

// ALL_CAPS is for numbers only.
export const MAX_COVERAGE_YEARS = 40;
