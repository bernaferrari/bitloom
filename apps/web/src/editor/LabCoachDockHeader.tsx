import { uiText as t, type LocaleId } from "../lib/i18n";
import { dispatchLabCoachSupport } from "./labCoachChromeModel";

export function LabCoachDockHeader(props: { locale: LocaleId; status: (msg: string) => void }) {
  return (
    <>
      <div class="mb-1 flex items-center justify-between gap-1" data-lab-coach-header>
        <span class="text-[12px] font-650 opacity-90" data-lab-coach-title>
          {t("coach.dockTitle", props.locale)}
        </span>
        <span class="text-[12px] opacity-60" data-lab-coach-hint>
          {t("coach.dockHint", props.locale)}
        </span>
      </div>
      <p class="mb-1 text-[12px] leading-snug opacity-75" data-lab-coach-tip>
        {t("coach.liveFaceTip", props.locale)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs mb-1 w-full"
        data-lab-coach-support-faq
        onClick={() => {
          props.status(t("status.openSupportFaq", props.locale));
          dispatchLabCoachSupport("softlock");
        }}
      >
        {t("coach.dockSupport", props.locale)}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs mb-1 w-full"
        data-lab-coach-test-support-faq
        onClick={() => {
          props.status(t("status.openSupportFaq", props.locale));
          dispatchLabCoachSupport("testStructure");
        }}
      >
        {t("coach.dockTestSupport", props.locale)}
      </button>
    </>
  );
}
