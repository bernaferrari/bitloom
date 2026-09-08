import { describe, expect, it, vi } from "vitest";
import type { Mission } from "../../lib/missions";
import { hydrateMissionWorkspace } from "./missionHydration";

const mission: Mission = {
  id: "sf.first",
  title: "First",
  blurb: "Build one gate",
  goal: "Y follows A",
  reward: "next",
  inputs: ["A"],
  outputs: ["Y"],
  rows: [{ in: { A: "0" }, out: { Y: "1" } }],
  seed: "not",
};

describe("mission workspace hydration", () => {
  it("merges durable progress and restores the active mission through typed ports", async () => {
    const setCompleted = vi.fn();
    const setActive = vi.fn();
    const openMissionPanel = vi.fn();
    const result = await hydrateMissionWorkspace({
      projectId: "project-1",
      projectMetadata: {},
      loadProgress: () => ({ completed: ["sf.old"], activeId: "sf.first" }),
      loadCampaign: () => ({ completed: ["sf.new"] }),
      saveProgress: vi.fn(),
      patchSession: vi.fn(),
      research: () => ({ unlocked: ["bits"], researched: [] }),
      setResearch: vi.fn(),
      syncResearch: (value) => value,
      unlocks: () => ({ crystallized: ["palette-basics"] }),
      setUnlocks: vi.fn(),
      syncUnlocks: (value) => value,
      setCompleted,
      bumpCampaign: vi.fn(),
      setActiveMission: setActive,
      setActiveMissionId: vi.fn(),
      openMissionPanel,
      syncMissionUi: vi.fn(),
      setStatus: vi.fn(),
      statusText: (key) => key,
      loadMissions: async () => ({
        MISSIONS: [mission],
        missionById: (id) => (id === mission.id ? mission : undefined),
        missionBySeed: () => undefined,
        saveMissionProgress: vi.fn(),
      }),
    });
    expect(result.completedIds).toEqual(["sf.old", "sf.new"]);
    expect(setCompleted).toHaveBeenCalledWith(["sf.old", "sf.new"]);
    expect(setActive).toHaveBeenCalledWith(mission);
    expect(openMissionPanel).toHaveBeenCalledOnce();
  });

  it.each([false, true])(
    "keeps free-play explicit (preserved first machine: %s)",
    async (firstMachine) => {
      sessionStorage.clear();
      if (firstMachine) {
        sessionStorage.setItem("cs:mission:project-2", mission.id);
        sessionStorage.setItem("cs:seed:project-2", "not");
      }
      const setActive = vi.fn();
      const setStatus = vi.fn();
      const result = await hydrateMissionWorkspace({
        projectId: "project-2",
        circuitId: "first",
        projectMetadata: firstMachine
          ? {
              experience: "play",
              playFirstMachineCircuitId: "first",
              workspaceMode: "mission",
              missionId: mission.id,
            }
          : { workspaceMode: "freeplay" },
        sessionStorage,
        loadProgress: () => ({ completed: [] }),
        loadCampaign: () => ({ completed: [] }),
        saveProgress: vi.fn(),
        patchSession: vi.fn(),
        research: () => ({ unlocked: [], researched: [] }),
        setResearch: vi.fn(),
        syncResearch: (value) => value,
        unlocks: () => ({ crystallized: [] }),
        setUnlocks: vi.fn(),
        syncUnlocks: (value) => value,
        setCompleted: vi.fn(),
        bumpCampaign: vi.fn(),
        setActiveMission: setActive,
        setActiveMissionId: vi.fn(),
        openMissionPanel: vi.fn(),
        syncMissionUi: vi.fn(),
        setStatus,
        statusText: (key) => key,
        loadMissions: async () => ({
          MISSIONS: [mission],
          missionById: (id) => (id === mission.id ? mission : undefined),
          missionBySeed: (seed) => (seed === "not" ? mission : undefined),
          saveMissionProgress: vi.fn(),
        }),
      });
      expect(result.loadedMission).toBeNull();
      expect(setActive).toHaveBeenCalledWith(null);
      expect(result.seed).toBeNull();
      expect(setStatus).toHaveBeenCalledWith(firstMachine ? "freePlay" : "blank");
    },
  );
});
