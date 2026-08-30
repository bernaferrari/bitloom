import { uiText as t } from "../lib/i18n";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";

const ALIGN_LABEL: Record<"left" | "right" | "top" | "bottom", Parameters<typeof t>[0]> = {
  left: "chrome.alignLeft",
  right: "chrome.alignRight",
  top: "chrome.alignTop",
  bottom: "chrome.alignBottom",
};

export function InspectorMultiSelection(props: InspectorPropertiesPanelProps) {
  return (
    <div class="space-y-0">
      <div class="cs-fig-section">
        <div class="cs-fig-section-title">{t("rail.selection", props.locale)}</div>
        <div class="cs-fig-row">
          <span class="cs-fig-label">{t("design.count", props.locale)}</span>
          <span class="cs-fig-value tabular-nums">{props.selectedCount}</span>
        </div>
      </div>
      <div class="cs-fig-section">
        <div class="cs-fig-section-title">{t("insp.align", props.locale)}</div>
        <div class="cs-fig-icons">
          {(["left", "right", "top", "bottom"] as const).map((direction) => (
            <button
              type="button"
              class="cs-fig-icon"
              data-align={direction}
              title={t(ALIGN_LABEL[direction], props.locale)}
              aria-label={t(ALIGN_LABEL[direction], props.locale)}
              onClick={() => props.onAlign(direction)}
            >
              {direction[0]!.toUpperCase()}
            </button>
          ))}
          <button
            type="button"
            class="cs-fig-icon"
            data-distribute="h"
            title={t("chrome.distH", props.locale)}
            aria-label={t("chrome.distH", props.locale)}
            onClick={() => props.onDistribute("h")}
          >
            H
          </button>
          <button
            type="button"
            class="cs-fig-icon"
            data-distribute="v"
            title={t("chrome.distV", props.locale)}
            aria-label={t("chrome.distV", props.locale)}
            onClick={() => props.onDistribute("v")}
          >
            V
          </button>
        </div>
      </div>
      <div class="cs-fig-section">
        <div class="cs-fig-section-title">{t("rail.arrange", props.locale)}</div>
        <div class="cs-fig-icons">
          <button
            type="button"
            class="cs-fig-icon"
            data-group
            title={t("sel.group", props.locale)}
            aria-label={t("sel.group", props.locale)}
            onClick={props.onGroup}
          >
            G
          </button>
          <button
            type="button"
            class="cs-fig-icon"
            data-ungroup
            title={t("sel.ungroup", props.locale)}
            aria-label={t("sel.ungroup", props.locale)}
            onClick={props.onUngroup}
          >
            U
          </button>
          <button
            type="button"
            class="cs-fig-icon"
            data-rotate="90"
            title={t("arrange.rotateCw", props.locale)}
            aria-label={t("arrange.rotateCw", props.locale)}
            onClick={() => props.onRotate(90)}
          >
            ↻
          </button>
          <button
            type="button"
            class="cs-fig-icon"
            data-snap
            title={t("arrange.snapToGrid", props.locale)}
            aria-label={t("arrange.snapToGrid", props.locale)}
            onClick={props.onSnapToGrid}
          >
            #
          </button>
        </div>
      </div>
    </div>
  );
}
