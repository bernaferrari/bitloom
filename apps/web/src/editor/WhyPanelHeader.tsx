import { Button } from "@signal-foundry/ui";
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
        <div class="text-xs font-700 uppercase tracking-wide text-muted-foreground">
          {t("why.title", props.locale)}
        </div>
        <p class="mt-0.5 text-xs leading-snug text-muted-foreground">
          {t("why.blurb", props.locale)}
        </p>
      </div>
      <div class="grid">
        <Button size="md" data-why-run-ask onClick={props.onRunExplain}>
          {props.hasSelection
            ? t("why.explainSelected", props.locale)
            : t("why.runExplain", props.locale)}
        </Button>
      </div>
      <div class="grid">
        <Button variant="ghost" size="md" data-why-support-faq onClick={props.onOpenSupport}>
          {t("why.supportFaq", props.locale)}
        </Button>
      </div>
    </>
  );
}
