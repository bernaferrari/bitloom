import { uiText as t, type LocaleId } from "../lib/i18n";

export function WhyPanelHeader(props: {
  locale: LocaleId;
  hasSelection: boolean;
  onRunExplain: () => void;
  onOpenSupport: () => void;
}) {
  return (
    <>
      <div>
        <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
          {t("why.title", props.locale)}
        </div>
        <p class="mt-0.5 text-[12px] leading-snug text-muted-foreground">
          {t("why.blurb", props.locale)}
        </p>
      </div>
      <button
        type="button"
        class="cs-btn cs-btn--sm w-full"
        data-why-run-ask
        onClick={props.onRunExplain}
      >
        {props.hasSelection
          ? t("why.explainSelected", props.locale)
          : t("why.runExplain", props.locale)}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--sm w-full"
        data-why-support-faq
        onClick={props.onOpenSupport}
      >
        {t("why.supportFaq", props.locale)}
      </button>
    </>
  );
}
