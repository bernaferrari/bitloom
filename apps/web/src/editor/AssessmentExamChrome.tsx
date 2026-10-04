import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  assessmentExamTip,
  assessmentModeBlurb,
  assessmentTitle,
  timeRemainingAria,
} from "./assessmentPanelCopy";
import { dispatchOpenSupport, type AssessmentMode } from "./assessmentPanelModel";

export function AssessmentExamChrome(props: {
  locale: LocaleId;
  mode: AssessmentMode;
  mmss: string;
  showDraft: boolean;
  closedTool: boolean;
  onClosedToolChange: (enabled: boolean) => void;
}) {
  const tip = () => assessmentExamTip(props.mode, props.locale);
  return (
    <>
      <div class="flex items-center justify-between gap-2">
        <div
          id="assessment-panel-title"
          class="text-xs font-700 uppercase tracking-kicker text-muted-foreground"
        >
          {assessmentTitle(props.mode, props.locale)}
        </div>
        <div
          class="font-mono text-xs text-muted-foreground"
          data-exam-timer
          role="timer"
          aria-live="polite"
          aria-label={timeRemainingAria(props.mmss, props.locale)}
        >
          {props.mmss}
        </div>
      </div>
      <p
        class="mt-1 text-xs leading-snug text-muted-foreground"
        data-assessment-mode-description
      >
        {assessmentModeBlurb(props.mode, props.locale)}
      </p>
      <details
        class="cs-secondary-disclosure mt-2 text-xs leading-snug"
        data-exam-tip
        data-exam-tip-mode={props.mode}
      >
        <summary class="font-650" data-exam-tip-goal>
          {tip().goal}
        </summary>
        <div class="cs-secondary-disclosure__body">
          <div class="opacity-85" data-exam-tip-blurb>
            {tip().blurb}
          </div>
          <div class="opacity-80" data-exam-autograde-note>
            {tip().autograde}
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--xs w-full"
            data-exam-tip-support-faq
            onClick={() => dispatchOpenSupport("exam")}
          >
            {t("exam.panelSupport", props.locale)}
          </button>
        </div>
      </details>
      <Show when={props.showDraft}>
        <div
          class="mt-2 rounded-lg border border-info/30 bg-info/10 px-2.5 py-1.5 text-xs text-muted-foreground"
          data-exam-draft-restored
        >
          {t("quiz.draftRestored", props.locale)}
        </div>
      </Show>
      <Show when={props.mode === "practice"}>
        <label
          class="mt-2 flex items-center gap-2 text-xs text-muted-foreground"
          data-assessment-closed-tool
        >
          <input
            type="checkbox"
            checked={props.closedTool}
            onChange={(e) => props.onClosedToolChange(e.currentTarget.checked)}
          />
          {t("assess.simulateClosed", props.locale)}
        </label>
      </Show>
    </>
  );
}
