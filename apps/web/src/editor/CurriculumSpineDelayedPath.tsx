import { uiText as t, type LocaleId } from "../lib/i18n";
import { openPathQuiz } from "./curriculumSpineModel";

export function CurriculumSpineDelayedPath(props: {
  locale: LocaleId;
  openSupport: (topic: string) => void;
}) {
  return (
    <div
      class="mt-1 rounded border border-accent/30 bg-accent/10 px-2 py-1.5"
      data-path-delayed
    >
      <p class="text-xs leading-snug text-foreground">
        {t("rail.pathDelayedReady", props.locale)}
      </p>
      <p class="mt-1 text-xs leading-snug text-foreground" data-path-delayed-gate2-tip>
        {t("coach.gate2Transfer", props.locale)}
      </p>
      <p class="mt-0.5 text-xs leading-snug text-foreground" data-path-delayed-gate2-path>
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
