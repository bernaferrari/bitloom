import { For, Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { missionCheckMessageCopy } from "../lib/missionCheckCopy";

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
      <div class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-14 z-30 flex justify-center" data-bridge-collapse="true">
        <div class="cs-toast cs-toast--fail" role="status" aria-live="assertive">
          <span class="cs-toast-kicker">
            {predictive()
              ? t("fail.predictFirst", props.locale)
              : props.model.budgetFail || props.model.kind === "budget"
                ? t("fail.overBudget", props.locale)
                : t("fail.bridgeCollapses", props.locale)}
          </span>
          <span class="cs-toast-title">{props.model.title}</span>
          <span class="cs-toast-next">
            {predictive()
              ? t("fail.predictNext", props.locale)
              : missionCheckMessageCopy(props.model.message ?? undefined, props.locale) || t("fail.rebuild", props.locale)}
          </span>
          <Show when={predictive()}>
            <button type="button" class="cs-btn cs-btn--sm mt-2 w-full pointer-events-auto" data-fail-lock-pred onClick={props.onOpenQuestLock}>
              {t("fail.openQuestLock", props.locale)}
            </button>
            <Show when={props.model.notTip}>
              {(tip) => (
                <div class="mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug" data-fail-predict-tip data-fail-predict-tip-mission={tip().missionId}>
                  <div class="font-650 opacity-90" data-fail-predict-tip-goal>{tip().goal}</div>
                  <div class="opacity-85" data-fail-predict-tip-blurb>{t("fail.predictTipBlurb", props.locale).replace("{blurb}", tip().blurb)}</div>
                  <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-fail-predict-tip-support-faq onClick={() => props.onOpenSupport("testStructure")}>{t("fail.predictTipSupport", props.locale)}</button>
                </div>
              )}
            </Show>
          </Show>
          <Show when={hasCheck() && !predictive()}>
            <span class="cs-toast-budget" data-fail-coach>{props.model.coach || missionCheckMessageCopy(props.model.message ?? undefined, props.locale) || t("coach.genericFail", props.locale)}</span>
          </Show>
          <Show when={hasCheck() && !predictive() && props.model.notTip}>
            {(tip) => (
              <div class="mt-1 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug" data-fail-not-tip data-fail-not-tip-mission={tip().missionId}>
                <div class="font-650 opacity-90" data-fail-not-tip-goal>{tip().goal}</div>
                <div class="font-mono opacity-80" data-fail-not-tip-truth>{tip().truth}</div>
                <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-fail-not-tip-support-faq onClick={() => props.onOpenSupport("testStructure")}>{t("fail.notTipSupport", props.locale)}</button>
              </div>
            )}
          </Show>
          <Show when={(props.model.budgetFail || props.model.kind === "budget") && props.model.notTip}>
            {(tip) => (
              <div class="mt-1 rounded border border-rose-500/25 bg-rose-500/10 px-2 py-1 text-[12px] leading-snug" data-fail-budget-tip data-fail-budget-tip-mission={tip().missionId}>
                <div class="font-650 opacity-90" data-fail-budget-tip-goal>{t("budget.failTipGoal", props.locale)} — {tip().place}</div>
                <div class="opacity-85" data-fail-budget-tip-blurb>{t("budget.failTipBlurb", props.locale)}</div>
                <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-fail-budget-tip-support-faq onClick={() => props.onOpenSupport("testStructure")}>{t("budget.failTipSupport", props.locale)}</button>
              </div>
            )}
          </Show>
          <Show when={hasCheck() && predictive()}>
            <div class="pointer-events-auto mt-2 flex flex-wrap gap-2" data-fail-recovery data-fail-predict-recovery>
              <button type="button" class="cs-btn cs-btn--sm cs-btn--primary" data-fail-predict-lock onClick={props.onFocusPredict}>{t("fail.openQuestLock", props.locale)}</button>
              <button type="button" class="cs-btn cs-btn--sm" onClick={props.onOpenQuestHint}>{t("stuck.openQuest", props.locale)}</button>
            </div>
          </Show>
          <Show when={hasCheck() && !predictive() && props.model.failRow === null}>
            <div class="pointer-events-auto mt-2 flex flex-wrap gap-2" data-fail-recovery>
              <button type="button" class="cs-btn cs-btn--sm" onClick={props.onOpenQuestHint}>{t("cta.openQuestHint", props.locale)}</button>
              <button type="button" class="cs-btn cs-btn--sm" data-fail-open-why onClick={() => props.onOpenWhy()}>{t("chrome.whyPanel", props.locale)}</button>
            </div>
          </Show>
          <Show when={props.model.failRow !== null && !props.model.budgetFail}>
            <span class="cs-toast-budget" data-fail-diag>
              {t("fail.row", props.locale).replace("{n}", String(props.model.failRow! + 1))}
              {props.model.failInputs ? t("fail.inPrefix", props.locale).replace("{bits}", Object.entries(props.model.failInputs).map(([key, value]) => `${key}=${value}`).join(" ")) : ""}
              {props.model.failOutputs.length ? t("fail.badPrefix", props.locale).replace("{outs}", props.model.failOutputs.join(", ")) : ""}
            </span>
          </Show>
          <Show when={props.model.failOutputs.length && !predictive()}>
            <div class="mt-1 flex flex-wrap gap-1" data-fail-vectors>
              <For each={props.model.failOutputs}>{(output) => (
                <button type="button" class="cs-chip cs-chip--xs" data-fail-vector={output} title={t("chrome.whyPanel", props.locale)} onClick={() => props.onOpenWhy(output)}>{t("fail.vectorBad", props.locale).replace("{out}", output)}</button>
              )}</For>
              <Show when={props.model.failInputs}>
                <button type="button" class="cs-chip cs-chip--xs" data-fail-vector-in title={t("chrome.whyPanel", props.locale)} onClick={() => props.onOpenWhy()}>
                  {t("fail.vectorIn", props.locale).replace("{bits}", Object.entries(props.model.failInputs!).map(([key, value]) => `${key}=${value}`).join(" "))}
                </button>
              </Show>
            </div>
          </Show>
          <div class="pointer-events-auto mt-2 flex flex-wrap gap-2" data-fail-recovery>
            <button type="button" class="cs-btn cs-btn--sm" onClick={props.onOpenQuestHint}>{t("cta.openQuestHint", props.locale)}</button>
            <Show when={predictive()}><button type="button" class="cs-btn cs-btn--sm cs-btn--primary" data-fail-predict-lock onClick={props.onFocusPredict}>{t("fail.openQuestLock", props.locale)}</button></Show>
            <Show when={props.model.cmosForgeAvailable}><button type="button" class="cs-btn cs-btn--sm cs-btn--primary" data-fail-cmos-forge onClick={props.onFocusCmosForge}>{t("cta.openCmosForge", props.locale)}</button></Show>
            <Show when={!predictive()}><button type="button" class="cs-btn cs-btn--sm" data-fail-open-why onClick={() => props.onOpenWhy()}>{t("chrome.whyPanel", props.locale)}</button></Show>
            <button type="button" class="cs-btn cs-btn--sm" data-fail-support-faq onClick={() => props.onOpenSupport(props.model.kind === "budget" || predictive() ? "testStructure" : "softlock")}>{t("fail.supportFaq", props.locale)}</button>
          </div>
          <span class="cs-toast-budget">
            {props.model.board.gates}g · {props.model.board.wires}n · τ≈{props.model.board.delay}
            <span class="opacity-70" data-foundry-score data-foundry-capacity={String(props.model.factory.capacity)} title={`${props.model.factory.blurb} · capacity ${props.model.factory.capacity}`}>
              · {props.model.factory.label} {props.model.factory.total}<span class="opacity-80"> · cap {props.model.factory.capacity}</span>
            </span>
            <button type="button" class="cs-btn cs-btn--xs ml-1" data-focus-toggle onClick={props.onCycleFocus}>{props.model.focusLabel}</button>
            <Show when={props.model.budget}>{(budget) => <> {t("budget.limitGatesArea", props.locale).replace("{g}", String(budget().maxGates ?? "∞")).replace("{a}", String(budget().maxArea ?? "∞"))}</>}</Show>
          </span>
        </div>
      </div>
      <div class="cs-collapse-flash" aria-hidden="true" />
    </Show>
  );
}
