import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { distinctMasteryProgress, nextDistinctLab } from "../lib/distinctLabs";
import { distinctMasteryBarPct, distinctMasteryLine } from "./missionPanelModel";
import type { MissionPanelProgressProps } from "./missionPanelTypes";

export function MissionPanelMasteryBlock(props: MissionPanelProgressProps) {
  const locale = () => props.locale;
  return (
    <Show when={props.completedIds && !props.primaryCoachOwns}>
      <div
        class="mb-3 rounded-lg border border-border/60 px-2.5 py-2 text-[12px]"
        data-distinct-mastery
      >
        <div class="font-600">{t("mission.distinctMastery", locale())}</div>
        <p class="mt-1 text-muted-foreground" data-distinct-mastery-line>
          {(() => {
            const prog = distinctMasteryProgress(props.completedIds ?? []);
            return distinctMasteryLine(prog.done, prog.total, locale());
          })()}
        </p>
        <Show when={nextDistinctLab(props.completedIds ?? [], props.mission.id)}>
          {(nid) => (
            <p class="mt-1 text-[12px] text-sky-300/90" data-distinct-mastery-next>
              {t("mission.distinctMasteryNext", locale()).replace("{id}", nid())}
            </p>
          )}
        </Show>
        <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-black/40" aria-hidden="true">
          <div
            class="h-full rounded-full bg-sky-500/80"
            style={{
              width: `${distinctMasteryBarPct(
                distinctMasteryProgress(props.completedIds ?? []).done,
                distinctMasteryProgress(props.completedIds ?? []).total,
              )}%`,
            }}
          />
        </div>
      </div>
    </Show>
  );
}
