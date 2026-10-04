import { uiText as t, type LocaleId } from "../lib/i18n";

export function StudioPauseActions(props: {
  locale: LocaleId;
  resumeRef: (element: HTMLButtonElement) => void;
  onResume: () => void;
  onOpenKeymap: () => void;
  onOpenSettings: () => void;
  onOpenSupport: (topic?: "softlock") => void;
}) {
  return (
    <>
      <button
        ref={props.resumeRef}
        type="button"
        class="cs-pause-action cs-pause-primary"
        data-pause-resume
        onClick={props.onResume}
      >
        {t("pause.resume", props.locale)}
        <kbd>Esc</kbd>
      </button>
      <button type="button" class="cs-pause-action" data-pause-keymap onClick={props.onOpenKeymap}>
        {t("pause.keymapTitle", props.locale)}
      </button>
      <button
        type="button"
        class="cs-pause-action"
        data-pause-settings
        onClick={props.onOpenSettings}
      >
        {t("rail.settings", props.locale)}
      </button>
      <button
        type="button"
        class="cs-pause-action"
        data-pause-support
        onClick={() => props.onOpenSupport()}
      >
        {t("pause.supportFaq", props.locale)}
      </button>
    </>
  );
}
