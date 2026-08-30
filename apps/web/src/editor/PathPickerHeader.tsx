import { Show } from "solid-js";
import { uiText as t, configuredLocale, type LocaleId } from "../lib/i18n";
import { loadCampaign, readyForArchitecturePath } from "../lib/campaignPaths";
import { pathPickerSupportTopic } from "./pathPickerModel";

export function PathPickerHeader(props: { locale: LocaleId }) {
  return (
    <>
      <div class="mb-1 text-[12px] font-700 uppercase tracking-[0.08em] text-emerald-400/90">
        {t("path.certComplete", configuredLocale())}
      </div>
      <Show when={!readyForArchitecturePath(loadCampaign())}>
        <p
          class="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-[12px] text-amber-50/90"
          data-path-static-tip
        >
          {t("path.staticTip", props.locale)}
        </p>
      </Show>
      <div class="text-[15px] font-650 tracking-normal">{t("path.choose", configuredLocale())}</div>
      <p
        class="mt-2 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1.5 text-[12px] leading-snug"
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
      <p class="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
        {t("path.shapez", props.locale)}
      </p>
    </>
  );
}
