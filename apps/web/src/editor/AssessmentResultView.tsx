import { t, type LocaleId } from "../lib/i18n";
import type { AssessmentMode, ExamResultRow } from "./assessmentPanelModel";
import { AssessmentResultNext } from "./AssessmentResultNext";
import { AssessmentResultRows } from "./AssessmentResultRows";
import { AssessmentResultSummary } from "./AssessmentResultSummary";

type ExamSummary = {
  pass: boolean;
  overall: number;
  domainFail: string[];
};

export type AssessmentResultViewProps = {
  locale: LocaleId;
  mode: AssessmentMode;
  examSummary: ExamSummary | null;
  pathAchToast: { title: string; blurb: string } | null;
  results: readonly ExamResultRow[];
  items: readonly { id: string; domainId: string }[];
  onRetry: () => void;
  onNewForm: () => void;
};

export function AssessmentResultView(props: AssessmentResultViewProps) {
  const locale = () => props.locale;
  return (
    <div class="mt-4 space-y-2" data-exam-result>
      <div class="text-[14px] font-650">{t("quiz.sessionComplete", locale())}</div>
      <AssessmentResultSummary {...props} />
      <AssessmentResultRows {...props} />
      <AssessmentResultNext {...props} />
      <p class="text-[12px] text-muted-foreground">
        {t("quiz.readinessDisclaimer", locale())}{" "}
        {t("quiz.heldoutNote", locale())}{" "}
        {t("quiz.pathUnlockNote", locale())}
      </p>
    </div>
  );
}
