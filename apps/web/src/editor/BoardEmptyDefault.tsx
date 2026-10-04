import { Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function BoardEmptyDefault(props: {
  locale: LocaleId;
  insideModule: boolean;
  onPlaceStarter: () => void;
  onLeaveModule: () => void;
  onOpenSupport: (topic: "hierarchy" | "softlock" | "testStructure") => void;
}) {
  return (
    <>
      <h2 class="ui-text-15 font-semibold tracking-normal text-foreground" data-empty-board-title>
        {props.insideModule
          ? t("empty.insideChip", props.locale)
          : t("empty.newBoard", props.locale)}
      </h2>
      <p class="mt-1.5 text-xs leading-relaxed text-muted-foreground" data-empty-board-body>
        {props.insideModule
          ? t("empty.insideChipBlurb", props.locale)
          : t("empty.newBoardBody", props.locale)}
      </p>
      <Show
        when={props.insideModule}
        fallback={
          <div class="mt-4">
            <Button size="sm" variant="soft" onClick={props.onPlaceStarter}>
              {t("cta.placeStarter", props.locale)}
            </Button>
          </div>
        }
      >
        <div class="mt-4">
          <Button
            size="sm"
            variant="soft"
            data-empty-chip-up
            aria-label={t("module.up", props.locale)}
            title={t("module.tip", props.locale)}
            onClick={props.onLeaveModule}
          >
            ← {t("module.up", props.locale)}
          </Button>
        </div>
      </Show>
      <Show when={props.insideModule}>
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-2 w-full"
          data-board-empty-support-faq
          onClick={() => props.onOpenSupport("hierarchy")}
        >
          {t("empty.boardSupport", props.locale)}
        </button>
      </Show>
    </>
  );
}
