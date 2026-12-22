import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

test("home leads into the editable round-robin arbiter", async ({ page }) => {
  await page.goto("/#/");
  const examples = page.locator("[data-processor-examples]");
  await expect(examples.getByRole("button")).toHaveCount(3);
  const scan = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  expect(scan.violations).toEqual([]);
  await examples.getByRole("button", { name: /RV32I/ }).click();
  const compact = page.viewportSize()!.width < 1100;
  if (compact) await page.locator('[data-machine-popup="duo"] > button').click();
  const lab = page.locator("[data-machine-lab]");
  await lab.getByRole("button", { name: "Hardware", exact: true }).click();
  await lab.getByRole("button", { name: "Bus arbiter", exact: true }).click();
  if (compact) await page.locator('[data-machine-popup="inside"] > button').click();
  const parts = page.locator("[data-inside-chips]");
  await expect(parts.getByText("Choose core")).toBeVisible();
  await parts.getByText("Hold grant").click();
  if (compact && !(await page.locator("[data-chip-ports]").isVisible()))
    await page.locator('[data-machine-popup="inside"] > button').click();
  await expect(page.locator("[data-chip-ports]")).toContainText("While RAM is busy");
  await expect(page.locator("svg.canvas .kind-reg")).toHaveCount(2);
});

test("phone can explore the two cores and return to the same cycle", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/starter");
  const menu = page.locator("[data-processor-menu]");
  await menu.locator("summary").click();
  await menu.getByRole("button").first().press("Escape");
  await expect(menu.getByRole("button").first()).toBeHidden();
  await menu.locator("summary").click();
  await menu.getByRole("button", { name: /RV32I/ }).click();
  const nav = page.getByRole("navigation", { name: "Focus hardware" });
  const ram = page.locator('[data-duo-face="ram"]');
  await expect(page.locator("[data-duo-face][data-overview]")).toHaveCount(5);
  const bar = await nav.boundingBox();
  await expect.poll(async () => (await ram.boundingBox())!.y).toBeGreaterThan(bar!.y + bar!.height);
  const scope = page.locator("[data-duo-scope]");
  await expect(scope).toContainText("Cycle 30");
  for (const name of ["Core A", "L1 A", "Core B", "L1 B", "RAM"]) {
    const target = nav.getByRole("button", { name: "Focus " + name });
    await target.click();
    await expect(target).toHaveAttribute("aria-pressed", "true");
    if (name === "Core B") await expect(page.locator('[data-duo-face="B"]')).toContainText("sw x5");
  }
  await nav.getByText("Fit all").click();
  await expect(page.locator('[data-duo-face="B"]')).toBeInViewport({ ratio: 0.99 });
  await expect(scope).toContainText("Cycle 30");
});
