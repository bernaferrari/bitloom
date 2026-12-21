import { test, expect } from "@playwright/test";

test("a late mission lists missing chips before launch and returns after a detour", async ({
  page,
}) => {
  await page.goto("/#/machine");
  await page.getByRole("button", { name: "All chapters" }).click();
  await page.locator("summary").filter({ hasText: "Your own GPU" }).click();
  await page.getByRole("button", { name: "Draw a circle" }).click();
  const parts = page.locator("[data-prereqs]");
  await expect(parts).toContainText("Multiply 4");
  await parts.getByRole("button", { name: /Fold/ }).click();
  await expect(page).toHaveURL(/#\/machine\/fold$/);
  await expect(page.locator(".cs-game-code")).toHaveText("13.01");
  await page.locator(".cs-spec-body").getByRole("button", { name: "Draw a circle" }).click();
  await expect(page.locator(".cs-game-code")).toHaveText("13.03");
  await expect(page.locator(".cs-spec-id")).toHaveText("13.03");
  await expect(parts).toContainText("Fold");
  await page.goto("/#/machine/alu8");
  await expect(page.locator(".cs-game-code")).toHaveText("09.02");
  await expect(page.locator("[data-par-note]")).toContainText("basic logic gates");
});

test("select a board, get a single step hint and keep a perfect score", async ({ page }) => {
  await page.goto("/#/machine/play");
  const coach = page.locator("[data-coach]");
  const board = (n: number) => page.locator("[data-tracks] button").nth(n - 1);
  const press = (key: string) => page.locator('[data-handheld-key="' + key + '"]').click();
  await page.locator("[data-board-picker] summary").click();
  await board(8).click();
  await expect(coach).toContainText("Fewest moves 16");
  await page.locator("[data-code-game]").click();
  await expect(page.locator("[data-arcade-program] select")).toHaveValue("7");
  await page.locator("[data-missions]").getByRole("button", { name: "Close" }).click();
  await page.locator("[data-board-picker] summary").click();
  await board(1).click();
  await coach.getByRole("button", { name: "Hint" }).click();
  await expect(coach).toContainText("Try →");
  await press("right");
  await expect(coach).toContainText("Hint");
  await page.locator("[data-handheld-power]").click();
  await page.locator("[data-handheld-power]").click();
  await expect(page.locator("[data-charge]")).toHaveCount(1);
  await press("down");
  await expect(coach).toContainText("Perfect route");
  await expect(board(1)).toContainText("★");
  await page.reload();
  await expect(board(1)).toContainText("★");
  await page.locator("[data-board-picker] summary").click();
  await board(1).click();
  await press("right");
  await coach.getByRole("button", { name: "Restart" }).click();
  await expect(page.locator("[data-charge]")).toHaveCount(2);
});

test("the handheld previews the selected ALU and GPU mission before building", async ({ page }) => {
  await page.goto("/#/machine");
  const select = async (chapter: string, title: string) => {
    await page.getByRole("button", { name: "All chapters" }).click();
    const section = page.locator("[data-chapters] details").filter({ hasText: chapter });
    await section.locator("summary").click();
    await section.getByRole("button", { name: title }).click();
  };
  await select("Build a CPU", "The Mini-Beta ALU");
  await page.locator('[data-handheld-key="a"]').click();
  await expect(page.locator("[data-sample]")).toContainText("A=5 B=3 FN=0");
  await expect(page.locator("[data-sample]")).toContainText("Y=8");
  await select("Your own GPU", "Your GPU renders a frame");
  const lcd = page.locator("[data-shader-screen]");
  await expect(lcd).toContainText("X=0");
  await page.locator('[data-handheld-key="a"]').click();
  await page.locator('[data-handheld-key="b"]').click();
  await expect(lcd).toContainText("X=1");
  await expect(lcd).toContainText("Y=1");
  await page.getByRole("button", { name: "Open circuit" }).click();
  await expect(page.locator(".gpu-meter")).toContainText("pixels match");
  await expect(page.locator(".cs-spec-count")).toHaveCount(0);
});
