import { describe, expect, it } from "vitest";
import { createStudioCompletionActions } from "./studioCompletionActions";
import type { StudioCompletionPorts } from "./studioCompletionActions";

function basePorts(over: Partial<StudioCompletionPorts> = {}): StudioCompletionPorts {
  return {
    locale: () => "en",
    projectId: "p1",
    circuitId: "c1",
    binding: () => undefined,
    canMutate: () => false,
    effectiveRequirePrediction: () => false,
    activeMission: () => null,
    celebrate: () => false,
    setStatus: () => {},
    refresh: () => {},
    dispatchDocumentCommand: (() => null) as never,
    recordRetry: () => {},
    setLastFailTrace: () => {},
    setClearedToast: () => {},
    circuitLibrary: () => ({}),
    setSimulationDiagnostic: () => {},
    boardCostSnap: () => ({ gates: 0, wires: 0, area: 0, delay: 0, modules: 0 }),
    foundryFloor: () => null,
    patchFoundry: () => {},
    hasCmosForgeOpened: () => false,
    implLevel: (() => "gate") as never,
    completedMissions: () => [],
    setCompletedMissions: () => {},
    setMissionCheck: () => {},
    setCheckEpoch: () => {},
    clearTakeaway: () => "",
    shouldOfferFold: () => false,
    stageToast: () => null,
    setCampaignTick: () => {},
    researchProg: () => ({ unlocked: [], researched: [] }) as never,
    setResearchProg: () => {},
    unlockProg: () => ({ unlocked: [] }) as never,
    setUnlockProg: () => {},
    maybeNudgeDemandAfterClear: () => {},
    masteryState: () => ({}) as never,
    setMasteryState: () => {},
    ownershipState: () => ({}) as never,
    setOwnershipState: () => {},
    blueprintMode: () => false,
    grantAchievement: () => {},
    boardBudget: () => ({ gates: 0, wires: 0, delay: 0 }),
    playClearChime: () => {},
    playFailPulse: () => {},
    focusCmosForge: () => {},
    setInspectorTab: () => {},
    setRightPanelOpen: () => {},
    setGhostToast: () => {},
    setStageToast: () => {},
    setStageToastUnlocks: () => {},
    setStageToastNextId: () => {},
    setLabHint: () => {},
    setNextUnlockToast: () => {},
    setClearNextLabId: () => {},
    setCelebrate: () => {},
    setFailKind: (() => {}) as never,
    markStudioOnboardAfterClear: () => {},
    completeStudy: () => {},
    track: () => {},
    documentRevision: () => 0,
    listComponents: () => [],
    listWires: () => [],
    listJunctions: () => [],
    packedInputValueFor: () => ({ bits: [] }),
    inputDrives: () => ({}),
    clockPhase: (() => "0") as never,
    timedSim: () => false,
    simRunning: () => false,
    setSimRunning: () => {},
    componentDisplayName: () => "C",
    pinSignalName: undefined as never,
    breakpoints: () => [],
    prepareWaveSession: () => undefined,
    controller: undefined,
    updateErcDiagnostics: undefined as never,
    rememberPacked: () => {},
    rememberScalar: () => {},
    setSimTimePs: () => {},
    setWireFlow: () => {},
    setSimValues: () => {},
    setPackedSimValues: () => {},
    setNodeByCompPin: () => {},
    setSignalNames: () => {},
    setWaveHistory: () => {},
    setBreakArmed: () => {},
    setSimStats: () => {},
    onBreakpoint: () => {},
    pulseSpeaker: undefined as never,
    setSimNote: () => {},
    collapse: () => false,
    missionOpen: () => false,
    recordError: () => {},
    stuckState: () => ({ fails: 0 }) as never,
    noteMissionCheckFail: () => ({ fails: 1 }) as never,
    setStuckState: () => {},
    setStuckOpen: () => {},
    throughput: () => ({ previousTimePs: 0, executedCycles: 0, simulatedTimePs: 0, toggles: 0 }),
    setThroughput: () => {},
    commitThroughput: () => {},
    components: () => [],
    wireCount: () => 0,
    bossPhase: () => "living",
    enterBossStaticFinale: () => {},
    ...over,
  };
}

describe("studioCompletionActions", () => {
  it("clears the fail trace when a later check passes", () => {
    let cleared = false;
    const actions = createStudioCompletionActions(
      basePorts({
        setLastFailTrace: (t) => {
          if (t === null) cleared = true;
        },
      }),
    );
    actions.recordFailTrace({ ok: true }, "sf.blink");
    expect(cleared).toBe(true);
  });

  it("persists a fail trace keyed by project id", () => {
    const stored: string[] = [];
    const original = sessionStorage.setItem;
    sessionStorage.setItem = (k: string, v: string) => {
      stored.push(k);
    };
    try {
      const actions = createStudioCompletionActions(basePorts());
      actions.recordFailTrace(
        { ok: false, failRow: 2, failIn: { A: "1" }, failOutputs: ["Y"] },
        "sf.and",
      );
      expect(stored[0]).toBe("cs:lastFail:p1");
    } finally {
      sessionStorage.setItem = original;
    }
  });

  it("builds no netlist without a binding", () => {
    const actions = createStudioCompletionActions(basePorts());
    expect(actions.buildNetlist()).toBeNull();
  });

  it("runs sim sync as a no-op without a binding", async () => {
    const actions = createStudioCompletionActions(basePorts());
    await expect(actions.runSimSync()).resolves.toBeUndefined();
  });
});
