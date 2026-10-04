import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { dismissWelcome, openBlankProject, primaryShortcut } from "./helpers";

test("parts search explains keyboard choices and sharing delivers an editable circuit", async ({
  page,
}, testInfo) => {
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  const search = page.locator("[data-palette-search]");
  if (!(await search.isVisible())) await page.locator("[data-dock-open-parts]").click();
  await search.fill("nothing like this part");
  await expect(page.locator("[data-asset-palette]")).toContainText("0 parts found");
  await page.getByRole("button", { name: "Clear search", exact: true }).first().click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await search.fill("NOT");
  await expect(page.locator("[data-palette-focus-hint]")).toContainText("NOT · Enter to place");
  const paletteAxe = await new AxeBuilder({ page }).include("[data-asset-palette]").analyze();
  expect(
    paletteAxe.violations.filter(({ impact }) => impact === "serious" || impact === "critical"),
  ).toEqual([]);
  await search.press("Enter");
  await canvas.press("Escape");
  await page.locator("[data-open-share]").click();
  const share = page.locator("[data-share-card]");
  await expect(share).toBeVisible();
  await page.getByRole("button", { name: "Fit circuit or selection", exact: true }).click();
  await expect(share.locator("[data-share-export-png]")).toBeVisible();
  await expect(share.locator("[data-share-save-snapshot]")).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await share.locator("[data-share-save-snapshot]").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.json$/);
  const path = await download.path();
  expect(path).not.toBeNull();
  const snapshot = JSON.parse(await readFile(path!, "utf8"));
  expect(snapshot.format).toBe("circuit-studio-circuit@1");
  expect(snapshot.components).toHaveLength(3);
  expect(snapshot.wires).toHaveLength(2);
  expect(
    snapshot.wires.every((wire: { start?: unknown; end?: unknown }) => wire.start && wire.end),
  ).toBe(true);
  expect(snapshot.layers.length).toBeGreaterThan(0);
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await canvas.focus();
  await primaryShortcut(page, "a");
  await canvas.press("Delete");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await share.locator("[data-share-advanced] > summary").click();
  const chooserPromise = page.waitForEvent("filechooser");
  await share.locator("[data-share-open-snapshot]").click();
  const chooser = await chooserPromise;
  await chooser.setFiles({
    name: "inverter.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(snapshot)),
  });
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  await canvas.focus();
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await primaryShortcut(page, "Shift+z");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await share.locator("[data-share-advanced] > summary").click();
  const shareAxe = await new AxeBuilder({ page }).include("[data-share-card]").analyze();
  expect(
    shareAxe.violations.filter(({ impact }) => impact === "serious" || impact === "critical"),
  ).toEqual([]);
  await page.screenshot({
    path: testInfo.outputPath("share-editable-circuit.png"),
    fullPage: true,
  });
});

test("home teaches inversion with a keyboard-accessible live experiment", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await dismissWelcome(page);
  const toggle = page.locator("[data-home-preview-toggle]");
  const output = page.locator("[data-home-preview-output]");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(output).toHaveAttribute("data-on", "1");
  await toggle.press("Space");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(output).toHaveAttribute("data-on", "0");
  await expect(page.locator("[data-home-stage-caption]")).toHaveText(/light is off/);
  await toggle.press("Enter");
  await expect(output).toHaveAttribute("data-on", "1");

  const accessibility = await new AxeBuilder({ page }).include(".cs-home-top").analyze();
  expect(
    accessibility.violations.filter(({ impact }) => impact === "serious" || impact === "critical"),
  ).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.locator("[data-home-counter-select]").click();
  const pulse = page.locator("[data-home-counter-pulse]");
  for (let count = 1; count <= 15; count += 1) await pulse.press("Enter");
  await expect(page.locator("[data-home-counter-value]")).toHaveText("15");
  await expect(page.locator('.cs-home-bit[data-on="1"]')).toHaveCount(4);
  await pulse.press("Space");
  await expect(page.locator("[data-home-counter-value]")).toHaveText("0");
  await expect(page.locator('.cs-home-bit[data-on="1"]')).toHaveCount(0);
  await pulse.press("Enter");
  await page.locator("[data-home-counter-reset]").press("Enter");
  await expect(page.locator("[data-home-counter-value]")).toHaveText("0");
  const counterAccessibility = await new AxeBuilder({ page })
    .include("[data-home-counter]")
    .analyze();
  expect(
    counterAccessibility.violations.filter(
      ({ impact }) => impact === "serious" || impact === "critical",
    ),
  ).toEqual([]);
  for (let count = 0; count < 3; count += 1) await pulse.press("Enter");
  await expect(page.locator("[data-home-counter-value]")).toHaveText("3");
  await page.screenshot({ path: testInfo.outputPath("home-live-experiment.png"), fullPage: true });
});

test("copied circuits survive sheet changes and paste as one undoable edit", async ({ page }) => {
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await expect(studio).toHaveAttribute("data-component-count", "3");
  const originalSheet = await page.locator("[data-circuit-switch]").inputValue();
  await canvas.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "3");
  await primaryShortcut(page, "c");
  await page.getByRole("button", { name: "New circuit", exact: true }).click();
  await expect(page.locator("[data-circuit-switch]")).not.toHaveValue(originalSheet);
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await page.locator("[data-active-floor] select").selectOption("L1");
  await expect(page.locator("[data-active-floor]")).toHaveAttribute("data-active-floor", "L1");
  await canvas.focus();
  await primaryShortcut(page, "v");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  await expect(studio).toHaveAttribute("data-selection-count", "3");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await page.locator("[data-circuit-switch]").selectOption(originalSheet);
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
});

test("new project command opens a blank Studio and tool shortcuts keep their meaning", async ({
  page,
}, testInfo) => {
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await canvas.press("h");
  await expect(page.locator('[data-dock-tool="pan"]')).toHaveAttribute("aria-pressed", "true");
  await canvas.press("v");
  await expect(page.locator('[data-dock-tool="select"]')).toHaveAttribute("aria-pressed", "true");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(page.locator("[data-next-unlock]")).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("studio-starter.png"), fullPage: true });

  const previousUrl = page.url();
  await primaryShortcut(page, "k");
  const palette = page.getByRole("dialog", { name: "Command palette" });
  await palette.getByRole("combobox").fill("New project");
  await palette.getByRole("combobox").press("Enter");
  await expect(page).not.toHaveURL(previousUrl);
  await expect(page).toHaveURL(/\/project\/[^/?#]+$/);
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(page.locator(".cs-studio-shell")).toHaveAttribute("data-experience", "studio");
  const newProjectId = new URL(page.url()).pathname.split("/").at(-1)!;
  expect(newProjectId).not.toBe(new URL(previousUrl).pathname.split("/").at(-1));
  expect(
    await page.evaluate((id) => {
      const projects = JSON.parse(
        localStorage.getItem("circuit-studio.m0.projects") ?? "{}",
      ) as Record<string, { metadata?: { experience?: string } }>;
      return projects[id]?.metadata?.experience;
    }, newProjectId),
  ).toBe("studio");
  await expect(canvas).toBeVisible();
  await expect(page.locator("[data-first-run]")).toHaveCount(0);
});
