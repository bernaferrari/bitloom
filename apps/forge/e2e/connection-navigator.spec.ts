import { openCircuitNavigator } from "./editor-controls";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import type { Project } from "../src/model/types";
import { openProjectOptions } from "./project-options";

const fixture: Project = { id: "connection-contract", name: "Understand every connection", main: "main", updatedAt: 1, circuits: {
  main: { id: "main", name: "Main", notes: [], parts: [
    { id: "a", kind: "switch", label: "Source A", x: 0, y: 0, rot: 0, props: {} },
    { id: "b", kind: "switch", label: "Source B", x: 0, y: 6, rot: 0, props: {} },
    { id: "wide", kind: "number", label: "Wide source", x: 0, y: 14, rot: 0, props: { bits: 8 } },
    { id: "light", kind: "led", label: "Light", x: 20, y: 3, rot: 0, props: {} },
    { id: "legacy", kind: "led", label: "Imported mismatch", x: 20, y: 15, rot: 0, props: {} },
  ], wires: [{ id: "imported", from: { part: "wide", pin: "o" }, to: { part: "legacy", pin: "i" }, via: [{ x: 12, y: 15 }] }] },
} };

async function activate(control: Locator) { await control.focus(); await control.press("Enter"); }
async function exported(page: Page): Promise<Project> {
  await openProjectOptions(page);
  const pending = page.waitForEvent("download");
  await activate(page.getByRole("button", { name: "Export", exact: true }));
  return JSON.parse(await readFile((await (await pending).path())!, "utf8")) as Project;
}

test("keyboard wiring explains width, replaces deliberately and preserves imported topology", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const chooser = page.waitForEvent("filechooser");
  await activate(page.getByRole("button", { name: "Open file", exact: true }));
  await (await chooser).setFiles({ name: "connections.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(fixture.name);
  await openCircuitNavigator(page);
  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  const component = dialog.getByRole("combobox", { name: "Component", exact: true });
  await component.selectOption("wide");
  await activate(dialog.getByRole("button", { name: /^Start wire at Wide source / }));
  await component.selectOption("light");
  await expect(dialog.getByRole("button", { name: /^Connect to Light / })).toBeDisabled();
  await expect(dialog.locator(".cs-navigator-width-hint")).toContainText("8");
  await expect(dialog.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await activate(dialog.getByRole("button", { name: "Cancel wire", exact: true }));

  await component.selectOption("a");
  await activate(dialog.getByRole("button", { name: /^Start wire at Source A / }));
  await component.selectOption("light");
  await activate(dialog.getByRole("button", { name: /^Connect to Light / }));
  await expect(dialog.locator(".cs-navigator-ports")).toContainText("From Source A");
  await component.selectOption("b");
  await activate(dialog.getByRole("button", { name: /^Toggle Source B/ }));
  await activate(dialog.getByRole("button", { name: /^Start wire at Source B / }));
  await component.selectOption("light");
  const replacement = dialog.getByRole("button", { name: /^Replace connection to Light / });
  await expect(replacement).toBeEnabled();
  await expect(dialog.locator(".cs-navigator-ports")).toContainText("Source A");
  const screenshot = info.outputPath("understand-replacement.png");
  await page.screenshot({ path: screenshot });
  await info.attach("understand-replacement", { path: screenshot, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(screenshot, resolve(directory, `forge-connection-navigator-${info.project.name.replace("chromium-", "")}.png`));
  await activate(replacement);
  await expect(dialog.locator(".cs-navigator-ports")).toContainText("From Source B");
  await expect(dialog.locator(".cs-navigator-ports output")).toHaveText("1");
  await activate(dialog.getByRole("button", { name: "Undo", exact: true }));
  await component.selectOption("light");
  await expect(dialog.locator(".cs-navigator-ports")).toContainText("From Source A");
  await expect(dialog.locator(".cs-navigator-ports output")).toHaveText("0");
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }));
  const document = await exported(page);
  expect(document.circuits.main!.wires.find((wire) => wire.id === "imported")).toEqual(fixture.circuits.main!.wires[0]);
  expect(document.circuits.main!.wires).toHaveLength(2);
  expect(document.circuits.main!.wires.find((wire) => wire.to.part === "light")!.from.part).toBe("a");

  await openCircuitNavigator(page);
  await activate(dialog.getByRole("button", { name: "Undo", exact: true }));
  await expect(dialog.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  const accessibility = await new AxeBuilder({ page }).include(".cs-navigator-dialog").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(accessibility.violations).toEqual([]);
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }));
  expect((await exported(page)).circuits.main!.wires).toEqual(fixture.circuits.main!.wires);
  expect(errors).toEqual([]);
});
