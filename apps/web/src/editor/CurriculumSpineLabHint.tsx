import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { type CurriculumSpineView, labHintBeatN, spineSupportTopic } from "./curriculumSpineModel";

export function CurriculumSpineLabHint(props: {
  locale: LocaleId;
  view: CurriculumSpineView;
  openSupport: (topic: string) => void;
  openMission: (missionId: string) => void;
}) {
  return (
    <Show when={props.view.labHint}>
      {(hint) => (
        <div
          class="mt-1.5 flex flex-col gap-1 rounded border border-sky-500/30 bg-sky-500/10 px-2 py-1"
          data-lab-hint
        >
          <Show when={hint().beat}>
            {(b) => (
              <span
                class="text-[12px] font-700 uppercase tracking-wide text-sky-100/90"
                data-lab-hint-beat
                data-lab-hint-beat-n={labHintBeatN(b().beat)}
              >
                {b().label}
              </span>
            )}
          </Show>
          <div class="flex items-center justify-between gap-2">
            <span class="text-[12px] text-sky-50/95">
              {t("rail.continueLab", props.locale)} <span class="font-700">{hint().title}</span>
            </span>
            <Show when={hint().track}>
              <span
                class="rounded-full border border-violet-500/35 bg-violet-500/10 px-1.5 py-0.5 text-[12px] font-700 uppercase tracking-wide text-violet-100"
                data-lab-hint-track
                data-lab-hint-track-kind={hint().track!}
              >
                {hint().trackLabel}
              </span>
            </Show>
            <span class="basis-full text-[12px] leading-snug text-sky-50/80" data-lab-hint-tip>
              {hint().tip}
            </span>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-lab-hint-tip-support-faq
              onClick={() => props.openSupport(spineSupportTopic())}
            >
              {t("lab.hintSupport", props.locale)}
            </button>
            <button
              type="button"
              class="cs-btn cs-btn--sm shrink-0"
              data-lab-hint-go
              onClick={() => props.openMission(hint().stepId)}
            >
              {t("lab.resume", props.locale)}
            </button>
          </div>
        </div>
      )}
    </Show>
  );
}
