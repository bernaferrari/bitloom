import type { FirstHourCampaignState } from "../lib/firstHourCampaign";
import { uiText as t, type LocaleId, type MessageKey } from "../lib/i18n";
import type { MissionClearedModel } from "./MissionClearedToast";
import { COUNTER_DISPLAY_MISSION_ID, counterDisplayTitle } from "../lib/playVisualMission";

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
): MissionClearedModel | null {
  if (model && campaign?.ownershipChoice === "visual") {
    if (missionId === "sf.counter4") return {
      ...model, nextId: COUNTER_DISPLAY_MISSION_ID, nextTitle: counterDisplayTitle(locale),
      pathChoiceNeeded: false, spineDone: false, offerFold: false,
    };
    if (missionId === COUNTER_DISPLAY_MISSION_ID) return {
      ...model, nextId: null, nextTitle: null, pathChoiceNeeded: false, spineDone: false,
      offerFold: false,
      takeaway: locale === "pt-BR" ? "Os mesmos quatro bits mostram 0–9 e A–F; F volta a 0." : "The same four bits show 0–9 and A–F; F wraps to 0.",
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
