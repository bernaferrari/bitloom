import { describe, expect, it } from "vitest";
import type { Mission, MissionCheck } from "../../lib/missions";
import type { StuckState } from "../../lib/steamBridge";
import {
  executeStudioMissionCheck,
  exposeStudioMissionCheck,
  type StudioMissionCheckRunnerPorts,
} from "./runMissionCheck";

function mission(overrides: Partial<Mission> = {}): Mission {
  return {
    id: "sf.and",
    title: "AND",
    blurb: "",
    goal: "",
    reward: "",
    inputs: ["A"],
    outputs: ["Y"],
    rows: [{ in: { A: "0" }, out: { Y: "0" } }],
    ...overrides,
  };
}

function pass(): MissionCheck {
  return { ok: true, missingInputs: [], missingOutputs: [], rows: [], passed: 1, total: 1 };
}

function structureFail(): MissionCheck {
  return {
    ok: false,
    missingInputs: ["A"],
    missingOutputs: [],
    rows: [],
    passed: 0,
    total: 1,
    message: "missing",
  };
}

function truthFail(budgetFail = false): MissionCheck {
  return {
    ok: false,
    missingInputs: [],
    missingOutputs: [],
    rows: [],
    passed: 0,
    total: 1,
    message: "nope",
    budgetFail,
    failIn: { A: "1" },
    failOutputs: ["Y"],
  };
}

function stuck(fails = 1): StuckState {
  return { missionId: "sf.and", fails, lastSig: "sig" };
}

function stubPorts(
  overrides: Partial<StudioMissionCheckRunnerPorts> = {},
): StudioMissionCheckRunnerPorts {
  return {
    hasBinding: () => true,
    components: () => [{ id: "c1", typeId: "C-AND" }],
    wires: () => [{ points: [0, 0, 8, 0] }],
    checkMission: () => pass(),
    activeMission: () => mission(),
    locale: () => "en",
    requirePrediction: () => false,
    getPredictionLocked: () => true,
    blueprintMode: () => false,
    cmosForgeOpened: () => false,
    implLevel: () => "gate",
    bossPhase: () => "living",
    check: () => pass(),
    cmosInspectSatisfied: () => true,
    noteFail: () => stuck(),
    stuckThreshold: () => false,
    formatPredMismatch: () => null,
    selectFailOutputs: () => false,
    applyFailVector: () => undefined,
    simRunning: () => false,
    markOnboard: () => undefined,
    clearSelection: () => undefined,
    setCheck: () => undefined,
    setStuckOpen: () => undefined,
    setCelebrate: () => undefined,
    playFailPulse: () => undefined,
    setFailKind: () => undefined,
    setCollapse: () => undefined,
    setStatus: () => undefined,
    openMissionInspector: () => undefined,
    enterBossStaticFinale: () => undefined,
    setMissionCheck: () => undefined,
    bumpCheckEpoch: () => undefined,
    completeMissionFoundry: () => undefined,
    clearStuck: () => undefined,
    setSimRunning: () => undefined,
    runSim: () => undefined,
    schedule: () => 0,
    ...overrides,
  };
}

describe("executeStudioMissionCheck", () => {
  it("returns undefined when the document binding is missing", () => {
    let checked = false;
    expect(
      executeStudioMissionCheck(
        stubPorts({
          hasBinding: () => false,
          check: () => {
            checked = true;
            return pass();
          },
        }),
      ),
    ).toBeUndefined();
    expect(checked).toBe(false);
  });

  it("returns undefined when no mission is active", () => {
    expect(executeStudioMissionCheck(stubPorts({ activeMission: () => null }))).toBeUndefined();
  });

  it("clears stuck state and completes a passing mission", () => {
    const events: string[] = [];
    const result = executeStudioMissionCheck(
      stubPorts({
        check: () => pass(),
        clearStuck: () => events.push("clear"),
        completeMissionFoundry: (current) => events.push(`pass:${current.id}`),
      }),
    );
    expect(result?.ok).toBe(true);
    expect(events).toEqual(["clear", "pass:sf.and"]);
  });

  it("opens the quest rail when prediction must be locked first", () => {
    const events: string[] = [];
    executeStudioMissionCheck(
      stubPorts({
        requirePrediction: () => true,
        getPredictionLocked: () => false,
        setFailKind: (kind) => events.push(kind),
        openMissionInspector: () => events.push("inspector"),
        playFailPulse: () => events.push("pulse"),
      }),
    );
    expect(events).toEqual(["pulse", "predict", "inspector"]);
  });

  it("marks a structure fail as a test collapse", () => {
    const kinds: string[] = [];
    executeStudioMissionCheck(
      stubPorts({
        check: () => structureFail(),
        setFailKind: (kind) => kinds.push(kind),
      }),
    );
    expect(kinds).toEqual(["test"]);
  });

  it("marks a budget truth fail as a budget collapse", () => {
    const kinds: string[] = [];
    executeStudioMissionCheck(
      stubPorts({
        check: () => truthFail(true),
        setFailKind: (kind) => kinds.push(kind),
      }),
    );
    expect(kinds).toEqual(["budget"]);
  });

  it("enters the static finale after the living boss half", () => {
    const events: string[] = [];
    executeStudioMissionCheck(
      stubPorts({
        activeMission: () => mission({ id: "sf.gate1-boss" }),
        check: () => pass(),
        bossPhase: () => "living",
        enterBossStaticFinale: () => events.push("finale"),
        setMissionCheck: () => events.push("clear-check"),
        bumpCheckEpoch: () => events.push("epoch"),
      }),
    );
    expect(events).toEqual(["finale", "clear-check", "epoch"]);
  });

  it("exposes the runner on a provided window without throwing", () => {
    const run = () => "ok";
    const previous = (globalThis as { window?: unknown }).window;
    const fakeWindow: { __csRunMissionCheck?: () => unknown } = {};
    (globalThis as { window?: unknown }).window = fakeWindow;
    try {
      exposeStudioMissionCheck(run);
      expect(fakeWindow.__csRunMissionCheck).toBe(run);
    } finally {
      (globalThis as { window?: unknown }).window = previous;
    }
  });
});
