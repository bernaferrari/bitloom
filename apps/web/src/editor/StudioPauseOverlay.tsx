import { Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { createDialogFocusOwner } from "./accessibility/focusOwnership";

export type StudioPauseOverlayProps = {
  visible: boolean;
  locale: LocaleId;
  deckMode: boolean;
  quitConfirm: boolean;
  onResume: () => void;
  onOpenKeymap: () => void;
  onOpenSettings: () => void;
  onOpenSupport: (topic?: "softlock") => void;
  onQuitConfirmChange: (confirming: boolean) => void;
};

export function StudioPauseOverlay(props: StudioPauseOverlayProps) {
  let dialog: HTMLDivElement | undefined;
  let resumeButton: HTMLButtonElement | undefined;
  const focusOwner = createDialogFocusOwner({
    open: () => props.visible,
    container: () => dialog,
    initialFocus: () => resumeButton,
    onEscape: props.onResume,
  });

  return (
    <Show when={props.visible}>
      <div
        ref={dialog}
        class="absolute inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur-sm"
        data-pause-overlay
        role="dialog"
        aria-modal="true"
        aria-label={t("pause.aria", props.locale)}
        tabIndex={-1}
        onKeyDown={focusOwner.onKeyDown}
      >
        <div class="w-[min(360px,92vw)] rounded-2xl border border-border bg-card p-5 shadow-2xl">
          <div class="text-[12px] font-700 uppercase tracking-wide text-primary">
            {t("pause.kicker", props.locale)}
          </div>
          <h2 class="mt-1 text-lg font-700">{t("pause.title", props.locale)}</h2>
          <p class="mt-1 text-[12px] text-muted-foreground">
            {t("pause.body", props.locale)}
            {props.deckMode ? t("pause.deck", props.locale) : ""}
          </p>
          <div
            class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[12px] leading-snug"
            data-pause-tip
          >
            <div class="font-650 opacity-90" data-pause-tip-goal>{t("pause.tipGoal", props.locale)}</div>
            <div class="opacity-85" data-pause-tip-blurb>{t("pause.tipBlurb", props.locale)}</div>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1.5 w-full"
              data-pause-tip-support-faq
              onClick={() => props.onOpenSupport("softlock")}
            >
              {t("pause.tipSupport", props.locale)}
            </button>
          </div>
          <div class="mt-4 flex flex-col gap-2">
            <button ref={resumeButton} type="button" class="cs-btn w-full" data-pause-resume onClick={props.onResume}>
              {t("pause.resume", props.locale)}
            </button>
            <button type="button" class="cs-btn cs-btn--sm w-full" data-pause-keymap onClick={props.onOpenKeymap}>
              {t("pause.keymapTitle", props.locale)}
            </button>
            <button type="button" class="cs-btn cs-btn--sm w-full" data-pause-settings onClick={props.onOpenSettings}>
              {t("rail.settings", props.locale)}
            </button>
            <button type="button" class="cs-btn cs-btn--sm w-full" data-pause-support onClick={() => props.onOpenSupport()}>
              {t("pause.supportFaq", props.locale)}
            </button>
            <a class="cs-btn cs-btn--ghost cs-btn--sm w-full text-center" href="/" data-pause-home>
              {t("cta.backHome", props.locale)}
            </a>
            <button type="button" class="cs-btn cs-btn--sm w-full" data-pause-dismiss onClick={props.onResume}>
              {t("cta.escStart", props.locale)}
            </button>
            <Show
              when={!props.quitConfirm}
              fallback={
                <div class="mt-1 flex flex-col gap-1" data-quit-home>
                  <p class="text-[12px] text-muted-foreground">{t("cta.quitHomeConfirm", props.locale)}</p>
                  <div
                    class="rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug"
                    data-quit-tip
                  >
                    <div class="font-650 opacity-90" data-quit-tip-goal>{t("quit.tipGoal", props.locale)}</div>
                    <div class="opacity-85" data-quit-tip-blurb>{t("quit.tipBlurb", props.locale)}</div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-quit-tip-support-faq
                      onClick={() => props.onOpenSupport("softlock")}
                    >
                      {t("quit.tipSupport", props.locale)}
                    </button>
                  </div>
                  <a class="cs-btn cs-btn--sm w-full text-center" href="/">{t("cta.quitHome", props.locale)}</a>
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
          </div>
        </div>
      </div>
    </Show>
  );
}
