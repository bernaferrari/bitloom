import { expect, test } from "@playwright/test";

test("draw an OR target, share all four cases and build it locally", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#/machine/test");
  const draw = page.locator("[data-draw-logic]");
  await draw.getByRole("button", { name: "Draw a target" }).click();
  await draw.locator("[data-bits] button").last().click();
  await draw.getByRole("button", { name: "Send puzzle" }).click();
  await expect(draw.getByText("Link copied")).toBeVisible();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toMatch(/#\/s\//);
  await draw.getByRole("button", { name: "Build", exact: true }).click();
  await expect(page.locator(".cs-share-goal")).toBeVisible();
  await expect(page.locator(".canvas .kind-led")).toHaveCount(1);
  await expect(page.locator(".canvas .kind-switch")).toHaveCount(2);
  await page.goto(url);
  await expect(page.locator(".cs-share-goal")).toBeVisible();
  await page.locator(".cs-share-goal-toggle").click();
  const rows = page.locator(".cs-share-goal tbody tr");
  await expect(rows).toHaveCount(4);
  await expect(rows.locator("td:last-child")).toHaveText(["0", "1", "1", "1"]);
});

test("inspect the selected calculator test in the editable circuit", async ({ page }) => {
  await page.goto("/#/machine/test");
  await page.locator("[data-missions] input[type=range]").press("End");
  await page.getByRole("button", { name: "Inspect circuit" }).click();
  await expect(page.locator('svg.canvas [data-switch-state="on"]')).toHaveCount(2);
  await expect(page.locator('svg.canvas [data-light-state="high"]')).toHaveCount(2);
  await expect(page.locator("[data-output-trace]")).toBeVisible();
});
