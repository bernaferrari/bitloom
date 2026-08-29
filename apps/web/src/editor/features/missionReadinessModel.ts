import type { Mission } from "../../lib/missions";
import type { LocaleId } from "../../lib/i18n";
import type { CampaignProgress } from "../../lib/campaignPaths";
import {
  ARCHITECTURE_PATHS,
  PATH_DIFFICULTIES,
  pathChallengeScore,
  unlockedCapsuleIds,
} from "../../lib/campaignPaths";
import { capsuleLockedReason, capsuleTitle } from "../../lib/curriculumStages";
import { difficultyCopy, pathCopy } from "../../lib/pathCopy";
import { missingSkillPrereqs, relatedMissionLinks } from "../../lib/prereqs";
import { masteryDimCopy } from "../../lib/foundryCopy";
import { MASTERY_DIMS } from "../../lib/foundryCurriculum";
import { missionTrackOf } from "../../lib/missionTrack";
import { readinessPercent, type MasteryState } from "../../lib/mastery";
import { hoursForMission, pathHoursLabel, syllabusSummary } from "../../lib/syllabusHours";
import type { MissionReadinessModel } from "../MissionReadinessCard";

function copyTitleBlurb(meta?: { title?: string; blurb?: string } | null): {
  title?: string;
  blurb?: string;
} {
  if (!meta) return {};
  return {
    ...(meta.title === undefined ? {} : { title: meta.title }),
    ...(meta.blurb === undefined ? {} : { blurb: meta.blurb }),
  };
}

export type MissionReadinessInput = Readonly<{
  mission: Mission | null;
  completedMissionIds: readonly string[];
  campaign: CampaignProgress;
  locale: LocaleId;
  mastery: MasteryState;
  missionCheckOk: boolean;
  gateReadiness: number;
  campaignEpoch: number;
  effectiveRequirePrediction: boolean;
  lastFailTrace: Readonly<{
    missionId: string;
    row: number;
    inn: Record<string, string>;
    outs: string[];
  }> | null;
}>;

/** Build the mission rail's curriculum model without reading Solid state. */
export function buildMissionReadinessModel(input: MissionReadinessInput): MissionReadinessModel {
  const completed = [...input.completedMissionIds];
  const summary = syllabusSummary(completed, input.campaign.pathId, input.locale);
  const mission = input.mission;
  const unlocked = unlockedCapsuleIds(input.campaign);
  const path = ARCHITECTURE_PATHS.find((entry) => entry.id === input.campaign.pathId);
  const difficulty = input.campaign.difficulty || "standard";
  const difficultyEntry = PATH_DIFFICULTIES.find((entry) => entry.id === difficulty) ?? {
    title: difficulty,
    blurb: "",
  };
  const skillId = mission?.skillIds?.[0];
  const failTrace =
    input.lastFailTrace && input.lastFailTrace.missionId === mission?.id && !input.missionCheckOk
      ? {
          row: input.lastFailTrace.row,
          inputs: input.lastFailTrace.inn,
          outputs: input.lastFailTrace.outs,
        }
      : null;
  return {
    certDone: summary.certDone,
    certTotal: summary.certTotal,
    hoursDone: summary.hoursDone,
    hoursLeft: summary.hoursLeft,
    currentHours: mission ? hoursForMission(mission.id) : summary.nextHours,
    pathLabel: pathHoursLabel(input.campaign.pathId, input.locale),
    pathHours: summary.totalArcHours,
    pathId: input.campaign.pathId ?? null,
    readiness: readinessPercent(input.mastery),
    track: missionTrackOf(mission),
    difficulty: mission?.difficulty ?? null,
    failTrace,
    prerequisites: missingSkillPrereqs(mission?.skillIds, completed, input.locale),
    related: relatedMissionLinks(mission?.relatedIds, input.locale).map((related) => {
      const open = unlocked.has(related.id) || completed.includes(related.id);
      const reason = open
        ? ""
        : capsuleLockedReason(
            related.id,
            input.campaign.completed,
            !!input.campaign.certificationComplete,
            input.locale,
          ) || "Locked";
      return {
        id: related.id,
        title: capsuleTitle(related.id, input.locale) || related.title,
        open,
        reason,
      };
    }),
    sequentialTip: mission?.domainId === "sequential_timing" || mission?.domainId === "fsm",
    gateReadiness: input.missionCheckOk && mission?.skillIds?.length ? input.gateReadiness : null,
    pathMode:
      input.campaign.pathId || input.campaign.difficulty
        ? {
            id: input.campaign.pathId || "",
            epoch: input.campaignEpoch,
            difficulty,
            difficultyTitle: difficultyCopy(
              difficulty,
              input.locale,
              copyTitleBlurb(difficultyEntry),
            ).title,
            title: path ? pathCopy(path.id, input.locale, path).title : input.campaign.pathId || "",
            requirePrediction: input.effectiveRequirePrediction,
            challengeScore:
              input.campaign.pathId && input.campaign.difficulty
                ? pathChallengeScore(input.campaign.pathId, difficulty)
                : null,
          }
        : null,
    mastery: MASTERY_DIMS.slice(0, 5).map((dimension) => ({
      id: dimension.id,
      title: masteryDimCopy(dimension.id, input.locale, dimension).title,
      blurb: masteryDimCopy(dimension.id, input.locale, dimension).blurb,
      score: skillId ? (input.mastery.skills[skillId]?.dims?.[dimension.id] ?? 0) : 0,
    })),
  };
}
