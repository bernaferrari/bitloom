import type { CircuitLayer, YComponent, YWire } from "@signal-foundry/collab";
import type { ComponentId } from "@signal-foundry/core";
import { type AchievementState } from "../lib/achievements";
import { type LocaleId } from "../lib/i18n";
import { type OwnershipState } from "../lib/ownership";
import { ObjectTreePanel } from "./ObjectTreePanel";
import { layersAddLabel, layersGhostLabel, layersHeading } from "./layersPanelModel";
import { LayersPanelList } from "./LayersPanelList";
import { LayersPanelPocket } from "./LayersPanelPocket";

export function LayersPanel(props: {
  objectTreeFocusRequest: number;
  locale: LocaleId;
  layers: readonly CircuitLayer[];
  activeLayerId: string;
  components: readonly YComponent[];
  wires: readonly YWire[];
  nodeByCompPin: Readonly<Record<string, string>>;
  values: Readonly<Record<string, string>>;
  hierarchy: readonly string[];
  selectedIds: readonly string[];
  selectedWireIds: readonly string[];
  ghostOtherLayers: boolean;
  ownership: OwnershipState;
  ownershipFrontier: { owned: number; borrowed: number; total: number };
  achievements: AchievementState;
  onOpenSupport: (topic: "hierarchy" | "achievements") => void;
  onGhostOtherLayersChange: (ghost: boolean) => void;
  onAddLayer: () => void;
  onToggleLayerVisibility: (layerId: string) => void;
  onSelectLayer: (layerId: string) => void;
  onSelectComponent: (componentId: ComponentId) => void;
  onToggleComponent: (componentId: ComponentId) => void;
  onSelectWire: (wireId: string) => void;
  onPlacePocketModule: (moduleId: string) => void;
  onPlaceCpuFactory: () => void;
}) {
  return (
    <div class="cs-scroll min-h-0 flex-1 overflow-auto p-2" data-layer-stack>
      <div class="mb-2 px-1 text-[12px] font-700 text-foreground">
        {layersHeading(props.locale)}
      </div>
      <div class="mb-2 flex items-center gap-2 px-1">
        <button
          type="button"
          class="cs-btn cs-btn--ghost min-h-9 flex-1 px-2 text-[12px]"
          aria-pressed={props.ghostOtherLayers}
          data-layers-ghost
          onClick={() => props.onGhostOtherLayersChange(!props.ghostOtherLayers)}
        >
          {layersGhostLabel(props.locale, props.ghostOtherLayers)}
        </button>
        <button
          type="button"
          class="cs-btn min-h-9 shrink-0 px-2 text-[12px]"
          data-layers-add
          onClick={props.onAddLayer}
        >
          {layersAddLabel(props.locale)}
        </button>
      </div>
      <LayersPanelList
        locale={props.locale}
        layers={props.layers}
        activeLayerId={props.activeLayerId}
        components={props.components}
        onToggleLayerVisibility={props.onToggleLayerVisibility}
        onSelectLayer={props.onSelectLayer}
      />
      <ObjectTreePanel
        focusRequest={props.objectTreeFocusRequest}
        locale={props.locale}
        hierarchy={props.hierarchy}
        components={props.components}
        wires={props.wires}
        nodeByCompPin={props.nodeByCompPin}
        values={props.values}
        selectedIds={props.selectedIds}
        selectedWireIds={props.selectedWireIds}
        onSelectComponent={props.onSelectComponent}
        onToggleComponent={props.onToggleComponent}
        onSelectWire={props.onSelectWire}
      />
      <LayersPanelPocket
        locale={props.locale}
        ownership={props.ownership}
        ownershipFrontier={props.ownershipFrontier}
        achievements={props.achievements}
        onOpenSupport={props.onOpenSupport}
        onPlacePocketModule={props.onPlacePocketModule}
        onPlaceCpuFactory={props.onPlaceCpuFactory}
      />
    </div>
  );
}
