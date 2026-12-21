import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator } from "@playwright/test";

test("blank workbench offers an accessible first part and an optional reversible working circuit", async ({ page }, info) => {
  const activate = (target: Locator) => info.project.use.hasTouch ? target.tap() : target.click();
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await activate(page.getByRole("button", { name: "New circuit", exact: true }));
  const welcome = page.getByRole("region", { name: "Start with one part", exact: true });
  const add = welcome.getByRole("button", { name: "Add part", exact: true });
  await expect(welcome).toBeVisible();
  await expect(add).toHaveAttribute("aria-keyshortcuts", "/");
  expect((await add.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const starter = welcome.getByRole("button", { name: "Try an AND circuit", exact: true });
  expect((await starter.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(welcome).toContainText("One Undo returns to blank");
  const accessibility = await new AxeBuilder({ page }).include(".cs-workbench-welcome").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(accessibility.violations).toEqual([]);
  const path = info.outputPath("workbench-first-action.png");
  await page.screenshot({ path });
  await info.attach("workbench-first-action", { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-workbench-first-action-${info.project.name.replace("chromium-", "")}.png`));

  await activate(add);
  const picker = page.getByRole("combobox", { name: "Add a part…", exact: true });
  await expect(picker).toBeFocused();
  await picker.press("Escape");
  await expect(add).toBeFocused();
  await activate(add);
  await picker.fill("switch");
  await picker.press("Enter");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await expect(welcome).toHaveCount(0);
  await activate(page.getByRole("button", { name: "Undo", exact: true }));
  await expect(welcome).toBeVisible();

  await activate(starter);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(4);
  await activate(page.getByRole("button", { name: "Undo", exact: true }));
  await expect(welcome).toBeVisible();
  await expect(page.locator(".canvas [data-part]")).toHaveCount(0);
  await page.keyboard.press("/");
  await expect(picker).toBeFocused();
  await picker.press("Escape");
});
