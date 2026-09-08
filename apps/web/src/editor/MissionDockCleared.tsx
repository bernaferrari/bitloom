import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { missionCopy } from "../lib/missionCopy";
import type { Mission } from "../lib/missions";
import { MissionPredictionReview } from "./MissionPredictionReview";
import type { MissionPanelCheck } from "./missionPanelTypes";
import { dockSupportTopic } from "./missionDockModel";

export function MissionDockCleared(props: {
  continuation?: { label: string; hint: string } | undefined;
  locale: LocaleId;
  mission: Mission;
  showPathHint: boolean;
  prediction?: Record<string, "0" | "1"> | undefined;
  check?: MissionPanelCheck | null | undefined;
  celebrateActive?: boolean | undefined;
  onNext: () => void;
  onReview: () => void;
}) {
  return (
    <div class="flex h-full min-h-0 flex-col overflow-auto px-3 py-4" data-mission-dock="cleared">
      <div class="mb-2 text-[12px] font-700 uppercase tracking-[0.08em] text-emerald-400/90">
        {t("dock.missionCleared", props.locale)}
      </div>
      <div class="text-[15px] font-650 tracking-normal">
        {props.continuation
          ? t("play.inverterComplete", props.locale)
          : missionCopy(props.mission.id, props.locale, props.mission).title}
      </div>
      <MissionPredictionReview
        locale={props.locale}
        mission={props.mission}
        prediction={props.prediction}
        predLocal={{}}
        check={props.check}
      />
      <p class="mt-2 text-[12px] leading-relaxed text-muted-foreground">
        {props.showPathHint
          ? t("dock.certTrackDone", props.locale)
          : t("dock.clearedWarm", props.locale)}
      </p>
      <Show when={props.continuation}>
        {(next) => (
          <div class="mt-3 rounded-lg border border-border p-3" data-play-board-next>
            <strong class="text-[13px]">{next().label}</strong>
            <p class="mt-1 text-[12px] leading-relaxed">{next().hint}</p>
          </div>
        )}
      </Show>
      <Show when={!props.continuation}>
        <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-dock-cleared-tip>
          {props.showPathHint
            ? t("dock.clearedPathTip", props.locale)
            : t("dock.clearedTip", props.locale)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-dock-cleared-support-faq
          onClick={() => {
            window.dispatchEvent(
              new CustomEvent("cs:open-support", {
                detail: { topic: dockSupportTopic(props.showPathHint) },
              }),
            );
          }}
        >
          {t("dock.clearedSupport", props.locale)}
        </button>
      </Show>
      <Show when={!props.celebrateActive && !props.continuation}>
        <div class="mt-4 flex gap-2" data-dock-clear-actions>
          <button
            type="button"
            class="cs-btn flex-1"
            data-next-mission
            onClick={() => props.onNext()}
          >
            {props.showPathHint
              ? t("dock.choosePath", props.locale)
              : t("dock.nextMission", props.locale)}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--ghost flex-1"
            data-review-circuit
            onClick={() => props.onReview()}
          >
            {t("dock.reviewCircuit", props.locale)}
          </button>
        </div>
      </Show>
      <Show when={!!props.celebrateActive && !props.continuation}>
        <p class="mt-4 text-[12px] text-muted-foreground" data-dock-clear-defer>
          {t("dock.centerToastNext", props.locale)}
        </p>
      </Show>
    </div>
  );
}
