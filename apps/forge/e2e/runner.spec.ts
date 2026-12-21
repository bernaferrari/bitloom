import { test, expect } from "@playwright/test";

test("a solved heart becomes the playable character and survives a restart", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/#/machine/art");
  await expect(page.locator("[data-play-picture]")).toHaveCount(0);
  await page.locator("[data-art-ops] button").first().click();
  await page.locator("[data-play-picture]").click();
  const sprite = page.locator("[data-pixel-bot] [data-runner-sprite]");
  await expect(sprite).toBeInViewport({ ratio: 1 });
  const pixels = await sprite.getAttribute("data-runner-sprite");
  expect(pixels).toBe(
    "0066ffff7e3c1800"
      .split("")
      .map((c) => parseInt(c, 16).toString(2).padStart(4, "0"))
      .join(""),
  );
  const bot = page.locator("[data-pixel-bot]");
  const origin = await bot.getAttribute("transform");
  await page.locator("[data-handheld-key=right]").click();
  await expect(bot).not.toHaveAttribute("transform", origin!);
  await page.reload();
  await expect(sprite).toHaveAttribute("data-runner-sprite", pixels!);
  await page.locator("[data-characters] summary").click();
  await page.locator("[data-characters] button[aria-pressed]").first().click();
  await expect(sprite).toHaveCount(0);
  await page.reload();
  await expect(bot).toBeVisible();
  await expect(sprite).toHaveCount(0);
  await page.locator("[data-characters] summary").click();
  await page.locator("[data-draw-character]").click();
  await expect(page.locator("[data-maker]")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Draw a character" })).toBeVisible();
  await expect(page.locator("[data-maker] > p")).toContainText("Pixel Run");
  await page.locator("[data-depth] button").first().click();
  await page.locator("[data-maker] [data-go]").click();
  const hint = page.locator("[data-art-actions] button").last();
  await hint.click();
  const op = (await hint.innerText()).split("→")[1]!.trim();
  await page.locator("[data-art-ops]").getByText(op, { exact: true }).click();
  await page.locator("[data-play-picture]").click();
  await expect(sprite).toBeInViewport({ ratio: 1 });
  await expect(sprite).not.toHaveAttribute("data-runner-sprite", pixels!);
});

test("select a pixel to see the same gate operating on its peers", async ({ page }) => {
  await page.goto("/#/machine/art");
  await page.getByText("Find a mismatch").click();
  const pairs = page.locator("[data-art-pairs]");
  await expect(pairs.locator("button[aria-pressed=true]")).toHaveAccessibleName("0 OR 1 = 1");
  await expect(page.locator("[data-picture=a] rect[stroke='#fff']")).toHaveCount(4);
  await pairs.getByRole("button", { name: "1 OR 1 = 1" }).click();
  await expect(page.locator("[data-picture=b] rect[stroke='#fff']")).toHaveCount(32);
  await pairs.getByRole("button", { name: "0 OR 1 = 1" }).click();
  await page.locator("[data-art-ops] button").first().click();
  await expect(pairs.locator("button[aria-pressed=true]")).toHaveAccessibleName("0 AND 1 = 0");
  await pairs.getByRole("button", { name: "Close" }).click();
  await expect(pairs).toHaveCount(0);
});
