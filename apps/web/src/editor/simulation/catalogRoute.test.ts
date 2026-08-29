import { describe, expect, it } from "vitest";
import {
  P0_CATALOG,
  componentSimulationCapability,
  getComponentDef,
} from "@signal-foundry/components";
import { netlistFromCircuit } from "@signal-foundry/simulator-js";
import { buildPackedStudioNetlist } from "./packedStudioNetlist";

const componentAtOrigin = (typeId: string) => ({
  id: `catalog-${typeId}`,
  typeId,
  x: 0,
  y: 0,
  rotation: 0 as const,
  label: typeId,
});

describe("production catalog simulation routes", () => {
  it("has an executable route for every placeable simulation capability", () => {
    const failures: string[] = [];
    for (const definition of P0_CATALOG) {
      const capability = componentSimulationCapability(definition.typeId);
      if (capability === "structural-only") continue;
      if (capability === "unsupported") {
        failures.push(`${definition.typeId}: unsupported capability`);
        continue;
      }
      const component = componentAtOrigin(definition.typeId);
      if (capability === "packed-v2") {
        const result = buildPackedStudioNetlist([component], []);
        if (!result?.ok)
          failures.push(`${definition.typeId}: packed route ${result?.code ?? "missing"}`);
        continue;
      }
      try {
        const netlist = netlistFromCircuit([component], []);
        if (!netlist.gates.some((gate) => gate.id === component.id)) {
          failures.push(`${definition.typeId}: no scalar gate`);
        }
      } catch (error) {
        failures.push(`${definition.typeId}: ${(error as Error).message}`);
      }
    }
    expect(failures).toEqual([]);
  });

  it("keeps catalog geometry pins and capability metadata in lockstep", () => {
    for (const definition of P0_CATALOG) {
      const resolved = getComponentDef(definition.typeId);
      const capability = componentSimulationCapability(definition.typeId);
      expect(resolved, definition.typeId).toBeDefined();
      if (capability !== "structural-only") {
        expect(resolved?.pins.length, definition.typeId).toBeGreaterThan(0);
      }
      expect(capability, definition.typeId).not.toBe("unsupported");
    }
  });
});
