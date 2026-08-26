import { describe, expect, it } from "vitest";
import {
  createStudioMissionUiActions,
  createDemandNudgeAction,
  type StudioMissionUiPorts,
  type StudioDemandNudgePorts,
} from "./studioMissionFlowActions";
import type { Mission } from "../lib/missions";

/** Drains queued microtasks (queueMicrotask callbacks) deterministically. */
async function drainMicrotasks(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

function mission(id: string, overrides: Partial<Mission> = {}): Mission {
  return {
    id,
    title: id,
    blurb: "",
    goal: "",
    reward: "",
    inputs: ["A"],
    outputs: ["Y"],
    rows: [{ in: { A: "0" }, out: { Y: "0" } }],
    ...overrides,
  };
}

function stubUiPorts(overrides: Partial<StudioMissionUiPorts> = {}): StudioMissionUiPorts {
  return {
    locale: () => "en",
    requiresPrediction: () => false,
    setActiveMissionId: () => undefined,
    timedSim: () => false,
    setTimedSim: () => undefined,
    setImplLevel: () => undefined,
    setBlueprintMode: () => undefined,
    setSimValues: () => undefined,
    setBossPhase: () => undefined,
    setPredictionLocked: () => undefined,
    setMissionCheckGate: () => undefined,
    seedMissionBoard: () => undefined,
    setInspectorTab: () => undefined,
    setRightPanelOpen: () => undefined,
    setStatus: () => undefined,
    ...overrides,
  };
}

describe("createStudioMissionUiActions", () => {
  it("syncs blueprint desk mission: blueprint mode on, sim values cleared, board seeded", async () => {
    let blueprintMode = false;
    let simValuesCleared = false;
    let seeded: string | null = null;
    const actions = createStudioMissionUiActions(
      stubUiPorts({
        setBlueprintMode: (on) => {
          blueprintMode = on;
        },
        setSimValues: () => {
          simValuesCleared = true;
        },
        seedMissionBoard: (m) => {
          seeded = m.id;
        },
      }),
    );
    actions.syncMissionUi(mission("sf.alu-or", { scaffold: "blueprint" }));
    expect(blueprintMode).toBe(true);
    expect(simValuesCleared).toBe(true);
    await drainMicrotasks();
    expect(seeded).toBe("sf.alu-or");
  });

  it("arms the timed path for timed missions with an announcement", () => {
    let timedOn = false;
    const status: string[] = [];
    const actions = createStudioMissionUiActions(
      stubUiPorts({
        setTimedSim: () => {
          timedOn = true;
        },
        setStatus: (message) => status.push(message),
      }),
    );
    actions.syncMissionUi(mission("sf.hold-window"));
    expect(timedOn).toBe(true);
    expect(status.length).toBeGreaterThan(0);
  });

  it("leaves the timed path untouched on plain labs", () => {
    let timedOn = false;
    const actions = createStudioMissionUiActions(
      stubUiPorts({
        setTimedSim: () => {
          timedOn = true;
        },
      }),
    );
    actions.syncMissionUi(mission("sf.and"));
    expect(timedOn).toBe(false);
  });

  it("enterBossStaticFinale switches boss phase to static and opens the quest rail", () => {
    let phase = "living" as "living" | "static";
    let tab = "";
    const actions = createStudioMissionUiActions(
      stubUiPorts({
        setBossPhase: (next) => {
          phase = next;
        },
        setInspectorTab: (next) => {
          tab = next;
        },
      }),
    );
    actions.enterBossStaticFinale();
    expect(phase).toBe("static");
    expect(tab).toBe("mission");
  });

  it("ignores null mission without touching gates or blueprint mode", () => {
    let gateTouched = false;
    let blueprintTouched = false;
    const actions = createStudioMissionUiActions(
      stubUiPorts({
        setMissionCheckGate: () => {
          gateTouched = true;
        },
        setBlueprintMode: () => {
          blueprintTouched = true;
        },
      }),
    );
    actions.syncMissionUi(null);
    expect(gateTouched).toBe(false);
    expect(blueprintTouched).toBe(false);
  });
});

describe("createDemandNudgeAction", () => {
  function stubNudgePorts(
    overrides: Partial<StudioDemandNudgePorts> = {},
  ): StudioDemandNudgePorts {
    return {
      locale: () => "en",
      demandNudgeSeen: () => false,
      demandLevel: () => 1,
      setDemandNudgeSeen: () => undefined,
      setDemandLevel: () => undefined,
      setNextUnlockToast: () => undefined,
      ...overrides,
    };
  }

  it("raises demand one step after a clear when not yet seen", () => {
    let level = 1;
    let toast: string | null = null;
    const action = createDemandNudgeAction(
      stubNudgePorts({
        setDemandLevel: (next) => {
          level = next;
        },
        setNextUnlockToast: (next) => {
          toast = next;
        },
      }),
    );
    action.maybeNudgeDemandAfterClear();
    expect(level).toBe(2);
    expect(tookToastWithGoal(toast)).toBe(true);
  });

  it("does nothing once the nudge was already seen", () => {
    let level = 3;
    const action = createDemandNudgeAction(
      stubNudgePorts({
        demandNudgeSeen: () => true,
        setDemandLevel: (next) => {
          level = next;
        },
      }),
    );
    action.maybeNudgeDemandAfterClear();
    expect(level).toBe(3);
  });
});

function tookToastWithGoal(toast: string | null): boolean {
  return typeof toast === "string" && toast.includes("·") && toast.length > 10;
}
