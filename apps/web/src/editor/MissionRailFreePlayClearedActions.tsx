import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { MISSIONS } from "../lib/missions";
import { hasFreePlayArch, pickElectiveMission } from "./missionRailFreePlayModel";

export function MissionRailFreePlayClearedActions(props: {
  locale: LocaleId;
  done: readonly string[];
  onFirstLight: () => void;
  onSelect: (m: (typeof MISSIONS)[number]) => void;
  onOpenArch?: () => void;
}) {
  return (
    <>
      <button
        type="button"
        class="cs-btn mt-4 w-full"
        data-free-play-elective
        onClick={() => {
          const m = pickElectiveMission(MISSIONS, props.done);
          if (m) props.onSelect(m);
        }}
      >
        {t("rail.openElectiveRing", props.locale)}
      </button>
      <Show when={hasFreePlayArch(props.onOpenArch)}>
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-2 w-full"
          data-free-play-arch
          onClick={() => props.onOpenArch?.()}
        >
          {t("railHost.archWorkbench", props.locale)}
        </button>
      </Show>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-2 w-full"
        data-free-play-start-light
        onClick={props.onFirstLight}
      >
        {t("rail.replayFirstLight", props.locale)}
      </button>
      <p class="mt-3 text-[12px] leading-snug text-muted-foreground" data-free-play-hint>
        {t("railHost.spineDone", props.locale)}
      </p>
    </>
  );
}
