import { expect, test } from "@playwright/test";

test("one bit holds after release and across a change of view", async ({ page }, info) => {
  await page.goto("/#/example/one-bit");
  const canvas = page.locator("svg.canvas");
  const light = canvas.locator("[data-light-state]");
  const key = (name: string) => canvas.locator(".part").filter({ hasText: name });
  await expect(light).toHaveAttribute("data-light-state", "unknown");
  await expect(key("Clear").locator(".part-label")).toHaveAttribute("text-anchor", "end");
  await expect(key("Set").locator(".part-label")).toHaveAttribute("text-anchor", "start");
  for (const [name, state] of [["Clear", "low"], ["Set", "high"]] as const) {
    const cap = key(name).locator(".cs-button-cap");
    if (info.project.use.hasTouch) await cap.tap();
    else await cap.click();
    await expect(canvas.locator('[data-button-state="up"]')).toHaveCount(2);
    await expect(light).toHaveAttribute("data-light-state", state);
  }
  const views = page.locator(".cs-canvas-view-switch");
  await views.getByText("3D", { exact: true }).click();
  await expect(page.locator(".scene3d-gl")).toBeVisible();
  await views.getByText("2D", { exact: true }).click();
  await expect(page.locator(".scene3d-gl")).toHaveCount(0);
  await expect(light).toHaveAttribute("data-light-state", "high");
});
