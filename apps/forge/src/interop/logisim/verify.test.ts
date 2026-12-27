import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { importCirc } from "./import";
import { compareProjects, verifyRoundTrip } from "./verify";

const files = new URL("../../../../../test-vectors/logisim/", import.meta.url);
const fixture = (name: string) => readFileSync(new URL(name + ".circ", files), "utf8");

it("verifies each supported lab and reports the unsupported shift register", () => {
  const lab = "real-corpus/nishatrhythm-Digital-Logic-Design-Lab/";
  for (const [name, vectors] of [
    ["half-adder", 4],
    ["full-adder", 8],
    ["comparator-2bit", 16],
    ["multiplexer-8to1", 256],
  ] as const) {
    expect(verifyRoundTrip(fixture(lab + name))).toMatchObject({ status: "matched", vectors });
  }
  const report = verifyRoundTrip(fixture(lab + "shift-register-incomplete"));
  expect(report.status).toBe("unsupported");
  expect(report.reasons.join(" ")).toContain("Shift Register");
});

it("checks every circuit and excludes unconnected outputs from matches", () => {
  expect(verifyRoundTrip(fixture("fixtures/reference-scalar-gates"))).toMatchObject({
    status: "matched",
    circuits: 32,
    vectors: 112,
  });
  expect(verifyRoundTrip(fixture("fixtures/clock-unconnected"))).toMatchObject({
    status: "inconclusive",
    reasons: ["main: unconnected output Y"],
  });
});

it("samples both clock edges, reports a changed interface and identifies the first divergent cycle", () => {
  const xml = fixture("fixtures/clock-led");
  expect(verifyRoundTrip(xml)).toMatchObject({
    status: "matched",
    clocks: 1,
    vectors: 1,
    samples: 5,
  });
  const { project } = importCirc(xml);
  const renamed = importCirc(xml.replace('val="Y"', 'val="Z"')).project;
  expect(compareProjects(project, renamed).firstDifference).toMatchObject({
    cycle: 0,
    phase: "pins",
  });
  const broken = structuredClone(project);
  broken.circuits[broken.main]!.wires.length = 0;
  expect(compareProjects(project, broken).firstDifference).toMatchObject({
    cycle: 0,
    phase: "reset",
    pin: "Y",
  });

  const gates = fixture("real-corpus/nishatrhythm-Digital-Logic-Design-Lab/half-adder");
  const baseline = importCirc(gates).project;
  const changed = structuredClone(baseline);
  changed.circuits[changed.main]!.parts.find((p) => p.kind === "and")!.kind = "or";
  expect(compareProjects(baseline, changed)).toMatchObject({
    status: "divergent",
    firstDifference: { cycle: 2, phase: "drive", expected: { v: 0 }, actual: { v: 1 } },
  });
});
