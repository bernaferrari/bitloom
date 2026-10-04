import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function StudioPauseQuit(props: {
  locale: LocaleId;
  quitConfirm: boolean;
  onOpenSupport: (topic?: "softlock") => void;
  onQuitConfirmChange: (confirming: boolean) => void;
}) {
  return (
    <div class="cs-pause-exit">
      <Show
        when={!props.quitConfirm}
        fallback={
          <div class="cs-pause-confirm" data-quit-home>
            <p>{t("cta.quitHomeConfirm", props.locale)}</p>
            <div class="cs-pause-confirm-actions">
              <a class="cs-pause-action" href="/">
                {t("cta.quitHome", props.locale)}
              </a>
              <button
                type="button"
                class="cs-pause-action"
                onClick={() => props.onQuitConfirmChange(false)}
              >
                {t("cta.cancel", props.locale)}
              </button>
            </div>
          </div>
        }
      >
        <button
          type="button"
          class="cs-pause-action"
          data-quit-home
          onClick={() => props.onQuitConfirmChange(true)}
        >
          {t("cta.quitHomeEllipsis", props.locale)}
        </button>
      </Show>
    </div>
  );
}
