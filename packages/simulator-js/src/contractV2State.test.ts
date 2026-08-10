import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  expectedV2StateTrace,
  parseSimulationContractV2State,
  runV2StateVector,
  type V2StateCheckpoint,
} from "./contractV2State";

const vectorPath = fileURLToPath(
  new URL("../../../test-vectors/simulation-contract-v2-state.json", import.meta.url),
);
const rawDocument = JSON.parse(readFileSync(vectorPath, "utf8")) as unknown;
const document = parseSimulationContractV2State(rawDocument);

describe("SimulationContractV2 packed state vectors", () => {
  it("executes register, counter, and RAM checkpoints in JavaScript", () => {
    expect(new Set(document.vectors.map((vector) => vector.kind)))
      .toEqual(new Set(["register-bank", "counter-trace", "ram-trace"]));
    for (const vector of document.vectors) {
      expect(runV2StateVector(vector), vector.id).toEqual(expectedV2StateTrace(vector));
    }
  });

  it("matches the independent Rust state transitions at every checkpoint", () => {
    const workspace = fileURLToPath(new URL("../../..", import.meta.url));
    const rust = JSON.parse(execFileSync(
      "cargo",
      ["run", "--quiet", "-p", "simulator-core", "--example", "contract_v2_state_runner", "--", vectorPath],
      { cwd: workspace, encoding: "utf8" },
    )) as Record<string, V2StateCheckpoint[]>;
    for (const vector of document.vectors) {
      expect(rust[vector.id], vector.id).toEqual(runV2StateVector(vector));
    }
  }, 30_000);

  it("rejects unknown fields and duplicate vector ids", () => {
    const unknown = structuredClone(rawDocument) as { ignored?: boolean };
    unknown.ignored = true;
    expect(() => parseSimulationContractV2State(unknown)).toThrow(/unknown field/);
    const duplicate = structuredClone(rawDocument) as { vectors: { id: string }[] };
    duplicate.vectors[1]!.id = duplicate.vectors[0]!.id;
    expect(() => parseSimulationContractV2State(duplicate)).toThrow(/duplicate/);
  });
});
