import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { exportLogisimProject } from "./export";
import type { LogisimProject } from "./model";
import { parseCircXml } from "./parse";
import { parseLogisimProject } from "./project";
import { runImportedTiming, runImportedTruth } from "./truth";

type LogicLevel = "0" | "1" | "X" | "Z";
type Vector = {
  inputs: Record<string, LogicLevel>;
  outputs: Record<string, LogicLevel>;
};
type MatrixRow = {
  id: string;
  category: string;
  fixture: string;
  provenance: { origin: string; authoredOn: string; author: string; license: string };
  expectedImportClass: "supported" | "mixed" | "unsupported";
  expectedTruth?: Vector[];
  expectedTrace?: Vector[];
  roundTrip: "exact" | "reject";
  unsupportedConstructs: string[];
};
type Matrix = {
  schemaVersion: number;
  title: string;
  measuredAt: string;
  disclaimer: string;
  rows: MatrixRow[];
};

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "../../..");
const matrixPath = join(repoRoot, "test-vectors/logisim/useful-subset.matrix.json");
const validatorPath = join(repoRoot, "scripts/check-logisim-matrix.mjs");
const packageFixtures = join(here, "__fixtures__");
const matrix = JSON.parse(readFileSync(matrixPath, "utf8")) as Matrix;

function classifyProject(project: LogisimProject): "supported" | "mixed" | "unsupported" {
  let hasSupported = false;
  let hasBlocking = false;
  for (const circuit of project.circuits) {
    for (const component of circuit.components) {
      const classification = component.mapping.classification;
      if (classification === "exact" || classification === "equivalent") hasSupported = true;
      if (
        classification === "unsupported" ||
        classification === "opaque_preserved" ||
        classification === "approximated"
      ) {
        hasBlocking = true;
      }
      if (component.opaqueChildren.length > 0) hasBlocking = true;
    }
    for (const wire of circuit.wires) {
      if (!wire.from || !wire.to) hasBlocking = true;
    }
    if (circuit.opaqueElements.length > 0) hasBlocking = true;
  }
  if (project.opaqueElements.length > 0) hasBlocking = true;
  if (hasSupported && !hasBlocking) return "supported";
  if (hasSupported && hasBlocking) return "mixed";
  return "unsupported";
}

describe("useful-subset matrix", () => {
  it("schema-validates and every row points at an existing fixture", () => {
    const output = execFileSync(process.execPath, [validatorPath], { encoding: "utf8" });
    expect(output).toContain("OK: useful-subset matrix schema and fixture paths");
    expect(matrix.rows.length).toBeGreaterThanOrEqual(30);
    for (const row of matrix.rows) {
      expect(existsSync(join(repoRoot, row.fixture)), row.fixture).toBe(true);
      expect(row.provenance.license).toBe("MIT");
    }
  });

  it("covers every required category exactly once in the category set", () => {
    const categories = new Set(matrix.rows.map((row) => row.category));
    expect([...categories].sort()).toEqual(
      [
        "I/O",
        "buses/widths",
        "clocks",
        "combinational",
        "hierarchy",
        "labels/attributes",
        "memory",
        "sequential",
        "tri-state/contention",
      ].sort(),
    );
  });

  it("parses every row and classifies it as expected", () => {
    for (const row of matrix.rows) {
      const xml = readFileSync(join(repoRoot, row.fixture), "utf8");
      const parsed = parseLogisimProject(xml);
      expect(parsed.ok, row.id).toBe(true);
      if (!parsed.ok) continue;
      expect(classifyProject(parsed.project), row.id).toBe(row.expectedImportClass);
    }
  });

  it("round-trips supported rows exactly and fails closed on mixed/unsupported rows", () => {
    for (const row of matrix.rows) {
      const xml = readFileSync(join(repoRoot, row.fixture), "utf8");
      const parsed = parseLogisimProject(xml);
      expect(parsed.ok, row.id).toBe(true);
      if (!parsed.ok) continue;
      const exported = exportLogisimProject(parsed.project);
      if (row.roundTrip === "exact") {
        expect(exported.ok, row.id).toBe(true);
        if (!exported.ok) continue;
        const reparsed = parseLogisimProject(exported.xml);
        expect(reparsed.ok, row.id).toBe(true);
        if (!reparsed.ok) continue;
        expect(classifyProject(reparsed.project), row.id).toBe("supported");
      } else {
        expect(exported.ok, `${row.id} must fail closed`).toBe(false);
        if (exported.ok) continue;
        expect(exported.issues.length, row.id).toBeGreaterThan(0);
      }
    }
  });

  it("keeps unsupported constructs visible in the import report", () => {
    for (const row of matrix.rows) {
      if (row.expectedImportClass === "supported") continue;
      const xml = readFileSync(join(repoRoot, row.fixture), "utf8");
      const report = parseCircXml(xml);
      expect(report.ok, row.id).toBe(true);
      const visible = report.items.some(
        (item) =>
          item.classification === "unsupported" ||
          item.classification === "opaque_preserved" ||
          item.classification === "approximated",
      );
      expect(visible, row.id).toBe(true);
      if (report.preservedUnknownXml.length > 0) {
        expect(
          report.preservedUnknownXml.some((chunk) => chunk.length > 0),
          row.id,
        ).toBe(true);
      }
    }
  });

  it("runs JS truth/trace smoke for supported rows that claim vectors", () => {
    for (const row of matrix.rows) {
      if (row.expectedImportClass !== "supported") continue;
      const xml = readFileSync(join(repoRoot, row.fixture), "utf8");
      const parsed = parseLogisimProject(xml);
      expect(parsed.ok, row.id).toBe(true);
      if (!parsed.ok) continue;
      if (row.expectedTruth && row.expectedTruth.length > 0) {
        expect(runImportedTruth(parsed.project, row.expectedTruth), row.id).toEqual({ ok: true });
      }
      if (row.expectedTrace && row.expectedTrace.length > 0) {
        expect(runImportedTiming(parsed.project, row.expectedTrace), row.id).toEqual({ ok: true });
      }
    }
  });

  it("fails when a committed expected vector is deliberately altered", () => {
    // The inverted inverter output is not committed. This proves the smoke
    // compares observable values and is not a tautology.
    const row = matrix.rows.find((entry) => entry.id === "comb-not");
    expect(row?.expectedTruth?.length).toBeGreaterThan(0);
    if (!row?.expectedTruth) return;
    const xml = readFileSync(join(repoRoot, row.fixture), "utf8");
    const parsed = parseLogisimProject(xml);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const altered = row.expectedTruth.map((vector) => ({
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

  it("still parses the original package fixtures without changing their contracts", () => {
    const supported = parseLogisimProject(
      readFileSync(join(packageFixtures, "supported-roundtrip.circ"), "utf8"),
    );
    expect(supported.ok).toBe(true);
    if (supported.ok) {
      expect(exportLogisimProject(supported.project).ok).toBe(true);
      expect(classifyProject(supported.project)).toBe("supported");
    }

    const multi = parseLogisimProject(
      readFileSync(join(packageFixtures, "multi-circuit.circ"), "utf8"),
    );
    expect(multi.ok).toBe(true);
    if (multi.ok) {
      expect(exportLogisimProject(multi.project).ok).toBe(true);
      expect(classifyProject(multi.project)).toBe("supported");
    }

    const opaque = parseLogisimProject(
      readFileSync(join(packageFixtures, "opaque-payload.circ"), "utf8"),
    );
    expect(opaque.ok).toBe(true);
    if (opaque.ok) {
      expect(exportLogisimProject(opaque.project).ok).toBe(false);
      expect(classifyProject(opaque.project)).toBe("unsupported");
    }
  });
});
