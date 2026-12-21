import { selectView } from "./editor-controls";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { FIRST_PIXEL_IDS as ids } from "../src/game/firstPixel";
import type { Project } from "../src/model/types";

async function center(locator: Locator) {
  await expect(locator).toBeInViewport({ ratio: 1 });
  const bounds = await locator.boundingBox();
  expect(bounds).not.toBeNull();
  return { x: bounds!.x + bounds!.width / 2, y: bounds!.y + bounds!.height / 2 };
}

async function wire(page: Page, targetPart: string, targetPin: string, touch: boolean) {
  const from = await center(page.locator(`[data-part-of="${ids.signal}"][data-pin="o"]`));
  const to = await center(page.locator(`[data-part-of="${targetPart}"][data-pin="${targetPin}"]`));
  if (touch) {
    const session = await page.context().newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...from, id: 1 }] });
    for (let step = 1; step <= 12; step++) {
      const t = step / 12;
      await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, id: 1 }] });
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
  }
}

async function storedJourney(page: Page): Promise<Project | null> {
  return page.evaluate(() => {
    const index = JSON.parse(localStorage.getItem("forge:projects") ?? "[]") as { id: string }[];
    for (const entry of index) {
      const project = JSON.parse(localStorage.getItem(`forge:project:${entry.id}`) ?? "null") as Project | null;
      if (project?.main === "first_pixel") return project;
    }
    return null;
  });
}

async function evidence(page: Page, info: TestInfo, name: string) {
  const screenshot = info.outputPath(`${name}.png`);
  await page.screenshot({ path: screenshot });
  await info.attach(name, { path: screenshot, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(screenshot, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

async function accessibility(page: Page, info: TestInfo, name: string) {
  const result = await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  await info.attach(`${name}-accessibility`, { body: JSON.stringify(result.violations, null, 2), contentType: "application/json" });
  expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
}

test("a switch becomes a real stored screen pixel, with optional drawing instead of another gate drill", async ({ page }, info) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("forge:locale", "en");
  });
  await page.goto("/#/");
  await page.getByRole("button", { name: "Build your first pixel", exact: true }).click();
  const panel = page.getByRole("region", { name: "First pixel", exact: true });
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "light");
  await selectView(page, "Schematic");
  await expect(page.locator(".cs-view-trigger")).toHaveAccessibleName("View 2D");
  await expect(page.locator('.canvas [data-part]')).toHaveCount(2);
  await expect(page.locator(`.canvas [data-part="${ids.screen}"]`)).toHaveCount(0);
  await expect(panel.locator('.cs-first-pixel-details')).toBeHidden();
  await evidence(page, info, "first-pixel-start");
  await accessibility(page, info, "first-pixel-start");
  await wire(page, ids.light, "i", !!info.project.use.hasTouch);
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "light");
  const source = page.locator(`.canvas [data-part="${ids.signal}"] .interactive`);
  if (info.project.use.hasTouch) await source.tap();
  else await source.click();
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "extend");
  await expect(page.locator('.canvas [data-part]')).toHaveCount(2);
  await panel.getByRole("button", { name: "Continue · add a screen", exact: true }).click();
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "branch");
  await expect(page.locator('.canvas [data-part]')).toHaveCount(6);
  await expect(source.locator(".switch-text")).toHaveText("1");
  await expect(page.locator(".cs-pro-workspace-panels[data-open='true']")).toHaveCount(0);
  await wire(page, ids.screen, "c", !!info.project.use.hasTouch);
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "store");
  await expect(panel).toHaveAttribute("data-first-pixel-painted", "0");

  const write = page.locator(`.canvas [data-part="${ids.write}"] .interactive`);
  if (info.project.use.hasTouch) await write.tap();
  else await write.click();
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "complete");
  await expect(panel).toContainText("You made a pixel.");
  await expect(panel).toHaveAttribute("data-first-pixel-painted", "1");
  await expect(panel.getByRole("button", { name: "Make a picture", exact: true })).toBeInViewport({ ratio: 1 });
  await accessibility(page, info, "first-pixel-complete");
  await expect(source.locator(".switch-text")).toHaveText("1");
  await panel.getByText("Try a prediction", { exact: true }).click();
  // A mistaken prediction is a useful experiment, with the same successful circuit retained.
  await panel.getByRole("radio", { name: "The pixel turns off too", exact: true }).check();
  await panel.getByRole("button", { name: "Try it on my circuit", exact: true }).click();
  await expect(source.locator(".switch-text")).toHaveText("0");
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "complete");
  await expect(panel).toHaveAttribute("data-first-pixel-painted", "1");
  await expect(panel).toContainText("The light follows SIGNAL immediately. The stored pixel waits for WRITE. That difference is memory.");
  await evidence(page, info, "first-pixel-stored");

  // X/Y are real Number In parts. Moving the address does not write a new pixel.
  const xUp = page.locator(`.canvas [data-part="${ids.x}"] .num-up`);
  const increment = await center(xUp);
  if (info.project.use.hasTouch) await page.touchscreen.tap(increment.x, increment.y);
  else await page.mouse.click(increment.x, increment.y);
  await expect(panel).toHaveAttribute("data-first-pixel-painted", "1");
  if (info.project.use.hasTouch) {
    await source.tap();
    await write.tap();
  } else {
    await source.click();
    await write.click();
  }
  await expect(panel).toHaveAttribute("data-first-pixel-painted", "2");
  await expect.poll(async () => (await storedJourney(page))?.circuits.first_pixel?.wires.length).toBe(5);
  const saved = (await storedJourney(page))!;
  expect(saved.sandbox).toBe(true);
  expect(saved.levelId).toBeUndefined();
  expect(saved.workshop).toBeUndefined();
  expect(await page.evaluate(() => localStorage.getItem("forge:progress"))).toBeNull();

  await selectView(page, "3D");
  await expect(page.locator(".scene3d-gl canvas")).toBeVisible({ timeout: 30_000 });
  await expect(panel).toHaveAttribute("data-first-pixel-painted", "2");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d?: { pose(): { anim: boolean } } }).__forge3d?.pose().anim)).toBe(false);
  await evidence(page, info, "first-pixel-3d");
  const screen = saved.circuits[saved.main]!.parts.find((part) => part.id === ids.screen)!;
  const corners = await page.evaluate(({ x, y }) => {
    const view = (window as unknown as { __forge3d: { screenOf(x: number, y: number, height?: number): { x: number; y: number } } }).__forge3d;
    return [[x, y], [x + 16, y], [x, y + 16], [x + 16, y + 16]].map(([cx, cy]) => view.screenOf(cx!, cy!, 0.16));
  }, { x: screen.x, y: screen.y });
  const stage = await page.locator(".stage").boundingBox();
  expect(stage).not.toBeNull();
  for (const corner of corners) {
    expect(corner.x, "The entire 3D display must fit in the editable canvas").toBeGreaterThanOrEqual(stage!.x + 4);
    expect(corner.x, "The entire 3D display must fit in the editable canvas").toBeLessThanOrEqual(stage!.x + stage!.width - 4);
    expect(corner.y).toBeGreaterThanOrEqual(stage!.y + 4);
    expect(corner.y).toBeLessThanOrEqual(stage!.y + stage!.height - 4);
  }
  await panel.getByRole("button", { name: "Make a picture", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue("GPU: XOR shader");
  await expect(panel).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  // Quiet chrome does not expose a permanent clock counter. Observe the actual running engine.
  await expect.poll(() => page.evaluate(async () => {
    const source = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { engine } = await import(source);
    return engine.ticks;
  }), { timeout: 15_000 }).toBeGreaterThanOrEqual(512);
  await expect.poll(() => page.evaluate(async () => {
    const source = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(source);
    const state = editor.get();
    const display = state.project.circuits[state.project.main].parts.find((part: { kind: string }) => part.kind === "screen");
    return [...engine.nodeByKey.get(display.id).state.fb as Uint8Array].filter((pixel) => pixel !== 0).length;
  })).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d?: { pose(): { anim: boolean } } }).__forge3d?.pose().anim)).toBe(false);
  await evidence(page, info, "first-pixel-gpu");
  await selectView(page, "3D");
  await expect(page.locator(".scene3d-gl canvas")).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d?: { pose(): { anim: boolean } } }).__forge3d?.pose().anim)).toBe(false);
  await evidence(page, info, "first-pixel-gpu-3d");
  expect(errors).toEqual([]);
});
