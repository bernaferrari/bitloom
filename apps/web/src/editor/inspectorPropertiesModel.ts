import type { YComponent } from "@signal-foundry/collab";
import type { ComponentId, PackedLogicValue } from "@signal-foundry/core";
import { parseCodeBlock } from "@signal-foundry/simulator-js";
import type { LocaleId } from "../lib/i18n";
import { t } from "../lib/i18n";
import type { ImplementationLevel } from "../lib/implementationDepth";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";

type InspectorState = Pick<
  InspectorPropertiesPanelProps,
  | "selected"
  | "selectedCount"
  | "components"
  | "wireCount"
  | "simRunning"
  | "probes"
  | "implementationLevel"
  | "inputDrives"
  | "packedInputDrives"
>;

type ComponentUpdate =
  | { label: string }
  | { variant: string }
  | { locked: boolean }
  | { inputValue: string }
  | { code: string; label: string };

export type InspectorPropertiesController = Readonly<{
  locale: LocaleId;
  state: InspectorState;
  onOpenSupport: () => void;
  onSelectComponent: (component: YComponent) => void;
  onOpenQuest: () => void;
  onAlign: InspectorPropertiesPanelProps["onAlign"];
  onDistribute: InspectorPropertiesPanelProps["onDistribute"];
  onGroup: () => void;
  onUngroup: () => void;
  onRotate: InspectorPropertiesPanelProps["onRotate"];
  onFlip: InspectorPropertiesPanelProps["onFlip"];
  onSnapToGrid: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  updateComponent: (id: ComponentId, fields: ComponentUpdate) => void;
  moveComponent: (id: ComponentId, position: { x: number; y: number }) => void;
  onImplementationLevelChange: (level: ImplementationLevel) => void;
  onElaboratePlace: InspectorPropertiesPanelProps["onElaboratePlace"];
  onMinispecPlace: InspectorPropertiesPanelProps["onMinispecPlace"];
  onCodeToCircuit: InspectorPropertiesPanelProps["onCodeToCircuit"];
  onAluBitPlace: () => void;
  onToggleInput: InspectorPropertiesPanelProps["onToggleInput"];
  onRunSimulation: () => void;
  onOpenSubcircuit: (component: YComponent) => void;
  onOpenCode: () => void;
  setStatus: (message: string) => void;
}>;

/**
 * Keeps inspector presentation state and document-edit adapters together.
 * The editor injects command-owned mutations; this module never touches Yjs.
 */
export function createInspectorPropertiesProps(
  controller: InspectorPropertiesController,
): InspectorPropertiesPanelProps {
  const { state } = controller;
  return {
    locale: controller.locale,
    ...state,
    onOpenSupport: controller.onOpenSupport,
    onSelectComponent: controller.onSelectComponent,
    onOpenQuest: controller.onOpenQuest,
    onAlign: controller.onAlign,
    onDistribute: controller.onDistribute,
    onGroup: controller.onGroup,
    onUngroup: controller.onUngroup,
    onRotate: controller.onRotate,
    onFlip: controller.onFlip,
    onSnapToGrid: controller.onSnapToGrid,
    onBringToFront: controller.onBringToFront,
    onSendToBack: controller.onSendToBack,
    onLabelChange: (id, label) => controller.updateComponent(id, { label }),
    onVariantChange: (id, variant) => controller.updateComponent(id, { variant }),
    onMove: controller.moveComponent,
    onImplementationLevelChange: controller.onImplementationLevelChange,
    onElaboratePlace: controller.onElaboratePlace,
    onMinispecPlace: controller.onMinispecPlace,
    onCodeToCircuit: controller.onCodeToCircuit,
    onAluBitPlace: controller.onAluBitPlace,
    onLockChange: (id, locked) => {
      controller.updateComponent(id, { locked });
      controller.setStatus(t(locked ? "status.locked" : "status.unlocked", controller.locale));
    },
    onToggleInput: controller.onToggleInput,
    onPackedInputChange: (id, value: PackedLogicValue) => {
      controller.updateComponent(id, { inputValue: value.bits.join("") });
      if (!controller.state.simRunning) controller.onRunSimulation();
      queueMicrotask(controller.onRunSimulation);
    },
    onCodeChange: (id, code) => {
      const component = controller.state.components.find((entry) => entry.id === id);
      if (!component) return;
      const model = parseCodeBlock(code);
      controller.updateComponent(id, {
        code,
        label: model.name || component.label || "block",
      });
      queueMicrotask(controller.onRunSimulation);
      controller.setStatus(
        model.error
          ? t("status.codeError", controller.locale).replace("{msg}", String(model.error))
          : t("status.codeIoSummary", controller.locale)
              .replace("{name}", model.name)
              .replace("{ins}", String(model.inputs.length))
              .replace("{outs}", String(model.outputs.length)),
      );
    },
    onOpenSubcircuit: controller.onOpenSubcircuit,
    onOpenCode: controller.onOpenCode,
  };
}

export type { InspectorState, ComponentUpdate };
