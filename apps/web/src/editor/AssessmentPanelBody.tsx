import { Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { QuizItem } from "../lib/quiz1Bank";
import type { scoreExamForm } from "../lib/quiz1Bank";
import { AssessmentDelayedLock } from "./AssessmentDelayedLock";
import { AssessmentExamChrome } from "./AssessmentExamChrome";
import { AssessmentQuestionView } from "./AssessmentQuestionView";
import { AssessmentResultView } from "./AssessmentResultView";
import type { AssessmentMode, ExamResultRow } from "./assessmentPanelModel";

export function AssessmentPanelBody(props: {
  locale: LocaleId;
  mode: AssessmentMode;
  mmss: string;
  showDraft: boolean;
  closedTool: boolean;
  onClosedToolChange: (on: boolean) => void;
  delayedLocked: boolean;
  done: boolean;
  examSummary: ReturnType<typeof scoreExamForm> | null;
  pathAchToast: { title: string; blurb: string } | null;
  results: ExamResultRow[];
  items: QuizItem[];
  index: number;
  item: QuizItem | undefined;
  answer: string;
  onAnswer: (text: string) => void;
  onSubmit: () => void;
  onRetry: () => void;
  onNewForm: () => void;
}) {
  return (
    <section
      class="cs-secondary-surface cs-assessment-surface flex h-full min-h-0 flex-col px-3 py-3"
      data-assessment={props.mode}
      role="region"
      aria-labelledby="assessment-panel-title"
    >
      <AssessmentExamChrome
        locale={props.locale}
        mode={props.mode}
        mmss={props.mmss}
        showDraft={props.showDraft}
        closedTool={props.closedTool}
        onClosedToolChange={props.onClosedToolChange}
      />
      <Show when={props.delayedLocked}>
        <AssessmentDelayedLock locale={props.locale} />
      </Show>
      <Show
        when={!props.delayedLocked && !props.done}
        fallback={
          <Show when={!props.delayedLocked}>
            <AssessmentResultView
              locale={props.locale}
              mode={props.mode}
              examSummary={props.examSummary}
              pathAchToast={props.pathAchToast}
              results={props.results}
              items={props.items}
              onRetry={props.onRetry}
              onNewForm={props.onNewForm}
            />
          </Show>
        }
      >
        <AssessmentQuestionView
          locale={props.locale}
          index={props.index}
          total={props.items.length}
          item={props.item}
          answer={props.answer}
          onAnswer={props.onAnswer}
          onSubmit={props.onSubmit}
        />
      </Show>
    </section>
  );
}
