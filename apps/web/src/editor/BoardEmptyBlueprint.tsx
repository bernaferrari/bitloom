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
        class="text-[15px] font-semibold tracking-normal text-foreground"
        data-blueprint-empty-title
      >
        {t("empty.thinkingDesk", props.locale)}
      </h2>
      <p
        class="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground"
        data-blueprint-empty-body
      >
        {t("empty.thinkingBody", props.locale)}
      </p>
      <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-blueprint-empty-tip>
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
      <Button
        size="sm"
        variant="soft"
        class="mt-4"
        data-blueprint-focus-quest
        onClick={props.onFocusBlueprint}
      >
        {t("cta.writeInQuest", props.locale)}
      </Button>
    </>
  );
}
