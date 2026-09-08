import { createSignal, onCleanup, onMount } from "solid-js";
import { FIRST_HOUR_CAMPAIGN_ID, loadFirstHourCampaign } from "../lib/firstHourCampaign";
import {
  FIRST_HOUR_CAMPAIGN_CHANGED,
  type FirstHourCampaignChange,
} from "./firstHourCampaignOwner";

/** Observe only the current project's opted-in Play campaign. */
export function createPlayCampaignState(
  projectId: string,
  metadata: () => Readonly<Record<string, string>>,
) {
  const [state, setState] = createSignal(loadFirstHourCampaign(projectId, localStorage));
  onMount(() => {
    const update = (event: Event) => {
      const change = (event as CustomEvent<FirstHourCampaignChange>).detail;
      if (change.projectId === projectId) setState(change.state);
    };
    window.addEventListener(FIRST_HOUR_CAMPAIGN_CHANGED, update);
    onCleanup(() => window.removeEventListener(FIRST_HOUR_CAMPAIGN_CHANGED, update));
  });
  return () =>
    metadata().experience === "play" && metadata().playCampaign === FIRST_HOUR_CAMPAIGN_ID
      ? state()
      : null;
}
