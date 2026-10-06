import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import {
  FIRST_HOUR_BEATS,
  FIRST_HOUR_CAMPAIGN_ID,
  loadFirstHourCampaign,
  type FirstHourBeatId,
  type FirstHourCampaignState,
  type FirstHourDirection,
} from "../lib/firstHourCampaign";
import { uiText as t, type LocaleId, type MessageKey } from "../lib/i18n";
import {
  FIRST_HOUR_CAMPAIGN_CHANGED,
  recordFirstHourOwnershipChoice,
  type FirstHourCampaignChange,
} from "./firstHourCampaignOwner";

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

const DIRECTIONS: readonly Readonly<{
  id: FirstHourDirection;
  label: MessageKey;
  description: MessageKey;
}>[] = [
  { id: "visual", label: "play.direction.visual", description: "play.direction.visualHint" },
  { id: "sound", label: "play.direction.sound", description: "play.direction.soundHint" },
  {
    id: "programmable",
    label: "play.direction.programmable",
    description: "play.direction.programmableHint",
  },
];

export function PlayCampaignProgress(props: {
  projectId: string;
  locale: LocaleId;
  onChooseDirection?: (direction: FirstHourDirection) => void | Promise<void>;
  onOpenWorkload?: () => void | Promise<void>;
  onOpenDemand?: () => void | Promise<void>;
}) {
  const [campaign, setCampaign] = createSignal(
    loadFirstHourCampaign(props.projectId, localStorage),
  );
  onMount(() => {
    const update = (event: Event) => {
      const change = (event as CustomEvent<FirstHourCampaignChange>).detail;
      if (change.projectId === props.projectId) setCampaign(change.state);
    };
    window.addEventListener(FIRST_HOUR_CAMPAIGN_CHANGED, update);
    onCleanup(() => window.removeEventListener(FIRST_HOUR_CAMPAIGN_CHANGED, update));
  });
  const copy = (state: FirstHourCampaignState) => {
    if (state.ownershipChoice) {
      const direction = DIRECTIONS.find((item) => item.id === state.ownershipChoice)!;
      return t("play.campaignComplete", props.locale).replace(
        "{direction}",
        t(direction.label, props.locale),
      );
    }
    return t("play.campaignProgress", props.locale)
      .replace("{done}", String(state.completed.length))
      .replace("{total}", String(FIRST_HOUR_BEATS.length))
      .replace("{goal}", t(GOAL_KEY[state.current], props.locale));
  };
  const ownershipPending = () => campaign().current === "ownership" && !campaign().ownershipChoice;
  const progressAction = () => {
    const stage = campaign().current;
    if (stage === "display-workload" && props.onOpenWorkload)
      return { stage, open: props.onOpenWorkload };
    if (stage === "display-pressure" && props.onOpenDemand)
      return { stage, open: props.onOpenDemand };
    return null;
  };
  const [launchError, setLaunchError] = createSignal(false);
  const [launchPending, setLaunchPending] = createSignal(false);
  const choose = async (direction: FirstHourDirection) => {
    if (launchPending()) return;
    setLaunchPending(true);
    setLaunchError(false);
    try {
      await props.onChooseDirection?.(direction);
      recordFirstHourOwnershipChoice(
        {
          projectId: props.projectId,
          experience: "play",
          campaignId: FIRST_HOUR_CAMPAIGN_ID,
          storage: localStorage,
        },
        direction,
      );
    } catch {
      setLaunchError(true);
    } finally {
      setLaunchPending(false);
    }
  };
  return (
    <div class="cs-play-campaign" data-play-campaign>
      <Show
        when={progressAction()}
        fallback={
          <span class="cs-experience-chrome__progress" data-play-campaign-progress>
            {copy(campaign())}
          </span>
        }
      >
        {(action) => (
          <Button
            variant="outline"
            size="sm"
            data-play-campaign-progress
            data-play-campaign-action={action().stage}
            onClick={() => action().open()}
          >
            {copy(campaign())}
          </Button>
        )}
      </Show>
      <Show when={ownershipPending()}>
        <details class="cs-play-direction" data-play-direction-chooser>
          <summary class="cs-experience-chrome__action" data-play-direction-trigger>
            {t("play.direction.choose", props.locale)}
          </summary>
          <div
            class="cs-play-direction__panel"
            role="group"
            aria-label={t("play.direction.title", props.locale)}
          >
            <strong>{t("play.direction.title", props.locale)}</strong>
            <p>{t("play.direction.blurb", props.locale)}</p>
            <Show when={launchError()}>
              <p role="alert">{t("play.direction.failed", props.locale)}</p>
            </Show>
            <div class="cs-play-direction__options" aria-busy={launchPending()}>
              <For each={DIRECTIONS}>
                {(direction) => (
                  <button
                    type="button"
                    class="cs-play-direction__option"
                    disabled={launchPending()}
                    data-play-direction={direction.id}
                    onClick={() => choose(direction.id)}
                  >
                    <strong>{t(direction.label, props.locale)}</strong>
                    <span>{t(direction.description, props.locale)}</span>
                  </button>
                )}
              </For>
            </div>
          </div>
        </details>
      </Show>
    </div>
  );
}
