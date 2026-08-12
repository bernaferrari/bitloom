import { beforeAll, describe, expect, it } from "vitest";
import type { YComponent, YWire } from "@signal-foundry/collab";
import { createPackedLogicValue } from "@signal-foundry/core";
import { tryLoadWasm } from "@signal-foundry/simulator-wasm";
import type { Netlist } from "@signal-foundry/simulator-js";
import {
  PackedSimulationSessionManager,
  SimulationSessionManager,
} from "./SimulationSession";
import {
  buildSimulationErcInput,
  runSimulationPipeline,
} from "./pipeline";

const component = (id: string, typeId: string, x = 0, y = 0): YComponent => ({
  id: id as YComponent["id"],
  typeId,
  x,
  y,
  rotation: 0,
  label: id,
});

const wire = (id: string, points: number[], bitWidth = 1): YWire => ({
  id: id as YWire["id"],
  points,
  bitWidth,
});

const requestBase = () => ({
  wires: [] as readonly YWire[],
  junctions: [],
  circuitLibrary: {},
  packedInputValueFor: () => createPackedLogicValue(["0"]),
  inputDrives: { in: "1" as const },
  clockPhase: "0" as const,
  revision: 1,
  timed: false,
  simulationSessions: new SimulationSessionManager(),
  packedSimulationSessions: new PackedSimulationSessionManager(),
});

describe("simulation pipeline", () => {
  beforeAll(async () => {
    expect((await tryLoadWasm()).available).toBe(true);
  });

  it("builds the typed ERC input without coupling diagnostics to Solid state", () => {
    const components = [component("in", "C-INPUT")];
    const dangling = wire("dangling", [0, 0, 20, 0]);
    expect(buildSimulationErcInput(components, [dangling], {})).toMatchObject({
      components: [{ id: "in", kind: "C-INPUT", simulationSupport: "supported" }],
      wires: [dangling],
      legacyAmbiguousWireIds: ["dangling"],
    });
  });

  it("uses the scalar session for legacy circuits and returns a settled result", async () => {
    const components = [component("in", "C-INPUT"), component("not", "C-NOT", 100)];
    let buildCalls = 0;
    const netlist: Netlist = {
      nodes: ["in-node", "out-node"],
      gates: [
        { id: "in", kind: "INPUT", inputs: [], output: "in-node", drive: "0" },
        { id: "not", kind: "NOT", inputs: ["in-node"], output: "out-node" },
      ],
    };
    const result = await runSimulationPipeline({
      ...requestBase(),
      components,
      buildNetlist: () => {
        buildCalls += 1;
        return netlist;
      },
    });
    expect(buildCalls).toBe(1);
    expect(result?.kind).toBe("scalar");
    if (result?.kind !== "scalar") return;
    expect(result.result.values).toMatchObject({ "in-node": "1", "out-node": "0" });
    expect(result.erc.components.map((entry) => entry.id)).toEqual(["in", "not"]);
  });

  it("routes a bus circuit through the packed session and preserves provenance", async () => {
    const components = [
      component("input", "C-BUS8-INPUT"),
      component("not", "C-BUS8-NOT", 100),
      component("output", "C-BUS8-OUTPUT", 220),
    ];
    const result = await runSimulationPipeline({
      ...requestBase(),
      components,
      wires: [
        wire("left", [72, 16, 100, 16], 8),
        wire("right", [172, 16, 220, 16], 8),
      ],
      packedInputValueFor: () => createPackedLogicValue([..."10100101"]),
      buildNetlist: () => {
        throw new Error("packed route must not build a scalar netlist");
      },
    });
    expect(result?.kind).toBe("packed");
    if (result?.kind !== "packed") return;
    const outputNode = result.build.nodeByComponentPin["output.a"]!;
    expect(result.result.values[outputNode]?.bits.join("")).toBe("01011010");
    expect(result.build.componentByGate["main/g_1"]).toBe("not");
  });
});
