import type { YComponent } from "@signal-foundry/collab";
import {
  createPackedLogicValue,
  type ComponentId,
  type PackedLogicValue,
} from "@signal-foundry/core";
import { parseCodeBlock } from "@signal-foundry/simulator-js";
import { parsePackedInputValue } from "./simulation/packedInputValue";
import type { LocaleId } from "../lib/i18n";
import { uiText as t } from "../lib/i18n";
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

export function packedInputValueFor(
  component: Pick<YComponent, "typeId" | "inputValue">,
): PackedLogicValue {
  const width = Number(/^C-BUS(1|4|8)-/.exec(component.typeId)?.[1] ?? 1);
  const parsed = parsePackedInputValue(component.inputValue ?? "0", width);
  return parsed.ok ? parsed.value : createPackedLogicValue(Array(width).fill("0"));
}

export function packedBusInputDrives(
  components: readonly Pick<YComponent, "id" | "typeId" | "inputValue">[],
): Record<string, PackedLogicValue> {
  return Object.fromEntries(
    components
      .filter((component) => /^C-BUS(1|4|8)-INPUT$/.test(component.typeId))
      .map((component) => [String(component.id), packedInputValueFor(component)]),
  );
}

export type { InspectorState, ComponentUpdate };

export const INSPECTOR_FORGE_TYPES = new Set([
  "C-NOT",
  "C-AND",
  "C-OR",
  "C-XOR",
  "C-NAND",
  "C-NOR",
  "C-CODE",
]);
export const INSPECTOR_INPUT_TYPES = new Set(["C-INPUT", "C-BUTTON", "C-SWITCH"]);
export const INSPECTOR_PREFERRED_TYPES = [
  "C-NOT",
  "C-AND",
  "C-OR",
  "C-NAND",
  "C-NOR",
  "C-XOR",
  "C-CODE",
];

export function inspectorTypeShort(typeId: string): string {
  return typeId.replace(/^C-/, "");
}

export function inspectorIsForgeType(typeId: string): boolean {
  return INSPECTOR_FORGE_TYPES.has(typeId);
}

export function inspectorIsInputType(typeId: string): boolean {
  return INSPECTOR_INPUT_TYPES.has(typeId);
}

export function inspectorIsPackedBus(typeId: string): boolean {
  return /^C-BUS(1|4|8)-INPUT$/.test(typeId);
}

export function inspectorPackedWidth(typeId: string): number {
  return Number(/^C-BUS(1|4|8)-/.exec(typeId)?.[1] ?? 1);
}

export function inspectorInputToggleLabel(current: string | undefined): "0 → 1" | "1 → 0" {
  return (current ?? "0") === "0" ? "0 → 1" : "1 → 0";
}

export function inspectorPreferredComponent<T extends { typeId: string }>(
  components: readonly T[],
): T | undefined {
  return (
    components.find((entry) => INSPECTOR_PREFERRED_TYPES.includes(entry.typeId)) ?? components[0]
  );
}

export function inspectorVariants(
  variants: readonly { id: string; name: string }[] | undefined,
): readonly { id: string; name: string }[] {
  return variants && variants.length > 1 ? variants : [];
}

export function inspectorLockLabel(locked: boolean, on: string, off: string): string {
  return locked ? on : off;
}
