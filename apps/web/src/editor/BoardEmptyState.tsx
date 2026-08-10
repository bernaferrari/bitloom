import { Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { t, type LocaleId } from "../lib/i18n";

type BoardEmptyStateProps = {
  locale: LocaleId;
  visible: boolean;
  blueprint: boolean;
  insideModule: boolean;
  onPlaceStarter: () => void;
  onLeaveModule: () => void;
  onOpenSupport: (topic: "hierarchy" | "softlock" | "testStructure") => void;
  onFocusBlueprint: () => void;
};

export function BoardEmptyState(props: BoardEmptyStateProps) {
  return (
    <Show when={props.visible}>
      <div
        class="pointer-events-none absolute inset-0 z-[3] grid place-items-center p-8 text-center"
        data-board-empty
      >
        <div class="pointer-events-auto max-w-[280px] text-center">
          <Show
            when={props.blueprint}
            fallback={
              <>
                <h2
                  class="text-[15px] font-semibold tracking-tight text-foreground"
                  data-empty-board-title
                >
                  {props.insideModule
                    ? t("empty.insideChip", props.locale)
                    : t("empty.newBoard", props.locale)}
                </h2>
                <p
                  class="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground"
                  data-empty-board-body
                >
                  {props.insideModule ? (
                    t("empty.insideChipBlurb", props.locale)
                  ) : (
                    <>
                      {t("empty.newBoardBody", props.locale)}{" "}
                      <kbd class="rounded border border-border bg-muted px-1 py-0.5 font-mono text-[10px]">
                        W
                      </kbd>{" "}
                      {t("empty.newBoardWire", props.locale)}
                    </>
                  )}
                </p>
                <Show
                  when={props.insideModule}
                  fallback={
                    <Button size="sm" variant="soft" class="mt-4" onClick={props.onPlaceStarter}>
                      {t("cta.placeStarter", props.locale)}
                    </Button>
                  }
                >
                  <Button
                    size="sm"
                    variant="soft"
                    class="mt-4"
                    data-empty-chip-up
                    aria-label={t("module.up", props.locale)}
                    title={t("module.tip", props.locale)}
                    onClick={props.onLeaveModule}
                  >
                    ← {t("module.up", props.locale)}
                  </Button>
                </Show>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-2 w-full"
                  data-board-empty-support-faq
                  onClick={() => props.onOpenSupport(props.insideModule ? "hierarchy" : "softlock")}
                >
                  {t("empty.boardSupport", props.locale)}
                </button>
              </>
            }
          >
            <h2
              class="text-[15px] font-semibold tracking-tight text-foreground"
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
            <p class="mt-2 text-[10px] leading-snug text-muted-foreground" data-blueprint-empty-tip>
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
          </Show>
        </div>
      </div>
    </Show>
  );
}
