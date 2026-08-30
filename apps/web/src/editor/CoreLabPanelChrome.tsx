import { uiText as t, type LocaleId } from "../lib/i18n";
import { coreLabSupportDetail } from "./coreLabPanelModel";

export function CoreLabPanelChrome(props: { locale: LocaleId }) {
  return (
    <>
      <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-violet-200/90">
        {t("core.title", props.locale)}
      </div>
      <p class="text-[12px] leading-snug text-muted-foreground" data-core-help>
        {t("core.help", props.locale)}
      </p>
      <p class="text-[12px] leading-snug text-violet-100/85" data-core-tip>
        {t("core.runTip", props.locale)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs w-full"
        data-core-lab-support-faq
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("cs:open-support", { detail: coreLabSupportDetail() }),
          );
        }}
      >
        {t("core.labSupport", props.locale)}
      </button>
    </>
  );
}
