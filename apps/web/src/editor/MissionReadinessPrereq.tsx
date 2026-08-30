import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { MissionReadinessCardProps } from "./missionReadinessCardTypes";

export function MissionReadinessPrereq(props: MissionReadinessCardProps) {
  return (
    <Show when={props.model.prerequisites.length}>
      <div
        class="mt-1.5 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[12px] text-amber-50/95"
        data-prereq-warn
      >
        <span class="font-700">{t("mission.prereqSoftGap", props.locale)}</span>{" "}
        {props.model.prerequisites.join(" · ")}
        <span class="text-muted-foreground"> — {t("mission.prereqSoftGapHint", props.locale)}</span>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-prereq-support-faq
          onClick={() => props.onOpenSupport("progress")}
        >
          {t("mission.prereqSupport", props.locale)}
        </button>
      </div>
    </Show>
  );
}
