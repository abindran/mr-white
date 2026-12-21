import { expect, type Locator } from "@playwright/test";

import { HomePage } from "./home.ts";
import { RulesPage } from "./rules.ts";

/**
 * Page object for in-app pass-and-play session flows on `/`.
 */
export class PlayPage extends HomePage {
  private mrWhiteName: string | null = null;

  private seenWord: string | null = null;

  private scoreSnapshot: string | null = null;

  private tiedNames: string[] = [];

  private async locatorVisible(locator: Locator): Promise<boolean> {
    try {
      return await locator.isVisible();
    } catch {
      return false;
    }
  }

  private async castPreferring(preferred: string | null): Promise<void> {
    if (preferred !== null) {
      const preferredButton = this.page.getByRole("button", {
        name: `Vote for ${preferred}`,
      });
      if (await this.locatorVisible(preferredButton)) {
        await preferredButton.click();
        await this.page.getByRole("button", { name: "Confirm vote" }).click();
        return;
      }
    }
    await this.page
      .getByRole("button", { name: /^Vote for /u })
      .first()
      .click();
    await this.page.getByRole("button", { name: "Confirm vote" }).click();
  }

  private async readCount(label: string): Promise<number> {
    const raw = await this.page.getByLabel(label, { exact: true }).innerText();
    return Number(raw.trim());
  }

  private async setCount(
    valueLabel: string,
    increaseLabel: string,
    decreaseLabel: string,
    target: number,
  ): Promise<void> {
    for (let guard = 0; guard < 12; guard += 1) {
      const current = await this.readCount(valueLabel);
      if (current === target) {
        return;
      }
      if (current < target) {
        await this.page.getByRole("button", { name: increaseLabel }).click();
      } else {
        await this.page.getByRole("button", { name: decreaseLabel }).click();
      }
    }
  }

  private async setRosterLength(target: number): Promise<void> {
    for (let guard = 0; guard < 12; guard += 1) {
      const nameFields = this.page.getByLabel(/^Player name /u);
      const current = await nameFields.count();
      if (current === target) {
        return;
      }
      if (current < target) {
        await this.page.getByRole("button", { name: "Add player" }).click();
      } else {
        await this.page
          .getByRole("button", { name: `Remove player ${String(current)}` })
          .click();
      }
    }
  }

  private async completeBallotsUntilElimination(
    preferred: string | null,
  ): Promise<void> {
    for (;;) {
      if (
        await this.locatorVisible(
          this.page.getByRole("heading", { name: "Eliminated" }),
        )
      ) {
        return;
      }
      if (
        await this.locatorVisible(
          this.page.getByRole("heading", { name: "Pass the device" }),
        )
      ) {
        await this.confirmHandOff();
      }
      const voteHeading = this.page.getByRole("heading", {
        name: /^(Vote|Revote)$/u,
      });
      await expect(voteHeading).toBeVisible();
      const voterLabel = this.page.getByLabel(/^Voter /u);
      const voter = (
        (await voterLabel.getAttribute("aria-label")) ?? ""
      ).replace(/^Voter /u, "");
      expect(voter.length).toBeGreaterThan(0);
      const buttons = this.page.getByRole("button", { name: /^Vote for /u });
      const count = await buttons.count();
      expect(count).toBeGreaterThan(0);
      for (let index = 0; index < count; index += 1) {
        const name = (
          (await buttons.nth(index).getAttribute("aria-label")) ?? ""
        ).replace(/^Vote for /u, "");
        expect(name).not.toBe(voter);
      }
      await this.castPreferring(preferred);
    }
  }

  public async fillSetup(data: {
    playerCount: string;
    names: string;
    civilians: string;
    undercovers: string;
    mrWhites: string;
  }): Promise<void> {
    const names = data.names.split(",").map((name) => name.trim());
    const rosterLength = Number(data.playerCount);
    await this.setRosterLength(rosterLength);
    for (let index = 0; index < rosterLength; index += 1) {
      await this.page
        .getByLabel(`Player name ${String(index + 1)}`)
        .fill(names[index] ?? "");
    }
    await this.setCount(
      "Civilian count",
      "Increase Civilian count",
      "Decrease Civilian count",
      Number(data.civilians),
    );
    await this.setCount(
      "Undercover count",
      "Increase Undercover count",
      "Decrease Undercover count",
      Number(data.undercovers),
    );
    await this.setCount(
      "Mr White count",
      "Increase Mr White count",
      "Decrease Mr White count",
      Number(data.mrWhites),
    );
  }

  public async clickStartSession(): Promise<void> {
    await this.page.getByRole("button", { name: "Start session" }).click();
  }

  public async expectRulesFooterExits(): Promise<void> {
    await new RulesPage(this.page).expectRulesFooterExits();
  }

  public async confirmHandOff(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: "Pass the device" }),
    ).toBeVisible();
    const ready = this.page.getByRole("button", { name: / is ready$/u });
    await expect(ready).toBeVisible();
    await ready.click();
  }

  public async hideSecret(): Promise<void> {
    await this.page.getByRole("button", { name: "Hide secret" }).click();
  }

  public async completeRevealPhase(): Promise<void> {
    this.mrWhiteName = null;
    this.seenWord = null;
    for (;;) {
      const handOff = this.page.getByRole("heading", {
        name: "Pass the device",
      });
      const clue = this.page.getByRole("heading", { name: /^Clue round /u });
      if (await this.locatorVisible(clue)) {
        return;
      }
      await expect(handOff).toBeVisible();
      const passLabel = this.page.getByLabel(/^Pass the device to /u);
      const passName = (
        (await passLabel.getAttribute("aria-label")) ?? ""
      ).replace(/^Pass the device to /u, "");
      await this.confirmHandOff();
      await expect(
        this.page.getByRole("heading", { name: /your secret$/u }),
      ).toBeVisible();
      await this.page.getByRole("button", { name: "Show secret" }).click();
      await expect(
        this.page.getByText("Civilian", { exact: true }),
      ).toHaveCount(0);
      await expect(
        this.page.getByText("Undercover", { exact: true }),
      ).toHaveCount(0);
      const secretLabel = this.page.getByLabel(/^Your secret is /u);
      const secret = (
        (await secretLabel.getAttribute("aria-label")) ?? ""
      ).replace(/^Your secret is /u, "");
      if (secret.localeCompare("You have no word") === 0) {
        this.mrWhiteName = passName;
      } else if (secret !== "No word" && this.seenWord === null) {
        this.seenWord = secret;
      }
      await this.hideSecret();
    }
  }

  public async advanceClueRoundToVote(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: /^Clue round /u }),
    ).toBeVisible();
    await expect(this.page.getByLabel("Speaking order")).toBeVisible();
    await expect(this.page.getByLabel(/^Current speaker /u)).toBeVisible();
    while (
      await this.locatorVisible(
        this.page.getByRole("heading", { name: /^Clue round /u }),
      )
    ) {
      await this.page.getByRole("button", { name: "Next speaker" }).click();
    }
    await expect(
      this.page.getByRole("heading", { name: "Pass the device" }),
    ).toBeVisible();
  }

  public async voteOutTrackedMrWhite(): Promise<void> {
    await this.completeBallotsUntilElimination(this.mrWhiteName);
  }

  public async voteOutTrackedCivilian(): Promise<void> {
    const names = ["Ada", "Bea", "Cal", "Deb", "Eve", "Fay"];
    const preferred =
      names.find((name) => name !== this.mrWhiteName && name !== undefined) ??
      null;
    await this.completeBallotsUntilElimination(preferred);
  }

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
        await this.locatorVisible(
          this.page.getByRole("heading", { name: "Eliminated" }),
        )
      ) {
        return;
      }
      if (
        await this.locatorVisible(
          this.page.getByRole("heading", { name: "Pass the device" }),
        )
      ) {
        await this.confirmHandOff();
      }
      const isRevote = await this.locatorVisible(
        this.page.getByRole("heading", { name: "Revote" }),
      );
      if (!isRevote) {
        await expect(
          this.page.getByRole("heading", { name: "Vote" }),
        ).toBeVisible();
      }
      const voterLabel = this.page.getByLabel(/^Voter /u);
      const voter = (
        (await voterLabel.getAttribute("aria-label")) ?? ""
      ).replace(/^Voter /u, "");
      const buttons = this.page.getByRole("button", { name: /^Vote for /u });
      const count = await buttons.count();
      const targets: string[] = [];
      for (let index = 0; index < count; index += 1) {
        const name = (
          (await buttons.nth(index).getAttribute("aria-label")) ?? ""
        ).replace(/^Vote for /u, "");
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

  public async continueAfterElimination(): Promise<void> {
    await this.page
      .getByRole("button", { name: "Continue after elimination" })
      .click();
  }

  public async expectEliminationRole(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: "Eliminated" }),
    ).toBeVisible();
    const label = this.page.getByLabel(
      / was (Civilian|Undercover|Mr\. White)$/u,
    );
    await expect(label).toBeVisible();
  }

  public async openGuessWithoutCivilianWord(): Promise<void> {
    await this.expectEliminationRole();
    const label = this.page.getByLabel(
      / was (Civilian|Undercover|Mr\. White)$/u,
    );
    const text = (await label.getAttribute("aria-label")) ?? "";
    expect(text.endsWith("Mr. White")).toBe(true);
    await this.continueAfterElimination();
    await this.confirmHandOff();
    await expect(
      this.page.getByRole("heading", { name: "Mr. White guess" }),
    ).toBeVisible();
    if (this.seenWord !== null) {
      await expect(
        this.page.getByText(this.seenWord, { exact: true }),
      ).toHaveCount(0);
    }
  }

  public async submitGuess(data: { guess: string }): Promise<void> {
    await this.page.getByLabel("Civilian word guess").fill(data.guess);
    await this.page.getByRole("button", { name: "Submit guess" }).click();
  }

  public async clickPlayAgainWithSamePlayers(): Promise<void> {
    await this.page
      .getByRole("button", { name: "Play again with same players" })
      .click();
  }

  public async clickNewSetup(): Promise<void> {
    await this.page.getByRole("button", { name: "New setup" }).click();
  }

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

  public async clickResetScoreboard(): Promise<void> {
    await this.page.getByRole("button", { name: "Reset scoreboard" }).click();
  }

  public async clickConfirmResetScoreboard(): Promise<void> {
    await this.page
      .getByRole("button", { name: "Confirm reset scoreboard" })
      .click();
  }

  public async clickCancelResetScoreboard(): Promise<void> {
    await this.page
      .getByRole("button", { name: "Cancel reset scoreboard" })
      .click();
  }

  public async reload(): Promise<void> {
    await this.page.reload();
  }

  public async rememberScoreboard(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: "Scoreboard" }),
    ).toBeVisible();
    const rememberedBody = await this.page.locator("body").innerText();
    this.scoreSnapshot = rememberedBody.trim();
    expect(this.scoreSnapshot.includes("No scores yet")).toBe(false);
  }

  public async expectScoreboardRemembered(): Promise<void> {
    await expect(
      this.page.getByRole("heading", { name: "Scoreboard" }),
    ).toBeVisible();
    expect(this.scoreSnapshot).not.toBeNull();
    const currentBody = await this.page.locator("body").innerText();
    const current = currentBody.trim();
    expect(current).toBe(this.scoreSnapshot);
  }

  public async expectHeading(data: { name: string }): Promise<void> {
    await this.heading({ name: data.name });
  }

  public async expectAlert(data: { text: string }): Promise<void> {
    await this.alertContains({ text: data.text });
  }

  public async expectText(data: { text: string }): Promise<void> {
    await this.textVisible({ text: data.text });
  }

  public async expectTextAbsent(data: { text: string }): Promise<void> {
    await this.textAbsent({ text: data.text });
  }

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
