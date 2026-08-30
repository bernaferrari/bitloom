import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

type StageBeat = { beat: number; beats: number; theme?: string | null };

export type StageCompletionToastProps = {
  visible: boolean;
  locale: LocaleId;
  title: string | null;
  unlocks: readonly string[];
  nextMissionTitle: string | null;
  nextBeat: StageBeat | null;
  onOpenProgressSupport: () => void;
  onStartNext: () => void;
};

export function StageCompletionToast(props: StageCompletionToastProps) {
  return (
    <Show when={props.visible && props.title}>
      <div
        class="cs-toast-wrap pointer-events-auto absolute inset-x-0 top-40 z-40 flex justify-center"
        data-stage-toast
      >
        <div
          class="cs-toast pointer-events-auto flex max-w-[min(440px,92vw)] flex-col gap-2"
          role="status"
          style="border-color: color-mix(in oklab, var(--primary) 45%, var(--border))"
        >
          <div>
            <span class="cs-toast-kicker">{t("toast.stageKicker", props.locale)}</span>
            <span class="cs-toast-title">{props.title}</span>
            <div
              class="mt-1 rounded border border-primary/20 bg-primary/5 px-2 py-1 text-[12px] leading-snug"
              data-stage-toast-tip
            >
              <div class="font-650 opacity-90" data-stage-toast-tip-goal>
                {t("toast.stageGateGoal", props.locale)}
              </div>
              <div class="opacity-85" data-stage-toast-tip-blurb>
                {t("toast.stageGateBlurb", props.locale)}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1 w-full"
                data-stage-toast-tip-support-faq
                onClick={props.onOpenProgressSupport}
              >
                {t("toast.stageGateSupport", props.locale)}
              </button>
            </div>
            <Show when={props.unlocks.length > 0}>
              <div class="mt-1 flex flex-wrap gap-1" data-stage-toast-unlocks>
                <span class="basis-full text-[12px] font-700 uppercase tracking-wide opacity-80">
                  {t("toast.stageUnlocksLabel", props.locale)}
                </span>
                <For each={props.unlocks}>
                  {(title) => (
                    <span class="cs-chip cs-chip--xs" data-stage-toast-unlock>
                      {title}
                    </span>
                  )}
                </For>
              </div>
            </Show>
          </div>
          <Show when={props.nextMissionTitle}>
            <div class="flex w-full flex-col gap-1" data-stage-toast-go-wrap>
              <Show when={props.nextBeat}>
                {(beat) => (
                  <span
                    class="text-center text-[12px] font-700 uppercase tracking-wide text-primary/90"
                    data-stage-toast-beat
                    data-stage-toast-beat-n={String(beat().beat)}
                  >
                    {t("toast.stageStartBeat", props.locale)
                      .replace("{beat}", String(beat().beat))
                      .replace("{beats}", String(beat().beats))
                      .replace("{theme}", beat().theme ? ` · ${beat().theme}` : "")}
                  </span>
                )}
              </Show>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-stage-toast-go
                onClick={props.onStartNext}
              >
                {t("toast.stageStart", props.locale)} {props.nextMissionTitle}
              </button>
            </div>
          </Show>
        </div>
      </div>
    </Show>
  );
}
