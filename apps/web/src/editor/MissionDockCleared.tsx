import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { missionCopy } from "../lib/missionCopy";
import type { Mission } from "../lib/missions";
import { dockSupportTopic } from "./missionDockModel";

export function MissionDockCleared(props: {
  locale: LocaleId;
  mission: Mission;
  showPathHint: boolean;
  celebrateActive?: boolean | undefined;
  onNext: () => void;
  onReview: () => void;
}) {
  return (
    <div class="flex h-full min-h-0 flex-col px-3 py-4" data-mission-dock="cleared">
      <div class="mb-2 text-[12px] font-700 uppercase tracking-[0.08em] text-emerald-400/90">
        {t("dock.missionCleared", props.locale)}
      </div>
      <div class="text-[15px] font-650 tracking-normal">
        {missionCopy(props.mission.id, props.locale, props.mission).title}
      </div>
      <p class="mt-2 text-[12px] leading-relaxed text-muted-foreground">
        {props.showPathHint
          ? t("dock.certTrackDone", props.locale)
          : t("dock.clearedWarm", props.locale)}
      </p>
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
      <Show when={!props.celebrateActive}>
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
      <Show when={!!props.celebrateActive}>
        <p class="mt-4 text-[12px] text-muted-foreground" data-dock-clear-defer>
          {t("dock.centerToastNext", props.locale)}
        </p>
      </Show>
    </div>
  );
}
