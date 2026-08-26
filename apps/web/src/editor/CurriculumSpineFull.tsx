import { For, Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { CurriculumSpineLabs } from "./CurriculumSpineLabs";
import { CurriculumSpineStageBlock } from "./CurriculumSpineStageBlock";
import {
  type CurriculumSpineView,
  stageChipClasses,
} from "./curriculumSpineModel";

export function CurriculumSpineFull(props: {
  locale: LocaleId;
  view: CurriculumSpineView;
  delayedPathReady: boolean;
  openSupport: (topic: string) => void;
  openMission: (missionId: string) => void;
}) {
  const view = () => props.view;
  return (
    <>
                <Show when={view().certComplete}>
                <CurriculumSpineStageBlock
                  locale={props.locale}
                  view={view()}
                  delayedPathReady={props.delayedPathReady}
                  openSupport={props.openSupport}
                />
                <CurriculumSpineLabs
                  locale={props.locale}
                  view={view()}
                  openSupport={props.openSupport}
                  openMission={props.openMission}
                />
                </Show>
                <Show when={!view().certComplete}>
                  <p class="mt-0.5 text-[12px] leading-snug text-muted-foreground">
                    {t("rail.gate1First", props.locale)}
                  </p>
                </Show>
                <div class="mt-1.5 flex flex-wrap gap-1">
                  <For each={view().chips}>
                    {(chip) => (
                      <span
                        class="rounded-full border px-2 py-0.5 text-[12px] font-700 uppercase tracking-wide"
                        classList={stageChipClasses(chip.state)}
                        data-stage-chip={chip.id}
                      >
                        {chip.label}
                      </span>
                    )}
                  </For>
                </div>
    </>
  );
}
