import { describe, expect, it } from "vitest";
import { createStudioInspectActions } from "./studioInspectActions";
import type { StudioInspectPorts } from "./studioInspectActions";
import type { MissionCheck } from "../lib/missions";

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
  it("reports no selection when askWhy finds nothing selected", () => {
    const statuses: string[] = [];
    const actions = createStudioInspectActions(
      basePorts({ setStatus: (s) => statuses.push(s) }),
    );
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
