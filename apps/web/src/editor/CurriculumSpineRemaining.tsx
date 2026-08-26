import { For, Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import {
  type CurriculumSpineView,
  remainingBeatAttr,
  spineSupportTopic,
} from "./curriculumSpineModel";

export function CurriculumSpineRemaining(props: {
  locale: LocaleId;
  view: CurriculumSpineView;
  openSupport: (topic: string) => void;
  openMission: (missionId: string) => void;
}) {
  const view = () => props.view;
  return (
    <>
                <Show when={view().remaining.length}>
                  <div class="mt-1.5" data-stage-remaining>
                    <div class="text-[12px] font-700 text-amber-100/90">{t("rail.stillRequired", props.locale)}</div>
                    <p class="mt-0.5 text-[12px] leading-snug text-amber-50/80" data-stage-required-tip>
                      {t("stage.requiredTip", props.locale)}
                    </p>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-stage-required-support-faq
                      onClick={() => props.openSupport(spineSupportTopic())}
                    >
                      {t("stage.requiredSupport", props.locale)}
                    </button>
                    <div class="mt-1 flex flex-wrap gap-1">
                      <For each={view().remaining}>
                        {(x) => (
                        <button
                          type="button"
                          class="rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[12px] font-600 text-amber-50 hover:border-amber-400/60"
                          data-stage-required-id={x.id}
                          data-stage-required-track={x.track}
                          data-stage-required-beat={remainingBeatAttr(x.beat)}
                          data-still-required-chip
                          title={x.chipTitle}
                          onClick={() => props.openMission(x.id)}
                        >
                          <span class="block">{x.title}</span>
                          <Show when={x.beatLabel}>
                            <span class="block text-[12px] font-700 uppercase tracking-wide opacity-80" data-stage-required-beat-label>
                              {x.beatLabel}
                            </span>
                          </Show>
                        </button>
                        )}
                      </For>
                    </div>
                  </div>
                </Show>
    </>
  );
}
