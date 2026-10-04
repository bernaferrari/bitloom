import { uiText as t } from "../lib/i18n";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";
import {
  BringToFront,
  FlipHorizontal2,
  FlipVertical2,
  Grid2x2,
  RotateCcw,
  RotateCw,
  SendToBack,
} from "lucide-solid";

export function InspectorArrangeControls(
  props: Pick<
    InspectorPropertiesPanelProps,
    "locale" | "onRotate" | "onFlip" | "onSnapToGrid" | "onBringToFront" | "onSendToBack"
  > & { disabled?: boolean },
) {
  return (
    <div class="cs-fig-section">
      <div class="cs-fig-section-title">{t("rail.arrange", props.locale)}</div>
      <div class="cs-fig-icons">
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.rotateCw", props.locale)}
          aria-label={t("arrange.rotateCw", props.locale)}
          disabled={props.disabled}
          onClick={() => props.onRotate(90)}
        >
          <RotateCw class="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.rotateCcw", props.locale)}
          aria-label={t("arrange.rotateCcw", props.locale)}
          disabled={props.disabled}
          onClick={() => props.onRotate(-90)}
        >
          <RotateCcw class="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.flipH", props.locale)}
          aria-label={t("arrange.flipH", props.locale)}
          disabled={props.disabled}
          onClick={() => props.onFlip("h")}
        >
          <FlipHorizontal2 class="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.flipV", props.locale)}
          aria-label={t("arrange.flipV", props.locale)}
          disabled={props.disabled}
          onClick={() => props.onFlip("v")}
        >
          <FlipVertical2 class="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.snapToGrid", props.locale)}
          aria-label={t("arrange.snapToGrid", props.locale)}
          disabled={props.disabled}
          onClick={props.onSnapToGrid}
        >
          <Grid2x2 class="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.bringToFront", props.locale)}
          aria-label={t("arrange.bringToFront", props.locale)}
          disabled={props.disabled}
          onClick={props.onBringToFront}
        >
          <BringToFront class="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.sendToBack", props.locale)}
          aria-label={t("arrange.sendToBack", props.locale)}
          disabled={props.disabled}
          onClick={props.onSendToBack}
        >
          <SendToBack class="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
