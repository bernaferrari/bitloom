import { readFile, copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("a logical NAND explicitly maps to a physical board and exports its package identity", async ({ page }, info) => {
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  await page.evaluate(async () => {
    const resource = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, loadProject } = await import(resource);
    loadProject({ id: "package-browser", name: "NAND package", main: "main", updatedAt: 0, circuits: {
      main: { id: "main", name: "Main", notes: [], wires: [], parts: [{ id: "nand", kind: "nand", props: {}, rot: 0, x: 0, y: 0 }] },
    } }, { fit: false });
    editor.set({ selection: ["nand"], sound: false, running: false });
  });
  const panel = page.locator(".cs-package-panel:visible");
  await panel.getByText("Make it physical", { exact: true }).click();
  await panel.getByRole("button", { name: "Preview package mapping", exact: true }).click();
  await expect(panel.getByText("SN74HC00N · PDIP-14", { exact: true })).toBeVisible();
  await expect(panel.getByRole("img", { name: "NAND package board with actual pads and copper routes" })).toBeVisible();
  await panel.getByRole("button", { name: "Bottom copper", exact: true }).click();
  await expect(panel.getByRole("button", { name: "Bottom copper", exact: true })).toHaveAttribute("aria-pressed", "true");
  const downloadEvent = page.waitForEvent("download");
  await panel.getByRole("button", { name: "Download KiCad ZIP", exact: true }).click();
  const download = await downloadEvent; const path = info.outputPath(download.suggestedFilename()); await download.saveAs(path);
  const bytes = await readFile(path); expect(bytes.readUInt32LE(0)).toBe(0x04034b50);
  const files = new Map<string, string>(); let cursor = 0;
  while (bytes.readUInt32LE(cursor) === 0x04034b50) {
    const size = bytes.readUInt32LE(cursor + 18), nameLength = bytes.readUInt16LE(cursor + 26), extra = bytes.readUInt16LE(cursor + 28);
    const name = bytes.subarray(cursor + 30, cursor + 30 + nameLength).toString("utf8");
    const start = cursor + 30 + nameLength + extra; files.set(name, bytes.subarray(start, start + size).toString("utf8")); cursor = start + size;
  }
  expect(files.size).toBe(4);
  const mapping = JSON.parse(files.get("logical-package-mapping.json")!);
  expect(mapping.bindings.map((binding: { portId: string; packagePin: string }) => [binding.portId, binding.packagePin])).toEqual([["i0", "1"], ["i1", "2"], ["o", "3"]]);
  expect(mapping.supply).toEqual({ volts: 3.3, positivePin: "14", groundPin: "7" });
  const inspection = await new AxeBuilder({ page }).include(".cs-package-panel").analyze(); expect(inspection.violations).toEqual([]);
  await panel.getByRole("button", { name: "View physical board", exact: true }).click();
  await expect(page.locator(".cs-physical-board canvas")).toBeVisible();
  await page.getByRole("button", { name: "Separate layers", exact: true }).click();
  await expect(page.getByRole("button", { name: "Separate layers", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Top view", exact: true }).click();
  const screenshot = info.outputPath("physical-nand.png"); await page.screenshot({ path: screenshot });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await copyFile(screenshot, resolve(directory, `forge-nand-package-${info.project.name.replace("chromium-", "")}.png`));
  await info.attach("Physical NAND package", { path: screenshot, contentType: "image/png" });
  expect(errors).toEqual([]);
});
