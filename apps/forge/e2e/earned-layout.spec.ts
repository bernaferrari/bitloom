import { expect, test } from "@playwright/test";
import { levelById } from "../src/game/levels";
import { referenceProject } from "../src/game/typicalScores";

test("chain earned full adders and undo the layout without earning a solve", async ({ page }) => {
  const { main, circuits } = referenceProject(levelById("full")!);
  await page.addInitScript(
    (progress) => localStorage.setItem("forge:progress", JSON.stringify(progress)),
    { full: { main, circuits, solvedAt: 1, best: 9 } },
  );
  await page.goto("/#/machine/adder4");
  const start = page.locator('[data-earned-layout="adder4"]');
  const task = page.locator("[data-earned-task]");
  await start.click();
  await expect(task).toContainText("15 + 1");
  await expect(start).toHaveCount(0);
  await page.keyboard.press("Control+z");
  await expect(start).toBeVisible();
  await expect(task).toHaveCount(0);
  expect(
    await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("forge:progress")!))),
  ).toEqual(["full"]);
});
