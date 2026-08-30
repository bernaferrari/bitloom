import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { CollapseFailureActions } from "./CollapseFailureActions";
import { CollapseFailureHeader } from "./CollapseFailureHeader";
import { CollapseFailureTips } from "./CollapseFailureTips";

export type FailureKind = "predict" | "budget" | string | null;

export type CollapseFailureModel = {
  kind: FailureKind;
  title: string;
  message: string | null;
  coach: string;
  questHint: string;
  budgetFail: boolean;
  failRow: number | null;
  failInputs: Record<string, string> | null;
  failOutputs: string[];
  notTip: { missionId: string; goal: string; blurb: string; truth: string; place: string } | null;
  cmosForgeAvailable: boolean;
  board: { gates: number; wires: number; delay: number };
  factory: { label: string; total: number; capacity: number; blurb: string };
  focusLabel: string;
  budget: { maxGates?: number; maxArea?: number } | null;
};

export type CollapseFailureToastProps = {
  locale: LocaleId;
  visible: boolean;
  model: CollapseFailureModel;
  onOpenQuestLock: () => void;
  onOpenQuestHint: () => void;
  onOpenWhy: (output?: string) => void;
  onFocusPredict: () => void;
  onFocusCmosForge: () => void;
  onOpenSupport: (topic: "testStructure" | "softlock") => void;
  onCycleFocus: () => void;
};

export function CollapseFailureToast(props: CollapseFailureToastProps) {
  const predictive = () => props.model.kind === "predict";
  const hasCheck = () => props.model.message !== null;

  return (
    <Show when={props.visible}>
      <div
        class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-14 z-30 flex justify-center"
        data-bridge-collapse="true"
      >
        <div class="cs-toast cs-toast--fail" role="status" aria-live="assertive">
          <CollapseFailureHeader
            locale={props.locale}
            model={props.model}
            predictive={predictive()}
            hasCheck={hasCheck()}
          />
          <CollapseFailureTips
            locale={props.locale}
            model={props.model}
            predictive={predictive()}
            hasCheck={hasCheck()}
            onOpenSupport={props.onOpenSupport}
          />
          <CollapseFailureActions
            locale={props.locale}
            model={props.model}
            predictive={predictive()}
            hasCheck={hasCheck()}
            onOpenQuestLock={props.onOpenQuestLock}
            onOpenQuestHint={props.onOpenQuestHint}
            onOpenWhy={props.onOpenWhy}
            onFocusPredict={props.onFocusPredict}
            onFocusCmosForge={props.onFocusCmosForge}
            onOpenSupport={props.onOpenSupport}
          />
          <span class="cs-toast-budget">
            {props.model.board.gates}g · {props.model.board.wires}n · τ≈{props.model.board.delay}
            <span
              class="opacity-70"
              data-foundry-score
              data-foundry-capacity={String(props.model.factory.capacity)}
              title={`${props.model.factory.blurb} · capacity ${props.model.factory.capacity}`}
            >
              · {props.model.factory.label} {props.model.factory.total}
              <span class="opacity-80"> · cap {props.model.factory.capacity}</span>
            </span>
            <button
              type="button"
              class="cs-btn cs-btn--xs ml-1"
              data-focus-toggle
              onClick={props.onCycleFocus}
            >
              {props.model.focusLabel}
            </button>
            <Show when={props.model.budget}>
              {(budget) => (
                <>
                  {" "}
                  {t("budget.limitGatesArea", props.locale)
                    .replace("{g}", String(budget().maxGates ?? "∞"))
                    .replace("{a}", String(budget().maxArea ?? "∞"))}
                </>
              )}
            </Show>
          </span>
        </div>
      </div>
      <div class="cs-collapse-flash" aria-hidden="true" />
    </Show>
  );
}
