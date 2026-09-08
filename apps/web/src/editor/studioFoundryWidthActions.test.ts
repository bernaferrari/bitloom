import { describe, expect, it } from "vitest";
import {
  createStudioFoundryWidthActions,
  costSnapDelay,
  preserveModules,
} from "./studioFoundryWidthActions";
import type { StudioFoundryWidthPorts } from "./studioFoundryWidthActions";

function basePorts(over: Partial<StudioFoundryWidthPorts> = {}): StudioFoundryWidthPorts {
  return {
    locale: () => "en",
    binding: () => undefined,
    canMutate: () => false,
    floor: () => ({ modules: [] }) as never,
    patchFoundry: () => {},
    setArmedFoundryMod: () => {},
    choosePlaceType: () => {},
    setStatus: () => {},
    wallMeterSnap: () => null,
    components: () => [],
    snapToGrid: (pt) => pt,
    dispatchDocumentCommand: () => null,
    activeLayerId: () => "L0",
    setTool: () => {},
    simRunning: () => false,
    setSimRunning: () => {},
    runSim: () => {},
    refresh: () => {},
    probeRows: () => [],
    nodeByCompPin: () => ({}),
    inputDrives: () => ({}),
    setInputDrives: () => {},
    lastEngine: () => null,
    clockPhase: () => "0",
    setClockPhase: () => {},
    edgeWave: () => [],
    setEdgeWave: () => {},
    projectId: "p1",
    liveProject: () => ({ id: "p1" }) as never,
    fallbackProject: { id: "p1" } as never,
    setProjectLive: () => {},
    onSelectCircuit: () => {},
    primaryNext: () => null,
    goNextMission: () => {},
    runMissionCheckRef: { current: null },
    setMissionOpen: () => {},
    setInspectorTab: () => {},
    setRightPanelOpen: () => {},
    ...over,
  };
}

describe("studioFoundryWidthActions", () => {
  it("serializes repeated clock clicks through completed simulations", async () => {
    let phase: "0" | "1" = "0";
    const observed: string[] = [];
    const actions = createStudioFoundryWidthActions(
      basePorts({
        clockPhase: () => phase,
        setClockPhase: (next) => {
          phase = next === "1" ? "1" : "0";
        },
        runSim: async () => {
          await Promise.resolve();
          observed.push(phase);
        },
      }),
    );
    await Promise.all([actions.stepClockEdge(), actions.stepClockEdge()]);
    expect(observed).toEqual(["0", "1", "1", "0"]);
    expect(phase).toBe("0");
  });

  it("keeps the dead spine helpers verbatim", () => {
    expect(costSnapDelay({ delay: 7 })).toEqual({ delay: 7 });
    expect(preserveModules()).toBe(true);
    expect(preserveModules({ wipe: true })).toBe(false);
  });

  it("stamps nothing without a mutable board and reports need-fold", () => {
    const statuses: string[] = [];
    const actions = createStudioFoundryWidthActions(
      basePorts({
        setStatus: (s) => statuses.push(s),
        wallMeterSnap: () => ({ stamp: { need: 3 } }) as never,
      }),
    );
    expect(actions.stampWidthModules()).toEqual([]);
    expect(statuses.length).toBeGreaterThan(0);
  });

  it("chains no wires without a board", () => {
    const dispatched: unknown[] = [];
    const actions = createStudioFoundryWidthActions(
      basePorts({
        dispatchDocumentCommand: (cmd) => {
          dispatched.push(cmd);
          return null;
        },
      }),
    );
    expect(actions.chainWidthModules()).toEqual([]);
    expect(dispatched).toEqual([]);
  });

  it("runPrimaryNext opens the rail for open-rail plans", () => {
    const events: string[] = [];
    const actions = createStudioFoundryWidthActions(
      basePorts({
        primaryNext: () => ({ id: "open_quest", label: "L", detail: "D" }) as never,
        goNextMission: () => events.push("advance"),
        setMissionOpen: (open) => events.push(`mission:${open}`),
        setInspectorTab: (tab) => events.push(`tab:${tab}`),
        setRightPanelOpen: (open) => events.push(`panel:${open}`),
        setStatus: (s) => events.push(`status:${s}`),
      }),
    );
    actions.runPrimaryNext();
    expect(events).toContain("mission:true");
    expect(events).toContain("tab:mission");
    expect(events).toContain("panel:true");
    expect(events).not.toContain("advance");
  });

  it("runPrimaryNext falls back to status when the check runner throws", () => {
    const actions = createStudioFoundryWidthActions(
      basePorts({
        primaryNext: () => ({ id: "test_structure", label: "L", detail: "boom-detail" }) as never,
        runMissionCheckRef: {
          current: () => {
            throw new Error("x");
          },
        },
        setStatus: (s) => {
          if (s === "boom-detail") throw new Error("status-shown");
        },
      }),
    );
    expect(() => actions.runPrimaryNext()).toThrow("status-shown");
  });
});
