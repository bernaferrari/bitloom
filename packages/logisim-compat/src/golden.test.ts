import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import { describe, expect, it } from "vitest";
import { exportLogisimProject } from "./export";
import { parseCircXml } from "./parse";
import { runImportedTiming, runImportedTruth } from "./truth";
import { parseLogisimProject } from "./project";
/**
 * Golden reference-output corpus.
 *
 * Every golden file documents observable behavior derived from clean-room,
 * datasheet-style semantic specs (the `semantics` field), never from our own
 * evaluators. Supported rows must pass the imported-truth/timing runner;
 * mixed/unsupported rows assert the import report classification instead —
 * a classified-unsupported fixture is evidence too, and simulating it would
 * silently legitimize an approximation.
 */

type Vector = {
  inputs: Record<string, LogicLevel>;
  outputs: Record<string, LogicLevel>;
};
type VisibleItem = {
  name: string;
  classifications: readonly string[];
};
type Classification = {
  status: "supported" | "mixed" | "unsupported";
  visibleItems?: readonly VisibleItem[];
  opaqueXmlPreserved?: boolean;
  note?: string;
};
type GoldenFile = {
  schemaVersion: 1;
  id: string;
  title: string;
  category: string;
  fixture: string;
  mode: "truth" | "timing" | "classification";
  semantics: string;
  fourStateRules: readonly string[];
  provenance: {
    origin: string;
    authoredOn: string;
    author: string;
    license: "MIT";
  };
  expectation:
    | { vectors?: undefined; classification?: Classification }
    | { vectors: readonly Vector[]; classification?: Classification };
};

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "../../..");
const goldenDir = join(repoRoot, "test-vectors/logisim/golden");
const schemaPath = join(goldenDir, "schema.json");
const matrixPath = join(repoRoot, "test-vectors/logisim/useful-subset.matrix.json");

const matrixIds = (
  JSON.parse(readFileSync(matrixPath, "utf8")) as { rows: { id: string }[] }
).rows.map((row) => row.id) as string[];

function loadGolden(id: string): GoldenFile {
  return JSON.parse(readFileSync(join(goldenDir, `${id}.json`), "utf8")) as GoldenFile;
}

/** Import-report view used to assert classifications for non-simulable rows. */
function reportFor(fixture: string): ImportReport {
  const xml = readFileSync(join(repoRoot, fixture), "utf8");
  const report = parseCircXml(xml);
  expect(report.ok, fixture).toBe(true);
  return report;
}

describe("logisim golden corpus", () => {
  it("has exactly one schema-valid golden file per useful-subset matrix id", () => {
    const ajv = new Ajv2020({ allErrors: true, strict: false });
    const validate = ajv.compile(JSON.parse(readFileSync(schemaPath, "utf8")));
    const goldenNames = readdirSync(goldenDir).filter(
      (name) => name !== "schema.json" && name.endsWith(".json"),
    );
    expect(goldenNames.sort()).toEqual(matrixIds.map((id) => `${id}.json`).sort());
    for (const id of matrixIds) {
      const path = join(goldenDir, `${id}.json`);
      expect(existsSync(path), `missing golden file ${path}`).toBe(true);
      const doc = JSON.parse(readFileSync(path, "utf8"));
      const valid = validate(doc);
      expect(valid, `${id}: ${ajv.errorsText(validate.errors)}`).toBe(true);
      expect(doc.id, id).toBe(id);
    }
  });

  it("runs supported truth-mode goldens through the imported-truth runner", () => {
    let exercised = 0;
    for (const id of matrixIds) {
      const golden = loadGolden(id);
      if (golden.mode !== "truth") continue;
      exercised += 1;
      const parsed = parseLogisimProject(readFileSync(join(repoRoot, golden.fixture), "utf8"));
      expect(parsed.ok, id).toBe(true);
      if (!parsed.ok) continue;
      expect(runImportedTruth(parsed.project, golden.expectation.vectors ?? []), id).toEqual({
        ok: true,
      });
    }
    // The truth leg must stay non-trivial.
    expect(exercised).toBeGreaterThanOrEqual(10);
  });

  it("runs supported timing-mode goldens through the imported-timing runner", () => {
    let exercised = 0;
    for (const id of matrixIds) {
      const golden = loadGolden(id);
      if (golden.mode !== "timing") continue;
      if (!isSimulable(golden)) continue;
      exercised += 1;
      const parsed = parseLogisimProject(readFileSync(join(repoRoot, golden.fixture), "utf8"));
      expect(parsed.ok, id).toBe(true);
      if (!parsed.ok) continue;
      expect(runImportedTiming(parsed.project, golden.expectation.vectors ?? []), id).toEqual({
        ok: true,
      });
    }
    // The timing leg must stay non-trivial.
    expect(exercised).toBeGreaterThanOrEqual(3);
  });

  it("asserts import classification instead of simulating mixed/unsupported goldens", () => {
    let asserted = 0;
    for (const id of matrixIds) {
      const golden = loadGolden(id);
      if (!isClassificationAsserted(golden)) continue;
      asserted += 1;
      const goldenVectors = golden.expectation.vectors as readonly Vector[] | undefined;
      if (golden.mode === "classification" && goldenVectors) {
        // Spec-only rows may carry authoritative clean-room vectors for the
        // future promotion; they must never be exercised while blocked.
        expect(
          golden.expectation.classification!.note,
          `${id}: spec vectors need a note`,
        ).toBeDefined();
      }
      assertBlockingClassification(id, golden.fixture, golden.expectation.classification!);
    }
    // The fail-closed leg must stay non-trivial. The floor tracks the honest
    // fail-closed set (five permanent skips, the DFF/TFF approximation
    // goldens, and tri-pull-resistor) and drops only when a fixture is
    // genuinely promoted onto a simulation leg — last: the 2026-08-29 round
    // promoted the Controlled Buffer and the scalar PLA subset (comb-pla).
    expect(asserted).toBeGreaterThanOrEqual(7);
  });

  it("keeps supported-mode goldens blocking-free in their import report", () => {
    for (const id of matrixIds) {
      const golden = loadGolden(id);
      const classification = golden.expectation.classification;
      if (!classification || classification.status !== "supported") continue;
      const report = reportFor(golden.fixture);
      const blocking = report.items.filter(
        (item) =>
          item.classification === "unsupported" ||
          item.classification === "opaque_preserved" ||
          item.classification === "approximated",
      );
      expect(
        blocking.map((item) => item.name),
        id,
      ).toEqual([]);
    }
  });

  it("catches a deliberately corrupted golden vector (corpus is not a tautology)", () => {
    const golden = loadGolden("comb-not");
    expect(golden.expectation.vectors?.length).toBeGreaterThan(0);
    const parsed = parseLogisimProject(readFileSync(join(repoRoot, golden.fixture), "utf8"));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok || !golden.expectation.vectors) return;
    const altered = golden.expectation.vectors.map((vector) => ({
      inputs: vector.inputs,
      outputs: Object.fromEntries(
        Object.entries(vector.outputs).map(([name, value]) => [
          name,
          value === "0" ? "1" : value === "1" ? "0" : value,
        ]),
      ),
    }));
    const result = runImportedTruth(parsed.project, altered);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.reason).toMatch(/expected/);
  });

  it("keeps unsupported fixtures out of the simulation path entirely", () => {
    // If an unsupported component ever simulated cleanly, this corpus must
    // still refuse to bless it: unsupported rows carry no simulation leg at all.
    const golden = loadGolden("existing-opaque-payload");
    expect(golden.mode).toBe("classification");
    expect(golden.expectation.vectors).toBeUndefined();
    const report = reportFor(golden.fixture);
    const magic = report.items.find((item) => item.name === "Future Magic");
    expect(magic?.classification).toBe("unsupported");
  });
});

/**
 * Timing rows whose fixtures contain approximated components may still be
 * exercised when the golden's documented approximation coincides with the
 * mapped primitive's semantics; seq-d-flipflop declares exactly that. Every
 * other row with a blocking classification is classification-only by
 * construction — simulating it would legitimize the approximation silently.
 */
function isSimulable(golden: GoldenFile): boolean {
  if (!golden.expectation.vectors) return false;
  const classification = golden.expectation.classification;
  if (!classification) return true;
  return (
    classification.visibleItems?.some(
      (item) => item.name === "D Flip-Flop" && item.classifications.includes("approximated"),
    ) === true
  );
}

function isClassificationAsserted(golden: GoldenFile): boolean {
  const classification = golden.expectation.classification;
  return classification !== undefined && classification.status !== "supported";
}

function assertBlockingClassification(
  id: string,
  fixture: string,
  classification: Classification,
): void {
  const report = reportFor(fixture);
  /** Static string-keyed counts per project convention. */
  const counts: Record<string, number> = {};
  for (const item of report.items) {
    counts[item.classification] = (counts[item.classification] ?? 0) + 1;
  }
  const blockingCount =
    (counts.unsupported ?? 0) + (counts.opaque_preserved ?? 0) + (counts.approximated ?? 0);

  expect(blockingCount > 0, `${id}: blocking classifications must be visible`).toBe(true);

  for (const visible of classification.visibleItems ?? []) {
    const matching = report.items.filter((item) => item.name === visible.name);
    expect(matching.length > 0, `${id}: report lacks a '${visible.name}' item`).toBe(true);
    const classes = matching.map((item) => item.classification);
    for (const wanted of visible.classifications) {
      expect(classes, `${id}: '${visible.name}' missing classification ${wanted}`).toContain(
        wanted,
      );
    }
  }

  if (classification.opaqueXmlPreserved) {
    expect(report.preservedUnknownXml.length > 0, `${id}: raw XML must be preserved`).toBe(true);
    expect(
      report.preservedUnknownXml.some((chunk) => chunk.length > 0),
      `${id}: preserved XML chunks must be non-empty`,
    ).toBe(true);
  }

  // Fail-closed export is part of the classification contract for every
  // non-supported status.
  const parsed = parseLogisimProject(readFileSync(join(repoRoot, fixture), "utf8"));
  expect(parsed.ok, id).toBe(true);
  if (!parsed.ok) return;
  const exported = exportLogisimProject(parsed.project);
  expect(exported.ok, `${id} must fail closed on export`).toBe(false);
}
