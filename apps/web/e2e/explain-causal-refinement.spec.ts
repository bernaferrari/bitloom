import { expect, test, type Locator, type Page } from "@playwright/test";
import { getComponentDef } from "@signal-foundry/components";
import { captureBrowserErrors, openBlankProject, primaryShortcut } from "./helpers";

type ObservedPart = { id: string; typeId: string; label: string; value: string };

async function observedParts(studio: Locator): Promise<ObservedPart[]> {
  return JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]");
}

async function command(page: Page, name: string) {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await dialog.getByRole("combobox", { name: "Search commands" }).fill(name);
  await dialog.getByRole("option", { name, exact: true }).click();
  await expect(dialog).toBeHidden();
}

async function documentState(studio: Locator) {
  const attributes = [
    "data-document-revision",
    "data-undo-depth",
    "data-component-count",
    "data-wire-count",
    "data-component-ids",
    "data-wire-ids",
  ];
  return Object.fromEntries(
    await Promise.all(
      attributes.map(async (attribute) => [attribute, await studio.getAttribute(attribute)]),
    ),
  );
}

async function inputBody(page: Page, studio: Locator, canvas: Locator, part: ObservedPart) {
  let previousCamera = "";
  let stableSamples = 0;
  await expect
    .poll(
      async () => {
        const camera = (await studio.getAttribute("data-camera"))!;
        stableSamples = camera === previousCamera ? stableSamples + 1 : 0;
        previousCamera = camera;
        return stableSamples;
      },
      { intervals: [50] },
    )
    .toBeGreaterThanOrEqual(3);
  const definition = getComponentDef(part.typeId)!;
  const pins = JSON.parse((await studio.getAttribute("data-pin-screen-positions"))!) as {
    componentId: string;
    pinId: string;
    x: number;
    y: number;
  }[];
  const pin = pins.find((entry) => entry.componentId === part.id)!;
  const offset = definition.pins.find((entry) => entry.id === pin.pinId)!.offset;
  const zoom = JSON.parse((await studio.getAttribute("data-camera"))!).zoom as number;
  const bounds = (await canvas.boundingBox())!;
  const position = {
    x: pin.x + (definition.width / 2 - offset.x) * zoom,
    y: pin.y + (definition.height / 2 - offset.y) * zoom,
  };
  expect(
    await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.matches("canvas.circuit-canvas"),
      { x: bounds.x + position.x, y: bounds.y + position.y },
    ),
    "The input body is reachable through the real canvas",
  ).toBe(true);
  return position;
}

test("measured inverter explanations preserve causal inputs, select real drivers and leave the circuit unchanged", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "the simulator-to-inspector causal path is viewport independent",
  );
  const noErrors = await captureBrowserErrors(page);
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  await canvas.press("Escape");
  await command(page, "Run simulation");
  await expect
    .poll(
      async () => (await observedParts(studio)).find((part) => part.typeId === "C-OUTPUT")?.value,
    )
    .toBe("1");
  const parts = await observedParts(studio);
  const source = parts.find((part) => part.typeId === "C-INPUT")!;
  const inverter = parts.find((part) => part.typeId === "C-NOT")!;
  const output = parts.find((part) => part.typeId === "C-OUTPUT")!;
  await canvas.dblclick({ position: await inputBody(page, studio, canvas, source) });
  await expect
    .poll(async () => (await observedParts(studio)).find((part) => part.id === source.id)?.value)
    .toBe("1");
  await expect
    .poll(async () => (await observedParts(studio)).find((part) => part.id === output.id)?.value)
    .toBe("0");
  const original = await documentState(studio);

  await command(page, "Open object tree");
  await page.locator(`[data-object-component="${output.id}"]`).click();
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await command(page, "Open inspector");
  const inspector = page.locator("[data-studio-right-panel]");
  await inspector
    .getByRole("combobox", { name: "Workspace tools" })
    .selectOption({ label: "Debug" });
  const why = inspector.locator("[data-why-panel]");
  const explain = why.getByRole("button", { name: "Explain selection", exact: true });
  await explain.click();
  const floatingDebugger = page.locator('[aria-labelledby="debug-panel-title"]');
  await expect(floatingDebugger).toBeHidden();
  const driver = why.locator(`[data-why-driver-select="${inverter.id}"]`);
  await expect(driver).toBeVisible();
  await expect(driver).toContainText("NOT");
  await expect(driver).toContainText("0");
  await expect(why.locator(`[data-why-driver="${output.id}"]`)).toHaveCount(0);
  const input = why.locator(`[data-why-driver="${inverter.id}"] [data-why-driver-input]`);
  await expect(input).toHaveCount(1);
  await expect(input).toHaveText("A=1");
  expect(await documentState(studio)).toEqual(original);
  await page.screenshot({ path: testInfo.outputPath("measured-not-causal-explanation.png") });

  await input.click();
  const inputDriver = why.locator(`[data-why-driver-select="${source.id}"]`);
  await expect(inputDriver).toBeVisible();
  await expect(inputDriver).toContainText("INPUT");
  await expect(inputDriver).toContainText("1");
  await expect(driver).toHaveCount(0);
  expect(await documentState(studio)).toEqual(original);

  // Inspecting an input keeps the selected output. Explain it again, then
  // walk into its actual NOT driver through the production action boundary.
  await explain.click();
  await expect(driver).toBeVisible();
  await driver.click();
  await expect(page.locator(`[data-object-component="${inverter.id}"]`)).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator(`[data-object-component="${output.id}"]`)).toHaveAttribute(
    "aria-selected",
    "false",
  );
  await expect(inputDriver).toBeVisible();
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  expect(await documentState(studio)).toEqual(original);
  await expect
    .poll(async () =>
      (await observedParts(studio))
        .filter((part) => [source.id, output.id].includes(part.id))
        .map(({ id, value }) => ({ id, value })),
    )
    .toEqual([
      { id: source.id, value: "1" },
      { id: output.id, value: "0" },
    ]);
  await inspector.getByRole("button", { name: /Collapse inspector/i }).click();
  await expect(inspector).toBeHidden();
  await expect(floatingDebugger).toBeVisible();
  await expect(floatingDebugger.getByText("INPUT", { exact: true })).toBeVisible();
  await expect(floatingDebugger.getByRole("button", { name: "A 1", exact: true })).toBeVisible();
  await expect(floatingDebugger.getByRole("button", { name: "Y 0", exact: true })).toBeVisible();
  expect(await documentState(studio)).toEqual(original);
  await noErrors();
});
