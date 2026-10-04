import { describe, expect, it } from "vitest";
import {
  createStudioFoundryWidthActions,
  costSnapDelay,
  preserveModules,
} from "./studioFoundryWidthActions";
import type { StudioFoundryWidthPorts } from "./studioFoundryWidthActions";
import { JsEngine, netlistFromCircuit, type Logic } from "@signal-foundry/simulator-js";
import { scoreMachineCircuit } from "../lib/testing/scoreMachineCircuit";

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
  it("unlocks controls when clock preparation fails without advancing the phase", async () => {
    const pending: boolean[] = [];
    const phases: string[] = [];
    const actions = createStudioFoundryWidthActions(
      basePorts({
        setClockStepPending: (next) => pending.push(next),
        setClockPhase: (phase) => phases.push(phase),
        runSim: async () => false,
      }),
    );
    await actions.stepClockEdge();
    expect(pending).toEqual([true, false]);
    expect(phases).toEqual([]);
  });

  it("keeps enable changes out of paused edges until their real simulation settles", async () => {
    const circuit = scoreMachineCircuit("controls");
    const netlist = netlistFromCircuit(circuit.components, circuit.wires);
    const engine = new JsEngine(netlist);
    const id = (label: string) =>
      String(circuit.components.find((part) => part.label === label)!.id);
    let drives: Record<string, Logic> = { [id("CLK")]: "0", [id("EN")]: "1", [id("RESET")]: "0" };
    const simulate = () => {
      for (const [input, value] of Object.entries(drives)) engine.setInput(input, value);
      engine.settle();
    };
    const count = () =>
      ["Q0", "Q1", "Q2", "Q3"].reduce(
        (value, label, bit) =>
          value +
          (engine.get(netlist.gates.find((gate) => gate.id === id(label))!.output) === "1"
            ? 2 ** bit
            : 0),
        0,
      );
    simulate();
    drives[id("CLK")] = "1";
    simulate();
    expect(count()).toBe(1);
    drives[id("EN")] = "0";
    simulate();
    let release!: () => void;
    const prepare = new Promise<void>((resolve) => {
      release = resolve;
    });
    let pending = false;
    const pendingStates: boolean[] = [];
    const actions = createStudioFoundryWidthActions(
      basePorts({
        components: () => circuit.components,
        inputDrives: () => drives,
        setInputDrives: (next) => {
          drives = next;
        },
        setClockStepPending: (next) => {
          pending = next;
          pendingStates.push(next);
        },
        runSim: async () => {
          await prepare;
          simulate();
        },
      }),
    );
    const falling = actions.stepClockEdge();
    const rising = actions.stepClockEdge();
    expect(pending).toBe(true);
    const resume = () => {
      if (!pending) drives[id("EN")] = "1";
    };
    // The existing score remains 1 while preparation waits. A Resume click must
    // not reach the pending paused rise merely because the readout is unchanged.
    resume();
    release();
    await Promise.all([falling, rising]);
    expect(count()).toBe(1);
    expect(drives[id("CLK")]).toBe("1");
    expect(pending).toBe(false);
    expect(pendingStates).toEqual([true, true, true, false]);
    resume();
    simulate();
    expect(count()).toBe(1);
    drives[id("CLK")] = "0";
    simulate();
    drives[id("CLK")] = "1";
    simulate();
    expect(count()).toBe(2);
  });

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
