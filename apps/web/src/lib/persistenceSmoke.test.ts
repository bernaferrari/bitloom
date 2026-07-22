
import { describe, expect, it, beforeEach } from "vitest";
import { saveMissionProgress, loadMissionProgress, markMissionComplete } from "./missions";
import {
  loadAchievements,
  unlockAchievement,
  saveAchievements,
  defaultAchievements,
  achievementsForMission,
} from "./achievements";
import { createAndSaveProject, loadProject, listProjects } from "./projectStore";

describe("local persistence (offline / reload)", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("mission progress survives save/load", () => {
    saveMissionProgress({ completed: ["sf.blink"], activeId: "sf.and" });
    const p = loadMissionProgress();
    expect(p.completed).toContain("sf.blink");
    expect(p.activeId).toBe("sf.and");
    const next = markMissionComplete("sf.and");
    expect(next.completed).toEqual(expect.arrayContaining(["sf.blink", "sf.and"]));
    expect(loadMissionProgress().completed).toContain("sf.and");
  });

  it("achievements unlock and persist", () => {
    const { state, fresh } = unlockAchievement(defaultAchievements(), "first_light");
    expect(fresh).toBe(true);
    expect(state.unlocked).toContain("first_light");
    saveAchievements(state);
    expect(loadAchievements().unlocked).toContain("first_light");
    expect(achievementsForMission("sf.blink").length).toBeGreaterThan(0);
  });

  it("project documents persist in local store", () => {
    const p = createAndSaveProject("Offline Lab");
    expect(loadProject(p.id)?.name).toBe("Offline Lab");
    expect(listProjects().some((x) => x.id === p.id)).toBe(true);
  });
});
