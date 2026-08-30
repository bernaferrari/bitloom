import type { YComponent } from "@signal-foundry/collab";
import { uiText as t } from "../lib/i18n";
import { InspectorArrangeControls } from "./InspectorArrangeControls";
import { InspectorCoordinate } from "./InspectorCoordinate";
import { InspectorSelectedIdentity } from "./InspectorSelectedIdentity";
import { InspectorSelectedLayer } from "./InspectorSelectedLayer";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";

export function InspectorSelectedProperties(
  props: InspectorPropertiesPanelProps & { selected: YComponent },
) {
  const selected = () => props.selected;
  return (
    <div class="space-y-0">
      <InspectorSelectedIdentity {...props} selected={selected()} />
      <div class="cs-fig-section">
        <div class="cs-fig-section-title">{t("insp.position", props.locale)}</div>
        <div class="grid grid-cols-2 gap-2 px-3 pb-2">
          <InspectorCoordinate
            label="X"
            value={selected().x}
            onChange={(x) => props.onMove(selected().id, { x, y: selected().y })}
          />
          <InspectorCoordinate
            label="Y"
            value={selected().y}
            onChange={(y) => props.onMove(selected().id, { x: selected().x, y })}
          />
        </div>
        <div class="cs-fig-row">
          <span class="cs-fig-label">{t("props.rotation", props.locale)}</span>
          <span class="cs-fig-value tabular-nums">{selected().rotation ?? 0}°</span>
        </div>
      </div>
      <InspectorArrangeControls
        locale={props.locale}
        onRotate={props.onRotate}
        onFlip={props.onFlip}
        onSnapToGrid={props.onSnapToGrid}
        onBringToFront={props.onBringToFront}
        onSendToBack={props.onSendToBack}
      />
      <InspectorSelectedLayer {...props} selected={selected()} />
    </div>
  );
}
