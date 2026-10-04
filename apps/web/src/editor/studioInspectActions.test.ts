import { describe, expect, it } from "vitest";
import { createStudioInspectActions } from "./studioInspectActions";
import type { StudioInspectPorts } from "./studioInspectActions";
import type { MissionCheck } from "../lib/missions";
import { createCircuitDoc, placeComponent } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";

function basePorts(over: Partial<StudioInspectPorts> = {}): StudioInspectPorts {
  return {
    locale: () => "en",
    binding: () => undefined,
    selectedOne: () => null,
    nodeByCompPin: () => ({}),
    probeRows: () => [],
    missionCheck: () => null,
    lastFailTrace: () => null,
    simRunning: () => false,
    setSimRunning: () => {},
    runSim: () => {},
    components: () => [],
    wires: () => [],
    inputDrives: () => ({}),
    setInputDrives: () => {},
    setSelectedIds: () => {},
    setSelectedWireIds: () => {},
    signalNames: () => ({}),
    lastEngine: () => null,
    setSimulationDiagnostic: () => {},
    setExplanation: () => {},
    setDebugOpen: () => {},
    setInspectorTab: () => {},
    setRightPanelOpen: () => {},
    setStatus: () => {},
    track: () => {},
    fitSelection: () => {},
    ...over,
  };
}

describe("studioInspectActions", () => {
  it("cannot replace scalar drives with a failure vector during a pending edge", () => {
    const binding = createCircuitDoc(createCircuitId(), "Counter");
    const inputId = placeComponent(binding, "C-INPUT", { x: 0, y: 0 }, { label: "EN" });
    let pending = true;
    let drives = { [inputId]: "0" as "0" | "1" };
    const actions = createStudioInspectActions(
      basePorts({
        binding: () => binding,
        clockStepPending: () => pending,
        inputDrives: () => drives,
        setInputDrives: (next) => {
          drives = { [inputId]: next[inputId] === "1" ? "1" : "0" };
        },
      }),
    );
    expect(actions.applyFailVector({ EN: "1" })).toBe(false);
    expect(drives[inputId]).toBe("0");
    pending = false;
    expect(actions.applyFailVector({ EN: "1" })).toBe(true);
    expect(drives[inputId]).toBe("1");
    binding.doc.destroy();
  });

  it("reports no selection when askWhy finds nothing selected", () => {
    const statuses: string[] = [];
    const actions = createStudioInspectActions(basePorts({ setStatus: (s) => statuses.push(s) }));
    actions.askWhy();
    expect(statuses.length).toBeGreaterThan(0);
  });

  it("selects nothing for fail outputs without a binding", () => {
    const actions = createStudioInspectActions(basePorts());
    expect(actions.selectFailOutputs(["A"])).toBe(false);
    expect(actions.applyFailVector({ A: "1" })).toBe(false);
  });

  it("locates nothing for an ERC issue without an object id", () => {
    let opened = false;
    const actions = createStudioInspectActions(
      basePorts({
        binding: () => ({}) as never,
        setDebugOpen: () => {
          opened = true;
        },
      }),
    );
    actions.locateErcIssue({ objectId: null, code: "E1" });
    expect(opened).toBe(false);
  });

  it("passes the mission check trace through askWhyOnFail", () => {
    const actions = createStudioInspectActions(
      basePorts({
        missionCheck: () =>
          ({
            failIn: { A: "1" },
            failOutputs: ["Y"],
            failRow: 2,
          }) as unknown as MissionCheck,
      }),
    );
    expect(() => actions.askWhyOnFail()).not.toThrow();
  });
});
