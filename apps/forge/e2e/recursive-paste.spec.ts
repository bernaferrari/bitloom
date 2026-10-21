import { openCircuitNavigator } from "./editor-controls";
import { openProjectOptions } from "./project-options";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import type { Part, Project } from "../src/model/types";

const part = (id: string, kind: string, x: number, props: Part["props"] = {}): Part => ({ id, kind, props, x, y: 0, rot: 0 });
function fixture(): Project {
  return { id: "recursive-paste-example", name: "Safe reuse example", main: "main", updatedAt: 1, circuits: {
    main: { id: "main", name: "Main", notes: [{ id: "note", x: 2, y: -10, text: "Explain this signal", color: "#ffeeaa" }], parts: [part("a", "switch", 0), part("u", "chip", 14, { circuit: "inverter" }), part("y", "led", 28)],
      wires: [{ id: "input", from: { part: "a", pin: "o" }, to: { part: "u", pin: "i" } }, { id: "output", from: { part: "u", pin: "o" }, to: { part: "y", pin: "i" } }] },
    inverter: { id: "inverter", name: "Inverter", notes: [], isChip: true, parts: [part("i", "switch", 0), part("not", "not", 12), part("o", "led", 24)],
      wires: [{ id: "i-not", from: { part: "i", pin: "o" }, to: { part: "not", pin: "i0" } }, { id: "not-o", from: { part: "not", pin: "o" }, to: { part: "o", pin: "i" } }] },
  } };
}
async function exported(page: Page): Promise<Project> {
  const download = page.waitForEvent("download");
  await openProjectOptions(page);
  await page.getByRole("button", { name: "Export", exact: true }).click();
  return JSON.parse(await readFile((await (await download).path())!, "utf8")) as Project;
}

test("blocks a copied chip inside itself, then pastes the unchanged copy outside with one undo", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  const source = fixture();
  await (await chooser).setFiles({ name: "reusable.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(source)) });
  await openCircuitNavigator(page);
  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  await dialog.getByRole("combobox", { name: "Component", exact: true }).selectOption("u");
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  await page.keyboard.press("ControlOrMeta+C");
  const body = page.locator('.canvas [data-part="u"] .cv-lift .forge-layout-transition-fill-120ms');
  await expect(body).toBeVisible();
  const before = await body.boundingBox();
  await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  const settled = await body.boundingBox();
  expect(settled).toEqual(before);
  const point = { x: settled!.x + settled!.width / 2, y: settled!.y + settled!.height / 2 };
  expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest("[data-part]")?.getAttribute("data-part"), point)).toBe("u");
  await page.evaluate(() => {
    const trace: unknown[] = [];
    (window as unknown as { chipClickTrace: unknown[] }).chipClickTrace = trace;
    for (const type of ["pointerdown", "gotpointercapture", "pointerup", "lostpointercapture", "click", "dblclick"]) {
      document.addEventListener(type, (event) => {
        const target = event.target as Element;
        if (!target.closest(".canvas")) return;
        const mouse = event as MouseEvent;
        trace.push({ type, target: target.tagName, part: target.closest("[data-part]")?.getAttribute("data-part"), actualPart: document.elementFromPoint(mouse.clientX, mouse.clientY)?.closest("[data-part]")?.getAttribute("data-part") });
      }, { capture: true });
    }
  });
  await page.mouse.dblclick(point.x, point.y);
  await info.attach("settled-chip-double-click", { body: JSON.stringify({ point, before, settled, events: await page.evaluate(() => (window as unknown as { chipClickTrace: unknown[] }).chipClickTrace) }, null, 2), contentType: "application/json" });
  await expect(page.locator(".crumb.current")).toHaveText("Inverter");
  await page.keyboard.press("ControlOrMeta+V");
  await expect(page.getByText("A chip cannot contain itself. Paste outside this chip.", { exact: true })).toBeVisible();
  const screenshot = info.outputPath("clipboard-recursion-guard.png");
  await page.screenshot({ path: screenshot });
  await info.attach("clipboard-recursion-guard", { path: screenshot, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(screenshot, resolve(directory, `forge-clipboard-recursion-guard-${info.project.name.replace("chromium-", "")}.png`));
  expect((await exported(page)).circuits).toEqual(source.circuits);
  await page.getByRole("button", { name: "Safe reuse example", exact: true }).click();
  await page.keyboard.press("ControlOrMeta+V");
  const pasted = await exported(page);
  expect(pasted.circuits.main!.parts).toHaveLength(4);
  expect(pasted.circuits.main!.parts.at(-1)).toMatchObject({ kind: "chip", x: 16, y: 2, props: { circuit: "inverter" } });
  expect(Object.keys(pasted.circuits)).toEqual(Object.keys(source.circuits));
  await page.keyboard.press("ControlOrMeta+Z");
  expect((await exported(page)).circuits).toEqual(source.circuits);
  // Notes use the same pointer capture path as chips and must enter their real editor.
  await page.locator('.canvas div[data-note="note"]').dblclick();
  const note = page.locator('.canvas div[data-note="note"] textarea');
  await expect(note).toBeVisible();
  await expect(note).toBeFocused();
  await note.fill("The inverter flips its input.");
  const edited = await exported(page);
  expect(edited.circuits.main!.notes[0]!.text).toBe("The inverter flips its input.");
  await page.keyboard.press("ControlOrMeta+Z");
  expect((await exported(page)).circuits).toEqual(source.circuits);
  const stage = await page.locator(".canvas").boundingBox();
  const blank = { x: stage!.x + 32, y: stage!.y + stage!.height - 120 };
  expect(await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest("[data-part],[data-note]"), blank)).toBe(false);
  await page.mouse.dblclick(blank.x, blank.y);
  await expect(page.getByRole("listbox", { name: "Parts", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox", { name: "Parts", exact: true })).toHaveCount(0);
  expect(errors).toEqual([]);
});
