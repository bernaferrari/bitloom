import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import type { Project } from "../src/model/types";
import { openCircuitNavigator } from "./editor-controls";

const fixture: Project = { id: "causal-craft", name: "Follow a real change", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "input", kind: "switch", label: "Power", x: 0, y: 0, rot: 0, props: {} },
    { id: "gate", kind: "not", label: "Flip", x: 14, y: 0, rot: 0, props: {} },
    { id: "lamp", kind: "led", label: "Result", x: 28, y: 0, rot: 0, props: {} },
  ], wires: [
    { id: "in", from: { part: "input", pin: "o" }, to: { part: "gate", pin: "i0" } },
    { id: "out", from: { part: "gate", pin: "o" }, to: { part: "lamp", pin: "i" } },
  ] } } };

async function choose(page: Page, id: string, touch: boolean) {
  await openCircuitNavigator(page, touch);
  const navigator = page.getByRole("dialog", { name: "Circuit map", exact: true });
  await navigator.getByRole("combobox", { name: "Component", exact: true }).selectOption(id);
  await navigator.getByRole("button", { name: "Back to circuit", exact: true }).click();
}

async function observe(page: Page) {
  return page.evaluate(async () => {
    const url = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(url);
    return { input: engine.getInput("input"), output: engine.value(engine.netAt("gate", "o", "out"), 1),
      past: editor.get().past.length, project: JSON.stringify(editor.get().project) };
  });
}

test("a captured result follows its real input cause without rewinding the live circuit", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "a-real-change.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await choose(page, "gate", touch);
  await page.locator(".cs-signal-history > summary").click();
  await expect(page.getByRole("button", { name: "Explain latest change", exact: true })).toBeDisabled();
  await choose(page, "input", touch);
  const bit = page.getByRole("button", { name: / · Bit 0$/ });
  if (touch) await bit.tap(); else await bit.click();
  await expect(bit).toHaveAttribute("aria-pressed", "true");
  await choose(page, "gate", touch);
  const history = page.locator(".cs-signal-history");
  await history.locator(":scope > summary").click();
  await history.getByRole("button", { name: "Explain latest change", exact: true }).click();
  const capture = history.locator("[data-captured-evaluation]");
  await expect(capture).toHaveAttribute("data-captured-evaluation", "gate");
  await expect(capture.getByRole("group", { name: "Result", exact: true })).toContainText("1 → 0");
  const before = await observe(page);
  await capture.getByRole("button", {name: "Play steps"}).click();
  await expect(capture).toHaveAttribute("data-captured-evaluation", "input");
  await expect(capture).toHaveAttribute("data-captured-evaluation", "gate");
  await expect(capture.getByRole("button", {name: "Play steps"})).toBeVisible();
  expect(await observe(page)).toEqual(before);
  await history.getByRole("button", { name: "Follow input A", exact: true }).click();
  await expect(capture).toHaveAttribute("data-captured-evaluation", "input");
  await expect(capture.getByRole("heading", { name: "Power", exact: true })).toBeFocused();
  expect(await observe(page)).toEqual(before);
  await history.getByRole("button", { name: "Back to result", exact: true }).click();
  await expect(capture).toHaveAttribute("data-captured-evaluation", "gate");
  await expect(capture.getByRole("heading", { name: "Flip", exact: true })).toBeFocused();
  expect(await observe(page)).toEqual(before);
  await history.getByRole("button", { name: "Stop recording", exact: true }).click();
  const recording = () => page.evaluate(async () => {
    const url = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { engine } = await import(url);
    return { enabled: engine.explanation.enabled, events: engine.explanation.events.map((event: { id: number }) => event.id) };
  });
  const stopped = await recording();
  await history.getByText("Recording details", { exact: true }).click();
  expect(await recording()).toEqual(stopped);
  await history.getByText("Recording details", { exact: true }).click();
  expect(await recording()).toEqual(stopped);
  await expect(capture).toHaveAttribute("data-captured-evaluation", "gate");
  await capture.getByRole("heading", { name: "Flip", exact: true }).scrollIntoViewIfNeeded();
  const path = info.outputPath("causal-inspection.png");
  await page.screenshot({ path });
  await info.attach("causal-inspection", { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, "forge-causal-inspection-" + info.project.name.replace("chromium-", "") + ".png"));
  expect(errors).toEqual([]);
});
