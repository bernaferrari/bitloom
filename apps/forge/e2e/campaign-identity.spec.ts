import { expect, test } from "@playwright/test";

test("Progress, the guided puzzle map and My console agree about the same save", async ({ page }) => {
  await page.addInitScript(() => {
    const progress = Object.fromEntries(["wire", "not", "and", "and3"].map((id) =>
      [id, { best: 1, solvedAt: 1, main: "main", circuits: {} }]));
    localStorage.setItem("forge:progress", JSON.stringify(progress));
    localStorage.setItem("logigood:machine:v1", JSON.stringify({ fixed: true }));
  });
  await page.goto("/#/progress");
  await expect(page.getByText("My console · 5/85")).toBeVisible();
  await expect(page.getByText("4/84 circuits + 1/1 repair")).toBeVisible();
  await page.getByRole("button", { name: /Chapter 09 · Build a CPU/ }).click();
  await expect(page).toHaveURL(/#\/map$/);
  await expect(page.locator(".cs-map-sign-text")).toHaveCount(13);
  await expect(page.locator(".cs-map-sign-text[aria-expanded=true]")).toContainText("Build a CPU");
  await expect(page.locator(".cs-map-overall")).toContainText("4/84 circuits + 1/1 repair");
  const detail = page.getByRole("dialog", { name: "Read the instruction" });
  await expect(detail).toContainText("Puzzle 09.01");
  await expect(detail.getByText("Add two numbers", { exact: true })).toHaveCount(1);
  await expect(detail.getByRole("button", { name: /^Start with/ })).toBeVisible();
  await detail.getByRole("link", { name: "Try 09.01 in My console" }).click();
  await expect(page).toHaveURL(/#\/machine\/decode$/);
  await expect(page.locator(".cs-game-code")).toHaveText("09.01");
  await expect(page.locator(".cs-game-title")).toHaveAccessibleName(/09\.01/);
  await expect(page.locator(".cs-spec")).toHaveAccessibleName(/09\.01/);
  // Inspecting the board cannot create a solve or bypass a shared course link.
  await page.goto("/#/level/decode");
  await expect(page).toHaveURL(/#\/map$/);
  await expect(detail.getByRole("status")).toContainText("Locked on the course path");
  await expect(page.locator(".cs-map-overall")).toContainText("My console · 5/85");
});
