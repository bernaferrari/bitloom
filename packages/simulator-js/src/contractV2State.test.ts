import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  expectedV2StateTrace,
  parseSimulationContractV2State,
  runV2StateVector,
  type V2StateVector,
  type V2StateCheckpoint,
} from "./contractV2State";

const vectorPath = fileURLToPath(
  new URL("../../../test-vectors/simulation-contract-v2-state.json", import.meta.url),
);
const rawDocument = JSON.parse(readFileSync(vectorPath, "utf8")) as unknown;
const document = parseSimulationContractV2State(rawDocument);
const workspace = fileURLToPath(new URL("../../..", import.meta.url));
let temporaryDirectory: string | undefined;

function nextRandom(seed: { value: number }): number {
  seed.value = (seed.value * 1664525 + 1013904223) >>> 0;
  return seed.value / 0x1_0000_0000;
}

function randomLogic(seed: { value: number }): "0" | "1" | "X" | "Z" {
  const values = ["0", "1", "X", "Z"] as const;
  return values[Math.floor(nextRandom(seed) * values.length)]!;
}

function randomPacked(seed: { value: number }, width: number) {
  return {
    width,
    bits: Array.from({ length: width }, () => randomLogic(seed)),
  };
}

function generatedStateVectors(): V2StateVector[] {
  const seed = { value: 0x7a11_ce55 };
  const registerWidth = 4;
  const registerInitial = Array.from({ length: 3 }, () => randomPacked(seed, registerWidth));
  const registerActions = Array.from({ length: 28 }, () => ({
    clock: randomLogic(seed),
    reset: randomLogic(seed),
    data: Array.from({ length: registerInitial.length }, (_, index) =>
      index % 2 === 0
        ? { value: randomPacked(seed, registerWidth) }
        : { registerIndex: Math.floor(nextRandom(seed) * registerInitial.length) },
    ),
    expect: registerInitial.map((value) => value),
  }));
  const registerVector: V2StateVector = {
    id: "generated-register-bank",
    kind: "register-bank",
    width: registerWidth,
    initial: registerInitial,
    actions: registerActions,
  };
  const registerTrace = runV2StateVector(registerVector);
  const completedRegister = {
    ...registerVector,
    actions: registerActions.map((action, index) => ({
      ...action,
      expect: registerTrace[index]!.values!,
    })),
  } satisfies V2StateVector;

  const counterInitial = randomPacked(seed, 5);
  const counterActions = Array.from({ length: 28 }, () => ({
    clock: randomLogic(seed),
    reset: randomLogic(seed),
    enable: randomLogic(seed),
    expect: counterInitial,
  }));
  const counterVector: V2StateVector = {
    id: "generated-counter",
    kind: "counter-trace",
    initial: counterInitial,
    actions: counterActions,
  };
  const counterTrace = runV2StateVector(counterVector);
  const completedCounter = {
    ...counterVector,
    actions: counterActions.map((action, index) => ({
      ...action,
      expect: counterTrace[index]!.value!,
    })),
  } satisfies V2StateVector;

  const addressWidth = 3;
  const dataWidth = 4;
  const ramInitial = Array.from({ length: 2 ** addressWidth }, () => randomPacked(seed, dataWidth));
  const ramActions = Array.from({ length: 32 }, (_, index) => {
    const address = randomPacked(seed, addressWidth);
    if (index % 3 === 0) {
      return {
        type: "read" as const,
        address,
        expect: { value: randomPacked(seed, dataWidth) },
      };
    }
    return {
      type: "write" as const,
      address,
      writeEnable: randomLogic(seed),
      data: randomPacked(seed, dataWidth),
      expect: { cells: ramInitial.map((value) => value) },
    };
  });
  const ramVector: V2StateVector = {
    id: "generated-ram",
    kind: "ram-trace",
    addressWidth,
    dataWidth,
    initial: ramInitial,
    actions: ramActions,
  };
  const ramTrace = runV2StateVector(ramVector);
  const completedRam = {
    ...ramVector,
    actions: ramActions.map((action, index) => {
      const checkpoint = ramTrace[index]!;
      return action.type === "read"
        ? { ...action, expect: { value: checkpoint.value! } }
        : { ...action, expect: { cells: checkpoint.cells! } };
    }),
  } satisfies V2StateVector;

  return [completedRegister, completedCounter, completedRam];
}

afterEach(() => {
  if (temporaryDirectory) rmSync(temporaryDirectory, { recursive: true, force: true });
  temporaryDirectory = undefined;
});

describe("SimulationContractV2 packed state vectors", () => {
  it("executes register, counter, and RAM checkpoints in JavaScript", () => {
    expect(new Set(document.vectors.map((vector) => vector.kind))).toEqual(
      new Set(["register-bank", "counter-trace", "ram-trace"]),
    );
    for (const vector of document.vectors) {
      expect(runV2StateVector(vector), vector.id).toEqual(expectedV2StateTrace(vector));
    }
  });

  it("matches the independent Rust state transitions at every checkpoint", () => {
    const rust = JSON.parse(
      execFileSync(
        "cargo",
        [
          "run",
          "--quiet",
          "-p",
          "simulator-core",
          "--example",
          "contract_v2_state_runner",
          "--",
          vectorPath,
        ],
        { cwd: workspace, encoding: "utf8" },
      ),
    ) as Record<string, V2StateCheckpoint[]>;
    for (const vector of document.vectors) {
      expect(rust[vector.id], vector.id).toEqual(runV2StateVector(vector));
    }
  }, 30_000);

  it("matches Rust across deterministic randomized stateful traces", () => {
    const vectors = generatedStateVectors();
    const generated = {
      contract: "SimulationContractV2",
      profile: "packed-state-v1",
      signalModel: "packed-four-state",
      bitOrder: "msb-first",
      vectors: vectors.map((vector) => ({
        ...vector,
        support: { js: "executable", rust: "executable" },
      })),
    };
    const parsed = parseSimulationContractV2State(generated);
    expect(parsed.vectors).toHaveLength(3);
    temporaryDirectory = mkdtempSync(`${tmpdir()}/signal-foundry-v2-state-`);
    const generatedPath = `${temporaryDirectory}/generated-state.json`;
    writeFileSync(generatedPath, JSON.stringify(generated));
    const rust = JSON.parse(
      execFileSync(
        "cargo",
        [
          "run",
          "--quiet",
          "-p",
          "simulator-core",
          "--example",
          "contract_v2_state_runner",
          "--",
          generatedPath,
        ],
        { cwd: workspace, encoding: "utf8" },
      ),
    ) as Record<string, V2StateCheckpoint[]>;
    for (const vector of parsed.vectors) {
      expect(rust[vector.id], vector.id).toEqual(runV2StateVector(vector));
    }
  }, 60_000);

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
      vectors: {
        kind: string;
        actions: { data?: { value?: { width: number; bits: string[] } }[] }[];
      }[];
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

    const oversized = structuredClone(rawDocument) as {
      vectors: { kind: string; addressWidth?: number; dataWidth?: number }[];
    };
    const oversizedRam = oversized.vectors.find((vector) => vector.kind === "ram-trace")!;
    oversizedRam.addressWidth = 16;
    oversizedRam.dataWidth = 4096;
    expect(() => parseSimulationContractV2State(oversized)).toThrow(/capability/);
  });
});
