import { expect } from "@playwright/test";

import { HomePage } from "./home.ts";

/**
 * Page object for in-app pass-and-play session flows on `/`.
 */
export class PlayPage extends HomePage {
  private mrWhiteName: string | null = null;

  private seenWord: string | null = null;

  private scoreSnapshot: string | null = null;

  private tiedNames: string[] = [];

  /**
   * Fills the Setup screen fields.
   * @param data - Setup field values as strings.
   * @returns void
   */
  public async fillSetup(data: {
    playerCount: string;
    names: string;
    civilians: string;
    undercovers: string;
    mrWhites: string;
  }): Promise<void> {
    await this.page.getByLabel("Player count").fill(data.playerCount);
    await this.page.getByLabel("Player names").fill(data.names);
    await this.page.getByLabel("Civilian count").fill(data.civilians);
    await this.page.getByLabel("Undercover count").fill(data.undercovers);
    await this.page.getByLabel("Mr White count").fill(data.mrWhites);
  }

  /**
   * Clicks Start session on the Setup screen.
   * @returns void
   */
  public async clickStartSession(): Promise<void> {
    await this.page.getByRole("button", { name: "Start session" }).click();
  }

  /**
   * Confirms the current hand-off ready button.
   * @returns void
   */
  public async confirmHandOff(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: "Pass the device" }),
    ).toBeVisible();
    const ready = this.page.getByRole("button", { name: / is ready$/u });
    await expect(ready).toBeVisible();
    await ready.click();
  }

  /**
   * Dismisses the private reveal screen.
   * @returns void
   */
  public async hideSecret(): Promise<void> {
    await this.page.getByRole("button", { name: "Hide secret" }).click();
  }

  /**
   * Walks every reveal hand-off, recording Mr. White and one seen word.
   * @returns void
   */
  public async completeRevealPhase(): Promise<void> {
    this.mrWhiteName = null;
    this.seenWord = null;
    for (;;) {
      const handOff = this.page.getByRole("heading", {
        name: "Pass the device",
      });
      const clue = this.page.getByRole("heading", { name: /^Clue round /u });
      if (await clue.isVisible().catch(() => false)) {
        return;
      }
      await expect(handOff).toBeVisible();
      const passLabel = this.page.getByLabel(/^Pass the device to /u);
      const passName =
        (await passLabel.getAttribute("aria-label"))?.replace(
          /^Pass the device to /u,
          "",
        ) ?? "";
      await this.confirmHandOff();
      await expect(
        this.page.getByRole("heading", { name: "Your secret" }),
      ).toBeVisible();
      await expect(this.page.getByText("Civilian", { exact: true })).toHaveCount(
        0,
      );
      await expect(
        this.page.getByText("Undercover", { exact: true }),
      ).toHaveCount(0);
      const secretLabel = this.page.getByLabel(/^Your secret is /u);
      const secret =
        (await secretLabel.getAttribute("aria-label"))?.replace(
          /^Your secret is /u,
          "",
        ) ?? "";
      if (secret === "You have no word") {
        this.mrWhiteName = passName;
      } else if (secret !== "No word" && this.seenWord === null) {
        this.seenWord = secret;
      }
      await this.hideSecret();
    }
  }

  /**
   * Advances the clue round until the vote hand-off appears.
   * @returns void
   */
  public async advanceClueRoundToVote(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: /^Clue round /u }),
    ).toBeVisible();
    await expect(this.page.getByLabel("Speaking order")).toBeVisible();
    await expect(this.page.getByLabel(/^Current speaker /u)).toBeVisible();
    while (
      await this.page
        .getByRole("heading", { name: /^Clue round /u })
        .isVisible()
        .catch(() => false)
    ) {
      await this.page.getByRole("button", { name: "Next speaker" }).click();
    }
    await expect(
      this.page.getByRole("heading", { name: "Pass the device" }),
    ).toBeVisible();
  }

  /**
   * Casts the current vote, preferring a target when it is legal.
   * @param preferred - Preferred target name.
   * @returns void
   */
  private async castPreferring(preferred: string | null): Promise<void> {
    if (preferred !== null) {
      const preferredButton = this.page.getByRole("button", {
        name: `Vote for ${preferred}`,
      });
      if (await preferredButton.isVisible().catch(() => false)) {
        await preferredButton.click();
        return;
      }
    }
    await this.page.getByRole("button", { name: /^Vote for /u }).first().click();
  }

  /**
   * Completes one private vote or revote for every voter until elimination.
   * @param preferred - Preferred elimination target when legal.
   * @returns void
   */
  private async completeBallotsUntilElimination(
    preferred: string | null,
  ): Promise<void> {
    for (;;) {
      if (
        await this.page
          .getByRole("heading", { name: "Eliminated" })
          .isVisible()
          .catch(() => false)
      ) {
        return;
      }
      if (
        await this.page
          .getByRole("heading", { name: "Pass the device" })
          .isVisible()
          .catch(() => false)
      ) {
        await this.confirmHandOff();
      }
      const voteHeading = this.page.getByRole("heading", {
        name: /^(Vote|Revote)$/u,
      });
      await expect(voteHeading).toBeVisible();
      const voterLabel = this.page.getByLabel(/^Voter /u);
      const voter =
        (await voterLabel.getAttribute("aria-label"))?.replace(
          /^Voter /u,
          "",
        ) ?? "";
      expect(voter.length).toBeGreaterThan(0);
      const buttons = this.page.getByRole("button", { name: /^Vote for /u });
      const count = await buttons.count();
      expect(count).toBeGreaterThan(0);
      for (let index = 0; index < count; index += 1) {
        const name =
          (await buttons.nth(index).getAttribute("aria-label"))?.replace(
            /^Vote for /u,
            "",
          ) ?? "";
        expect(name).not.toBe(voter);
      }
      await this.castPreferring(preferred);
    }
  }

  /**
   * Votes until elimination, preferring the tracked Mr. White when known.
   * @returns void
   */
  public async voteOutTrackedMrWhite(): Promise<void> {
    await this.completeBallotsUntilElimination(this.mrWhiteName);
  }

  /**
   * Votes until elimination, preferring a non–Mr. White word holder.
   * @returns void
   */
  public async voteOutTrackedCivilian(): Promise<void> {
    const names = ["Ada", "Bea", "Cal", "Deb", "Eve", "Fay"];
    const preferred =
      names.find(
        (name) => name !== this.mrWhiteName && name !== undefined,
      ) ?? null;
    await this.completeBallotsUntilElimination(preferred);
  }

  /**
   * Forces a first-round two-way tie among four players, then finishes revote.
   * @returns void
   */
  public async voteForceTieThenRevote(): Promise<void> {
    const firstRoundVotes: Record<string, string> = {
      Ada: "Bea",
      Bea: "Ada",
      Cal: "Ada",
      Deb: "Bea",
    };
    this.tiedNames = ["Ada", "Bea"];
    for (;;) {
      if (
        await this.page
          .getByRole("heading", { name: "Eliminated" })
          .isVisible()
          .catch(() => false)
      ) {
        return;
      }
      if (
        await this.page
          .getByRole("heading", { name: "Pass the device" })
          .isVisible()
          .catch(() => false)
      ) {
        await this.confirmHandOff();
      }
      const isRevote = await this.page
        .getByRole("heading", { name: "Revote" })
        .isVisible()
        .catch(() => false);
      if (!isRevote) {
        await expect(
          this.page.getByRole("heading", { name: "Vote" }),
        ).toBeVisible();
      }
      const voterLabel = this.page.getByLabel(/^Voter /u);
      const voter =
        (await voterLabel.getAttribute("aria-label"))?.replace(
          /^Voter /u,
          "",
        ) ?? "";
      const buttons = this.page.getByRole("button", { name: /^Vote for /u });
      const count = await buttons.count();
      const targets: string[] = [];
      for (let index = 0; index < count; index += 1) {
        const name =
          (await buttons.nth(index).getAttribute("aria-label"))?.replace(
            /^Vote for /u,
            "",
          ) ?? "";
        targets.push(name);
        expect(name).not.toBe(voter);
      }
      if (isRevote) {
        for (const target of targets) {
          expect(this.tiedNames.includes(target)).toBe(true);
        }
        await this.castPreferring(
          targets.find((name) => name === "Ada") ?? targets[0] ?? null,
        );
        continue;
      }
      const scripted = firstRoundVotes[voter] ?? null;
      const choice =
        scripted !== null && targets.includes(scripted)
          ? scripted
          : (targets[0] ?? null);
      await this.castPreferring(choice);
    }
  }

  /**
   * Continues after the public elimination screen.
   * @returns void
   */
  public async continueAfterElimination(): Promise<void> {
    await this.page
      .getByRole("button", { name: "Continue after elimination" })
      .click();
  }

  /**
   * Asserts elimination shows a public role label.
   * @returns void
   */
  public async expectEliminationRole(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: "Eliminated" }),
    ).toBeVisible();
    const label = this.page.getByLabel(/ was (Civilian|Undercover|Mr\. White)$/u);
    await expect(label).toBeVisible();
  }

  /**
   * Opens the Mr. White guess screen and asserts the civilian word is hidden.
   * @returns void
   */
  public async openGuessWithoutCivilianWord(): Promise<void> {
    await this.expectEliminationRole();
    const label = this.page.getByLabel(/ was (Civilian|Undercover|Mr\. White)$/u);
    const text = (await label.getAttribute("aria-label")) ?? "";
    expect(text.endsWith("Mr. White")).toBe(true);
    await this.continueAfterElimination();
    await this.confirmHandOff();
    await expect(
      this.page.getByRole("heading", { name: "Mr. White guess" }),
    ).toBeVisible();
    if (this.seenWord !== null) {
      await expect(this.page.getByText(this.seenWord, { exact: true })).toHaveCount(
        0,
      );
    }
  }

  /**
   * Submits a Mr. White civilian-word guess.
   * @param data - Guess text.
   * @returns void
   */
  public async submitGuess(data: { guess: string }): Promise<void> {
    await this.page.getByLabel("Civilian word guess").fill(data.guess);
    await this.page.getByRole("button", { name: "Submit guess" }).click();
  }

  /**
   * Clicks New setup from Summary or Scoreboard.
   * @returns void
   */
  public async clickNewSetup(): Promise<void> {
    await this.page.getByRole("button", { name: "New setup" }).click();
  }

  /**
   * Opens the scoreboard from Summary after scores have been written.
   * @returns void
   */
  public async clickSummaryScoreboard(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: "Session summary" }),
    ).toBeVisible();
    await this.page.getByRole("button", { name: "Open scoreboard" }).click();
    await expect(
      this.page.getByRole("heading", { name: "Scoreboard" }),
    ).toBeVisible();
    await expect(this.page.getByLabel("No scores yet")).toHaveCount(0);
  }

  /**
   * Starts the reset confirmation on the scoreboard.
   * @returns void
   */
  public async clickResetScoreboard(): Promise<void> {
    await this.page.getByRole("button", { name: "Reset scoreboard" }).click();
  }

  /**
   * Confirms scoreboard reset.
   * @returns void
   */
  public async clickConfirmResetScoreboard(): Promise<void> {
    await this.page
      .getByRole("button", { name: "Confirm reset scoreboard" })
      .click();
  }

  /**
   * Cancels scoreboard reset.
   * @returns void
   */
  public async clickCancelResetScoreboard(): Promise<void> {
    await this.page
      .getByRole("button", { name: "Cancel reset scoreboard" })
      .click();
  }

  /**
   * Reloads the current document.
   * @returns void
   */
  public async reload(): Promise<void> {
    await this.page.reload();
  }

  /**
   * Stores the current scoreboard body text for later comparison.
   * @returns void
   */
  public async rememberScoreboard(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: "Scoreboard" }),
    ).toBeVisible();
    this.scoreSnapshot = (await this.page.locator("body").innerText()).trim();
    expect(this.scoreSnapshot.includes("No scores yet")).toBe(false);
  }

  /**
   * Asserts the scoreboard body matches the remembered snapshot.
   * @returns void
   */
  public async expectScoreboardRemembered(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: "Scoreboard" }),
    ).toBeVisible();
    expect(this.scoreSnapshot).not.toBeNull();
    const current = (await this.page.locator("body").innerText()).trim();
    expect(current).toBe(this.scoreSnapshot);
  }

  /**
   * Asserts mid-flow heading visibility.
   * @param data - Heading accessible name.
   * @returns void
   */
  public async expectHeading(data: { name: string }): Promise<void> {
    await this.heading({ name: data.name });
  }

  /**
   * Asserts mid-flow alert text.
   * @param data - Alert substring.
   * @returns void
   */
  public async expectAlert(data: { text: string }): Promise<void> {
    await this.alertContains({ text: data.text });
  }

  /**
   * Asserts mid-flow visible text.
   * @param data - Substring.
   * @returns void
   */
  public async expectText(data: { text: string }): Promise<void> {
    await this.textVisible({ text: data.text });
  }

  /**
   * Asserts mid-flow text absence.
   * @param data - Substring that must be absent.
   * @returns void
   */
  public async expectTextAbsent(data: { text: string }): Promise<void> {
    await this.textAbsent({ text: data.text });
  }

  /**
   * Asserts summary shows a winning team, roles list, and both words.
   * @returns void
   */
  public async expectSummaryComplete(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: "Session summary" }),
    ).toBeVisible();
    await expect(this.page.getByLabel(/ won$/u)).toBeVisible();
    await expect(this.page.getByLabel("Players and roles")).toBeVisible();
    await expect(this.page.getByLabel(/^Civilian word /u)).toBeVisible();
    await expect(this.page.getByLabel(/^Undercover word /u)).toBeVisible();
  }
}
