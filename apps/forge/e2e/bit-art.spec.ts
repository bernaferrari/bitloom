import { test, expect } from "@playwright/test";

test("compare a pixel, collect the heart, and resume a later picture", async ({ page }) => {
  await page.goto("/#/machine/play");
  await page.locator("[data-more-games] summary").click();
  await page.locator("[data-art-link]").click();
  const studio = page.locator("[data-studio]");
  await expect(studio).toHaveAttribute("data-won", "false");
  await studio.getByText("Find a mismatch").click();
  await expect(studio.locator("[data-picture] b")).toHaveCount(4);
  await expect(studio.locator("[data-probe-line]")).toContainText("0 OR 1 = 1");
  await studio.locator("[data-art-ops] button").first().click();
  await expect(studio.locator("[data-probe-line]")).toContainText("0 AND 1 = 0");
  await expect(studio).toHaveAttribute("data-won", "true");
  await studio.locator("[data-go]").click();
  await page.reload();
  await expect(studio.locator("[data-art-top] small")).toContainText("2 / 12");
  await expect(studio.locator("[data-art-gallery] svg")).toHaveCount(1);
  await studio.locator("[data-art-collection] summary").click();
  await studio.locator("[data-art-gallery] button").last().click();
  await expect(studio.locator("[data-sockets] button")).toHaveCount(4);
  await studio.locator("[data-sockets] button").last().click();
  await studio.locator("[data-art-ops] button").nth(2).click();
  await studio.getByText("Rewind").click();
  await expect(studio.locator("[data-sockets] button").last()).toContainText("AND");
});

test("finish all twelve pictures from hints and retain the collection", async ({ page }) => {
  test.setTimeout(75000);
  await page.goto("/#/machine/art");
  const studio = page.locator("[data-studio]");
  for (let i = 0; i < 12; i++) {
    await expect(studio.locator("[data-art-top] small")).toContainText(i + 1 + " / 12");
    for (let j = 0; j < 4 && (await studio.getAttribute("data-won")) === "false"; j++) {
      const hint = studio.locator("[data-art-actions] button").last();
      await hint.click();
      await expect(hint).toContainText("→");
      const name = (await hint.innerText()).split("→")[1]!.trim();
      await studio.locator("[data-art-ops]").getByText(name, { exact: true }).click();
    }
    await expect(studio).toHaveAttribute("data-won", "true");
    if (i !== 11) await studio.locator("[data-go]").click();
  }
  await page.reload();
  await expect(studio.locator("[data-art-gallery] svg")).toHaveCount(12);
  await expect(studio.locator("[data-match]")).toContainText("Collection complete");
});

test("keep the gate choices still when tracing a square, asking for help and solving", async ({
  page,
}, info) => {
  if (info.project.use.hasTouch) await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/#/machine/art");
  const ops = page.locator("[data-art-ops]");
  const gallery = page.locator("[data-art-gallery]");
  await expect(gallery).toBeHidden();
  await expect(ops).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => document.fonts.ready);
  const location = await ops.boundingBox();
  const check = async () => {
    expect(await ops.boundingBox()).toEqual(location);
    await expect(page.locator("[data-art-actions]")).toBeInViewport({ ratio: 1 });
  };
  await page.locator("[data-picture=a]").click();
  await expect(page.locator("[data-art-pairs]")).toBeVisible();
  await check();
  await page.getByRole("button", { name: "Hint", exact: true }).click();
  await check();
  await ops.locator("button").first().click();
  await expect(page.locator("[data-won=true]")).toBeVisible();
  await check();
});
