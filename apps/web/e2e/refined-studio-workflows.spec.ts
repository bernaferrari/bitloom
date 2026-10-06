import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { getComponentDef } from "@signal-foundry/components";
import { captureBrowserErrors, openBlankProject, primaryShortcut } from "./helpers";

async function command(page: Page, query: string, name: string) {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await dialog.getByRole("combobox").fill(query);
  await dialog.getByRole("option", { name, exact: true }).click();
  await expect(dialog).toBeHidden();
}

async function importPorts(page: Page) {
  await page.locator("[data-open-share]").click();
  const share = page.locator("[data-share-card]");
  await share.locator("[data-share-advanced] > summary").click();
  const choosing = page.waitForEvent("filechooser");
  await share.locator("[data-share-open-snapshot]").click();
  await (
    await choosing
  ).setFiles({
    name: "reverse-wire.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        format: "circuit-studio-circuit@1",
        components: [
          { id: "source", typeId: "C-INPUT", label: "A", x: 180, y: 200, rotation: 0 },
          { id: "sink", typeId: "C-OUTPUT", label: "Y", x: 480, y: 200, rotation: 0 },
        ],
        wires: [],
      }),
    ),
  });
}

async function pinPoints(page: Page) {
  const studio = page.locator("[data-component-count]");
  let previous = "";
  let stable = 0;
  await expect
    .poll(
      async () => {
        const camera = (await studio.getAttribute("data-camera"))!;
        stable = camera === previous ? stable + 1 : 0;
        previous = camera;
        return stable;
      },
      { intervals: [50] },
    )
    .toBeGreaterThanOrEqual(3);
  const box = (await page.locator("canvas.circuit-canvas").boundingBox())!;
  const pins = JSON.parse((await studio.getAttribute("data-pin-screen-positions"))!) as {
    componentId: string;
    pinId: string;
    dir: "in" | "out" | "inout";
    x: number;
    y: number;
  }[];
  return { studio, box, pins };
}

async function savedCircuit(page: Page) {
  await page.locator("[data-open-share]").click();
  const downloading = page.waitForEvent("download");
  await page.locator("[data-share-save-snapshot]").click();
  const snapshot = JSON.parse(await readFile((await (await downloading).path())!, "utf8"));
  await page.keyboard.press("Escape");
  return snapshot;
}

test("finds natural part names and exposes the complete catalog without a guessed search", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio, canvas } = await openBlankProject(page);
  await page.locator("[data-dock-open-parts]").click();
  const palette = page.locator("[data-asset-palette]");
  await expect(palette.locator('[data-place-id="C-INPUT"]')).toBeVisible();
  await expect(palette.locator('[data-place-id="C-NOT"]')).toBeVisible();
  await expect(palette.locator('[data-focused="true"]')).toHaveCount(0);
  await expect(palette.locator('[data-place-id="C-BUS8-OR"]')).toHaveCount(0);
  await palette.getByRole("button", { name: "All parts", exact: true }).click();
  await expect(palette.locator('[data-place-id="C-BUS8-OR"]')).toBeVisible();
  const search = page.locator("[data-palette-search]");
  await search.fill("flip flop");
  await expect(palette.locator('[data-place-id="C-DFF"]')).toBeVisible();
  await search.fill("register shift");
  await expect(palette.locator('[data-place-id="C-SHIFTREG4"]')).toBeVisible();
  const accessibility = await new AxeBuilder({ page }).include("[data-asset-palette]").analyze();
  expect(
    accessibility.violations.filter(({ impact }) => impact === "serious" || impact === "critical"),
  ).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("complete-parts-library.png") });
  await palette.locator('[data-place-id="C-SHIFTREG4"]').click();
  const box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: Math.max(300, box.width * 0.6), y: box.height * 0.5 } });
  await expect(studio).toHaveAttribute("data-component-count", "1");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await noErrors();
});

test("renames are one undo step, cancel cleanly and become inspect-only for viewers", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "document/focus semantics are viewport independent",
  );
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await command(page, "open object tree", "Open object tree");
  await page.locator("[data-object-component]").nth(1).click();
  await command(page, "edit properties", "Edit selected properties");
  const label = page.locator("[data-props-label]");
  const original = await label.inputValue();
  const revision = (await studio.getAttribute("data-document-revision"))!;
  await label.fill("Cancelled name");
  await expect(studio).toHaveAttribute("data-document-revision", revision);
  await label.press("Escape");
  await expect(label).toHaveValue(original);
  await expect(studio).toHaveAttribute("data-document-revision", revision);
  await label.fill("Logic stage");
  await label.press("Enter");
  await expect(studio).toHaveAttribute("data-document-revision", String(Number(revision) + 1));
  await expect(label).toHaveValue("Logic stage");
  await primaryShortcut(page, "z");
  await expect(label).toHaveValue(original);
  await primaryShortcut(page, "Shift+z");
  await expect(label).toHaveValue("Logic stage");
  await page.evaluate(() => {
    localStorage.setItem("cs.role", "viewer");
    window.dispatchEvent(new CustomEvent("cs:settings-changed"));
  });
  await expect(page.locator("[data-viewer-banner]")).toBeVisible();
  await expect(label).toHaveJSProperty("readOnly", true);
  await expect(page.locator('[data-coordinate="X"]')).toBeDisabled();
  await expect(page.locator("[data-undo]")).toBeDisabled();
  await expect(page.locator("[data-redo]")).toBeDisabled();
  const viewerRevision = (await studio.getAttribute("data-document-revision"))!;
  await page.locator("canvas.circuit-canvas").focus();
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-document-revision", viewerRevision);
  await expect(label).toHaveValue("Logic stage");
  await page.screenshot({ path: testInfo.outputPath("inspector-viewer-state.png") });
  await page.evaluate(() => {
    localStorage.setItem("cs.role", "editor");
    window.dispatchEvent(new CustomEvent("cs:settings-changed"));
  });
  await expect(label).toHaveJSProperty("readOnly", false);
  await expect(page.locator('[data-coordinate="X"]')).toBeEnabled();
  await expect(page.locator("[data-undo]")).toBeEnabled();
  await page.locator("[data-undo]").click();
  await expect(label).toHaveValue(original);
  await expect(studio).toHaveAttribute(
    "data-document-revision",
    String(Number(viewerRevision) + 1),
  );
  await noErrors();
});

test("wires from a receiver back to its driver, saves semantic roles and stays undoable", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  await importPorts(page);
  await expect(studio).toHaveAttribute("data-component-count", "2");
  const { box, pins } = await pinPoints(page);
  const source = pins.find((pin) => pin.dir === "out")!;
  const sink = pins.find((pin) => pin.dir === "in")!;
  await page.mouse.move(box.x + sink.x, box.y + sink.y);
  await page.mouse.down();
  await page.mouse.move(box.x + source.x, box.y + source.y, { steps: 10 });
  await page.mouse.up();
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await primaryShortcut(page, "Shift+z");
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  const saved = await savedCircuit(page);
  const from = saved.components.find((part: { typeId: string }) => part.typeId === "C-INPUT");
  const to = saved.components.find((part: { typeId: string }) => part.typeId === "C-OUTPUT");
  expect(saved.wires[0].start).toEqual({
    componentId: from.id,
    pinId: source.pinId,
    role: "source",
  });
  expect(saved.wires[0].end).toEqual({ componentId: to.id, pinId: sink.pinId, role: "target" });
  await page.screenshot({ path: testInfo.outputPath("reverse-wire-circuit.png") });
  await noErrors();
});

test("viewer pointer drags preserve the document and clear transient drag state", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "mutation permissions are viewport independent",
  );
  const { studio } = await openBlankProject(page);
  await importPorts(page);
  await expect(studio).toHaveAttribute("data-component-count", "2");
  const { box, pins } = await pinPoints(page);
  const source = pins.find((pin) => pin.dir === "out")!;
  const def = getComponentDef("C-INPUT")!;
  const port = def.pins.find((pin) => pin.id === source.pinId)!;
  const zoom = JSON.parse((await studio.getAttribute("data-camera"))!).zoom;
  const center = {
    x: box.x + source.x + (def.width / 2 - port.offset.x) * zoom,
    y: box.y + source.y + (def.height / 2 - port.offset.y) * zoom,
  };
  await page.evaluate(() => {
    localStorage.setItem("cs.role", "viewer");
    window.dispatchEvent(new CustomEvent("cs:settings-changed"));
  });
  await expect(page.locator("[data-viewer-banner]")).toBeVisible();
  const revision = (await studio.getAttribute("data-document-revision"))!;
  const positions = (await studio.getAttribute("data-pin-screen-positions"))!;
  await page.mouse.move(center.x, center.y);
  await page.mouse.down();
  await page.mouse.move(center.x + 80, center.y + 60, { steps: 10 });
  await page.mouse.up();
  await expect(studio).toHaveAttribute("data-document-revision", revision);
  await expect(studio).toHaveAttribute("data-pin-screen-positions", positions);
  await expect(studio).toHaveAttribute("data-drag-kind", "");
});

test("groups remain independent when duplicated, undo together and survive reload", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "group identity and persistence are viewport independent",
  );
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  await importPorts(page);
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await studio.focus();
  await primaryShortcut(page, "a");
  await primaryShortcut(page, "g");
  const original = await savedCircuit(page);
  const originalGroups = new Set(
    original.components.map((part: { groupId: string }) => part.groupId),
  );
  expect(originalGroups.size).toBe(1);
  expect([...originalGroups][0]).toBeTruthy();
  await studio.focus();
  await primaryShortcut(page, "d");
  await expect(studio).toHaveAttribute("data-component-count", "4");
  const duplicated = await savedCircuit(page);
  const memberships = (snapshot: typeof duplicated) => {
    const counts = new Map<string, number>();
    for (const part of snapshot.components as { groupId: string }[]) {
      expect(part.groupId).toBeTruthy();
      counts.set(part.groupId, (counts.get(part.groupId) ?? 0) + 1);
    }
    return [...counts.entries()].sort(([left], [right]) => left.localeCompare(right));
  };
  const groups = memberships(duplicated);
  expect(groups).toHaveLength(2);
  expect(groups.map(([, count]) => count)).toEqual([2, 2]);
  await studio.focus();
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await primaryShortcut(page, "Shift+z");
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-component-count", "4");
  expect(memberships(await savedCircuit(page))).toEqual(groups);
  await page.screenshot({ path: testInfo.outputPath("independent-duplicated-groups.png") });
  await noErrors();
});
