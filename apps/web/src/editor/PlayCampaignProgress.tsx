import { createSignal, onCleanup, onMount } from "solid-js";
import { FIRST_HOUR_BEATS, loadFirstHourCampaign, type FirstHourBeatId, type FirstHourCampaignState } from "../lib/firstHourCampaign";
import { uiText as t, type LocaleId, type MessageKey } from "../lib/i18n";
import { FIRST_HOUR_CAMPAIGN_CHANGED, type FirstHourCampaignChange } from "./firstHourCampaignOwner";

const GOAL_KEY: Readonly<Record<FirstHourBeatId, MessageKey>> = {
  "first-light": "play.beat.firstLight",
  inversion: "play.beat.inversion",
  prediction: "play.beat.prediction",
  repetition: "play.beat.repetition",
  "make-chip": "play.beat.makeChip",
  "display-workload": "play.beat.displayWorkload",
  "display-pressure": "play.beat.displayPressure",
  ownership: "play.beat.ownership",
};

export function PlayCampaignProgress(props: { projectId: string; locale: LocaleId }) {
  const [campaign, setCampaign] = createSignal(loadFirstHourCampaign(props.projectId, localStorage));
  onMount(() => {
    const update = (event: Event) => {
      const change = (event as CustomEvent<FirstHourCampaignChange>).detail;
      if (change.projectId === props.projectId) setCampaign(change.state);
    };
    window.addEventListener(FIRST_HOUR_CAMPAIGN_CHANGED, update);
    onCleanup(() => window.removeEventListener(FIRST_HOUR_CAMPAIGN_CHANGED, update));
  });
  const copy = (state: FirstHourCampaignState) =>
    t("play.campaignProgress", props.locale)
      .replace("{done}", String(state.completed.length))
      .replace("{total}", String(FIRST_HOUR_BEATS.length))
      .replace("{goal}", t(GOAL_KEY[state.current], props.locale));
  return <span class="cs-experience-chrome__progress" data-play-campaign-progress>{copy(campaign())}</span>;
}
