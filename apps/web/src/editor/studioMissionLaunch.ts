import { resetPredGate } from "../lib/predGate";
import { patchSession } from "../lib/studioSession";
import type { Mission } from "../lib/missions";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { resolveWorkspaceLaunch, isFirstMachineCircuit } from "./workspace/workspaceLaunch";
import type { LearningAssessment } from "../lib/learningEvidence";
import { loadPlayOnboarding, PLAY_FIRST_LIGHT_MISSION_ID } from "../lib/playOnboarding";
import { FIRST_HOUR_CAMPAIGN_ID } from "../lib/firstHourCampaign";

type StudioMissionLaunchPorts = {
  projectId: string;
  circuitId?: string;
  locale: LocaleId;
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
  if (isFirstMachineCircuit(ports.metadata(), ports.circuitId)) {
    resetPredGate(false);
    patchSession({
      missionId: null,
      check: null,
      prediction: {},
      predictionLocked: true,
      blueprintMode: false,
      cmosForgeOpened: false,
    });
    ports.setActiveMission(null);
    ports.setActiveMissionId("");
    ports.setStatus(ports.freePlayStatus());
    return;
  }
  if (ports.metadata().experience === "classroom") {
    ports.setActiveMission(null);
    ports.setActiveMissionId("");
    ports.setStatus(t("classroom.editorStatus", ports.locale));
    return;
  }
  if (ports.metadata().experience === "studio" && !ports.learningAssessment()) {
    ports.setActiveMission(null);
    ports.setActiveMissionId("");
    ports.setStatus(ports.freePlayStatus());
    return;
  }
  try {
    const mod = await import("../lib/missions");
    if (ports.activeMission()) return;
    const missionId = sessionStorage.getItem(`cs:mission:${ports.projectId}`);
    const seed = sessionStorage.getItem(`cs:seed:${ports.projectId}`);
    const launch = resolveWorkspaceLaunch({
      metadata: ports.metadata(),
      ...(ports.circuitId ? { circuitId: ports.circuitId } : {}),
      sessionFreePlay: sessionStorage.getItem(`cs:freePlay:${ports.projectId}`) === "1",
      sessionMissionId: missionId,
      sessionSeed: seed,
    });
    const playFirstLight =
      ports.metadata().experience === "play" &&
      ports.metadata().playCampaign === FIRST_HOUR_CAMPAIGN_ID;
    const playFirstLightOnboarding = playFirstLight && !launch.missionId;
    const playOnboardingBeat = playFirstLightOnboarding
      ? loadPlayOnboarding(
          ports.projectId,
          typeof localStorage === "undefined" ? undefined : localStorage,
        ).beat
      : null;
    // The first Play launch has no durable mission id and should open the
    // inverter onboarding. Once the player chooses an ownership direction,
    // persistWorkspaceMode stores that real mission id; it must win on reload
    // or the completed first-hour choice would silently reset to first light.
    const mission =
      (playFirstLightOnboarding ? mod.missionById("sf.blink") : undefined) ??
      mod.missionById(launch.missionId) ??
      mod.missionBySeed(seed || undefined) ??
      (launch.freePlay ? null : mod.MISSIONS[0]);
    if (mission) {
      const assessment = ports.learningAssessment();
      const playMission = playFirstLightOnboarding
        ? playOnboardingBeat === 2
          ? {
              ...mission,
              id: "sf.blink",
              requirePrediction: true,
              goal: t("play.onboarding.beat2", ports.locale),
            }
          : {
              ...mission,
              id: PLAY_FIRST_LIGHT_MISSION_ID,
              requirePrediction: false,
              goal: t("play.onboarding.beat1", ports.locale),
            }
        : mission;
      ports.setActiveMission(
        assessment?.missionId === playMission.id
          ? heldOutMissionView(playMission, assessment.objective)
          : playMission,
      );
      ports.setStatus(
        playFirstLightOnboarding
          ? t(
              playOnboardingBeat === 2 ? "play.onboarding.beat2" : "play.onboarding.beat1",
              ports.locale,
            )
          : ports.missionStatus(mission),
      );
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
