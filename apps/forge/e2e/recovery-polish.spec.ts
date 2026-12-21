import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

test("unavailable editor explains recovery and keeps technical details secondary", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:theme", "light"); });
  await page.route("**/src/ui/Editor.tsx*", route => route.abort());
  await page.goto("/#/");
  const example = page.getByRole("button", { name: "Open Hex counter", exact: true });
  await expect(example.locator(".cs-home-card-meta")).toHaveText(/\d+ parts/);
  await example.click();
  await expect(page.getByRole("heading", { name: "This view couldn’t load" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reload app", exact: true })).toBeVisible();
  await expect(page.locator(".cs-app-recovery-card pre")).not.toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download circuit", exact: true }).click();
  expect((await download).suggestedFilename()).toMatch(/\.forge\.json$/);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-recovery-${info.project.name}.png`) });
  await page.unroute("**/src/ui/Editor.tsx*");
  await page.getByRole("button", { name: "Reload app", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toBeVisible();
});
