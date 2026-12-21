import { expect, test } from "@playwright/test";
import { PUZZLES } from "../src/cpu8/puzzles";
import { TRIALS } from "../src/cpu8/trials";

test("optimize independently, keep best code, and resume the last trial", async ({ page }) => {
  await page.goto("/#/machine");
  await page.evaluate(
    (ids) => {
      localStorage.setItem(
        "forge:cpu8:stars",
        JSON.stringify(Object.fromEntries(ids.map((id) => [id, 3]))),
      );
      localStorage.setItem("forge:cpu8:sum", "| keep this draft");
    },
    PUZZLES.map((p) => p.id),
  );
  await page.goto("/#/machine/programs/double-call");
  await page.locator("[data-try-trials]").click();
  const code = page.locator(".cs-cpu-editor textarea");
  const check = page.getByRole("button", { name: "Check all tests" });
  const result = page.locator(".cs-cpu-result");
  for (const [i, trial] of TRIALS.entries()) {
    await expect(code).toHaveValue(trial.starter);
    await check.click();
    await expect(result).toContainText("Correct output");
    await expect(result).not.toHaveAttribute("data-pass", "true");
    await code.fill(trial.reference);
    await check.click();
    await expect(result).toContainText("Speed trial complete");
    await expect(page.locator("[data-trial-heading]")).toContainText(i + 1 + "/3");
    if (i < TRIALS.length - 1) await result.getByRole("button").click();
  }
  await code.fill("| new experiment");
  await page.goto("/#/machine");
  await page
    .locator("[data-links]")
    .getByRole("button", { name: /Assembly lab/ })
    .click();
  await expect(code).toHaveValue("| new experiment");
  await expect(page.getByRole("heading", { name: /Sprint · Backwards/ })).toBeVisible();
  await page.getByText(/Personal best/).click();
  await expect(page.locator("[data-trial-meter] pre")).toHaveText(TRIALS[2]!.reference);
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("forge:cpu8:sum")))
    .toBe("| keep this draft");
});
