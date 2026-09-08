import type { FirstHourCampaignState } from "../lib/firstHourCampaign";
import { studioMissionGlossary } from "./studioMissionRailActions";
import type { StudioMissionRailSurfaceProps } from "./studioMissionRailSurfaceTypes";

export type StudioMissionRailSnapshotPorts = Readonly<{
  playCampaign?: FirstHourCampaignState | null | undefined;
  locale: StudioMissionRailSurfaceProps["locale"];
  mission: StudioMissionRailSurfaceProps["activeMission"] | { id: string } | null;
  foregroundLiving: boolean;
  demandLevel: number;
  demand: StudioMissionRailSurfaceProps["living"]["demand"] | { level: number };
  device: StudioMissionRailSurfaceProps["living"]["device"] | { lamps: readonly unknown[] };
  simulationRunning: boolean;
  demandSatisfied: boolean;
  guide: StudioMissionRailSurfaceProps["living"]["guide"];
  completedMissions: readonly string[];
  tourStep: number;
  onboard: StudioMissionRailSurfaceProps["firstSession"]["onboard"] | { done: boolean };
  onboardComplete: boolean;
  hasPrimaryCoach: boolean;
  showFullRail: boolean;
  delayedPathReady: boolean;
  labHint: { stageId: string; stepId: string } | null;
  readinessVisible: boolean;
  readinessModel: StudioMissionRailSurfaceProps["readiness"]["model"] | { ready: boolean };
  pathChoiceNeeded: boolean;
  examPassed: boolean;
  glossaryTerms: readonly unknown[];
  glossaryFocus: unknown;
  celebrateActive: boolean;
  epoch: number;
  check: StudioMissionRailSurfaceProps["host"]["check"] | { ok: boolean } | null;
  mastery: StudioMissionRailSurfaceProps["host"]["mastery"] | Record<string, unknown>;
  ownership: StudioMissionRailSurfaceProps["host"]["ownership"] | Record<string, unknown>;
  prediction: Record<string, "0" | "1">;
  predictionLocked: boolean;
  blueprintMode: boolean;
  spineComplete?: boolean;
}>;

export function railFirstSessionVisible(
  onboardComplete: boolean,
  hasPrimaryCoach: boolean,
): boolean {
  return !onboardComplete && !hasPrimaryCoach;
}

export function railFirstLightComplete(completedMissions: readonly string[]): boolean {
  return completedMissions.includes("sf.blink");
}

export function createStudioMissionRailSnapshot(
  p: StudioMissionRailSnapshotPorts,
): Omit<StudioMissionRailSurfaceProps, "actions"> {
  const mission = p.mission as StudioMissionRailSurfaceProps["activeMission"];
  return {
    locale: p.locale,
    activeMission: mission,
    foregroundLiving: p.foregroundLiving,
    living: {
      demandLevel: p.demandLevel,
      demand: p.demand as StudioMissionRailSurfaceProps["living"]["demand"],
      device: p.device as StudioMissionRailSurfaceProps["living"]["device"],
      simulationRunning: p.simulationRunning,
      demandSatisfied: p.demandSatisfied,
      guide: p.guide,
    },
    freePlay: {
      spineComplete: p.spineComplete ?? false,
      firstLightComplete: railFirstLightComplete(p.completedMissions),
    },
    firstSession: {
      visible: railFirstSessionVisible(p.onboardComplete, p.hasPrimaryCoach),
      tourStep: p.tourStep,
      onboard: p.onboard as StudioMissionRailSurfaceProps["firstSession"]["onboard"],
    },
    curriculum: {
      completedMissionIds: p.completedMissions,
      activeMissionId: mission?.id ?? null,
      full: p.showFullRail,
      delayedPathReady: p.delayedPathReady,
      labHint: p.labHint,
    },
    readiness: {
      visible: p.readinessVisible,
      model: p.readinessModel as StudioMissionRailSurfaceProps["readiness"]["model"],
    },
    pathHandoff: {
      visible: p.pathChoiceNeeded,
      examPassed: p.examPassed,
    },
    glossary: studioMissionGlossary(mission, p.glossaryTerms, p.glossaryFocus),
    host: {
      playCampaign: p.playCampaign,
      celebrateActive: p.celebrateActive,
      epoch: p.epoch,
      check: p.check as StudioMissionRailSurfaceProps["host"]["check"],
      completedIds: [...p.completedMissions],
      mastery: p.mastery as StudioMissionRailSurfaceProps["host"]["mastery"],
      ownership: p.ownership as StudioMissionRailSurfaceProps["host"]["ownership"],
      prediction: p.prediction,
      predictionLocked: p.predictionLocked,
      blueprintMode: p.blueprintMode,
    },
  };
}
