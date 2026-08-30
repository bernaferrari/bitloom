import { uiText as t, type LocaleId } from "../lib/i18n";
import { openPathQuiz } from "./curriculumSpineModel";

export function CurriculumSpineDelayedPath(props: {
  locale: LocaleId;
  openSupport: (topic: string) => void;
}) {
  return (
    <div
      class="mt-1 rounded border border-violet-500/30 bg-violet-500/10 px-2 py-1.5"
      data-path-delayed
    >
      <p class="text-[12px] leading-snug text-violet-50/95">
        {t("rail.pathDelayedReady", props.locale)}
      </p>
      <p class="mt-1 text-[12px] leading-snug text-violet-50/90" data-path-delayed-gate2-tip>
        {t("coach.gate2Transfer", props.locale)}
      </p>
      <p class="mt-0.5 text-[12px] leading-snug text-violet-50/80" data-path-delayed-gate2-path>
        {t("mission.gate2PathTip", props.locale)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--sm mt-1.5 w-full"
        data-path-delayed-open
        onClick={() => openPathQuiz()}
      >
        {t("rail.openPathQuiz", props.locale)}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1 w-full"
        data-path-delayed-support-faq
        onClick={() => props.openSupport("exam")}
      >
        {t("rail.pathDelayedSupport", props.locale)}
      </button>
    </div>
  );
}
