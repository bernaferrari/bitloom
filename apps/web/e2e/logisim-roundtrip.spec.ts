import { expect, test, type Page } from "@playwright/test";
import {
  exportLogisimProject,
  parseLogisimProject,
  type LogisimProject,
} from "@signal-foundry/logisim-compat";
import { connectPins, openBlankProject } from "./helpers";

/**
 * Import -> edit -> export -> re-import round trip for the supported Logisim
 * subset (plan 003 step 3).
 *
 * Clean-room licensing: the .circ XML below is newly authored for Signal
 * Foundry (MIT, same regime as test-vectors/logisim/fixtures). No Logisim
 * source or reference output is consulted. Coordinates are aligned to the
 * Studio catalog pin offsets (input y=+28,+14; XOR a/b/y=+0/+12,+0/+28,+48/+20;
 * output a=+0,+14) so the imported wires join pins geometrically, exactly as
 * the app's proximity-based net builder requires.
 *
 * Known gap (noted in plan evidence): the app has no native .circ export yet,
 * so the export leg drives the package-level pipeline (parseLogisimProject ->
 * typed IR edit -> exportLogisimProject) in the test process, mirroring the
 * wire-add edit performed in the UI. When the app grows a .circ export, this
 * spec should capture the exported XML from the UI instead.
 */

const ORIGINAL_CIRC = `<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0">
  <main name="main"/>
  <circuit name="main">
    <comp lib="0" loc="(200,94)" name="Pin"><a name="label" val="A"/></comp>
    <comp lib="0" loc="(200,110)" name="Pin"><a name="label" val="B"/></comp>
    <comp lib="1" loc="(256,96)" name="XOR Gate"/>
    <comp lib="0" loc="(400,102)" name="Pin"><a name="output" val="true"/><a name="label" val="Y"/></comp>
    <wire from="(228,108)" to="(256,108)"/>
    <wire from="(228,124)" to="(256,124)"/>
    <wire from="(304,116)" to="(400,116)"/>
  </circuit>
</project>`;

/** The supported edit mirrored into the project IR: A.y is also wired to XOR.b. */
const EDIT_WIRE = { from: { x: 228, y: 108 }, to: { x: 256, y: 124 } };

function withEditedWire(project: LogisimProject): LogisimProject {
  return {
    ...project,
    circuits: project.circuits.map((circuit) =>
      circuit.name === project.mainCircuit
        ? {
            ...circuit,
            wires: [
              ...circuit.wires,
              {
                id: `${circuit.id}:wire:${circuit.wires.length}`,
                from: EDIT_WIRE.from,
                to: EDIT_WIRE.to,
                xmlAttributes: {},
                source: {
                  tag: "wire",
                  ordinal: circuit.wires.length,
                  attributes: {},
                  rawXml: `<wire from="(${EDIT_WIRE.from.x},${EDIT_WIRE.from.y})" to="(${EDIT_WIRE.to.x},${EDIT_WIRE.to.y})"/>`,
                },
              },
            ],
          }
        : circuit,
    ),
  };
}

/** Fail-closed export must accept the fully supported subset. */
function exportEditedXml(): string {
  const parsed = parseLogisimProject(ORIGINAL_CIRC);
  if (!parsed.ok) throw new Error(`fixture failed to parse: ${parsed.errors[0]}`);
  const exported = exportLogisimProject(withEditedWire(parsed.project));
  if (!exported.ok)
    throw new Error(`supported subset failed export: ${exported.issues[0]?.message}`);
  return exported.xml;
}

type Observed = { id: string; typeId: string; label: string; value: string };

async function observed(page: Page): Promise<Observed[]> {
  return JSON.parse(
    (await page.locator("[data-observed-values]").getAttribute("data-observed-values")) ?? "[]",
  ) as Observed[];
}

async function outputValue(page: Page): Promise<string | undefined> {
  return (await observed(page)).find(({ typeId }) => typeId === "C-OUTPUT")?.value;
}

async function importCirc(page: Page, name: string, xml: string) {
  await page.locator("[data-open-share]").click();
  await expect(page.locator("[data-share-card]")).toBeVisible();
  await page.locator("[data-logisim-import-input]").setInputFiles({
    name,
    mimeType: "application/xml",
    buffer: Buffer.from(xml),
  });
  const report = page.locator("[data-logisim-report]");
  await expect(report).toHaveAttribute("data-logisim-ok", "1");
  await expect(report).toHaveAttribute("data-logisim-profile", "classic");
  return report;
}

/** Selects the component by observed id in the layers tree, then toggles its drive. */
async function toggleInput(page: Page, componentId: string) {
  await page.locator('[data-dock-tool="select"]').click();
  await page.locator('[data-left-panel="layers"]').click();
  await page.locator(`[data-object-component="${componentId}"]`).click();
  await expect(page.locator("[data-component-count]")).toHaveAttribute("data-selection-count", "1");
  await page.evaluate(() =>
    window.dispatchEvent(new CustomEvent("circuit-studio:toggle-selected-input")),
  );
}

async function componentIdByLabel(page: Page, label: string): Promise<string> {
  const entry = (await observed(page)).find((candidate) => candidate.label === label);
  if (!entry) throw new Error(`no observed component labelled ${label}`);
  return entry.id;
}

test("imports, edits, exports, and re-imports a supported circuit with identical behavior", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "workflow is covered at the desktop canvas size",
  );
  const { studio } = await openBlankProject(page);

  // --- Import: classification report renders mapped items -------------------
  const report = await importCirc(page, "xor-roundtrip.circ", ORIGINAL_CIRC);
  await expect(report.locator('[data-logisim-item][data-logisim-class="equivalent"]')).toHaveCount(
    4,
  );
  await expect(report.locator('[data-logisim-item][data-logisim-class="exact"]')).toHaveCount(4); // circuit + 3 wires
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await expect(studio).toHaveAttribute("data-wire-count", "3");

  // --- Baseline behavior: imported XOR obeys its truth table ----------------
  await page.locator("[data-dock-run]").click();
  await expect(studio).toHaveAttribute("data-sim-running", "1");
  await expect.poll(() => outputValue(page)).toBe("0"); // A=0, B=0

  const inputA = await componentIdByLabel(page, "A");
  await toggleInput(page, inputA);
  await expect.poll(() => outputValue(page)).toBe("1"); // A=1, B=0
  await toggleInput(page, inputA);
  await expect.poll(() => outputValue(page)).toBe("0"); // back to A=0

  // --- Supported edit: add a wire A.y -> XOR.b (turns XOR into a constant) --
  const parts = await observed(page);
  const inputIndex = parts.findIndex(({ label }) => label === "A");
  const xorIndex = parts.findIndex(({ typeId }) => typeId === "C-XOR");
  expect(inputIndex).toBeGreaterThanOrEqual(0);
  expect(xorIndex).toBeGreaterThanOrEqual(0);
  await connectPins(
    page,
    { componentIndex: inputIndex, pinId: "y" },
    { componentIndex: xorIndex, pinId: "b" },
  );
  await expect(studio).toHaveAttribute("data-wire-count", "4");

  // Edited behavior: Y = A XOR A = 0 regardless of B.
  await toggleInput(page, inputA);
  await expect.poll(() => outputValue(page)).toBe("0"); // A=1, B=0 -> edited circuit reads 0

  // --- Export (package pipeline; see header note) and re-import -------------

  // Export is fail-closed: the supported subset exports and the edit survives
  // serialization (4 wires, including the added A.y -> XOR.b segment).
  const exportedXml = exportEditedXml();
  expect(exportedXml.match(/<wire\b/g)).toHaveLength(4);
  expect(exportedXml).toContain('from="(228,108)" to="(256,124)"');

  const reopened = await openBlankProject(page);
  const reReport = await importCirc(page, "xor-roundtrip-exported.circ", exportedXml);
  await expect(
    reReport.locator('[data-logisim-item][data-logisim-class="equivalent"]'),
  ).toHaveCount(4);
  await expect(reReport.locator('[data-logisim-item][data-logisim-class="exact"]')).toHaveCount(5); // circuit + 4 wires
  await expect(reopened).toHaveAttribute("data-component-count", "4");
  await expect(reopened).toHaveAttribute("data-wire-count", "4"); // the edit survived the round trip

  // --- Re-imported circuit simulates to the same edited truth ---------------
  await reopened.locator("[data-dock-run]").click();
  await expect(reopened).toHaveAttribute("data-sim-running", "1");
  await expect.poll(() => outputValue(page)).toBe("0"); // A=0, B=0

  const reInputA = await componentIdByLabel(page, "A");
  const reInputB = await componentIdByLabel(page, "B");
  await toggleInput(page, reInputA);
  await expect.poll(() => outputValue(page)).toBe("0"); // A=1, B=0 -> still 0 (edited truth preserved)
  await toggleInput(page, reInputB);
  await expect.poll(() => outputValue(page)).toBe("0"); // A=1, B=1 -> still 0
});
