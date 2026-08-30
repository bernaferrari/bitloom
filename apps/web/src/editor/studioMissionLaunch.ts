import type { Mission } from "../lib/missions";
import { resolveWorkspaceLaunch } from "./workspace/workspaceLaunch";
import type { LearningAssessment } from "../lib/learningEvidence";

type StudioMissionLaunchPorts = {
  projectId: string;
  metadata: () => Readonly<Record<string, string>>;
  learningAssessment: () => LearningAssessment | null;
  activeMission: () => Mission | null;
  setActiveMission: (mission: Mission | null) => void;
  setActiveMissionId: (id: string | null) => void;
  setStatus: (status: string) => void;
  missionStatus: (mission: Mission) => string;
  blankStatus: () => string;
  freePlayStatus: () => string;
};

function heldOutMissionView(mission: Mission, objective: string): Mission {
  const { hint: _withheldHint, ...safeMission } = mission;
  return {
    ...safeMission,
    blurb: "",
    goal: objective,
    rows: [],
    requirePrediction: false,
  };
}

/** Resolve a workspace's durable/session launch state and select its first mission. */
export async function loadInitialStudioMission(ports: StudioMissionLaunchPorts): Promise<void> {
  if (ports.activeMission()) return;
  try {
    const mod = await import("../lib/missions");
    if (ports.activeMission()) return;
    const missionId = sessionStorage.getItem(`cs:mission:${ports.projectId}`);
    const seed = sessionStorage.getItem(`cs:seed:${ports.projectId}`);
    const launch = resolveWorkspaceLaunch({
      metadata: ports.metadata(),
      sessionFreePlay: sessionStorage.getItem(`cs:freePlay:${ports.projectId}`) === "1",
      sessionMissionId: missionId,
      sessionSeed: seed,
    });
    const mission =
      mod.missionById(launch.missionId) ??
      mod.missionBySeed(seed || undefined) ??
      (launch.freePlay ? null : mod.MISSIONS[0]);
    if (mission) {
      const assessment = ports.learningAssessment();
      ports.setActiveMission(
        assessment?.missionId === mission.id
          ? heldOutMissionView(mission, assessment.objective)
          : mission,
      );
      ports.setStatus(ports.missionStatus(mission));
      return;
    }
    if (launch.freePlay || launch.blank) {
      ports.setActiveMission(null);
      ports.setStatus(launch.blank ? ports.blankStatus() : ports.freePlayStatus());
      ports.setActiveMissionId("");
    }
  } catch {
    // Keep free-play usable if optional mission bootstrap fails on a blank desk.
  }
}
