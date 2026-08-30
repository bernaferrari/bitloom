import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { loadRetrievalProgress, nextRetrievalReview } from "../lib/retrievalProgress";
import { retryCtaLabel } from "./assessmentPanelCopy";
import {
  loadStoredWeakDomains,
  practiceWeakHref,
  resolvePracticeWeakDomains,
} from "./assessmentPanelModel";
import { examHomeHref } from "./assessmentResultViewModel";
import { AssessmentResultLivingLabs } from "./AssessmentResultLivingLabs";
import { AssessmentResultSpecialty } from "./AssessmentResultSpecialty";
import type { AssessmentResultViewProps } from "./AssessmentResultView";

export function AssessmentResultNext(props: AssessmentResultViewProps) {
  const locale = () => props.locale;
  const nextReview = () =>
    nextRetrievalReview(
      loadRetrievalProgress(),
      props.items.map((item) => item.domainId),
    );
  return (
    <div class="flex flex-col gap-2 pt-1" data-exam-next>
      <button type="button" class="cs-btn w-full" data-exam-retry onClick={props.onRetry}>
        {retryCtaLabel(!!props.examSummary?.pass, locale())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--sm w-full"
        data-exam-new-form
        onClick={props.onNewForm}
      >
        {t("quiz.newForm", locale())}
      </button>
      <a
        class="cs-btn cs-btn--sm w-full text-center"
        href={practiceWeakHref(
          resolvePracticeWeakDomains(props.examSummary?.domainFail, loadStoredWeakDomains()),
        )}
        data-exam-practice
      >
        {t("quiz.practiceWeak", locale())}
      </a>
      <Show when={nextReview()} keyed>
        {(schedule) => (
          <p class="text-[12px] text-muted-foreground" data-exam-next-review>
            {t("quiz.nextReview", locale())
              .replace("{date}", new Date(schedule.nextReviewAt).toLocaleDateString(locale()))
              .replace("{days}", String(schedule.intervalDays))}
          </p>
        )}
      </Show>
      <AssessmentResultLivingLabs {...props} />
      <AssessmentResultSpecialty {...props} />
      <a
        class="cs-btn cs-btn--ghost cs-btn--sm w-full text-center"
        href={examHomeHref()}
        data-exam-home
      >
        {t("assess.backHome", locale())}
      </a>
    </div>
  );
}
