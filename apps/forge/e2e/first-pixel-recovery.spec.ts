import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { FIRST_PIXEL_IDS as ids, addFirstPixelDisplay, buildFirstPixelProject } from "../src/game/firstPixel";
import { firstPixelText } from "../src/game/firstPixelCopy";
import { navigatorText } from "../src/ui/circuitNavigatorCopy";

for (const locale of ["fr", "zh-CN"] as const) {
  test(`first pixel recovers from a broken address in ${locale} without losing an earned discovery`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript((language) => {
      localStorage.clear();
      localStorage.setItem("forge:locale", language);
    }, locale);
    const text = (key: Parameters<typeof firstPixelText>[1], vars?: Record<string, string | number>) => firstPixelText(locale, key, vars);
    const nav = (key: Parameters<typeof navigatorText>[1], vars?: Record<string, string | number>) => navigatorText(locale, key, vars);
    await page.goto("/");
    const entry = page.getByRole("button", { name: text("build"), exact: true });
    await expect(entry).toContainText(text("entryBlurb"));
    await entry.click();
    const panel = page.getByRole("region", { name: text("region"), exact: true });
    await expect(panel).toHaveAttribute("data-first-pixel-stage", "light");
    await expect(panel.getByRole("heading")).toHaveText(text("lightTitle"));
    await expect(page.locator(".scene3d-gl canvas")).toHaveCount(0);
    await panel.getByRole("button", { name: text("keyboard"), exact: true }).click();
    const dialog = page.getByRole("dialog", { name: nav("title"), exact: true });
    const components = dialog.getByRole("combobox", { name: nav("component"), exact: true });
    const choose = async (part: string) => components.selectOption(part);
    const start = async (part: string, name: string) => {
      await choose(part);
      await dialog.getByRole("button", { name: nav("startAt", { part: name, pin: "o" }), exact: true }).click();
    };
    await choose(ids.signal);
    await dialog.getByRole("button", { name: `${nav("toggle")} SIGNAL · 0`, exact: true }).click();
    await start(ids.signal, "SIGNAL");
    await choose(ids.light);
    await dialog.getByRole("button", { name: nav("connectTo", { part: "LIGHT", pin: "i" }), exact: true }).click();
    await dialog.getByRole("button", { name: nav("back"), exact: true }).click();
    await expect(panel).toHaveAttribute("data-first-pixel-stage", "extend");
    await panel.getByRole("button", { name: text("continueScreen"), exact: true }).click();
    await panel.getByRole("button", { name: text("keyboard"), exact: true }).click();
    await start(ids.signal, "SIGNAL");
    await choose(ids.screen);
    await dialog.getByRole("button", { name: nav("connectTo", { part: "PIXELS", pin: "C" }), exact: true }).click();
    await dialog.getByRole("button", { name: nav("disconnectLabel", { part: "PIXELS", pin: "Y" }), exact: true }).click();
    await dialog.getByRole("button", { name: nav("back"), exact: true }).click();
    await expect(panel).toHaveAttribute("data-first-pixel-stage", "store");
    await expect(panel.getByRole("status")).toHaveText(text("repairAddress", { pin: "Y", bits: 2 }));
    const inspect = panel.getByRole("button", { name: text("inspect", { name: "PIXELS" }), exact: true });
    await expect(inspect).toBeInViewport({ ratio: 1 });
    await inspect.click();
    await expect(components).toHaveValue(ids.screen);
    if (!info.project.use.hasTouch) await expect(components).toBeFocused();
    await start(ids.y, "Y");
    await choose(ids.screen);
    await dialog.getByRole("button", { name: nav("connectTo", { part: "PIXELS", pin: "Y" }), exact: true }).click();
    await choose(ids.write);
    await dialog.getByRole("button", { name: `${nav("pulse")} WRITE · 0`, exact: true }).click();
    await dialog.getByRole("button", { name: nav("back"), exact: true }).click();
    await expect(panel).toHaveAttribute("data-first-pixel-stage", "complete");
    await expect(panel.getByRole("button", { name: text("keyboard"), exact: true })).toBeFocused();
    await expect(panel).toHaveAttribute("data-first-pixel-painted", "1");
    await expect(panel.getByRole("heading")).toHaveText(text("complete"));
    // The learner may experiment freely after success; the guide names the next repair.
    await panel.getByRole("button", { name: text("keyboard"), exact: true }).click();
    await choose(ids.screen);
    await dialog.getByRole("button", { name: nav("disconnectLabel", { part: "PIXELS", pin: "X" }), exact: true }).click();
    await dialog.getByRole("button", { name: nav("back"), exact: true }).click();
    await expect(panel.getByRole("heading")).toHaveText(text("complete"));
    await expect(panel.getByRole("status")).toHaveText(text("repairAddress", { pin: "X", bits: 2 }));
    await expect(panel.getByRole("img")).toHaveAccessibleName(text("oneStored", { n: 1 }));
    expect(await page.evaluate(() => localStorage.getItem("forge:first-pixel-complete"))).toBe("yes");
    const accessibility = await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(accessibility.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
    const screenshot = info.outputPath(`first-pixel-recovery-${locale}.png`);
    await page.screenshot({ path: screenshot });
    await info.attach(`first-pixel-recovery-${locale}`, { path: screenshot, contentType: "image/png" });
    const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
    await mkdir(directory, { recursive: true });
    await copyFile(screenshot, resolve(directory, `forge-first-pixel-recovery-${locale}-${info.project.name.replace("chromium-", "")}.png`));
    expect(errors).toEqual([]);
  });
}

test("the real 32×32 framebuffer preview includes its last pixel and fits its panel", async ({ page }, info) => {
  const project = buildFirstPixelProject();
  const circuit = addFirstPixelDisplay(project.circuits[project.main]!);
  project.circuits[project.main] = circuit;
  for (const part of circuit.parts) {
    if (part.id === ids.screen) part.props.res = 5;
    if (part.id === ids.x || part.id === ids.y) part.props.bits = 5;
  }
  circuit.wires.push(
    { id: "example-light", from: { part: ids.signal, pin: "o" }, to: { part: ids.light, pin: "i" } },
    { id: "example-colour", from: { part: ids.signal, pin: "o" }, to: { part: ids.screen, pin: "c" } },
  );
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "large-pixel.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  const panel = page.getByRole("region", { name: "First pixel", exact: true });
  await panel.getByRole("button", { name: "Connect ports", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  const components = dialog.getByRole("combobox", { name: "Component", exact: true });
  await components.selectOption(ids.signal);
  await dialog.getByRole("button", { name: "Toggle SIGNAL · 0", exact: true }).click();
  for (const id of [ids.x, ids.y]) {
    await components.selectOption(id);
    await dialog.getByRole("spinbutton", { name: "Input value", exact: true }).fill("31");
  }
  await components.selectOption(ids.write);
  await dialog.getByRole("button", { name: "Pulse WRITE · 0", exact: true }).click();
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "complete");
  const memory = panel.getByRole("img", { name: "1 pixel stored", exact: true });
  const pixels = memory.locator("span");
  await expect(pixels).toHaveCount(1024);
  await expect(pixels.last()).toHaveAttribute("data-lit", "true");
  await expect(memory.locator('[data-lit="true"]')).toHaveCount(1);
  expect(await memory.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    return [...element.children].every((child) => {
      const pixel = child.getBoundingClientRect();
      return pixel.width > 0 && pixel.height > 0 && pixel.x >= bounds.x && pixel.y >= bounds.y && pixel.right <= bounds.right && pixel.bottom <= bounds.bottom;
    });
  })).toBe(true);
  const screenshot = info.outputPath("first-pixel-32x32.png");
  await page.screenshot({ path: screenshot });
  await info.attach("first-pixel-32x32", { path: screenshot, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(screenshot, resolve(directory, `forge-first-pixel-32x32-${info.project.name.replace("chromium-", "")}.png`));
});
