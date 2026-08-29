import { createPackedLogicValue } from "@signal-foundry/core";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { PackedEngineV2 } from "./packedEngineV2";
import { elaboratePackedNetlistV2 } from "./packedNetlistV2";

const bits = (value: string) => createPackedLogicValue([...value] as ("0" | "1" | "X" | "Z")[]);
const workspace = fileURLToPath(new URL("../../..", import.meta.url));
let temporaryDirectory: string | undefined;

function nextRandom(seed: { value: number }): number {
  seed.value = (seed.value * 1664525 + 1013904223) >>> 0;
  return seed.value / 0x1_0000_0000;
}

function randomBits(seed: { value: number }, width: number) {
  const alphabet = ["0", "1", "X", "Z"] as const;
  return createPackedLogicValue(
    Array.from({ length: width }, () => alphabet[Math.floor(nextRandom(seed) * alphabet.length)]!),
  );
}

function generatedPackedNetlistVectors() {
  const seed = { value: 0x2e77_19a1 };
  return Array.from({ length: 12 }, (_, index) => {
    const width = 1 + (index % 8);
    const netlist = {
      version: "packed-netlist-v2" as const,
      top: "top",
      modules: {
        top: {
          nodes: [
            { id: "a", width },
            { id: "b", width },
            { id: "select", width: 1 },
            { id: "inverted", width },
            { id: "combined", width },
            { id: "result", width },
          ],
          gates: [
            {
              id: "input_a",
              kind: "input" as const,
              ports: { output: "a" },
              config: { value: randomBits(seed, width) },
            },
            {
              id: "input_b",
              kind: "input" as const,
              ports: { output: "b" },
              config: { value: randomBits(seed, width) },
            },
            {
              id: "input_select",
              kind: "input" as const,
              ports: { output: "select" },
              config: { value: randomBits(seed, 1) },
            },
            {
              id: "not_gate",
              kind: "unary" as const,
              op: "not" as const,
              ports: { input: "a", output: "inverted" },
            },
            {
              id: "binary_gate",
              kind: "binary" as const,
              op: (index % 3 === 0 ? "and" : index % 3 === 1 ? "or" : "xor") as
                "and" | "or" | "xor",
              ports: { left: "inverted", right: "b", output: "combined" },
            },
            {
              id: "mux_gate",
              kind: "mux" as const,
              ports: { whenZero: "combined", whenOne: "a", select: "select", output: "result" },
            },
          ],
        },
      },
    };
    const engine = new PackedEngineV2(elaboratePackedNetlistV2(netlist));
    const actions: unknown[] = [];
    for (let step = 0; step < 10; step += 1) {
      const values = [
        ["top/input_a", randomBits(seed, width)],
        ["top/input_b", randomBits(seed, width)],
        ["top/input_select", randomBits(seed, 1)],
      ] as const;
      for (const [gateId, value] of values) {
        engine.setInput(gateId, value);
        actions.push({ type: "setInput", gateId, value });
      }
      const result = engine.settle();
      actions.push({
        type: "settle",
        expect: {
          "top.inverted": result.values["top.inverted"]!.bits.join(""),
          "top.combined": result.values["top.combined"]!.bits.join(""),
          "top.result": result.values["top.result"]!.bits.join(""),
        },
      });
    }
    return { id: `generated-netlist-${String(index).padStart(2, "0")}`, netlist, actions };
  });
}

afterEach(() => {
  if (temporaryDirectory) rmSync(temporaryDirectory, { recursive: true, force: true });
  temporaryDirectory = undefined;
});

describe("PackedEngineV2", () => {
  it("matches the independent Rust engine at every shared checkpoint", () => {
    const vectorPath = fileURLToPath(
      new URL(
        "../../../test-vectors/simulation-contract-v2-netlist-execution.json",
        import.meta.url,
      ),
    );
    const document = JSON.parse(readFileSync(vectorPath, "utf8")) as {
      contract: string;
      profile: string;
      timing: string;
      vectors: {
        id: string;
        netlist: unknown;
        actions: (
          | { type: "setInput"; gateId: string; value: ReturnType<typeof bits> }
          | { type: "settle"; expect: Record<string, string> }
        )[];
      }[];
    };
    expect([document.contract, document.profile, document.timing]).toEqual([
      "SimulationContractV2",
      "packed-netlist-v1",
      "none",
    ]);
    const javascript = Object.fromEntries(
      document.vectors.map((vector) => {
        const engine = new PackedEngineV2(elaboratePackedNetlistV2(vector.netlist));
        const checkpoints = [];
        for (const action of vector.actions) {
          if (action.type === "setInput") engine.setInput(action.gateId, action.value);
          else {
            const checkpoint = engine.settle();
            for (const [node, expected] of Object.entries(action.expect)) {
              expect(checkpoint.values[node]?.bits.join(""), `${vector.id}:${node}`).toBe(expected);
            }
            checkpoints.push(checkpoint);
          }
        }
        return [vector.id, checkpoints];
      }),
    );
    const rust = JSON.parse(
      execFileSync(
        "cargo",
        [
          "run",
          "--quiet",
          "-p",
          "simulator-core",
          "--example",
          "contract_v2_netlist_execution_runner",
          "--",
          vectorPath,
        ],
        { cwd: workspace, encoding: "utf8" },
      ),
    ) as unknown;
    expect(rust).toEqual(javascript);
  }, 30_000);

  it("matches Rust across deterministic randomized packed netlist traces", () => {
    const vectors = generatedPackedNetlistVectors();
    const document = {
      contract: "SimulationContractV2",
      profile: "packed-netlist-v1",
      timing: "none",
      vectors,
    };
    temporaryDirectory = mkdtempSync(`${tmpdir()}/signal-foundry-v2-netlist-`);
    const generatedPath = `${temporaryDirectory}/generated-netlists.json`;
    writeFileSync(generatedPath, JSON.stringify(document));
    const javascript = Object.fromEntries(
      vectors.map((vector) => {
        const engine = new PackedEngineV2(elaboratePackedNetlistV2(vector.netlist));
        const checkpoints = [];
        for (const action of vector.actions as (
          | { type: "setInput"; gateId: string; value: ReturnType<typeof bits> }
          | { type: "settle"; expect: Record<string, string> }
        )[]) {
          if (action.type === "setInput") engine.setInput(action.gateId, action.value);
          else checkpoints.push(engine.settle());
        }
        return [vector.id, checkpoints];
      }),
    );
    const rust = JSON.parse(
      execFileSync(
        "cargo",
        [
          "run",
          "--quiet",
          "-p",
          "simulator-core",
          "--example",
          "contract_v2_netlist_execution_runner",
          "--",
          generatedPath,
        ],
        { cwd: workspace, encoding: "utf8" },
      ),
    ) as unknown;
    expect(rust).toEqual(javascript);
  }, 60_000);

  it("settles packed combinational logic and records per-bit contention", () => {
    const flat = elaboratePackedNetlistV2({
      version: "packed-netlist-v2",
      top: "top",
      modules: {
        top: {
          nodes: [
            { id: "a", width: 2 },
            { id: "b", width: 2 },
            { id: "y", width: 2 },
          ],
          gates: [
            {
              id: "a",
              kind: "input",
              ports: { output: "a" },
              config: { value: { width: 2, bits: ["1", "0"] } },
            },
            {
              id: "b",
              kind: "input",
              ports: { output: "b" },
              config: { value: { width: 2, bits: ["1", "1"] } },
            },
            { id: "and", kind: "binary", op: "and", ports: { left: "a", right: "b", output: "y" } },
            {
              id: "other",
              kind: "input",
              ports: { output: "y" },
              config: { value: { width: 2, bits: ["0", "0"] } },
            },
          ],
        },
      },
    });
    const result = new PackedEngineV2(flat).settle();
    expect(result.values["top.y"]?.bits).toEqual(["X", "0"]);
    expect(result.resolution["top.y"]?.[1]).toMatchObject({
      value: "X",
      classification: "contention",
    });
  });

  it("commits two registers from one prior-state snapshot", () => {
    const flat = elaboratePackedNetlistV2({
      version: "packed-netlist-v2",
      top: "top",
      modules: {
        top: {
          nodes: [
            { id: "clock", width: 1 },
            { id: "reset", width: 1 },
            { id: "q0", width: 2 },
            { id: "q1", width: 2 },
          ],
          gates: [
            {
              id: "clock",
              kind: "input",
              ports: { output: "clock" },
              config: { value: { width: 1, bits: ["0"] } },
            },
            {
              id: "reset",
              kind: "input",
              ports: { output: "reset" },
              config: { value: { width: 1, bits: ["0"] } },
            },
            {
              id: "r0",
              kind: "register",
              ports: { data: "q1", clock: "clock", reset: "reset", output: "q0" },
              config: { initial: { width: 2, bits: ["0", "1"] } },
            },
            {
              id: "r1",
              kind: "register",
              ports: { data: "q0", clock: "clock", reset: "reset", output: "q1" },
              config: { initial: { width: 2, bits: ["1", "0"] } },
            },
          ],
        },
      },
    });
    const engine = new PackedEngineV2(flat);
    engine.settle();
    engine.setInput("top/clock", bits("1"));
    const result = engine.settle();
    expect(result.values["top.q0"]?.bits).toEqual(["1", "0"]);
    expect(result.values["top.q1"]?.bits).toEqual(["0", "1"]);
  });

  it("merges possible RAM writes on an ambiguous edge", () => {
    const flat = elaboratePackedNetlistV2({
      version: "packed-netlist-v2",
      top: "top",
      modules: {
        top: {
          nodes: [
            { id: "address", width: 1 },
            { id: "data", width: 2 },
            { id: "we", width: 1 },
            { id: "clock", width: 1 },
            { id: "read", width: 2 },
          ],
          gates: [
            {
              id: "address",
              kind: "input",
              ports: { output: "address" },
              config: { value: { width: 1, bits: ["0"] } },
            },
            {
              id: "data",
              kind: "input",
              ports: { output: "data" },
              config: { value: { width: 2, bits: ["1", "1"] } },
            },
            {
              id: "we",
              kind: "input",
              ports: { output: "we" },
              config: { value: { width: 1, bits: ["1"] } },
            },
            {
              id: "clock",
              kind: "input",
              ports: { output: "clock" },
              config: { value: { width: 1, bits: ["X"] } },
            },
            {
              id: "ram",
              kind: "ram",
              ports: {
                address: "address",
                writeData: "data",
                writeEnable: "we",
                clock: "clock",
                readData: "read",
              },
              config: { addressWidth: 1, dataWidth: 2 },
            },
          ],
        },
      },
    });
    const result = new PackedEngineV2(flat).settle();
    expect(result.values["top.read"]?.bits).toEqual(["X", "X"]);
  });
});
