import type { FirstHourCampaignState } from "../lib/firstHourCampaign";
import { uiText as t, type LocaleId, type MessageKey } from "../lib/i18n";
import type { MissionClearedModel } from "./MissionClearedToast";
import { scoreMachineStage } from "../lib/playScoreMachine";
import { firstHourDirectionMissionId } from "../lib/firstHourCampaign";

const NEXT: Partial<Record<FirstHourCampaignState["current"], readonly [MessageKey, MessageKey]>> =
  {
    repetition: ["play.beat.repetition", "play.next.repetition"],
    "make-chip": ["play.beat.makeChip", "play.next.makeChip"],
    "display-workload": ["play.beat.displayWorkload", "play.next.displayWorkload"],
    "display-pressure": ["play.beat.displayPressure", "play.next.displayPressure"],
    ownership: ["play.beat.ownership", "play.next.ownership"],
  };

export function playContinuation(
  missionId: string | undefined,
  campaign: FirstHourCampaignState | null | undefined,
  locale: LocaleId,
) {
  if (missionId !== "sf.blink" || !campaign || campaign.ownershipChoice) return undefined;
  const next = NEXT[campaign.current];
  return next ? { label: t(next[0], locale), hint: t(next[1], locale) } : undefined;
}

/** The inverter opens same-board construction, before another curriculum lesson. */
export function playCompletion(
  model: MissionClearedModel | null,
  missionId: string | undefined,
  campaign: FirstHourCampaignState | null | undefined,
  locale: LocaleId,
  metadata?: Readonly<Record<string, string>>,
): MissionClearedModel | null {
  if (model && (metadata?.playMachine === "score" || campaign?.ownershipChoice === "visual")) {
    const stage = scoreMachineStage(missionId);
    if (stage) {
      const next = scoreMachineStage(stage.nextMissionId);
      return {
        ...model,
        title: stage.title[locale],
        nextId: next?.missionId ?? null,
        nextTitle: next?.title[locale] ?? null,
        nextTrack: "build",
        pathChoiceNeeded: false,
        spineDone: false,
        offerFold: false,
        takeaway: t(
          `play.scoreMachine.takeaway.${stage.missionId === "sf.counter4" ? "counter" : stage.missionId === "sf.counter-display" ? "display" : "controls"}`,
          locale,
        ),
      };
    }
  }
  const direction = metadata?.playDirection ?? campaign?.ownershipChoice;
  if (
    model &&
    (direction === "sound" || direction === "programmable") &&
    missionId === firstHourDirectionMissionId(direction)
  ) {
    return {
      ...model,
      nextId: null,
      nextTitle: null,
      pathChoiceNeeded: false,
      spineDone: false,
      offerFold: false,
    };
  }
  const continuation = playContinuation(missionId, campaign, locale);
  if (!model || !continuation) return model;
  return {
    ...model,
    title: t("play.inverterComplete", locale),
    nextId: null,
    nextTitle: null,
    offerFold: campaign?.current === "make-chip",
    continueOnBoard: continuation,
  };
}
