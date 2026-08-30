import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { coachToastCopy } from "../lib/coachToastCopy";
import { railFreePlaySupportTopic } from "./missionRailModel";
import {
  freePlayBlurbKey,
  freePlayPathQuizHref,
  freePlayTitleKey,
} from "./missionRailFreePlayModel";

export function MissionRailFreePlayChrome(props: { locale: LocaleId; cleared: boolean }) {
  return (
    <>
      <div class="mb-1 text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
        {t("rail.freePlayPlain", props.locale)}
      </div>
      <div class="text-[15px] font-650 tracking-normal" data-free-play-title>
        {coachToastCopy(freePlayTitleKey(props.cleared), props.locale)}
      </div>
      <p class="mt-2 text-[12px] leading-relaxed text-muted-foreground" data-free-play-blurb>
        {coachToastCopy(freePlayBlurbKey(props.cleared), props.locale)}
      </p>
      <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-free-play-rail-tip>
        {t("rail.freePlayTip", props.locale)}
      </p>
      <Show when={props.cleared}>
        <p class="mt-1.5 text-[12px] leading-snug text-muted-foreground" data-free-play-gate2-tip>
          {t("rail.gate2Tip", props.locale)}
        </p>
        <p
          class="mt-1 text-[12px] leading-snug text-muted-foreground/90"
          data-free-play-gate2-blurb
        >
          {t("rail.freePlayGate2", props.locale)}
        </p>
        <p
          class="mt-1 text-[12px] leading-snug text-muted-foreground/90"
          data-free-play-gate2-elective
        >
          {t("living.gate2Elective", props.locale)}
        </p>
        <a
          class="cs-btn cs-btn--xs mt-1.5 w-full text-center"
          href={freePlayPathQuizHref()}
          data-free-play-path-quiz
        >
          {t("rail.openPathQuiz", props.locale)}
        </a>
      </Show>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1.5 w-full"
        data-free-play-support-faq
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("cs:open-support", {
              detail: { topic: railFreePlaySupportTopic(props.cleared) },
            }),
          );
        }}
      >
        {t("rail.freePlaySupport", props.locale)}
      </button>
    </>
  );
}
