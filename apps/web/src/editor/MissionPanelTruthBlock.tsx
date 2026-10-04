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
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="font-600">{t("mission.truthTable", locale())}</span>
          <span class="font-mono text-muted-foreground">
            {truthProgressLabel(props.check!.passed, props.check!.total, props.pct)}
          </span>
        </div>
        <div
          class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-background/50"
          role="progressbar"
          aria-label={t("mission.truthTable", locale())}
          aria-valuemin={0}
          aria-valuemax={props.check!.total}
          aria-valuenow={props.check!.passed}
          aria-valuetext={truthProgressLabel(props.check!.passed, props.check!.total, props.pct)}
        >
          <div
            class="cs-progress-fill h-full rounded-full bg-success/80 cs-progress-transition"
            style={{ "--progress-width": `${props.pct}%` }}
          />
        </div>
        <Show when={!!props.failCoach}>
          <p class="mt-2 text-xs leading-snug text-foreground" data-fail-coach>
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
        <Show when={props.check?.ok === false}>
          <p class="mt-1 text-xs leading-snug text-muted-foreground" data-mission-fail-rebuild>
            {t("mission.failRebuild", locale())}
          </p>
        </Show>
      </div>
    </Show>
  );
}
