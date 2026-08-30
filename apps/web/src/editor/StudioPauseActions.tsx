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
        class="cs-btn w-full"
        data-pause-resume
        onClick={props.onResume}
      >
        {t("pause.resume", props.locale)}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--sm w-full"
        data-pause-keymap
        onClick={props.onOpenKeymap}
      >
        {t("pause.keymapTitle", props.locale)}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--sm w-full"
        data-pause-settings
        onClick={props.onOpenSettings}
      >
        {t("rail.settings", props.locale)}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--sm w-full"
        data-pause-support
        onClick={() => props.onOpenSupport()}
      >
        {t("pause.supportFaq", props.locale)}
      </button>
      <a class="cs-btn cs-btn--ghost cs-btn--sm w-full text-center" href="/" data-pause-home>
        {t("cta.backHome", props.locale)}
      </a>
      <button
        type="button"
        class="cs-btn cs-btn--sm w-full"
        data-pause-dismiss
        onClick={props.onResume}
      >
        {t("cta.escStart", props.locale)}
      </button>
    </>
  );
}
