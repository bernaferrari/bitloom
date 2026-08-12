import { createPackedLogicValue } from "@signal-foundry/core";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { elaboratePackedNetlistV2 } from "./packedNetlistV2";
import { PackedTimedEngineV2 } from "./packedTimedEngineV2";

const bits = (value: string) => createPackedLogicValue([...value] as ("0" | "1" | "X" | "Z")[]);

describe("PackedTimedEngineV2", () => {
  it("matches the independent Rust transport engine exactly", () => {
    const vectorPath = fileURLToPath(
      new URL("../../../test-vectors/simulation-contract-v2-timing.json", import.meta.url),
    );
    const document = JSON.parse(readFileSync(vectorPath, "utf8")) as {
      contract: string;
      profile: string;
      timing: string;
      vectors: {
        id: string;
        netlist: unknown;
        actions: (
          | {
              type: "scheduleInput";
              gateId: string;
              timePs: number;
              value: ReturnType<typeof bits>;
            }
          | { type: "settleTimed"; expect: { timePs: number; node: string; value: string }[] }
        )[];
      }[];
    };
    expect([document.contract, document.profile, document.timing]).toEqual([
      "SimulationContractV2",
      "packed-timing-combinational-v1",
      "transport",
    ]);
    const javascript = Object.fromEntries(
      document.vectors.map((vector) => {
        const engine = new PackedTimedEngineV2(elaboratePackedNetlistV2(vector.netlist));
        const checkpoints = [];
        for (const action of vector.actions) {
          if (action.type === "scheduleInput")
            engine.scheduleInput(action.gateId, action.value, action.timePs);
          else {
            const checkpoint = engine.settleTimed();
            const nodes = new Set(action.expect.map((item) => item.node));
            expect(
              checkpoint.transitions
                .filter((transition) => nodes.has(transition.node))
                .map((transition) => ({
                  timePs: transition.timePs,
                  node: transition.node,
                  value: transition.value.bits.join(""),
                })),
              vector.id,
            ).toEqual(action.expect);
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
          "contract_v2_timing_runner",
          "--",
          vectorPath,
        ],
        { cwd: workspace, encoding: "utf8" },
      ),
    ) as unknown;
    expect(rust).toEqual(javascript);
  }, 30_000);

  it("retains a pulse shorter than the gate transport delay", () => {
    const flat = elaboratePackedNetlistV2({
      version: "packed-netlist-v2",
      top: "top",
      modules: {
        top: {
          nodes: [
            { id: "a", width: 2 },
            { id: "y", width: 2 },
          ],
          gates: [
            {
              id: "source",
              kind: "input",
              ports: { output: "a" },
              config: { value: { width: 2, bits: ["0", "0"] } },
            },
            {
              id: "invert",
              kind: "unary",
              op: "not",
              ports: { input: "a", output: "y" },
              delayPs: 10,
            },
          ],
        },
      },
    });
    const engine = new PackedTimedEngineV2(flat);
    engine.scheduleInput("top/source", bits("11"), 5);
    engine.scheduleInput("top/source", bits("00"), 8);
    const result = engine.settleTimed();
    expect(
      result.transitions
        .filter((event) => event.node === "top.y")
        .map((event) => [event.timePs, event.value.bits.join("")]),
    ).toEqual([
      [10, "11"],
      [15, "00"],
      [18, "11"],
    ]);
  });

  it("resolves simultaneous drivers atomically", () => {
    const flat = elaboratePackedNetlistV2({
      version: "packed-netlist-v2",
      top: "top",
      modules: {
        top: {
          nodes: [{ id: "bus", width: 1 }],
          gates: [
            {
              id: "left",
              kind: "input",
              ports: { output: "bus" },
              config: { value: { width: 1, bits: ["0"] } },
            },
            {
              id: "right",
              kind: "input",
              ports: { output: "bus" },
              config: { value: { width: 1, bits: ["1"] } },
            },
          ],
        },
      },
    });
    const result = new PackedTimedEngineV2(flat).settleTimed();
    expect(result.transitions).toHaveLength(1);
    expect(result.transitions[0]?.value.bits).toEqual(["X"]);
    expect(result.resolution["top.bus"]?.[0]).toMatchObject({ classification: "contention" });
  });
});
