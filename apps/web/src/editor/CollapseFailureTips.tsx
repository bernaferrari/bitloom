import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { CollapseFailureModel } from "./CollapseFailureToast";

export function CollapseFailureTips(props: {
  locale: LocaleId;
  model: CollapseFailureModel;
  predictive: boolean;
  hasCheck: boolean;
  onOpenSupport: (topic: "testStructure" | "softlock") => void;
}) {
  return (
    <>
      <Show when={props.predictive && props.model.notTip}>
        {(tip) => (
          <div
            class="mt-1 rounded border border-warning/25 bg-warning/10 px-2 py-1 text-xs leading-snug"
            data-fail-predict-tip
            data-fail-predict-tip-mission={tip().missionId}
          >
            <div class="font-650 opacity-90" data-fail-predict-tip-goal>
              {tip().goal}
            </div>
            <div class="opacity-85" data-fail-predict-tip-blurb>
              {t("fail.predictTipBlurb", props.locale).replace("{blurb}", tip().blurb)}
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-fail-predict-tip-support-faq
              onClick={() => props.onOpenSupport("testStructure")}
            >
              {t("fail.predictTipSupport", props.locale)}
            </button>
          </div>
        )}
      </Show>
      <Show when={props.hasCheck && !props.predictive && props.model.notTip}>
        {(tip) => (
          <div
            class="mt-1 rounded border border-info/20 bg-info/10 px-2 py-1 text-xs leading-snug"
            data-fail-not-tip
            data-fail-not-tip-mission={tip().missionId}
          >
            <div class="font-650 opacity-90" data-fail-not-tip-goal>
              {tip().goal}
            </div>
            <div class="font-mono opacity-80" data-fail-not-tip-truth>
              {tip().truth}
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-fail-not-tip-support-faq
              onClick={() => props.onOpenSupport("testStructure")}
            >
              {t("fail.notTipSupport", props.locale)}
            </button>
          </div>
        )}
      </Show>
      <Show when={(props.model.budgetFail || props.model.kind === "budget") && props.model.notTip}>
        {(tip) => (
          <div
            class="mt-1 rounded border border-destructive/25 bg-destructive/10 px-2 py-1 text-xs leading-snug"
            data-fail-budget-tip
            data-fail-budget-tip-mission={tip().missionId}
          >
            <div class="font-650 opacity-90" data-fail-budget-tip-goal>
              {t("budget.failTipGoal", props.locale)} — {tip().place}
            </div>
            <div class="opacity-85" data-fail-budget-tip-blurb>
              {t("budget.failTipBlurb", props.locale)}
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-fail-budget-tip-support-faq
              onClick={() => props.onOpenSupport("testStructure")}
            >
              {t("budget.failTipSupport", props.locale)}
            </button>
          </div>
        )}
      </Show>
    </>
  );
}
