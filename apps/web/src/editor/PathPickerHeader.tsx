import { Show } from "solid-js";
import { uiText as t, configuredLocale, type LocaleId } from "../lib/i18n";
import { loadCampaign, readyForArchitecturePath } from "../lib/campaignPaths";
import { pathPickerSupportTopic } from "./pathPickerModel";

export function PathPickerHeader(props: { locale: LocaleId }) {
  return (
    <>
      <div class="mb-1 text-xs font-700 uppercase tracking-kicker text-success/90">
        {t("path.certComplete", configuredLocale())}
      </div>
      <Show when={!readyForArchitecturePath(loadCampaign())}>
        <p
          class="mt-2 rounded-lg border border-warning/30 bg-warning/10 px-2 py-1.5 text-xs text-sidebar/90"
          data-path-static-tip
        >
          {t("path.staticTip", props.locale)}
        </p>
      </Show>
      <div class="ui-text-15 font-650 tracking-normal">{t("path.choose", configuredLocale())}</div>
      <p
        class="mt-2 rounded border border-success/20 bg-success/10 px-2 py-1.5 text-xs leading-snug"
        data-path-picker-tip
      >
        {t("path.pickerTip", props.locale)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1.5 w-full"
        data-path-picker-support-faq
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("cs:open-support", { detail: { topic: pathPickerSupportTopic() } }),
          );
        }}
      >
        {t("path.pickerSupport", props.locale)}
      </button>
      <p class="mt-1.5 text-xs leading-relaxed text-muted-foreground">
        {t("path.shapez", props.locale)}
      </p>
    </>
  );
}
