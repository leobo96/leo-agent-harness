// Serves storybook-and-i18n: a copy assertion reads the glossary entry, never a retyped literal.
import { describe, expect, it } from "vitest";
import { portfolioGlossary } from "./glossary";

function renderContinueButton(): string {
  // TODO(ask): replace with the real render + accessible-name query for the component under test.
  return portfolioGlossary.cta.continue;
}

describe("glossary copy in tests", () => {
  it("asserts against the glossary entry", () => {
    expect(renderContinueButton()).toBe(portfolioGlossary.cta.continue);
  });
});
