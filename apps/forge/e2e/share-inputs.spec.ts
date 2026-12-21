import { expect, test } from "@playwright/test";

test("Share opens the sender's half-adder inputs in a fresh browser and keeps them on Remix", async ({ page, browser }) => {
  await page.goto("/#/starter");
  await page.locator("svg.canvas .kind-switch").filter({ hasText: "B" }).locator("[data-switch-state]").click();
  await expect(page.locator('svg.canvas [data-switch-state="on"]')).toHaveCount(2);
  await page.getByRole("button", { name: "Share", exact: true }).click();
  const field = page.locator(".cs-share-url");
  await expect(field).toHaveValue(/#\/s\//);
  const recipient = await browser.newPage();
  try {
    await recipient.goto(await field.inputValue());
    const check = async () => {
      await expect(recipient.locator('svg.canvas [data-switch-state="on"]')).toHaveCount(2);
      await expect(recipient.locator("svg.canvas .kind-led").filter({ hasText: "Carry" }).locator("[data-light-state]")).toHaveAttribute("data-light-state", "high");
    };
    await check();
    await recipient.getByRole("button", { name: "Remix", exact: true }).click();
    await expect(recipient.locator(".cs-share-banner")).toHaveCount(0);
    await check();
  } finally {
    await recipient.close();
  }
});
