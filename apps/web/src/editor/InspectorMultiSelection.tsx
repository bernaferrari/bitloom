import { uiText as t } from "../lib/i18n";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";
import {
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  Grid2x2,
  Group,
  RotateCw,
  Ungroup,
} from "lucide-solid";
import { inspectorSelectionAvailability } from "./inspectorPropertiesModel";

const ALIGN_LABEL: Record<"left" | "right" | "top" | "bottom", Parameters<typeof t>[0]> = {
  left: "chrome.alignLeft",
  right: "chrome.alignRight",
  top: "chrome.alignTop",
  bottom: "chrome.alignBottom",
};
const ALIGN_ICON = {
  left: AlignStartVertical,
  right: AlignEndVertical,
  top: AlignStartHorizontal,
  bottom: AlignEndHorizontal,
};

export function InspectorMultiSelection(props: InspectorPropertiesPanelProps) {
  const available = () => inspectorSelectionAvailability(props);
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
          {(["left", "right", "top", "bottom"] as const).map((direction) => {
            const Icon = ALIGN_ICON[direction];
            return (
              <button
                type="button"
                class="cs-fig-icon"
                data-align={direction}
                title={t(ALIGN_LABEL[direction], props.locale)}
                aria-label={t(ALIGN_LABEL[direction], props.locale)}
                disabled={!available().align}
                onClick={() => props.onAlign(direction)}
              >
                <Icon class="size-4" aria-hidden="true" />
              </button>
            );
          })}
          <button
            type="button"
            class="cs-fig-icon"
            data-distribute="h"
            title={t("chrome.distH", props.locale)}
            aria-label={t("chrome.distH", props.locale)}
            disabled={!available().distribute}
            onClick={() => props.onDistribute("h")}
          >
            <AlignHorizontalDistributeCenter class="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="cs-fig-icon"
            data-distribute="v"
            title={t("chrome.distV", props.locale)}
            aria-label={t("chrome.distV", props.locale)}
            disabled={!available().distribute}
            onClick={() => props.onDistribute("v")}
          >
            <AlignVerticalDistributeCenter class="size-4" aria-hidden="true" />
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
            disabled={!available().group}
            onClick={props.onGroup}
          >
            <Group class="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="cs-fig-icon"
            data-ungroup
            title={t("sel.ungroup", props.locale)}
            aria-label={t("sel.ungroup", props.locale)}
            disabled={!available().ungroup}
            onClick={props.onUngroup}
          >
            <Ungroup class="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="cs-fig-icon"
            data-rotate="90"
            title={t("arrange.rotateCw", props.locale)}
            aria-label={t("arrange.rotateCw", props.locale)}
            disabled={!available().arrange}
            onClick={() => props.onRotate(90)}
          >
            <RotateCw class="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="cs-fig-icon"
            data-snap
            title={t("arrange.snapToGrid", props.locale)}
            aria-label={t("arrange.snapToGrid", props.locale)}
            disabled={!available().arrange}
            onClick={props.onSnapToGrid}
          >
            <Grid2x2 class="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
