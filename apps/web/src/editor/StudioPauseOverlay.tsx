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
        class="cs-pause-backdrop"
        data-pause-overlay
        role="dialog"
        aria-modal="true"
        aria-label={t("pause.aria", props.locale)}
        tabIndex={-1}
        onKeyDown={focusOwner.onKeyDown}
      >
        <div class="cs-pause-dialog">
          <header class="cs-pause-heading">
            <h2>{t("pause.title", props.locale)}</h2>
            <p>{t("pause.body", props.locale)}</p>
          </header>
          <div class="cs-pause-actions">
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
