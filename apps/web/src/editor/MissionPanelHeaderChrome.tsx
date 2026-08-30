import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { scaffoldHintCopy } from "../lib/missionCopy";
import { dispatchMissionSupport } from "./missionPanelModel";
import type { MissionPanelHeaderProps } from "./missionPanelTypes";
import { MissionPanelHeaderMeta } from "./MissionPanelHeaderMeta";

export function MissionPanelHeaderChrome(props: MissionPanelHeaderProps) {
  const locale = () => props.locale;
  const mission = () => props.mission;
  return (
    <div class="border-b border-border/70 px-3 py-3">
      <MissionPanelHeaderMeta {...props} />
      <Show when={props.copy.desire}>
        <p class="mt-2 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-2 text-[12px] leading-snug text-foreground/90">
          <span class="font-600 text-primary">{t("mission.desireLabel", locale())} </span>
          {props.copy.desire}
        </p>
      </Show>
      <p class="mt-1.5 text-[12px] leading-snug text-muted-foreground">{props.copy.blurb}</p>
      <Show when={!!props.scaffoldHint}>
        <details class="mt-2 text-[12px] leading-snug text-sky-100/90" data-scaffold-help>
          <summary class="cursor-pointer font-600">
            {t("mission.scaffoldSupport", locale())}
          </summary>
          <p class="mt-1.5" data-scaffold-hint>
            {scaffoldHintCopy(mission().id, locale(), props.scaffoldHint)}
          </p>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1.5 w-full"
            data-scaffold-support-faq
            onClick={() => dispatchMissionSupport("testStructure")}
          >
            {t("common.help", locale())}
          </button>
        </details>
      </Show>
    </div>
  );
}
