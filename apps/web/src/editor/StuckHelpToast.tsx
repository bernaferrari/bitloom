import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export type StuckHelpToastProps = {
  locale: LocaleId;
  visible: boolean;
  failureCount: number;
  signature: string | null;
  tip: { missionId: string; goal: string; place: string; truth: string; blurb: string } | null;
  whyAvailable: boolean;
  nextLabLabel: string | null;
  supportTopic: "hierarchy" | "softlock";
  onRestoreSeed: () => void;
  onOpenQuest: () => void;
  onOpenPrediction: () => void;
  onOpenWhy: () => void;
  onOpenNextLab: () => void;
  onResetProgress: () => void;
  onOpenSupport: (topic: "hierarchy" | "softlock") => void;
  onDismiss: () => void;
};

export function StuckHelpToast(props: StuckHelpToastProps) {
  const predictive = () => props.signature === "predict-first";
  const oscillating = () => props.signature === "oscillation";
  return (
    <Show when={props.visible}>
      <div
        class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-28 z-40 flex justify-center"
        data-stuck-help
      >
        <div class="cs-toast pointer-events-auto flex ui-max-w-toast flex-col gap-2" role="status">
          <div>
            <span class="cs-toast-kicker">{t("stuck.kicker", props.locale)}</span>
            <span class="cs-toast-title">
              {(predictive()
                ? t("stuck.predictTitle", props.locale)
                : oscillating()
                  ? t("stuck.oscTitle", props.locale)
                  : t("stuck.failTitle", props.locale)
              ).replace("{n}", String(props.failureCount))}
            </span>
            <span class="cs-toast-next">
              {predictive()
                ? t("stuck.predictNext", props.locale)
                : oscillating()
                  ? t("stuck.oscNext", props.locale)
                  : t("stuck.failNext", props.locale)}
            </span>
          </div>
          <Show when={props.tip}>
            {(tip) => (
              <div
                class="mt-1 rounded border border-info/25 bg-info/10 px-2 py-1 text-xs leading-snug"
                data-not-tip
                data-not-tip-mission={tip().missionId}
              >
                <div class="font-650 text-foreground" data-not-tip-goal>
                  {tip().goal}
                </div>
                <div class="opacity-90" data-not-tip-place>
                  {tip().place}
                </div>
                <div class="font-mono text-xs opacity-80" data-not-tip-truth>
                  {tip().truth}
                </div>
                <div class="mt-0.5 opacity-75" data-not-tip-blurb>
                  {tip().blurb}
                </div>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1 w-full"
                  data-not-tip-support-faq
                  onClick={() => props.onOpenSupport("softlock")}
                >
                  {t("stuck.notTipSupport", props.locale)}
                </button>
              </div>
            )}
          </Show>
          <div class="flex flex-wrap gap-2">
            <Show when={predictive()}>
              <button
                type="button"
                class="cs-btn cs-btn--sm cs-btn--primary"
                data-stuck-predict-lock
                onClick={props.onOpenPrediction}
              >
                {t("fail.openQuestLock", props.locale)}
              </button>
            </Show>
            <Show when={!predictive() && props.whyAvailable}>
              <button
                type="button"
                class="cs-btn cs-btn--sm cs-btn--primary"
                data-stuck-why
                data-stuck-osc-why={oscillating() ? "1" : undefined}
                onClick={props.onOpenWhy}
              >
                {t("chrome.whyPanel", props.locale)}
              </button>
            </Show>
            <Show when={!predictive()}>
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                classList={{ "cs-btn--primary": !props.whyAvailable }}
                data-stuck-quest
                onClick={props.onOpenQuest}
              >
                {t("stuck.openQuest", props.locale)}
              </button>
            </Show>
            <Show when={props.nextLabLabel}>
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                data-stuck-next
                onClick={props.onOpenNextLab}
              >
                {props.nextLabLabel}
              </button>
            </Show>
            <button
              type="button"
              class="cs-btn cs-btn--sm"
              data-stuck-support-faq
              onClick={() => props.onOpenSupport(props.supportTopic)}
            >
              {t("stuck.supportFaq", props.locale)}
            </button>
            <button type="button" class="cs-btn cs-btn--sm" onClick={props.onDismiss}>
              {t("stuck.dismiss", props.locale)}
            </button>
          </div>
          <details class="mt-1 border-t border-border/30 pt-2 text-xs" data-stuck-recovery>
            <summary class="cursor-pointer text-muted-foreground">
              {t("stuck.recovery", props.locale)}
            </summary>
            <div class="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                class="cs-btn cs-btn--sm cs-btn--ghost"
                data-stuck-reseed
                onClick={props.onRestoreSeed}
              >
                {t("stuck.restoreSeed", props.locale)}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm cs-btn--ghost"
                data-stuck-reset-progress
                onClick={props.onResetProgress}
              >
                {t("stuck.resetProgress", props.locale)}
              </button>
            </div>
          </details>
        </div>
      </div>
    </Show>
  );
}
