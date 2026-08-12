import { describe, expect, it } from "vitest";
import type { YComponent } from "@signal-foundry/collab";
import type { Netlist } from "@signal-foundry/simulator-js";
import { StudioSimulationController } from "./controller";

const component = (id: string, typeId: string): YComponent => ({
  id: id as YComponent["id"],
  typeId,
  x: 0,
  y: 0,
  rotation: 0,
  label: id,
});

describe("StudioSimulationController", () => {
  it("cancels a stale asynchronous run when disposed", async () => {
    const controller = new StudioSimulationController();
    controller.dispose();
    expect(
      await controller.run({
        components: [],
        wires: [],
        junctions: [],
        circuitLibrary: {},
        buildNetlist: () => null,
        packedInputValueFor: () => ({ width: 1, bits: ["0"] }),
        inputDrives: {},
        clockPhase: "0",
        revision: 1,
        timed: false,
        componentName: () => "",
        pinName: () => "",
        breakpoints: [],
        prepareWaveSession: () => ({ previousBreakValues: {}, previousWaveTime: 0 }),
        isCurrent: () => false,
      }),
    ).toBeNull();
    controller.dispose();
  });

  it("returns one presentation-ready scalar execution for a stable revision", async () => {
    const controller = new StudioSimulationController();
    const components = [component("in", "C-INPUT"), component("not", "C-NOT")];
    const netlist: Netlist = {
      nodes: ["in-node", "out-node"],
      gates: [
        { id: "in", kind: "INPUT", inputs: [], output: "in-node", drive: "0" },
        { id: "not", kind: "NOT", inputs: ["in-node"], output: "out-node" },
      ],
    };
    const execution = await controller.run({
      components,
      wires: [],
      junctions: [],
      circuitLibrary: {},
      buildNetlist: () => netlist,
      packedInputValueFor: () => ({ width: 1, bits: ["0"] }),
      inputDrives: { in: "1" },
      clockPhase: "0",
      revision: 1,
      timed: false,
      componentName: (value) => value.label,
      pinName: (_value, pin) => pin,
      breakpoints: [],
      prepareWaveSession: () => ({ previousBreakValues: {}, previousWaveTime: 0 }),
      isCurrent: () => true,
    });
    expect(execution?.kind).toBe("scalar");
    if (execution?.kind !== "scalar") return;
    expect(execution.result.values).toMatchObject({ "in-node": "1", "out-node": "0" });
    expect(execution.presentation.values).toMatchObject({ "in-node": "1", "out-node": "0" });
    expect(execution.feedback.kind).toBe("live");
    controller.dispose();
  });
});
