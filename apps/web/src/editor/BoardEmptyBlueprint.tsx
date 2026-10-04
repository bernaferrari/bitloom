import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function BoardEmptyBlueprint(props: {
  locale: LocaleId;
  onOpenSupport: (topic: "hierarchy" | "softlock" | "testStructure") => void;
  onFocusBlueprint: () => void;
}) {
  return (
    <>
      <h2
        class="ui-text-15 font-semibold tracking-normal text-foreground"
        data-blueprint-empty-title
      >
        {t("empty.thinkingDesk", props.locale)}
      </h2>
      <p
        class="mt-1.5 ui-text-12-5 leading-relaxed text-muted-foreground"
        data-blueprint-empty-body
      >
        {t("empty.thinkingBody", props.locale)}
      </p>
      <p class="mt-2 text-xs leading-snug text-muted-foreground" data-blueprint-empty-tip>
        {t("blueprint.emptyTip", props.locale)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1 w-full"
        data-blueprint-empty-tip-support-faq
        onClick={() => props.onOpenSupport("testStructure")}
      >
        {t("blueprint.emptySupport", props.locale)}
      </button>
      <div class="mt-4">
        <Button size="sm" variant="soft" data-blueprint-focus-quest onClick={props.onFocusBlueprint}>
          {t("cta.writeInQuest", props.locale)}
        </Button>
      </div>
    </>
  );
}
