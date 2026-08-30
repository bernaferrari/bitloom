import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { MissionReadinessCardProps } from "./missionReadinessCardTypes";

export function MissionReadinessRelated(props: MissionReadinessCardProps) {
  return (
    <Show when={props.model.related.length}>
      <div class="mt-1.5 flex flex-wrap items-center gap-1" data-concept-graph>
        <span class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
          {t("rail.related", props.locale)}
        </span>
        <For each={props.model.related}>
          {(related) => (
            <button
              type="button"
              class="rounded-full border border-border/60 bg-black/25 px-2 py-0.5 text-[12px] hover:border-primary/40"
              classList={{ "opacity-45 cursor-not-allowed": !related.open }}
              data-related-chip={related.id}
              data-related-locked={related.open ? "0" : "1"}
              title={related.open ? related.title : related.reason}
              disabled={!related.open}
              onClick={() =>
                related.open
                  ? props.onOpenRelated(related.id)
                  : props.onRelatedLocked(related.reason)
              }
            >
              {related.open ? related.title : `🔒 ${related.title}`}
            </button>
          )}
        </For>
        <Show when={props.model.related.some((related) => !related.open)}>
          <span class="basis-full text-[12px] leading-snug text-amber-100/85" data-related-lock-tip>
            {t("related.lockTip", props.locale)}
          </span>
        </Show>
        <button
          type="button"
          class="cs-btn cs-btn--xs basis-full"
          data-related-support-faq
          onClick={() => props.onOpenSupport("progress")}
        >
          {t("mission.relatedSupport", props.locale)}
        </button>
      </div>
    </Show>
  );
}
