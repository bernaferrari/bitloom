import { uiText as t, type LocaleId } from "../../lib/i18n";
import { missionCopy } from "../../lib/missionCopy";
import { missionById, type Mission } from "../../lib/missions";
import {
  certificationComplete,
  certificationProgress,
  type CampaignProgress,
  unlockedCapsuleIds,
} from "../../lib/campaignPaths";
import {
  capsuleTitle,
  currentStage,
  firstLabPathStep,
  highestClearedStageIndex,
  labBeatForCapsule,
  labBeatHint,
  labBeatProgress,
  nextLabPathStep,
  stageClearEvent,
  teachingSpineComplete,
} from "../../lib/curriculumStages";
import { nextMissionAfterClear } from "../../lib/nextMission";
import { stageCopy } from "../../lib/stageCopy";

export type MissionClearedToastPlan = {
  title: string;
  offerFold: boolean;
  spineDone?: boolean;
  nextId?: string;
  nextTitle?: string;
  takeaway?: string;
};

export type MissionStageToastPlan = {
  clearedStageId: string | null;
  message: string;
  unlocks: string[];
  nextId: string | null;
  hint: { stageId: string; stepId: string } | null;
  durationMs: number;
};

export type MissionCompletionPlan = {
  completedForSync: string[];
  campaign: CampaignProgress;
  nextId: string | undefined;
  nextTitle: string | undefined;
  clearedToast: MissionClearedToastPlan;
  stageToast: MissionStageToastPlan | null;
  nextUnlockToast: { message: string; durationMs: number } | null;
  clearNextLabId: string | null;
  labHint: { stageId: string; stepId: string } | null;
};

export type MissionCompletionPlanInput = Readonly<{
  mission: Mission;
  beforeCompleted: readonly string[];
  completedAfter: readonly string[];
  campaign: CampaignProgress;
  locale: LocaleId;
  catalogIds: readonly string[];
  takeaway: string;
  offerFold: boolean;
  stageToastVisible?: boolean;
}>;

/**
 * Calculates the durable progression result of a mission clear without touching
 * Solid, storage, or the editor document. The caller applies this plan through
 * its existing state/persistence ports.
 */
export function planMissionCompletion(input: MissionCompletionPlanInput): MissionCompletionPlan {
  const beforeCompleted = [...input.beforeCompleted];
  const completedForSync = Array.from(
    new Set([...(input.campaign.completed ?? []), ...input.completedAfter, input.mission.id]),
  );
  const campaign: CampaignProgress = {
    ...input.campaign,
    completed: completedForSync,
    certificationComplete:
      input.campaign.certificationComplete || certificationComplete(completedForSync),
  };
  const unlocked = unlockedCapsuleIds(campaign);
  const nextId = nextMissionAfterClear({
    completed: completedForSync,
    currentId: input.mission.id,
    unlockedIds: unlocked,
    catalogIds: [...input.catalogIds],
    ...(campaign.pathId != null ? { pathId: campaign.pathId } : {}),
  });
  const next = nextId ? missionById(nextId) : undefined;
  const nextTitle = next ? missionCopy(next.id, input.locale, next).title || next.title : undefined;
  const currentTitle =
    missionCopy(input.mission.id, input.locale, input.mission).title || input.mission.title;
  const clearedToast: MissionClearedToastPlan = {
    title: currentTitle,
    offerFold: input.offerFold,
    spineDone:
      !next &&
      !!campaign.pathId &&
      (teachingSpineComplete(completedForSync) || highestClearedStageIndex(completedForSync) >= 6),
    ...(next?.id ? { nextId: next.id } : {}),
    ...(nextTitle ? { nextTitle } : {}),
    ...(input.takeaway ? { takeaway: input.takeaway } : {}),
  };

  const stageEvent = stageClearEvent(beforeCompleted, completedForSync, input.locale);
  let stageToast: MissionStageToastPlan | null = null;
  if (stageEvent) {
    const clearedTitle = stageCopy(stageEvent.cleared.id, input.locale, stageEvent.cleared).title;
    const nextStageTitle = stageEvent.next
      ? stageCopy(stageEvent.next.id, input.locale, stageEvent.next).title
      : "";
    const unlocks = [...(stageEvent.unlockedTitles ?? [])].slice(0, 6);
    const message = stageEvent.next
      ? t("toast.stageClearedNext", input.locale)
          .replace("{index}", String(stageEvent.cleared.index))
          .replace("{cleared}", clearedTitle)
          .replace("{next}", nextStageTitle)
          .replace(
            "{opens}",
            unlocks.length
              ? t("toast.stageOpens", input.locale).replace(
                  "{list}",
                  unlocks.slice(0, 4).join(", "),
                )
              : "",
          )
      : t("toast.stageClearedSpine", input.locale)
          .replace("{index}", String(stageEvent.cleared.index))
          .replace("{cleared}", clearedTitle);
    const handoff = firstLabPathStep(stageEvent.next);
    stageToast = {
      clearedStageId: stageEvent.cleared.id,
      message,
      unlocks,
      nextId: handoff,
      hint: handoff && stageEvent.next ? { stageId: stageEvent.next.id, stepId: handoff } : null,
      durationMs: 8000,
    };
  } else {
    const beforeBeat = labBeatProgress(currentStage(beforeCompleted), beforeCompleted);
    const afterBeat = labBeatProgress(currentStage(completedForSync), completedForSync);
    if (!input.stageToastVisible && beforeBeat && afterBeat && afterBeat.beat > beforeBeat.beat) {
      const theme = labBeatHint(currentStage(beforeCompleted), beforeBeat.beat, input.locale) ?? "";
      const message = (
        theme
          ? t("toast.beatCleared", input.locale)
          : t("toast.beatCleared", input.locale).replace(" · {theme}", "").replace("{theme}", "")
      )
        .replace("{beat}", String(beforeBeat.beat))
        .replace("{beats}", String(beforeBeat.beats))
        .replace("{theme}", theme);
      stageToast = {
        clearedStageId: null,
        message,
        unlocks: [],
        nextId: nextLabPathStep(completedForSync),
        hint: null,
        durationMs: 5200,
      };
    }
  }

  let nextUnlockToast: MissionCompletionPlan["nextUnlockToast"] = null;
  if (next) {
    const beat = labBeatForCapsule(currentStage(completedForSync), next.id, input.locale);
    nextUnlockToast = {
      message: beat
        ? t("toast.nextMissionBeat", input.locale)
            .replace("{title}", capsuleTitle(next.id, input.locale) || next.title)
            .replace("{beat}", String(beat.beat))
            .replace("{beats}", String(beat.beats))
            .replace("{theme}", beat.theme ? ` · ${beat.theme}` : "")
        : t("toast.nextMission", input.locale).replace(
            "{title}",
            capsuleTitle(next.id, input.locale) || next.title,
          ),
      durationMs: 4200,
    };
  } else if (highestClearedStageIndex(completedForSync) >= 6) {
    nextUnlockToast = { message: t("toast.spineComplete", input.locale), durationMs: 5200 };
  }

  const clearNextLabId =
    nextLabPathStep(completedForSync, input.mission.id) ||
    certificationProgress(completedForSync).nextId ||
    null;
  const stage = currentStage(completedForSync);
  const labHint =
    clearNextLabId && stage?.labPath.includes(clearNextLabId)
      ? { stageId: stage.id, stepId: clearNextLabId }
      : null;

  return {
    completedForSync,
    campaign,
    nextId,
    nextTitle,
    clearedToast,
    stageToast,
    nextUnlockToast,
    clearNextLabId,
    labHint,
  };
}
