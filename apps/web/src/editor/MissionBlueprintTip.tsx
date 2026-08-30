import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function MissionBlueprintTip(props: {
  locale: LocaleId;
  missionId: string;
  tip: { goal: string; truth: string } | null;
}) {
  return (
    <Show when={props.tip}>
      {(tip) => (
        <div
          class="mt-2 rounded border border-violet-500/25 bg-violet-500/10 px-2 py-1.5 text-[12px] leading-snug"
          data-blueprint-tip
          data-blueprint-tip-mission={props.missionId}
        >
          <div class="font-650 opacity-90" data-blueprint-tip-goal>
            {t("mission.blueprintTipGoal", props.locale)} — {tip().goal}
          </div>
          <div class="opacity-85" data-blueprint-tip-blurb>
            {t("mission.blueprintTipBlurb", props.locale)}
          </div>
          <div class="mt-0.5 font-mono opacity-80" data-blueprint-tip-truth>
            {tip().truth}
          </div>
        </div>
      )}
    </Show>
  );
}
