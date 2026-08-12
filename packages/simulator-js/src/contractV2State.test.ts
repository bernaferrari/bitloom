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

  it("rejects malformed checkpoint widths and oversized RAM before execution", () => {
    const registerWidth = structuredClone(rawDocument) as {
      vectors: { kind: string; actions: { data?: { value?: { width: number; bits: string[] } }[] }[] }[];
    };
    const register = registerWidth.vectors.find((vector) => vector.kind === "register-bank")!;
    register.actions[0]!.data![0]!.value = { width: 1, bits: ["0"] };
    expect(() => parseSimulationContractV2State(registerWidth)).toThrow(/data width/);

    const counterWidth = structuredClone(rawDocument) as {
      vectors: { kind: string; actions: { expect?: { width: number; bits: string[] } }[] }[];
    };
    const counter = counterWidth.vectors.find((vector) => vector.kind === "counter-trace")!;
    counter.actions[0]!.expect = { width: 1, bits: ["0"] };
    expect(() => parseSimulationContractV2State(counterWidth)).toThrow(/expectation width/);

    const ramWidth = structuredClone(rawDocument) as {
      vectors: { kind: string; actions: { address?: { width: number; bits: string[] } }[] }[];
    };
    const ram = ramWidth.vectors.find((vector) => vector.kind === "ram-trace")!;
    ram.actions[0]!.address = { width: 1, bits: ["0"] };
    expect(() => parseSimulationContractV2State(ramWidth)).toThrow(/read width/);

    const oversized = structuredClone(rawDocument) as { vectors: { kind: string; addressWidth?: number; dataWidth?: number }[] };
    const oversizedRam = oversized.vectors.find((vector) => vector.kind === "ram-trace")!;
    oversizedRam.addressWidth = 16;
    oversizedRam.dataWidth = 4096;
    expect(() => parseSimulationContractV2State(oversized)).toThrow(/capability/);
  });
});
