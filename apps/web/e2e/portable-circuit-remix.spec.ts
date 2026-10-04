import { readFile } from "node:fs/promises";
import { expect, test, type Page, type Locator } from "@playwright/test";
import { openBlankProject, primaryShortcut } from "./helpers";

function sheet(refCircuitId?: string) {
  return {
    components: [
      { id: "input", typeId: "C-INPUT", x: 200, y: 180, label: "A" },
      {
        id: "chip",
        typeId: refCircuitId ? "C-SUBCIRCUIT" : "C-NOT",
        x: 360,
        y: 180,
        ...(refCircuitId ? { refCircuitId } : {}),
      },
      { id: "output", typeId: "C-OUTPUT", x: 560, y: 180, label: "Y" },
    ],
    wires: [
      {
        id: "left",
        points: [228, 194, 360, 194],
        start: { componentId: "input", pinId: "y", role: "source" },
        end: { componentId: "chip", pinId: "a", role: "target" },
      },
      {
        id: "right",
        points: [400, 194, 560, 194],
        start: { componentId: "chip", pinId: "y", role: "source" },
        end: { componentId: "output", pinId: "a", role: "target" },
      },
    ],
  };
}

async function openFile(page: Page, data: string) {
  await page.locator("[data-open-share]").click();
  const share = page.locator("[data-share-card]");
  await expect(share).toBeVisible();
  await share.locator("[data-share-advanced] > summary").click();
  const choosing = page.waitForEvent("filechooser");
  await share.locator("[data-share-open-snapshot]").click();
  await (
    await choosing
  ).setFiles({
    name: "nested-inverter.json",
    mimeType: "application/json",
    buffer: Buffer.from(data),
  });
}

async function command(page: Page, query: string, name: string) {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const search = dialog.getByRole("combobox", { name: "Search commands" });
  await search.fill(query);
  await expect(dialog.getByRole("option", { name, exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await search.press("Enter");
  await expect(dialog).toBeHidden();
}

async function outputValue(studio: Locator) {
  const values = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as Array<{
    typeId: string;
    value: string;
  }>;
  return values.find((entry) => entry.typeId === "C-OUTPUT")?.value;
}

test("shares nested chips as a self-contained editable file and runs a recipient remix after reload", async ({
  page,
}) => {
  const source = await openBlankProject(page);
  await openFile(
    page,
    JSON.stringify({
      format: "circuit-studio-circuit@1",
      ...sheet("wrapper"),
      modules: [
        { circuitId: "leaf", name: "Inverter", ...sheet() },
        { circuitId: "wrapper", name: "Nested inverter", ...sheet("leaf") },
      ],
    }),
  );
  await expect(source.studio).toHaveAttribute("data-component-count", "3");
  await expect(page.locator("[data-circuit-switch] option")).toHaveCount(3);
  await command(page, "run simulation", "Run simulation");
  await expect.poll(() => outputValue(source.studio)).toBe("1");
  const downloading = page.waitForEvent("download");
  await page.locator("[data-share-save-snapshot]").click();
  const path = await (await downloading).path();
  const data = await readFile(path!, "utf8");
  const file = JSON.parse(data);
  expect(file.modules).toHaveLength(2);
  const sourceIds = file.modules.map((module: { circuitId: string }) => module.circuitId);

  const target = await openBlankProject(page);
  await openFile(page, data);
  await expect(target.studio).toHaveAttribute("data-component-count", "3");
  await expect(page.locator("[data-circuit-switch] option")).toHaveCount(3);
  const targetIds = await page
    .locator("[data-circuit-switch] option")
    .evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value));
  expect(targetIds.every((id) => !sourceIds.includes(id))).toBe(true);
  await command(page, "run simulation", "Run simulation");
  await expect.poll(() => outputValue(target.studio)).toBe("1");
  await page.reload();
  await expect(target.studio).toHaveAttribute("data-hydration-state", "ready");
  await command(page, "run simulation", "Run simulation");
  await expect.poll(() => outputValue(target.studio)).toBe("1");
  await command(page, "open object tree", "Open object tree");
  await page.locator("[data-object-component]").first().click();
  await command(page, "toggle selected input", "Toggle selected input");
  await expect.poll(() => outputValue(target.studio)).toBe("0");
});
