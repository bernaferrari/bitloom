import { uiText as t } from "../lib/i18n";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";

export function InspectorArrangeControls(
  props: Pick<
    InspectorPropertiesPanelProps,
    "locale" | "onRotate" | "onFlip" | "onSnapToGrid" | "onBringToFront" | "onSendToBack"
  >,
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
          onClick={() => props.onRotate(90)}
        >
          ↻
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.rotateCcw", props.locale)}
          aria-label={t("arrange.rotateCcw", props.locale)}
          onClick={() => props.onRotate(-90)}
        >
          ↺
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.flipH", props.locale)}
          aria-label={t("arrange.flipH", props.locale)}
          onClick={() => props.onFlip("h")}
        >
          ↔
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.flipV", props.locale)}
          aria-label={t("arrange.flipV", props.locale)}
          onClick={() => props.onFlip("v")}
        >
          ↕
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.snapToGrid", props.locale)}
          aria-label={t("arrange.snapToGrid", props.locale)}
          onClick={props.onSnapToGrid}
        >
          ⊞
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.bringToFront", props.locale)}
          aria-label={t("arrange.bringToFront", props.locale)}
          onClick={props.onBringToFront}
        >
          ⬆
        </button>
        <button
          type="button"
          class="cs-fig-icon"
          title={t("arrange.sendToBack", props.locale)}
          aria-label={t("arrange.sendToBack", props.locale)}
          onClick={props.onSendToBack}
        >
          ⬇
        </button>
      </div>
    </div>
  );
}
