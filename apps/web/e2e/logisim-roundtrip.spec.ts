import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { connectPins, openBlankProject } from "./helpers";

/**
 * Import -> edit -> export -> re-import round trip for the supported Logisim
 * subset (plan 003 step 3).
 *
 * Clean-room licensing: the .circ XML below is newly authored for Signal
 * Foundry (MIT, same regime as test-vectors/logisim/fixtures). No Logisim
 * source or reference implementation is copied. The XOR fixture uses external
 * output anchors and input offsets measured against the pinned 4.1.0 binary.
 *
 * The export leg captures the browser download from the app's native `.circ`
 * action. The package-level round-trip suite separately proves the typed IR
 * serializer against the broader corpus.
 */

const ORIGINAL_CIRC = `<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0">
  <main name="main"/>
  <circuit name="main">
    <comp lib="0" loc="(200,96)" name="Pin"><a name="label" val="A"/></comp>
    <comp lib="0" loc="(200,136)" name="Pin"><a name="label" val="B"/></comp>
    <comp lib="1" loc="(320,116)" name="XOR Gate"/>
    <comp lib="0" loc="(400,116)" name="Pin"><a name="output" val="true"/><a name="label" val="Y"/></comp>
    <wire from="(200,96)" to="(260,96)"/>
    <wire from="(200,136)" to="(260,136)"/>
    <wire from="(320,116)" to="(400,116)"/>
  </circuit>
</project>`;

const UNSUPPORTED_CIRC = `<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0">
  <circuit name="unsupported">
    <comp lib="9" loc="(200,100)" name="Future Magic"><a name="secret" val="preserve-me"/></comp>
    <wire from="bad-endpoint" to="(300,100)"/>
  </circuit>
</project>`;

// One disconnected representative per primitive emitted by the native Studio
// exporter. This intentionally exercises export/import classification rather
// than simulation topology; the package corpus owns semantic truth vectors.
const NATIVE_PRIMITIVE_CIRC = `<?xml version="1.0" encoding="UTF-8"?>
<project source="2.7.1" version="1.0" signal-foundry-geometry="native-v1">
  <main name="main"/>
  <circuit name="main">
    <comp loc="(20,20)" name="Pin"><a name="label" val="IN"/></comp>
    <comp loc="(40,20)" name="Pin"><a name="output" val="true"/><a name="label" val="OUT"/></comp>
    <comp loc="(60,20)" name="AND Gate"/>
    <comp loc="(80,20)" name="OR Gate"/>
    <comp loc="(100,20)" name="NOT Gate"/>
    <comp loc="(120,20)" name="XOR Gate"/>
    <comp loc="(140,20)" name="NAND Gate"/>
    <comp loc="(160,20)" name="NOR Gate"/>
    <comp loc="(180,20)" name="XNOR Gate"/>
    <comp loc="(200,20)" name="Buffer"/>
    <comp loc="(220,20)" name="Multiplexer"/>
    <comp loc="(240,20)" name="Clock"/>
    <comp loc="(260,20)" name="LED"/>
    <comp loc="(280,20)" name="Probe"/>
    <comp loc="(300,20)" name="Register"/>
    <comp loc="(320,20)" name="JK Flip-Flop"/>
    <comp loc="(340,20)" name="SR Flip-Flop"/>
    <comp loc="(360,20)" name="Controlled Buffer"/>
    <comp loc="(380,20)" name="Demultiplexer"/>
    <comp loc="(400,20)" name="Comparator"/>
    <comp loc="(420,20)" name="Adder"/>
    <comp loc="(440,20)" name="Odd Parity Gate"/>
    <comp loc="(460,20)" name="Tunnel"><a name="label" val="BUS"/></comp>
    <comp loc="(480,20)" name="Counter"><a name="width" val="2"/></comp>
    <comp loc="(500,20)" name="Shift Register"><a name="width" val="4"/><a name="length" val="4"/></comp>
    <comp loc="(520,20)" name="ROM"><a name="addrWidth" val="2"/><a name="dataWidth" val="1"/><a name="contents" val="1010"/></comp>
    <comp loc="(540,20)" name="RAM"><a name="addrWidth" val="3"/><a name="dataWidth" val="1"/></comp>
    <comp loc="(560,20)" name="Splitter"><a name="fanout" val="4"/><a name="bitwidth" val="4"/></comp>
    <comp loc="(580,20)" name="Bit Extender"><a name="in_width" val="4"/><a name="out_width" val="8"/></comp>
    <comp loc="(600,20)" name="PLA"><a name="inputs" val="2"/><a name="contents" val="1010"/></comp>
  </circuit>
</project>`;

const REAL_CORPUS = (
  JSON.parse(
    readFileSync(
      resolve(process.cwd(), "../../test-vectors/logisim/real-corpus/manifest.json"),
      "utf8",
    ),
  ) as { files: readonly { id: string; path: string }[] }
).files.map((fixture) => ({ ...fixture, path: resolve(process.cwd(), "../..", fixture.path) }));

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
  const partsButton = page.locator("[data-dock-open-parts]");
  if ((await partsButton.getAttribute("aria-expanded")) !== "true") {
    await partsButton.click();
  }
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

  // --- Supported edit: add a redundant A.y -> XOR.a wire --------------------
  const parts = await observed(page);
  const inputIndex = parts.findIndex(({ label }) => label === "A");
  const xorIndex = parts.findIndex(({ typeId }) => typeId === "C-XOR");
  expect(inputIndex).toBeGreaterThanOrEqual(0);
  expect(xorIndex).toBeGreaterThanOrEqual(0);
  await connectPins(
    page,
    { componentIndex: inputIndex, pinId: "y" },
    { componentIndex: xorIndex, pinId: "a" },
  );
  await expect(studio).toHaveAttribute("data-wire-count", "4");

  // Edited behavior remains deterministic: the redundant same-driver wire
  // does not create a second driver or alter the XOR truth table.
  await toggleInput(page, inputA);
  await expect.poll(() => outputValue(page)).toBe("1"); // A=1, B=0

  // --- Native app export and re-import --------------------------------------

  // Editing through Layers can move focus away from the Share rail; select
  // the rail explicitly so the native export action is part of this workflow.
  await page.locator("#design-rail-tab-share").click();
  await expect(page.locator("[data-share-card]")).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.locator("[data-share-advanced] > summary").click();
  await page.locator("[data-share-export-circ]").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("Main.circ");
  const exportedXml = await readFile((await download.path()) ?? "", "utf8");
  const exportedSegments = exportedXml.match(/<wire\b/g)?.length ?? 0;
  expect(exportedSegments).toBeGreaterThanOrEqual(4);

  const { studio: reopened } = await openBlankProject(page);
  const reReport = await importCirc(page, "xor-roundtrip-exported.circ", exportedXml);
  await expect(
    reReport.locator('[data-logisim-item][data-logisim-class="equivalent"]'),
  ).toHaveCount(4);
  await expect(reReport.locator('[data-logisim-item][data-logisim-class="exact"]')).toHaveCount(
    exportedSegments + 1,
  ); // circuit plus serialized segments
  await expect(reopened).toHaveAttribute("data-component-count", "4");
  await expect(reopened).toHaveAttribute("data-wire-count", "4"); // the edit survived the round trip

  // --- Re-imported circuit simulates to the same edited truth ---------------
  await reopened.locator("[data-dock-run]").click();
  await expect(reopened).toHaveAttribute("data-sim-running", "1");
  await expect.poll(() => outputValue(page)).toBe("0"); // A=0, B=0

  const reInputA = await componentIdByLabel(page, "A");
  const reInputB = await componentIdByLabel(page, "B");
  await toggleInput(page, reInputA);
  await expect.poll(() => outputValue(page)).toBe("1"); // A=1, B=0
  await toggleInput(page, reInputB);
  await expect.poll(() => outputValue(page)).toBe("0"); // A=1, B=1
});

test("exports standard Logisim wiring and reopens the downloaded XOR", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "desktop export workflow");
  await openBlankProject(page);
  await importCirc(page, "source.circ", ORIGINAL_CIRC);
  await page.locator("[data-share-advanced] > summary").click();
  const pending = page.waitForEvent("download");
  await page.locator("[data-share-export-circ-standard]").click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("Main_logisim.circ");
  await download.saveAs(testInfo.outputPath("standard-export.circ"));
  const xml = await readFile((await download.path())!, "utf8");
  expect(xml).toContain('<lib desc="#Gates" name="1"/>');
  expect(xml).not.toContain("signal-foundry-");
  const { studio } = await openBlankProject(page);
  await importCirc(page, "standard.circ", xml);
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await page.locator("[data-dock-run]").click();
  await expect.poll(() => outputValue(page)).toBe("0");
  const a = await componentIdByLabel(page, "A");
  const b = await componentIdByLabel(page, "B");
  await toggleInput(page, a);
  await expect.poll(() => outputValue(page)).toBe("1");
  await toggleInput(page, b);
  await expect.poll(() => outputValue(page)).toBe("0");
  await toggleInput(page, a);
  await expect.poll(() => outputValue(page)).toBe("1");
});

test("shows unsupported constructs and places nothing when an import cannot be proven safe", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "workflow is covered at the desktop canvas size",
  );
  const { studio } = await openBlankProject(page);

  const report = await importCirc(page, "unsupported.circ", UNSUPPORTED_CIRC);
  await expect(report.locator('[data-logisim-item][data-logisim-class="unsupported"]')).toHaveCount(
    1,
  );
  await expect(report.locator("[data-logisim-error]")).toHaveCount(0);
  // Valid XML is classified and shown, but an unmapped component/invalid wire
  // cannot silently become a different Signal Foundry circuit.
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(studio).toHaveAttribute("data-wire-count", "0");
});

test("native export round-trips every supported primitive classification", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "workflow is covered at the desktop canvas size",
  );
  const { studio } = await openBlankProject(page);
  const report = await importCirc(page, "native-primitives.circ", NATIVE_PRIMITIVE_CIRC);
  await expect(report.locator('[data-logisim-item][data-logisim-class="equivalent"]')).toHaveCount(
    30,
  );
  await expect(studio).toHaveAttribute("data-component-count", "30");

  await page.locator("#design-rail-tab-share").click();
  const downloadPromise = page.waitForEvent("download");
  await page.locator("[data-share-advanced] > summary").click();
  await page.locator("[data-share-export-circ-standard]").click();
  await expect(
    page.getByText(/Standard Logisim export does not yet support C-MUX2/).first(),
  ).toBeVisible();
  await expect(studio).toHaveAttribute("data-component-count", "30");
  await page.locator("[data-share-export-circ]").click();
  const download = await downloadPromise;
  const exportedXml = await readFile((await download.path()) ?? "", "utf8");
  expect(exportedXml.match(/<comp\b/g)).toHaveLength(30);

  const { studio: reopened } = await openBlankProject(page);
  const reReport = await importCirc(page, "native-primitives-exported.circ", exportedXml);
  await expect(
    reReport.locator('[data-logisim-item][data-logisim-class="equivalent"]'),
  ).toHaveCount(30);
  await expect(reopened).toHaveAttribute("data-component-count", "30");
});

test("opens every real corpus project and fails closed on mixed semantics", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "workflow is covered at the desktop canvas size",
  );

  for (const fixture of REAL_CORPUS) {
    const { studio } = await openBlankProject(page);
    const xml = await readFile(fixture.path, "utf8");
    const report = await importCirc(page, `${fixture.id}.circ`, xml);
    expect(
      await report
        .locator(
          '[data-logisim-item][data-logisim-class="unsupported"], [data-logisim-item][data-logisim-class="approximated"], [data-logisim-item][data-logisim-class="opaque_preserved"]',
        )
        .count(),
    ).toBeGreaterThan(0);
    // Mixed projects must not place only the mapped pieces: that would make a
    // subsequent native export silently drop the unsupported components.
    await expect(studio).toHaveAttribute("data-component-count", "0");
    await expect(studio).toHaveAttribute("data-wire-count", "0");
  }
});

test("reports a mapped but unverified external appearance without partial placement", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "desktop import workflow");
  const { studio } = await openBlankProject(page);
  await page.locator("[data-open-share]").click();
  await page.locator("[data-logisim-import-input]").setInputFiles({
    name: "unverified-appearance.circ",
    mimeType: "application/xml",
    buffer: Buffer.from(
      '<project source="2.7.1"><main name="main"/><circuit name="main"><comp name="Pin" loc="(10,10)"/><comp name="NOT Gate" loc="(80,10)"><a name="size" val="40"/></comp></circuit></project>',
    ),
  });
  await expect(page.locator("[data-logisim-report]")).toHaveAttribute("data-logisim-ok", "0");
  await expect(page.locator("[data-logisim-error]")).toContainText("appearance");
  await expect(studio).toHaveAttribute("data-component-count", "0");
});

test("imports buffer-driven LED and probe with a modern output pin", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "desktop import workflow");
  await openBlankProject(page);
  await importCirc(
    page,
    "buffer-display.circ",
    `<project source="4.1.0"><main name="main"/><circuit name="main">
    <comp name="Pin" loc="(20,100)"><a name="type" val="input"/><a name="label" val="A"/></comp>
    <comp name="Buffer" loc="(100,100)"/>
    <comp name="Probe" loc="(160,100)"/>
    <comp name="LED" loc="(160,140)"/>
    <comp name="Pin" loc="(220,100)"><a name="type" val="output"/></comp>
    <wire from="(20,100)" to="(80,100)"/>
    <wire from="(100,100)" to="(220,100)"/>
    <wire from="(160,100)" to="(160,140)"/>
  </circuit></project>`,
  );
  await page.locator("[data-dock-run]").click();
  const sinkValues = async () =>
    (await observed(page))
      .filter((part) => ["C-LED", "C-PROBE", "C-OUTPUT"].includes(part.typeId))
      .map((part) => part.value);
  await expect.poll(sinkValues).toEqual(["0", "0", "0"]);
  await toggleInput(page, await componentIdByLabel(page, "A"));
  await expect.poll(sinkValues).toEqual(["1", "1", "1"]);
});
