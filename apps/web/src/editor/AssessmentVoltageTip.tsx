import { uiText as t, type LocaleId } from "../lib/i18n";
import { dispatchOpenSupport } from "./assessmentPanelModel";

export function AssessmentVoltageTip(props: { locale: LocaleId }) {
  return (
    <div
      class="mt-1 mb-2 rounded border border-info/20 bg-info/10 px-2 py-1.5 text-xs leading-snug"
      data-voltage-tip
    >
      <div class="font-650 opacity-90" data-voltage-tip-goal>
        {t("volt.tipGoal", props.locale)}
      </div>
      <div class="opacity-85" data-voltage-tip-blurb>
        {t("volt.tipBlurb", props.locale)}
      </div>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1.5 w-full"
        data-voltage-tip-support-faq
        onClick={() => dispatchOpenSupport("hierarchy")}
      >
        {t("volt.panelSupport", props.locale)}
      </button>
    </div>
  );
}
