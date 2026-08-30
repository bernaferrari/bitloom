import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { createDialogFocusOwner } from "./accessibility/focusOwnership";
import { StudioPauseActions } from "./StudioPauseActions";
import { StudioPauseQuit } from "./StudioPauseQuit";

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
            <div class="font-650 opacity-90" data-pause-tip-goal>
              {t("pause.tipGoal", props.locale)}
            </div>
            <div class="opacity-85" data-pause-tip-blurb>
              {t("pause.tipBlurb", props.locale)}
            </div>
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
            <StudioPauseActions
              locale={props.locale}
              resumeRef={(element) => {
                resumeButton = element;
              }}
              onResume={props.onResume}
              onOpenKeymap={props.onOpenKeymap}
              onOpenSettings={props.onOpenSettings}
              onOpenSupport={props.onOpenSupport}
            />
            <StudioPauseQuit
              locale={props.locale}
              quitConfirm={props.quitConfirm}
              onOpenSupport={props.onOpenSupport}
              onQuitConfirmChange={props.onQuitConfirmChange}
            />
          </div>
        </div>
      </div>
    </Show>
  );
}
