import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";

export function InspectorBoardSummary(
  props: InspectorPropertiesPanelProps & { onSelectPreferred: () => void },
) {
  return (
    <div class="space-y-0">
      <div class="cs-fig-section">
        <div class="cs-fig-section-title">{t("board.title", props.locale)}</div>
        <div class="cs-fig-row">
          <span class="cs-fig-label">{t("board.parts", props.locale)}</span>
          <span class="cs-fig-value tabular-nums">{props.components.length}</span>
        </div>
        <div class="cs-fig-row">
          <span class="cs-fig-label">{t("board.wires", props.locale)}</span>
          <span class="cs-fig-value tabular-nums">{props.wireCount}</span>
        </div>
      </div>
      <Show when={props.simRunning && props.probes.length > 0}>
        <div class="cs-fig-section">
          <div class="cs-fig-section-title">{t("design.liveSignals", props.locale)}</div>
          <For each={props.probes.slice(0, 10)}>
            {(probe) => (
              <div class="cs-probe-row">
                <span class="truncate">{probe.name}</span>
                <span class="cs-probe-val" data-v={String(probe.val)}>
                  {probe.val}
                </span>
              </div>
            )}
          </For>
        </div>
      </Show>
      <div class="cs-insp-empty" data-design-empty>
        <div class="cs-insp-empty-title">{t("empty.noSelection", props.locale)}</div>
        <p class="cs-insp-empty-body">{t("empty.designBody", props.locale)}</p>
        <div class="mt-3 flex flex-col gap-1.5 px-3 pb-3">
          <button
            type="button"
            class="cs-btn cs-btn--sm w-full"
            data-design-support-faq
            onClick={props.onOpenSupport}
          >
            {t("empty.designSupport", props.locale)}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--sm w-full"
            data-design-select-first
            disabled={props.components.length === 0}
            onClick={props.onSelectPreferred}
          >
            {props.components.length
              ? t("empty.selectFirst", props.locale)
              : t("empty.boardEmpty", props.locale)}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--ghost cs-btn--sm w-full"
            data-design-open-quest
            onClick={props.onOpenQuest}
          >
            {t("rail.backToQuest", props.locale)}
          </button>
        </div>
      </div>
    </div>
  );
}
