import { describe, expect, it, vi } from "vitest";
import type { Mission } from "../../lib/missions";
import type { MasteryState } from "../../lib/mastery";
import type { OwnershipState } from "../../lib/ownership";
import { createMissionHostActions, type MissionHostActionPorts } from "./missionHostActions";

const mission = {
  id: "sf.test",
  title: "Test mission",
  rows: [{ out: { Y: "1" } }],
  outputs: ["Y"],
  skillIds: ["logic_boolean"],
} as unknown as Mission;

const mastery = (): MasteryState => ({
  evidence: [],
  skills: {},
  completedCapsules: [],
  predictions: {},
});
const ownership = (): OwnershipState => ({ modules: {} });

function ports(overrides: Partial<MissionHostActionPorts> = {}): MissionHostActionPorts {
  const state = {
    mission: mission as Mission | null,
    prediction: { Y: "1" as const },
    mastery: mastery(),
    ownership: ownership(),
    completed: [] as string[],
  };
  return {
    locale: () => "en",
    activeMission: () => state.mission,
    predictionDraft: () => state.prediction,
    setPredictionDraft: (next) => {
      state.prediction = next;
    },
    setPredLocked: vi.fn(),
    setPredictionLocked: vi.fn(),
    setOnboard: vi.fn(),
    runSim: vi.fn(),
    setBlueprintMode: vi.fn(),
    setSimValues: vi.fn(),
    setBossPhase: vi.fn(),
    completedMissions: () => state.completed,
    completeMissionFoundry: vi.fn(),
    markMissionComplete: (id) => ({ completed: [...state.completed, id] }),
    setCompletedMissions: (ids) => {
      state.completed = ids;
    },
    masteryState: () => state.mastery,
    setMasteryState: vi.fn((next) => {
      state.mastery = next;
    }),
    setPrediction: (next) => next,
    ownershipState: () => state.ownership,
    setOwnershipState: vi.fn((next) => {
      state.ownership = next;
    }),
    getPredictionLocked: () => true,
    setStatus: vi.fn(),
    setMissionCheck: vi.fn(),
    setMissionCheckGate: vi.fn(),
    setCheckEpoch: vi.fn((update: (value: number) => number) => update(0)),
    openMissionById: vi.fn(),
    goNextMission: vi.fn(),
    setInspectorTab: vi.fn(),
    setRightPanelOpen: vi.fn(),
    runMissionCheck: vi.fn(),
    onPathChosen: vi.fn(),
    missionTitle: (value) => value.title,
    ...overrides,
  };
}

describe("mission host actions", () => {
  it("commits a correct prediction before scheduling the simulation", async () => {
    const actionPorts = ports();
    const actions = createMissionHostActions(actionPorts);

    actions.onCommitPrediction();
    await new Promise<void>((resolve) => queueMicrotask(resolve));

    expect(actionPorts.setPredLocked).toHaveBeenCalledWith(true);
    expect(actionPorts.setPredictionLocked).toHaveBeenCalledWith(true);
    expect(actionPorts.setMasteryState).toHaveBeenCalled();
    expect(actionPorts.runSim).toHaveBeenCalled();
  });

  it("does not record an incomplete draft as a player prediction", async () => {
    const onPlayCampaignEvent = vi.fn();
    const actionPorts = ports({ predictionDraft: () => ({}), onPlayCampaignEvent });
    createMissionHostActions(actionPorts).onCommitPrediction();
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    expect(actionPorts.setPredLocked).not.toHaveBeenCalled();
    expect(actionPorts.setMasteryState).not.toHaveBeenCalled();
    expect(onPlayCampaignEvent).not.toHaveBeenCalled();
    expect(actionPorts.runSim).not.toHaveBeenCalled();
  });

  it("saves a mistaken prediction without announcing the answer before measurement", async () => {
    const setPrediction = vi.fn((state: MasteryState) => state);
    const actionPorts = ports({ predictionDraft: () => ({ Y: "0" }), setPrediction });
    createMissionHostActions(actionPorts).onCommitPrediction();
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    expect(actionPorts.setPredLocked).toHaveBeenCalledWith(true);
    expect(setPrediction).toHaveBeenCalledWith(expect.anything(), mission.id, true, false);
    expect(actionPorts.setStatus).toHaveBeenCalledWith("Prediction saved");
    expect(actionPorts.runSim).toHaveBeenCalled();
  });

  it("routes blueprint completion through the typed completion boundary and evidence", () => {
    const completeMissionFoundry = vi.fn();
    const actionPorts = ports({ completeMissionFoundry });
    const actions = createMissionHostActions(actionPorts);

    actions.onBlueprintSubmit("Y=1", { ok: true, score: 1 });

    expect(completeMissionFoundry).toHaveBeenCalledWith(mission);
    expect(actionPorts.setMasteryState).toHaveBeenCalled();
    expect(actionPorts.setStatus).toHaveBeenCalledWith(expect.stringContaining("Test mission"));
  });
});
