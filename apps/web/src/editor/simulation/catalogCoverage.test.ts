import { beforeAll, describe, expect, it } from "vitest";
import { P0_CATALOG, componentSimulationCapability } from "@signal-foundry/components";
import { PackedEngineV2, netlistFromCircuit } from "@signal-foundry/simulator-js";
import { createPackedWasmEngine, tryLoadWasm } from "@signal-foundry/simulator-wasm";
import { buildPackedStudioNetlist } from "./packedStudioNetlist";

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

  it("keeps structural-only and unknown parts visibly outside simulation", () => {
    expect(componentSimulationCapability("C-NOTE")).toBe("structural-only");
    expect(componentSimulationCapability("C-CONTRACT")).toBe("structural-only");
    expect(componentSimulationCapability("C-NOT-A-REAL-PART")).toBe("unsupported");
  });
});
