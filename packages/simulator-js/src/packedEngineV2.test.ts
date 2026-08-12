import { createPackedLogicValue } from "@signal-foundry/core";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { PackedEngineV2 } from "./packedEngineV2";
import { elaboratePackedNetlistV2 } from "./packedNetlistV2";

const bits = (value: string) => createPackedLogicValue([...value] as ("0" | "1" | "X" | "Z")[]);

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
    const workspace = fileURLToPath(new URL("../../..", import.meta.url));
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
