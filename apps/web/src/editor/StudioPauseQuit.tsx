import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function StudioPauseQuit(props: {
  locale: LocaleId;
  quitConfirm: boolean;
  onOpenSupport: (topic?: "softlock") => void;
  onQuitConfirmChange: (confirming: boolean) => void;
}) {
  return (
    <Show
      when={!props.quitConfirm}
      fallback={
        <div class="mt-1 flex flex-col gap-1" data-quit-home>
          <p class="text-[12px] text-muted-foreground">{t("cta.quitHomeConfirm", props.locale)}</p>
          <div
            class="rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug"
            data-quit-tip
          >
            <div class="font-650 opacity-90" data-quit-tip-goal>
              {t("quit.tipGoal", props.locale)}
            </div>
            <div class="opacity-85" data-quit-tip-blurb>
              {t("quit.tipBlurb", props.locale)}
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-quit-tip-support-faq
              onClick={() => props.onOpenSupport("softlock")}
            >
              {t("quit.tipSupport", props.locale)}
            </button>
          </div>
          <a class="cs-btn cs-btn--sm w-full text-center" href="/">
            {t("cta.quitHome", props.locale)}
          </a>
          <button
            type="button"
            class="cs-btn cs-btn--sm w-full"
            onClick={() => props.onQuitConfirmChange(false)}
          >
            {t("cta.cancel", props.locale)}
          </button>
        </div>
      }
    >
      <button
        type="button"
        class="cs-btn cs-btn--sm w-full text-rose-100"
        data-quit-home
        onClick={() => props.onQuitConfirmChange(true)}
      >
        {t("cta.quitHomeEllipsis", props.locale)}
      </button>
    </Show>
  );
}
