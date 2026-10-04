import { Show } from "solid-js";
import { loadExamRecord } from "../lib/examGate";
import { uiText as t } from "../lib/i18n";
import { assessmentResultTip, overallNeedLabel, weakDomainsLabel } from "./assessmentPanelCopy";
import { examPassAttr, examPassClassList } from "./assessmentResultViewModel";
import type { AssessmentResultViewProps } from "./AssessmentResultView";

export function AssessmentResultSummary(props: AssessmentResultViewProps) {
  const locale = () => props.locale;
  return (
    <>
      <Show when={props.examSummary}>
        {(s) => {
          const resultTip = () => assessmentResultTip(props.mode, s().pass, locale());
          return (
            <div
              class="rounded-lg border px-2.5 py-2 text-xs"
              classList={examPassClassList(s().pass)}
              data-exam-pass={examPassAttr(s().pass)}
            >
              {s().pass ? t("quiz.passBadge", locale()) : t("quiz.notYetBadge", locale())} ·{" "}
              {overallNeedLabel(s().overall, locale())}
              <Show when={s().domainFail.length}>
                <div class="mt-1 text-xs opacity-90" data-exam-weak-domains>
                  {weakDomainsLabel(s().domainFail, locale())}
                </div>
              </Show>
              <Show when={s().pass}>
                <div class="mt-1 text-xs opacity-90">
                  {t("quiz.readinessBadgeSaved", locale())}
                </div>
              </Show>
              <Show when={props.pathAchToast}>
                {(a) => (
                  <div
                    class="mb-2 rounded-lg border border-warning/40 bg-warning/15 px-2.5 py-2 text-xs leading-snug"
                    data-path-ach-toast
                    data-path-ach-toast-id="gate2_transfer"
                  >
                    <div class="font-700 text-sidebar" data-path-ach-toast-title>
                      {a().title}
                    </div>
                    <div class="opacity-90" data-path-ach-toast-blurb>
                      {a().blurb}
                    </div>
                  </div>
                )}
              </Show>
              <div
                class="mt-2 rounded border border-info/20 bg-info/10 px-2 py-1.5 text-xs leading-snug"
                data-exam-result-tip
                data-exam-result-tip-pass={examPassAttr(s().pass)}
              >
                <div class="font-650 opacity-90" data-exam-result-tip-goal>
                  {resultTip().goal}
                </div>
                <div class="opacity-85" data-exam-result-tip-blurb>
                  {resultTip().blurb}
                </div>
                <Show when={props.mode === "path"}>
                  <div class="mt-1 opacity-90" data-exam-path-gate2-tip>
                    {t("coach.gate2Transfer", locale())}
                  </div>
                  <Show when={!s().pass}>
                    <div class="mt-1 opacity-90" data-exam-transfer-hint>
                      {t("exam.transferHint", locale())}
                    </div>
                  </Show>
                </Show>
              </div>
            </div>
          );
        }}
      </Show>
      <Show when={!props.examSummary && loadExamRecord().passed}>
        <div class="text-xs text-success/90">{t("quiz.priorPass", locale())}</div>
      </Show>
    </>
  );
}
