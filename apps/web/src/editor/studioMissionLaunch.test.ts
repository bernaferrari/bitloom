import { describe, expect, it, vi } from "vitest";
import { loadInitialStudioMission } from "./studioMissionLaunch";
import { FIRST_HOUR_CAMPAIGN_ID } from "../lib/firstHourCampaign";

describe("studio mission launch policy", () => {
  it("does not bootstrap curriculum missions inside a Classroom assignment", async () => {
    const setActiveMission = vi.fn();
    const setActiveMissionId = vi.fn();
    const setStatus = vi.fn();

    await loadInitialStudioMission({
      projectId: "classroom-project",
      locale: "en",
      metadata: () => ({ experience: "classroom", assignmentId: "and-gate-v1" }),
      learningAssessment: () => null,
      activeMission: () => null,
      setActiveMission,
      setActiveMissionId,
      setStatus,
      missionStatus: () => "mission",
      blankStatus: () => "blank",
      freePlayStatus: () => "free play",
    });

    expect(setActiveMission).toHaveBeenCalledWith(null);
    expect(setActiveMissionId).toHaveBeenCalledWith("");
    expect(setStatus).toHaveBeenCalledWith(
      "Assignment project · build here, then return to Tests & submit.",
    );
  });

  it("honors the durable Play mission after an ownership choice", async () => {
    sessionStorage.clear();
    const setActiveMission = vi.fn();

    await loadInitialStudioMission({
      projectId: "play-project",
      locale: "en",
      metadata: () => ({
        experience: "play",
        playCampaign: FIRST_HOUR_CAMPAIGN_ID,
        workspaceMode: "mission",
        missionId: "sf.counter4",
      }),
      learningAssessment: () => null,
      activeMission: () => null,
      setActiveMission,
      setActiveMissionId: vi.fn(),
      setStatus: vi.fn(),
      missionStatus: (mission) => mission.id,
      blankStatus: () => "blank",
      freePlayStatus: () => "free play",
    });

    expect(setActiveMission).toHaveBeenCalledWith(
      expect.objectContaining({ id: "sf.counter4" }),
    );
  });
});
