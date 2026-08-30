import { uiText as t, type LocaleId } from "../lib/i18n";
import { cmosSupportTopic } from "./cmosNetworkCanvasModel";

export function CmosNetworkChrome(props: { locale: LocaleId }) {
  return (
    <>
      <p class="text-[12px] leading-snug text-muted-foreground" data-cmos-network-tip>
        {t("cmos.networkTip", props.locale)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs w-full"
        data-cmos-network-support-faq
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("cs:open-support", { detail: { topic: cmosSupportTopic() } }),
          );
        }}
      >
        {t("cmos.networkSupport", props.locale)}
      </button>
    </>
  );
}
