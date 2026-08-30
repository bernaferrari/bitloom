import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { type CurriculumSpineView, coachAttrSpread } from "./curriculumSpineModel";
import { CurriculumSpineDelayedPath } from "./CurriculumSpineDelayedPath";

export function CurriculumSpineStageBlock(props: {
  locale: LocaleId;
  view: CurriculumSpineView;
  delayedPathReady: boolean;
  openSupport: (topic: string) => void;
}) {
  const view = () => props.view;
  return (
    <>
      <div class="mt-0.5 text-[12px] font-600">{view().currentTitle}</div>
      <Show when={view().beatLabel}>
        <p class="mt-0.5 text-[12px] font-600 leading-snug text-primary/90" data-stage-beat-label>
          {view().beatLabel}
        </p>
      </Show>
      <p class="mt-0.5 text-[12px] text-muted-foreground leading-snug">{view().currentBlurb}</p>
      <Show when={view().showNarrative}>
        <p
          class="mt-1 rounded border border-primary/20 bg-black/20 px-2 py-1 text-[12px] leading-snug text-foreground/90"
          data-stage-narrative
        >
          {view().narrative}
        </p>
      </Show>
      <Show when={view().beatLabel}>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-stage-narrative-support-faq
          onClick={() => props.openSupport("progress")}
        >
          {t("stage.narrativeSupport", props.locale)}
        </button>
      </Show>
      <Show when={view().coach}>
        {(c) => (
          <p class={c().meta.className} title={c().title} {...coachAttrSpread(c().meta.attr)}>
            {c().body}
          </p>
        )}
      </Show>
      <Show when={view().showLabCoachSupport}>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-stage-lab-coach-support-faq
          onClick={() => props.openSupport("progress")}
        >
          {t("stage.labCoachSupport", props.locale)}
        </button>
      </Show>
      <Show when={props.delayedPathReady}>
        <CurriculumSpineDelayedPath locale={props.locale} openSupport={props.openSupport} />
      </Show>
    </>
  );
}
