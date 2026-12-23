import { expect, test, type Page } from "@playwright/test";

type Flight = {
  pose(): { anim: boolean; ortho: boolean };
  editor: { get(): { viewLeaving: string | null; view3dReady: boolean } };
};

const button = (page: Page, label: string) => page.locator(".cs-canvas-view-switch").getByText(label, { exact: true });
const board = (page: Page) => page.evaluate(() => {
  const scene = (window as unknown as { __forge3d?: Flight }).__forge3d;
  if (!scene) return null;
  const { view3dReady, viewLeaving } = scene.editor.get();
  return { ...scene.pose(), ready: view3dReady, leaving: viewLeaving };
});

test("switching projections can reverse and returns to the same schematic", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#/catch");
  const chip = page.locator('svg.canvas [data-part="main"].kind-chip');
  await expect(chip).toBeVisible();
  await expect.poll(async () => (await chip.boundingBox())?.width ?? 0).toBeGreaterThan(20);
  const before = await chip.boundingBox();
  await button(page, "3D").click();
  await expect.poll(() => board(page), { timeout: 20000 }).toMatchObject({ anim: false, ready: true });
  // Dispatch both clicks in one task, even on slower software renderers.
  await page.locator(".cs-canvas-view-switch").evaluate((bar) => {
    const buttons = bar.querySelectorAll("button");
    buttons[0]!.click();
    buttons[2]!.click();
  });
  await expect.poll(() => board(page)).toMatchObject({ ready: true, leaving: null, anim: false });
  await expect(button(page, "3D")).toHaveAttribute("aria-pressed", "true");
  await button(page, "2.5D").click();
  await expect.poll(() => board(page)).toMatchObject({ anim: false, ortho: true });
  await button(page, "2D").click();
  await expect(page.locator(".scene3d")).toHaveCount(0);
  await expect.poll(() => chip.boundingBox()).toEqual(before);
});

test("reduced motion skips the flight and hands back the schematic immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#/catch");
  await button(page, "3D").click();
  await expect.poll(() => board(page), { timeout: 20000 }).toMatchObject({ anim: false, ready: true });
  expect(await page.locator(".cs-canvas-view-switch").evaluate((el) => getComputedStyle(el, "::before").transitionDuration)).toBe("0s");
  await button(page, "2D").click();
  await expect(page.locator(".scene3d")).toHaveCount(0);
  await expect(page.locator("svg.canvas")).toBeVisible();
});
