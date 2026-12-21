import { expect } from "@playwright/test";

import { HomePage } from "./home.ts";

/**
 * Page object for the `/rules` how-to-play route.
 */
export class RulesPage extends HomePage {
  public async expectRulesFooterExits(): Promise<void> {
    await expect(
      this.page.getByLabel("Back to Mr. White from rules footer"),
    ).toBeVisible();
    await expect(
      this.page.getByLabel("Start setup from rules footer"),
    ).toBeVisible();
  }
}
