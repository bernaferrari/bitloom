import type { YComponent } from "@signal-foundry/collab";
import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { InspectorArrangeControls } from "./InspectorArrangeControls";
import { InspectorCoordinate } from "./InspectorCoordinate";
import { InspectorSelectedIdentity } from "./InspectorSelectedIdentity";
import { InspectorSelectedLayer } from "./InspectorSelectedLayer";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";
import { MemoryContentsEditor } from "./MemoryContentsEditor";
import { memorySpec } from "./memoryContents";
import { CombinationalAnalysisPanel } from "./CombinationalAnalysisPanel";

export function InspectorSelectedProperties(
  props: InspectorPropertiesPanelProps & { selected: YComponent },
) {
  const selected = () => props.selected;
  return (
    <div class="space-y-0">
      <InspectorSelectedIdentity {...props} selected={selected()} />
      <Show when={props.onMemoryContentsChange && memorySpec(selected().typeId)}>
        {(spec) => (
          <MemoryContentsEditor
            locale={props.locale}
            component={selected()}
            spec={spec()}
            readOnly={!!props.readOnly}
            onChange={(id, code) => props.onMemoryContentsChange?.(id, code)}
          />
        )}
      </Show>
      <div class="cs-fig-section">
        <div class="cs-fig-section-title">{t("insp.position", props.locale)}</div>
        <div class="grid grid-cols-2 gap-2 px-3 pb-2">
          <InspectorCoordinate
            label="X"
            ownerId={String(selected().id)}
            accessibleLabel={`${t("insp.position", props.locale)} X`}
            value={selected().x}
            disabled={!!selected().locked || !!props.readOnly}
            onChange={(x) => props.onMove(selected().id, { x, y: selected().y })}
          />
          <InspectorCoordinate
            label="Y"
            ownerId={String(selected().id)}
            accessibleLabel={`${t("insp.position", props.locale)} Y`}
            value={selected().y}
            disabled={!!selected().locked || !!props.readOnly}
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
        disabled={!!selected().locked || !!props.readOnly}
        onRotate={props.onRotate}
        onFlip={props.onFlip}
        onSnapToGrid={props.onSnapToGrid}
        onBringToFront={props.onBringToFront}
        onSendToBack={props.onSendToBack}
      />
      <InspectorSelectedLayer {...props} selected={selected()} />
      <Show when={props.onAnalyzeCircuit}>
        {(analyze) => <CombinationalAnalysisPanel locale={props.locale} analyze={analyze()} />}
      </Show>
    </div>
  );
}
