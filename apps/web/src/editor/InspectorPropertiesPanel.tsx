import type { YComponent } from "@signal-foundry/collab";
import type { ComponentId, PackedLogicValue } from "@signal-foundry/core";
import type { Logic } from "@signal-foundry/simulator-js";
import { Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { ImplementationLevel } from "../lib/implementationDepth";
import { InspectorBoardSummary } from "./InspectorBoardSummary";
import { InspectorMultiSelection } from "./InspectorMultiSelection";
import { InspectorSelectedProperties } from "./InspectorSelectedProperties";
import { inspectorPreferredComponent } from "./inspectorPropertiesModel";

type ProbeRow = { node: string; name: string; val: string };
type AlignDirection = "left" | "right" | "top" | "bottom";
type Axis = "h" | "v";

export type InspectorPropertiesPanelProps = {
  locale: LocaleId;
  selected: YComponent | null;
  selectedCount: number;
  selectedIds?: readonly string[];
  readOnly?: boolean;
  components: readonly YComponent[];
  wireCount: number;
  simRunning: boolean;
  probes: readonly ProbeRow[];
  implementationLevel: ImplementationLevel;
  inputDrives: Readonly<Record<string, Logic>>;
  packedInputDrives: Readonly<Record<string, PackedLogicValue>>;
  onOpenSupport: () => void;
  onSelectComponent: (component: YComponent) => void;
  onOpenQuest: () => void;
  onAlign: (direction: AlignDirection) => void;
  onDistribute: (axis: Axis) => void;
  onGroup: () => void;
  onUngroup: () => void;
  onRotate: (degrees: 90 | -90) => void;
  onFlip: (axis: Axis) => void;
  onSnapToGrid: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onLabelChange: (id: ComponentId, label: string) => void;
  onVariantChange: (id: ComponentId, variant: string) => void;
  onMove: (id: ComponentId, position: { x: number; y: number }) => void;
  onImplementationLevelChange: (level: ImplementationLevel) => void;
  onElaboratePlace: (kind: "not" | "and" | "or" | "nand" | "nor" | "xor" | "xnor") => void;
  onMinispecPlace: (source: string) => void;
  onCodeToCircuit: (source: string) => void;
  onAluBitPlace: () => void;
  onLockChange: (id: ComponentId, locked: boolean) => void;
  onToggleInput: (id: ComponentId) => void;
  onPackedInputChange: (id: ComponentId, value: PackedLogicValue) => void;
  onCodeChange: (id: ComponentId, code: string) => void;
  onMemoryContentsChange?: (id: ComponentId, code: string) => void;
  onAnalyzeCircuit?: () => import("./combinationalAnalysis").CombinationalAnalysisResult;
  onOpenSubcircuit: (component: YComponent) => void;
  onOpenCode: () => void;
};

export function InspectorPropertiesPanel(props: InspectorPropertiesPanelProps) {
  const selectPreferred = () => {
    const component = inspectorPreferredComponent(props.components);
    if (component) props.onSelectComponent(component);
  };
  return (
    <div class="cs-scroll min-h-0 flex-1 overflow-auto" data-properties-panel>
      <Show when={props.readOnly}>
        <p class="px-4 py-3 text-xs leading-relaxed text-muted-foreground" data-inspector-readonly>
          {props.locale === "pt-BR"
            ? "Circuito somente leitura. Você pode inspecionar, simular e exportar."
            : "Read-only circuit. You can inspect, simulate, and export."}
        </p>
      </Show>
      <Show
        when={props.selected}
        fallback={
          props.selectedCount > 1 ? (
            <InspectorMultiSelection {...props} />
          ) : (
            <InspectorBoardSummary {...props} onSelectPreferred={selectPreferred} />
          )
        }
      >
        {(selected) => <InspectorSelectedProperties {...props} selected={selected()} />}
      </Show>
    </div>
  );
}
