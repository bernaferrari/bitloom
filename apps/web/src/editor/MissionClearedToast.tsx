import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export type MissionClearedModel = {
  title: string;
  nextTitle: string | null;
  nextId: string | null;
  nextTrack: string;
  nextLabel: string;
  takeaway: string | null;
  pathChoiceNeeded: boolean;
  offerFold: boolean;
  spineDone: boolean;
  tip: { missionId: string; truth: string; blurb: string } | null;
};

export type MissionClearedToastProps = {
  locale: LocaleId;
  model: MissionClearedModel | null;
  onOpenSupport: (topic: "progress" | "factory") => void;
  onFoldModule: () => void;
  onNextMission: () => void;
  onEnterFreePlay: () => void;
  onKeepReviewing: () => void;
};

export function MissionClearedToast(props: MissionClearedToastProps) {
  return (
    <Show when={props.model}>
      {(model) => (
        <div
          class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-16 z-50 flex justify-center"
          data-mission-cleared-toast
        >
          <div
            class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2"
            role="status"
          >
            <div>
              <span class="cs-toast-kicker">{t("clear.kicker", props.locale)}</span>
              <span class="cs-toast-title">{model().title}</span>
              <span class="cs-toast-next">
                {model().nextTitle
                  ? `${t("clear.nextUp", props.locale)} ${model().nextTitle}`
                  : model().pathChoiceNeeded
                    ? t("clear.certPickPath", props.locale)
                    : t("clear.reviewBoard", props.locale)}
              </span>
              <Show when={model().takeaway}>
                <span
                  class="mt-1 block text-[12px] leading-snug text-sky-100/90"
                  data-clear-takeaway
                >
                  <span class="font-700 text-sky-200/95">{t("clear.whyHolds", props.locale)}</span>
                  {model().takeaway}
                </span>
              </Show>
              <Show when={model().tip}>
                {(tip) => (
                  <div
                    class="mt-1 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[12px] leading-snug"
                    data-clear-tip
                    data-clear-tip-mission={tip().missionId}
                  >
                    <div class="font-mono opacity-90" data-clear-tip-truth>
                      {tip().truth}
                    </div>
                    <div class="opacity-80" data-clear-tip-blurb>
                      {tip().blurb}
                    </div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-clear-tip-support-faq
                      onClick={() => props.onOpenSupport("progress")}
                    >
                      {t("clear.tipSupport", props.locale)}
                    </button>
                  </div>
                )}
              </Show>
            </div>
            <Show when={model().offerFold}>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-clear-fold-module
                data-make-chip
                data-fold-module-clear
                onClick={props.onFoldModule}
              >
                {t("clear.foldModule", props.locale)}
                <span class="mt-0.5 block text-[12px] font-400 opacity-80">
                  {t("clear.foldHint", props.locale)}
                </span>
              </button>
            </Show>
            <Show when={!model().offerFold}>
              <div
                class="mt-1 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[12px] leading-snug"
                data-clear-factory-tip
              >
                <div class="font-650 opacity-90" data-clear-factory-tip-goal>
                  {t("living.makeChipTip", props.locale)}
                </div>
                <div class="opacity-80" data-clear-factory-tip-blurb>
                  {t("clear.foldHint", props.locale)}
                </div>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1 w-full"
                  data-clear-factory-tip-support-faq
                  onClick={() => props.onOpenSupport("factory")}
                >
                  {t("clear.factoryTipSupport", props.locale)}
                </button>
              </div>
            </Show>
            <Show when={model().nextId && model().nextTrack === "explain"}>
              <div
                class="mt-1 rounded border border-sky-500/25 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug"
                data-clear-explain-tip
              >
                <div class="font-650 opacity-90" data-clear-explain-tip-goal>
                  {t("spine.nextExplainTip", props.locale)}
                </div>
                <div class="opacity-80" data-clear-explain-tip-blurb>
                  {t("clear.explainDeskBlurb", props.locale)}
                </div>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1 w-full"
                  data-clear-explain-tip-support-faq
                  onClick={() => props.onOpenSupport("progress")}
                >
                  {t("clear.explainTipSupport", props.locale)}
                </button>
              </div>
            </Show>
            <Show when={model().nextId}>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-next-mission
                data-next-mission-track={model().nextTrack}
                onClick={props.onNextMission}
              >
                {model().nextLabel}
              </button>
            </Show>
            <Show when={!model().nextId && model().spineDone}>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-spine-complete
                onClick={props.onEnterFreePlay}
              >
                {t("rail.spineFree", props.locale)}
              </button>
            </Show>
            <button
              type="button"
              class="w-full py-1 text-center text-[12px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
              data-keep-reviewing
              data-review-circuit
              onClick={props.onKeepReviewing}
            >
              {t("clear.keepReviewing", props.locale)}
            </button>
          </div>
        </div>
      )}
    </Show>
  );
}
