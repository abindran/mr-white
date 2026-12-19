import { ShellPage } from "./shell.ts";

/**
 * Page object for the play-entry landing on `/`.
 */
export class HomePage extends ShellPage {
  /**
   * Clicks the control that starts setup.
   * @returns void
   */
  public async clickStartSetup(): Promise<void> {
    await this.page.getByRole("button", { name: "Start setup" }).click();
  }

  /**
   * Opens the scoreboard from the landing.
   * @returns void
   */
  public async clickOpenScoreboard(): Promise<void> {
    await this.page.getByRole("button", { name: "Open scoreboard" }).click();
  }
}
