import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { CollapseFailureModel } from "./CollapseFailureToast";

export function CollapseFailureActions(props: {
  locale: LocaleId;
  model: CollapseFailureModel;
  predictive: boolean;
  hasCheck: boolean;
  onOpenQuestLock: () => void;
  onOpenQuestHint: () => void;
  onOpenWhy: (output?: string) => void;
  onFocusPredict: () => void;
  onFocusCmosForge: () => void;
  onOpenSupport: (topic: "testStructure" | "softlock") => void;
}) {
  const failInputs = () => props.model.failInputs;
  const failRow = () => props.model.failRow;
  return (
    <>
      <Show when={props.predictive}>
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-2 w-full pointer-events-auto"
          data-fail-lock-pred
          onClick={props.onOpenQuestLock}
        >
          {t("fail.openQuestLock", props.locale)}
        </button>
      </Show>
      <Show when={props.hasCheck && props.predictive}>
        <div
          class="pointer-events-auto mt-2 flex flex-wrap gap-2"
          data-fail-recovery
          data-fail-predict-recovery
        >
          <button
            type="button"
            class="cs-btn cs-btn--sm cs-btn--primary"
            data-fail-predict-lock
            onClick={props.onFocusPredict}
          >
            {t("fail.openQuestLock", props.locale)}
          </button>
          <button type="button" class="cs-btn cs-btn--sm" onClick={props.onOpenQuestHint}>
            {t("stuck.openQuest", props.locale)}
          </button>
        </div>
      </Show>
      <Show when={props.hasCheck && !props.predictive && failRow() === null}>
        <div class="pointer-events-auto mt-2 flex flex-wrap gap-2" data-fail-recovery>
          <button type="button" class="cs-btn cs-btn--sm" onClick={props.onOpenQuestHint}>
            {t("cta.openQuestHint", props.locale)}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--sm"
            data-fail-open-why
            onClick={() => props.onOpenWhy()}
          >
            {t("chrome.whyPanel", props.locale)}
          </button>
        </div>
      </Show>
      <Show when={failRow() !== null && !props.model.budgetFail}>
        <span class="cs-toast-budget" data-fail-diag>
          {t("fail.row", props.locale).replace("{n}", String((failRow() ?? 0) + 1))}
          {failInputs()
            ? t("fail.inPrefix", props.locale).replace(
                "{bits}",
                Object.entries(failInputs() ?? {})
                  .map(([key, value]) => `${key}=${value}`)
                  .join(" "),
              )
            : ""}
          {props.model.failOutputs.length
            ? t("fail.badPrefix", props.locale).replace(
                "{outs}",
                props.model.failOutputs.join(", "),
              )
            : ""}
        </span>
      </Show>
      <Show when={props.model.failOutputs.length && !props.predictive}>
        <div class="mt-1 flex flex-wrap gap-1" data-fail-vectors>
          <For each={props.model.failOutputs}>
            {(output) => (
              <button
                type="button"
                class="cs-chip cs-chip--xs"
                data-fail-vector={output}
                title={t("chrome.whyPanel", props.locale)}
                onClick={() => props.onOpenWhy(output)}
              >
                {t("fail.vectorBad", props.locale).replace("{out}", output)}
              </button>
            )}
          </For>
          <Show when={failInputs()}>
            {(inputs) => (
              <button
                type="button"
                class="cs-chip cs-chip--xs"
                data-fail-vector-in
                title={t("chrome.whyPanel", props.locale)}
                onClick={() => props.onOpenWhy()}
              >
                {t("fail.vectorIn", props.locale).replace(
                  "{bits}",
                  Object.entries(inputs())
                    .map(([key, value]) => `${key}=${value}`)
                    .join(" "),
                )}
              </button>
            )}
          </Show>
        </div>
      </Show>
      <div class="pointer-events-auto mt-2 flex flex-wrap gap-2" data-fail-recovery>
        <button type="button" class="cs-btn cs-btn--sm" onClick={props.onOpenQuestHint}>
          {t("cta.openQuestHint", props.locale)}
        </button>
        <Show when={props.predictive}>
          <button
            type="button"
            class="cs-btn cs-btn--sm cs-btn--primary"
            data-fail-predict-lock
            onClick={props.onFocusPredict}
          >
            {t("fail.openQuestLock", props.locale)}
          </button>
        </Show>
        <Show when={props.model.cmosForgeAvailable}>
          <button
            type="button"
            class="cs-btn cs-btn--sm cs-btn--primary"
            data-fail-cmos-forge
            onClick={props.onFocusCmosForge}
          >
            {t("cta.openCmosForge", props.locale)}
          </button>
        </Show>
        <Show when={!props.predictive}>
          <button
            type="button"
            class="cs-btn cs-btn--sm"
            data-fail-open-why
            onClick={() => props.onOpenWhy()}
          >
            {t("chrome.whyPanel", props.locale)}
          </button>
        </Show>
        <button
          type="button"
          class="cs-btn cs-btn--sm"
          data-fail-support-faq
          onClick={() =>
            props.onOpenSupport(
              props.model.kind === "budget" || props.predictive ? "testStructure" : "softlock",
            )
          }
        >
          {t("fail.supportFaq", props.locale)}
        </button>
      </div>
    </>
  );
}
