import { visibleParts } from "./editor-controls";
import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

for (const theme of ["light", "dark"]) test(`repeat placement is visible, undoable and easy to leave in ${theme}`, async ({ page }, info) => {
  await page.addInitScript(theme => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:theme", theme); }, theme);
  await page.goto("/#/");
  await page.getByRole("button", { name: "New circuit", exact: true }).first().click();
  const canvas = page.locator("svg.canvas");
  await visibleParts(page).getByRole("button", { name: "AND", exact: true }).click();
  await page.getByRole("checkbox", { name: "Keep placing", exact: true }).check();
  const box = (await canvas.boundingBox())!;
  for (const fraction of [.25, .5, .75]) {
    const x = box.x + box.width * fraction, y = box.y + box.height * .5;
    if (info.project.use.hasTouch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
  }
  await expect(canvas.locator(".kind-and")).toHaveCount(3);
  await expect(page.getByRole("checkbox", { name: "Keep placing" })).toBeChecked();
  await expect(page.locator(".cs-part-inspector")).not.toBeVisible();
  await page.keyboard.press("ControlOrMeta+z");
  await expect(canvas.locator(".kind-and")).toHaveCount(2);
  await page.mouse.move(20, 20);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-repeat-placement-${theme}-${info.project.name}.png`) });
  await page.getByRole("button", { name: /Done/ }).click();
  await expect(page.locator(".cs-placement-actions")).not.toBeVisible();
  await visibleParts(page).getByRole("button", { name: "Light", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Keep placing" })).not.toBeChecked();
  if (info.project.use.hasTouch) await page.touchscreen.tap(box.x + box.width * .5, box.y + box.height * .7);
  else await page.mouse.click(box.x + box.width * .5, box.y + box.height * .7);
  await expect(canvas.locator(".kind-led")).toHaveCount(1);
  await expect(page.locator(".cs-placement-actions")).not.toBeVisible();
});
