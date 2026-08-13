import { beforeAll, describe, expect, it } from "vitest";
import { P0_CATALOG, componentSimulationCapability } from "@signal-foundry/components";
import { createPackedLogicValue, type PackedLogicValue } from "@signal-foundry/core";
import type { YComponent, YWire } from "@signal-foundry/collab";
import { PackedEngineV2, netlistFromCircuit } from "@signal-foundry/simulator-js";
import { createPackedWasmEngine, tryLoadWasm } from "@signal-foundry/simulator-wasm";
import { componentWorldPins } from "../document/componentGeometry";
import { buildPackedStudioNetlist } from "./packedStudioNetlist";

function component(id: string, typeId: string, x: number, y: number): YComponent {
  return { id: id as YComponent["id"], typeId, x, y, rotation: 0, label: id };
}

function pin(componentValue: YComponent, pinId: string) {
  const found = componentWorldPins(componentValue, {}).find((candidate) => candidate.id === pinId);
  if (!found) throw new Error(`missing test pin ${componentValue.id}.${pinId}`);
  return found;
}

function wire(id: string, from: YComponent, fromPin: string, to: YComponent, toPin: string): YWire {
  const start = pin(from, fromPin);
  const end = pin(to, toPin);
  return {
    id: id as YWire["id"],
    points: [start.x, start.y, end.x, end.y],
    start: { componentId: from.id, pinId: fromPin, role: "source" },
    end: { componentId: to.id, pinId: toPin, role: "target" },
    bitWidth: start.width,
  };
}

function packedValue(bits: string): PackedLogicValue {
  return createPackedLogicValue([...bits] as PackedLogicValue["bits"]);
}

function productionTrace(
  components: readonly YComponent[],
  wires: readonly YWire[],
  inputs: readonly Readonly<{ componentId: string; value: PackedLogicValue }>[],
  outputPin: Readonly<{ componentId: string; pinId: string }>,
  transitions: readonly Readonly<{ componentId: string; value: PackedLogicValue }>[][] = [],
) {
  const result = buildPackedStudioNetlist(components, wires);
  expect(result?.ok).toBe(true);
  if (!result?.ok) throw new Error(result.detail);
  const outputNode = result.build.nodeByComponentPin[`${outputPin.componentId}.${outputPin.pinId}`];
  if (!outputNode)
    throw new Error(`missing output node ${outputPin.componentId}.${outputPin.pinId}`);
  const javascript = new PackedEngineV2(result.build.flat);
  const wasm = createPackedWasmEngine(result.build.netlist);
  expect(wasm).not.toBeNull();
  if (!wasm) throw new Error("packed WASM engine unavailable");
  const jsResults: string[] = [];
  const wasmResults: string[] = [];
  try {
    const apply = (
      engine: PackedEngineV2 | NonNullable<typeof wasm>,
      action: Readonly<{ componentId: string; value: PackedLogicValue }>,
    ) => {
      const gateId = result.build.inputGateByComponent[action.componentId];
      if (!gateId) throw new Error(`missing input gate ${action.componentId}`);
      engine.setInput(gateId, action.value);
    };
    for (const action of inputs) {
      apply(javascript, action);
      apply(wasm, action);
    }
    const firstJs = javascript.settle();
    const firstWasm = wasm.settle();
    jsResults.push(firstJs.values[outputNode]?.bits.join("") ?? "missing");
    wasmResults.push(firstWasm.values[outputNode]?.bits.join("") ?? "missing");
    for (const step of transitions) {
      for (const action of step) {
        apply(javascript, action);
        apply(wasm, action);
      }
      const nextJs = javascript.settle();
      const nextWasm = wasm.settle();
      jsResults.push(nextJs.values[outputNode]?.bits.join("") ?? "missing");
      wasmResults.push(nextWasm.values[outputNode]?.bits.join("") ?? "missing");
    }
  } finally {
    wasm.dispose();
  }
  return { jsResults, wasmResults };
}

describe("production simulation catalog coverage", () => {
  beforeAll(async () => {
    expect((await tryLoadWasm()).available).toBe(true);
  });

  it("elaborates every scalar catalog part or marks it structural-only", () => {
    for (const definition of P0_CATALOG) {
      if (componentSimulationCapability(definition.typeId) !== "scalar-v1") continue;
      const netlist = netlistFromCircuit(
        [{ id: "component", typeId: definition.typeId, x: 0, y: 0 }],
        [],
      );
      expect(netlist.gates.length, definition.typeId).toBeGreaterThan(0);
      expect(netlist.gates[0]?.id, definition.typeId).toContain("component");
    }
  });

  it("builds every packed catalog part through the exact-width V2 boundary", () => {
    for (const definition of P0_CATALOG) {
      if (componentSimulationCapability(definition.typeId) !== "packed-v2") continue;
      const result = buildPackedStudioNetlist(
        [
          {
            id: `component-${definition.typeId}`,
            typeId: definition.typeId,
            x: 0,
            y: 0,
            rotation: 0,
            label: "",
          },
        ],
        [],
      );
      expect(result?.ok, definition.typeId).toBe(true);
    }
  });

  it("settles every packed catalog part identically in JS and the production WASM artifact", () => {
    for (const definition of P0_CATALOG) {
      if (componentSimulationCapability(definition.typeId) !== "packed-v2") continue;
      const result = buildPackedStudioNetlist(
        [
          {
            id: `catalog-${definition.typeId}`,
            typeId: definition.typeId,
            x: 0,
            y: 0,
            rotation: 0,
            label: "",
          },
        ],
        [],
      );
      expect(result?.ok, definition.typeId).toBe(true);
      if (!result?.ok) continue;
      const wasm = createPackedWasmEngine(result.build.netlist);
      expect(wasm, definition.typeId).not.toBeNull();
      if (!wasm) continue;
      const javascript = new PackedEngineV2(result.build.flat).settle();
      const production = wasm.settle();
      expect(production.values, definition.typeId).toEqual(javascript.values);
      expect(production.oscillation, definition.typeId).toBe(javascript.oscillation);
      wasm.dispose();
    }
  });

  it("keeps a persisted multi-gate trace identical across JS and production WASM", () => {
    const inputA = component("a", "C-BUS8-INPUT", 0, 12);
    const inputB = component("b", "C-BUS8-INPUT", 0, 32);
    const and = component("and", "C-BUS8-AND", 160, 0);
    const output = component("out", "C-BUS8-OUTPUT", 320, 6);
    const trace = productionTrace(
      [inputA, inputB, and, output],
      [
        wire("wa", inputA, "y", and, "a"),
        wire("wb", inputB, "y", and, "b"),
        wire("wy", and, "y", output, "a"),
      ],
      [
        { componentId: "a", value: packedValue("00001111") },
        { componentId: "b", value: packedValue("11110000") },
      ],
      { componentId: "out", pinId: "a" },
      [[{ componentId: "b", value: packedValue("11111111") }]],
    );
    expect(trace.jsResults).toEqual(["00000000", "00001111"]);
    expect(trace.wasmResults).toEqual(trace.jsResults);
  });

  it("keeps a clocked register trace identical across JS and production WASM", () => {
    const data = component("data", "C-BUS8-INPUT", 0, 12);
    const clock = component("clock", "C-BUS1-INPUT", 0, 80);
    const reset = component("reset", "C-BUS1-INPUT", 0, 112);
    const register = component("register", "C-BUS8-REGISTER", 160, 0);
    const output = component("out", "C-BUS8-OUTPUT", 320, 24);
    const trace = productionTrace(
      [data, clock, reset, register, output],
      [
        wire("wd", data, "y", register, "d"),
        wire("wc", clock, "y", register, "clk"),
        wire("wr", reset, "y", register, "reset"),
        wire("wq", register, "q", output, "a"),
      ],
      [
        { componentId: "data", value: packedValue("10100101") },
        { componentId: "clock", value: packedValue("0") },
        { componentId: "reset", value: packedValue("0") },
      ],
      { componentId: "out", pinId: "a" },
      [[{ componentId: "clock", value: packedValue("1") }]],
    );
    expect(trace.jsResults).toEqual(["00000000", "10100101"]);
    expect(trace.wasmResults).toEqual(trace.jsResults);
  });

  it("keeps structural-only and unknown parts visibly outside simulation", () => {
    expect(componentSimulationCapability("C-NOTE")).toBe("structural-only");
    expect(componentSimulationCapability("C-CONTRACT")).toBe("structural-only");
    expect(componentSimulationCapability("C-NOT-A-REAL-PART")).toBe("unsupported");
  });
});
