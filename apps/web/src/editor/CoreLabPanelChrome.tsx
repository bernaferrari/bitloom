import { uiText as t, type LocaleId } from "../lib/i18n";
import { coreLabSupportDetail } from "./coreLabPanelModel";

export function CoreLabPanelChrome(props: { locale: LocaleId }) {
  return (
    <>
      <div class="text-sm font-semibold text-foreground">
        {t("core.title", props.locale)}
      </div>
      <p class="text-xs leading-snug text-muted-foreground" data-core-help>
        {t("core.help", props.locale)}
      </p>
      <p class="text-xs leading-relaxed text-muted-foreground" data-core-tip>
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
