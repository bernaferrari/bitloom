import { expect, test } from "@playwright/test";

test("Recent projects distinguishes temporary examples and recovers the latest edit", async ({ page }) => {
  await page.goto("/#/starter");
  const more = page.getByRole("button", { name: "More", exact: true });
  const recent = page.getByRole("button", { name: "Recent projects", exact: true });
  await more.click();
  await expect(recent).toHaveAccessibleDescription(/Temporary example/);
  await recent.click();
  await expect(page.locator("#home-recent-empty-title")).toBeFocused();

  await page.goto("/#/starter");
  const name = page.getByRole("textbox", { name: "Circuit name" });
  await name.fill("Lab 3 adder");
  await name.press("Enter");
  await more.click();
  await expect(recent).toHaveAccessibleDescription(/autosave in this browser/);
  await recent.click();
  await expect(page.locator("#home-recent-title")).toBeFocused();
  await expect(page.locator("#home-recent-title")).toBeInViewport();
  await page.locator(".cs-home-recent").getByRole("button", { name: /Lab 3 adder/ }).first().click();
  await expect(name).toHaveValue("Lab 3 adder");
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your circuits" })).toBeInViewport();
  await expect(page.getByRole("button", { name: "New circuit", exact: true })).toBeInViewport();
  await expect(page.locator(".cs-home-recent").first()).toBeInViewport();
  await expect(page.locator(".cs-home-hero")).toHaveCount(0);
});
