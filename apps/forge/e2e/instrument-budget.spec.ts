import { expect, test } from "@playwright/test";
import { cameraAction, selectView } from "./editor-controls";

test("dense circuits reveal the selected gate and release detail at overview", async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const parts = Array.from({ length: 64 }, (_, i) => ({ id: `g${i}`, kind: "and", x: i % 8 * 9, y: Math.floor(i / 8) * 8, rot: 0, props: {} }));
  const project = { id: "dense-instrument-test", name: "Dense instruments", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], wires: [], parts } } };
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "dense.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  await page.locator('[data-part="g0"]').click();
  await selectView(page, "3D");
  await expect(page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true })).toBeEnabled({ timeout: 30000 });
  await cameraAction(page, "Fit selection");
  const machines = () => page.evaluate(() => (window as unknown as { __forge3d: { machines(): { id: string }[] } }).__forge3d.machines().map(item => item.id));
  await expect.poll(machines, { timeout: 30000 }).toContain("g0");
  expect((await machines()).length).toBeLessThanOrEqual(12);
  await cameraAction(page, "Fit circuit");
  await expect.poll(machines, { timeout: 30000 }).toHaveLength(0);
});
