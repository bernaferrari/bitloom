import { uiText as t, type LocaleId } from "../lib/i18n";
import { delayedStatus } from "../lib/delayedRetrieval";
import { delayedLockCountdown } from "./assessmentPanelCopy";
import { dispatchOpenSupport } from "./assessmentPanelModel";

export function AssessmentDelayedLock(props: { locale: LocaleId }) {
  return (
    <div
      class="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[12px]"
      data-delayed-locked
    >
      <div class="font-650">{t("quiz.notYet", props.locale)}</div>
      <p class="mt-1 text-[12px] leading-snug text-muted-foreground">
        {t("quiz.delayedSpacing", props.locale)}
      </p>
      <div
        class="mt-2 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1.5 text-[12px] leading-snug"
        data-delayed-tip
      >
        <div class="font-650 opacity-90" data-delayed-tip-goal>
          {t("exam.delayedTipGoal", props.locale)}
        </div>
        <div class="opacity-85" data-delayed-tip-blurb>
          {t("exam.delayedTipBlurb", props.locale)}
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-delayed-tip-support-faq
          onClick={() => dispatchOpenSupport("exam")}
        >
          {t("exam.delayedSupport", props.locale)}
        </button>
      </div>
      <div class="mt-2 font-mono text-[12px] text-amber-100/90" data-delayed-countdown>
        {delayedLockCountdown(delayedStatus(), props.locale)}
      </div>
      <a class="cs-btn cs-btn--sm mt-3 inline-flex" href="/" data-delayed-home>
        {t("assess.backHome", props.locale)}
      </a>
    </div>
  );
}
