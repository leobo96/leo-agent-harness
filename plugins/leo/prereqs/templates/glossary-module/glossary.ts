// Serves storybook-and-i18n: one typed glossary const per module; tests import it, never retype copy.

// TODO(ask): i18n library and file format (this assumes a plain typed TS const; JSON works the same via `import`).
export const shareTypes = ["stock", "bond"] as const;
export type ShareType = (typeof shareTypes)[number];

export const portfolioGlossary = {
  cta: { continue: "Continue", cancel: "Cancel" },
  // satisfies: a new ShareType member fails the build instead of rendering blank.
  shareTypeLabels: { stock: "Stock", bond: "Bond" } satisfies Record<ShareType, string>,
} as const;
