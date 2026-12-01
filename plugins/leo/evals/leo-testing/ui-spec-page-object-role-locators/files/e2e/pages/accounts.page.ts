import type { Page } from "@playwright/test";

export class AccountsPage {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto("/accounts");
  }
}
