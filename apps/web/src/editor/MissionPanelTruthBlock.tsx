import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { dispatchMissionSupport, truthProgressLabel } from "./missionPanelModel";
import type { MissionPanelProgressProps } from "./missionPanelTypes";

export function MissionPanelTruthBlock(props: MissionPanelProgressProps) {
  const locale = () => props.locale;
  return (
    <Show when={!!props.check}>
      <div
        class="mb-3 rounded-lg border border-border/70 bg-muted/20 px-2.5 py-2"
        data-truth-progress
      >
        <div class="flex items-center justify-between gap-2 text-[12px]">
          <span class="font-600">{t("mission.truthTable", locale())}</span>
          <span class="font-mono text-muted-foreground">
            {truthProgressLabel(props.check!.passed, props.check!.total, props.pct)}
          </span>
        </div>
        <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-background/50">
          <div
            class="h-full rounded-full bg-emerald-500/80 transition-[width]"
            style={{ width: `${props.pct}%` }}
          />
        </div>
        <Show when={!!props.failCoach}>
          <p class="mt-2 text-[12px] leading-snug text-amber-100/90" data-fail-coach>
            {props.failCoach}
          </p>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1.5 w-full"
            data-fail-coach-support-faq
            onClick={() => dispatchMissionSupport("testStructure")}
          >
            {t("mission.failCoachSupport", locale())}
          </button>
        </Show>
        <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-mission-fail-rebuild>
          {t("mission.failRebuild", locale())}
        </p>
      </div>
    </Show>
  );
}
