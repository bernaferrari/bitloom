import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadInitialStudioMission } from "./studioMissionLaunch";
import { FIRST_HOUR_CAMPAIGN_ID } from "../lib/firstHourCampaign";
import { playOnboardingStorageKey } from "../lib/playOnboarding";

describe("studio mission launch policy", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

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

  it("reopens the first machine without adopting the next machine's lesson", async () => {
    const setActiveMission = vi.fn();
    await loadInitialStudioMission({
      projectId: "play-project",
      circuitId: "first",
      locale: "en",
      metadata: () => ({
        experience: "play",
        playFirstMachineCircuitId: "first",
        playCampaign: FIRST_HOUR_CAMPAIGN_ID,
        missionId: "sf.counter4",
      }),
      learningAssessment: () => null,
      activeMission: () => null,
      setActiveMission,
      setActiveMissionId: vi.fn(),
      setStatus: vi.fn(),
      missionStatus: () => "mission",
      blankStatus: () => "blank",
      freePlayStatus: () => "free play",
    });
    expect(setActiveMission).toHaveBeenCalledWith(null);
  });

  it("honors the durable Play mission after an ownership choice", async () => {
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

    expect(setActiveMission).toHaveBeenCalledWith(expect.objectContaining({ id: "sf.counter4" }));
  });

  it("resumes Play on the inverter beat after reloading the seeded board", async () => {
    localStorage.setItem(
      playOnboardingStorageKey("play-project"),
      JSON.stringify({ beat: 2, beat1Complete: true }),
    );
    const setActiveMission = vi.fn();
    const setStatus = vi.fn();

    await loadInitialStudioMission({
      projectId: "play-project",
      locale: "en",
      metadata: () => ({ experience: "play", playCampaign: FIRST_HOUR_CAMPAIGN_ID }),
      learningAssessment: () => null,
      activeMission: () => null,
      setActiveMission,
      setActiveMissionId: vi.fn(),
      setStatus,
      missionStatus: (mission) => mission.id,
      blankStatus: () => "blank",
      freePlayStatus: () => "free play",
    });

    expect(setActiveMission).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "sf.blink",
        goal: "Now make the light turn off when the switch is on.",
        requirePrediction: true,
      }),
    );
    expect(setStatus).toHaveBeenCalledWith("Now make the light turn off when the switch is on.");
  });

  it("does not carry a Play mission into an ordinary Studio handoff", async () => {
    sessionStorage.setItem("cs:mission:shared-project", "sf.blink");
    const setActiveMission = vi.fn();
    const setActiveMissionId = vi.fn();
    const setStatus = vi.fn();

    await loadInitialStudioMission({
      projectId: "shared-project",
      locale: "en",
      metadata: () => ({
        experience: "studio",
        playCampaign: FIRST_HOUR_CAMPAIGN_ID,
        missionId: "sf.blink",
      }),
      learningAssessment: () => null,
      activeMission: () => null,
      setActiveMission,
      setActiveMissionId,
      setStatus,
      missionStatus: () => "mission",
      blankStatus: () => "blank",
      freePlayStatus: () => "studio ready",
    });

    expect(setActiveMission).toHaveBeenCalledWith(null);
    expect(setActiveMissionId).toHaveBeenCalledWith("");
    expect(setStatus).toHaveBeenCalledWith("studio ready");
  });
});
