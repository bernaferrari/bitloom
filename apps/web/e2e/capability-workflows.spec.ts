import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { getComponentDef } from "@signal-foundry/components";
import { captureBrowserErrors, openBlankProject, primaryShortcut } from "./helpers";

async function command(page: Page, query: string, name: string) {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const search = dialog.getByRole("combobox");
  await search.fill(query);
  await dialog.getByRole("option", { name, exact: true }).click();
  await expect(dialog).toBeHidden();
}

async function selectPart(page: Page, index: number) {
  await command(page, "open object tree", "Open object tree");
  // Opening a file animates its initial framing. Inspect only after that
  // existing motion has settled so this checks the selection's own behavior.
  const studio = page.locator("[data-component-count]");
  let previousCamera: string | null = null;
  let stableFrames = 0;
  await expect
    .poll(
      async () => {
        const camera = await studio.getAttribute("data-camera");
        stableFrames = camera && camera === previousCamera ? stableFrames + 1 : 0;
        previousCamera = camera;
        return stableFrames;
      },
      { intervals: [50] },
    )
    .toBeGreaterThanOrEqual(3);
  const zoom = page.getByRole("button", { name: "Reset zoom 100%", exact: true });
  const before = await zoom.textContent();
  await page.locator("[data-object-component]").nth(index).click();
  await command(page, "edit properties", "Edit selected properties");
  await expect(zoom).toHaveText(before!);
}

async function openFile(page: Page, file: unknown) {
  await page.locator("[data-open-share]").click();
  const share = page.locator("[data-share-card]");
  await share.locator("[data-share-advanced] > summary").click();
  const choosing = page.waitForEvent("filechooser");
  await share.locator("[data-share-open-snapshot]").click();
  await (
    await choosing
  ).setFiles({
    name: "capability-check.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({ format: "circuit-studio-circuit@1", ...(file as object) }),
    ),
  });
}

function wiredCircuit<T extends { id: string; typeId: string; x: number; y: number }>(
  components: T[],
  connections: [string, string, string, string][],
) {
  const pin = (id: string, pinId: string) => {
    const component = components.find((entry) => entry.id === id)!;
    const definition = getComponentDef(component.typeId)!;
    const port = definition.pins.find((entry) => entry.id === pinId)!;
    return {
      x: component.x + port.offset.x,
      y: component.y + port.offset.y,
      width: port.bitWidth ?? 1,
    };
  };
  return {
    components,
    wires: connections.map(([source, sourcePin, target, targetPin], index) => {
      const start = pin(source, sourcePin);
      const end = pin(target, targetPin);
      const middle = (start.x + end.x) / 2;
      return {
        id: `wire-${index}`,
        bitWidth: start.width,
        points: [start.x, start.y, middle, start.y, middle, end.y, end.x, end.y],
        start: { componentId: source, pinId: sourcePin, role: "source" },
        end: { componentId: target, pinId: targetPin, role: "target" },
      };
    }),
  };
}

async function output(studio: Locator, typeId = "C-OUTPUT") {
  const values = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as {
    typeId: string;
    value: string;
  }[];
  return values.find((entry) => entry.typeId === typeId)?.value;
}

async function expectImportedCircuitFramed(studio: Locator) {
  await expect
    .poll(() =>
      studio.evaluate((root) => {
        const canvas = root.querySelector("canvas.circuit-canvas")!;
        const box = canvas.getBoundingClientRect();
        const pins = JSON.parse(root.getAttribute("data-pin-screen-positions") ?? "[]") as {
          x: number;
          y: number;
        }[];
        return (
          pins.length > 0 &&
          pins.every((pin) => {
            const x = box.x + pin.x;
            const y = box.y + pin.y;
            return (
              x > 20 &&
              x < innerWidth - 20 &&
              y > 20 &&
              y < innerHeight - 20 &&
              document.elementFromPoint(x, y) === canvas
            );
          })
        );
      }),
    )
    .toBe(true);
}

test("analyzes a real circuit without changing its inputs and downloads its truth table", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio, canvas } = await openBlankProject(page);
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await canvas.press("Escape");
  await selectPart(page, 1);
  const running = await studio.getAttribute("data-sim-running");
  const observed = await studio.getAttribute("data-observed-values");
  await page.locator("[data-analysis-generate]").click();
  const table = page.locator("[data-analysis-table]");
  await expect(table).toBeVisible();
  await expect(table.locator("tbody tr")).toHaveCount(2);
  await expect(table.locator("tbody tr").nth(0)).toHaveText("01");
  await expect(table.locator("tbody tr").nth(1)).toHaveText("10");
  await expect(page.locator("[data-analysis-expressions]")).toContainText("¬");
  await expect(studio).toHaveAttribute("data-sim-running", running!);
  await expect(studio).toHaveAttribute("data-observed-values", observed!);
  await expect(studio).toHaveAttribute("data-component-count", "3");
  const downloading = page.waitForEvent("download");
  await page.locator("[data-analysis-save]").click();
  const csv = await readFile((await (await downloading).path())!, "utf8");
  expect(csv.split("\r\n").slice(1)).toEqual(["0,1", "1,0"]);
  const accessibility = await new AxeBuilder({ page })
    .include("[data-combinational-analysis]")
    .analyze();
  expect(
    accessibility.violations.filter(({ impact }) => impact === "serious" || impact === "critical"),
  ).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("circuit-analysis.png") });
  await noErrors();
});

test("memory import previews, validates, applies, exports, and survives a real reload", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  await openFile(
    page,
    wiredCircuit(
      [
        { id: "a", typeId: "C-INPUT", x: 200, y: 180, label: "A1" },
        { id: "b", typeId: "C-INPUT", x: 200, y: 280, label: "A0" },
        { id: "rom", typeId: "C-ROM4", x: 380, y: 180, label: "Lookup" },
        { id: "y", typeId: "C-OUTPUT", x: 600, y: 180, label: "Y" },
      ],
      [
        ["a", "y", "rom", "a1"],
        ["b", "y", "rom", "a0"],
        ["rom", "y", "y", "a"],
      ],
    ),
  );
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await expectImportedCircuitFramed(studio);
  await selectPart(page, 2);
  const editor = page.locator("[data-memory-editor]");
  const apply = page.locator("[data-memory-apply]");
  await expect(editor).toHaveValue("0: 1\n1: 0\n2: 1\n3: 0");
  await editor.fill("0: 2");
  await expect(editor).toHaveAttribute("aria-invalid", "true");
  await expect(apply).toBeDisabled();
  await page.locator("[data-memory-file]").setInputFiles({
    name: "lookup.hex",
    mimeType: "text/plain",
    buffer: Buffer.from("v2.0 raw\n0 1 0 1\n"),
  });
  await expect(editor).toHaveValue("0: 0\n1: 1\n2: 0\n3: 1");
  await expect(apply).toBeEnabled();
  await command(page, "run simulation", "Run simulation");
  await expect.poll(() => output(studio)).toBe("1");
  await editor.focus();
  await primaryShortcut(page, "Enter");
  // Explicit Apply remains available for pointer and touch users.
  if (await apply.isEnabled()) await apply.click();
  await expect.poll(() => output(studio)).toBe("0");
  const downloading = page.waitForEvent("download");
  await page.locator("[data-memory-export]").click();
  const data = await readFile((await (await downloading).path())!, "utf8");
  expect(data).toBe("v2.0 raw\n0 1 0 1\n");
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  const accessibility = await new AxeBuilder({ page }).include("[data-memory-contents]").analyze();
  expect(
    accessibility.violations.filter(({ impact }) => impact === "serious" || impact === "critical"),
  ).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("memory-contents-editor.png") });
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await command(page, "run simulation", "Run simulation");
  await expect.poll(() => output(studio)).toBe("0");
  await selectPart(page, 2);
  await expect(editor).toHaveValue("0: 0\n1: 1\n2: 0\n3: 1");
  await noErrors();
});

test("new arithmetic parts are discoverable and run in an editable circuit", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  const search = page.locator("[data-palette-search]");
  if (!(await search.isVisible())) await page.locator("[data-dock-open-parts]").click();
  await search.fill("multiply");
  const tile = page.locator('[data-place-id="C-BUS8-MUL"]');
  await expect(tile).toBeVisible();
  await openFile(
    page,
    wiredCircuit(
      [
        { id: "a", typeId: "C-BUS8-INPUT", x: 200, y: 180, label: "A", inputValue: "00000110" },
        { id: "b", typeId: "C-BUS8-INPUT", x: 200, y: 280, label: "B", inputValue: "00000111" },
        { id: "mul", typeId: "C-BUS8-MUL", x: 380, y: 180, label: "Product" },
        { id: "y", typeId: "C-BUS8-OUTPUT", x: 600, y: 180, label: "Y" },
      ],
      [
        ["a", "y", "mul", "a"],
        ["b", "y", "mul", "b"],
        ["mul", "y", "y", "a"],
      ],
    ),
  );
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await command(page, "run simulation", "Run simulation");
  await expect.poll(() => output(studio, "C-BUS8-OUTPUT")).toBe("00101010");
  await selectPart(page, 1);
  const input = page.locator("[data-packed-input-control] input");
  await input.fill("0x09");
  await input.press("Enter");
  await expect.poll(() => output(studio, "C-BUS8-OUTPUT")).toBe("00110110");
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await command(page, "run simulation", "Run simulation");
  await expect.poll(() => output(studio, "C-BUS8-OUTPUT")).toBe("00110110");
  await page.getByRole("button", { name: "Fit circuit or selection", exact: true }).click();
  await page.screenshot({ path: testInfo.outputPath("arithmetic-circuit.png") });
  await noErrors();
});
