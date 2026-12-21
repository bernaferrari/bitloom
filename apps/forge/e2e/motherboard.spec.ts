import { test, expect } from "@playwright/test";

test("look inside the handheld and pick a CPU project from the board", async ({ page }) => {
  await page.goto("/#/machine");
  await page.getByRole("button", { name: "All chapters" }).click();
  await expect(page.locator("[data-package]")).toHaveCount(13);
  await expect(page.locator("[data-legs] i")).toHaveCount(84);
  await page.locator("[data-package=cpu]").click();
  await expect(page.locator("[data-map-caption]")).toContainText("Build a CPU");
  await page.getByRole("button", { name: "The Mini-Beta ALU" }).click();
  await expect(page.locator("[data-sample]")).toBeVisible();
  await page.getByRole("button", { name: "Open circuit" }).click();
  await expect(page).toHaveURL(/#\/machine\/alu8$/);
});

test("the console assembly lab keeps the console navigation", async ({ page }) => {
  await page.goto("/#/machine");
  await page.getByRole("button", { name: /Assembly lab/ }).click();
  await expect(page.locator("[data-console-programs]")).toBeVisible();
  await expect(page.getByRole("button", { name: "Puzzle map" })).toHaveCount(0);
  await page.getByRole("button", { name: "My console" }).click();
  await expect(page).toHaveURL(/#\/machine$/);
});

test("preview the actual GPU layers, probe a pixel and come back without changing progress", async ({
  page,
}, info) => {
  await page.goto("/#/machine");
  await page.locator("[data-destination]").click();
  const layers = page.locator("[data-scene-layers]");
  const screen = page.locator("[data-shader-screen]");
  await expect(layers).toBeInViewport({ ratio: 1 });
  const bounds = (await screen.locator("svg").boundingBox())!;
  const x = (bounds.width * 8.5) / 16,
    y = (bounds.height * 8.5) / 16;
  if (info.project.use.hasTouch) await page.touchscreen.tap(bounds.x + x, bounds.y + y);
  else await page.mouse.click(bounds.x + x, bounds.y + y);
  await expect(screen).toContainText("X=8Y=8C=2");
  await layers.getByRole("button", { name: "Pyramid" }).click();
  await expect(screen).toContainText("X=8Y=8C=6");
  await layers.getByRole("button", { name: "Sun" }).click();
  await expect(screen).toContainText("X=8Y=8C=0");
  await page.getByRole("button", { name: "Current mission" }).click();
  await expect(page.locator("[data-equation]")).toHaveText("1+1=3");
  await expect(page.locator("progress")).toHaveAttribute("value", "0");
});
