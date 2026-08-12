import type { ComponentCodeLang } from "@signal-foundry/hdl";
import type { YComponent } from "@signal-foundry/collab";
import type { LocaleId } from "../lib/i18n";
import type { RepresentationMode } from "../lib/productLenses";
import type { ComponentCodePanelProps } from "./ComponentCodePanel";
import type { WhyPanelProps } from "./WhyPanel";

type WhyPanelState = Pick<
  WhyPanelProps,
  "hasSelection" | "stats" | "probes" | "explanation" | "signalNames"
>;

export type WhyPanelController = Readonly<{
  locale: LocaleId;
  state: WhyPanelState;
  hasMissionFailure: boolean;
  hasLastFailure: boolean;
  getProbes: () => WhyPanelProps["probes"];
  runSimulation: () => void;
  askWhyOnFail: () => void;
  askWhy: () => void;
  openDebug: () => void;
  inspectNode: (node: string) => void;
  openSupport: () => void;
  onInspectValue: WhyPanelProps["onInspectValue"];
  onSelectDriver: WhyPanelProps["onSelectDriver"];
}>;

export function createWhyPanelProps(controller: WhyPanelController): WhyPanelProps {
  const { state } = controller;
  return {
    locale: controller.locale,
    ...state,
    onRunExplain: () => {
      if (state.hasSelection || controller.hasMissionFailure || controller.hasLastFailure) {
        if (controller.hasMissionFailure || controller.hasLastFailure) controller.askWhyOnFail();
        else controller.askWhy();
        return;
      }
      controller.runSimulation();
      queueMicrotask(() => {
        const rows = controller.getProbes();
        const preferred =
          rows.find((row) => /Y$|\.y$|\.q$|out/i.test(row.name)) ??
          rows.find((row) => !/^A$|^B$|^CLK$/i.test(row.name)) ??
          rows[0];
        if (preferred) {
          try {
            controller.inspectNode(preferred.node);
          } catch {
            controller.askWhy();
          }
          controller.openDebug();
        } else {
          controller.askWhy();
        }
      });
    },
    onOpenSupport: controller.openSupport,
    onInspectValue: controller.onInspectValue,
    onInspectNode: (node) => {
      controller.inspectNode(node);
      controller.openDebug();
    },
    onSelectDriver: controller.onSelectDriver,
  };
}

export type ComponentCodeController = Readonly<{
  locale: LocaleId;
  representationMode: RepresentationMode;
  selected: YComponent | null;
  components: readonly YComponent[];
  language: ComponentCodeLang;
  code: string;
  onRepresentationModeChange: ComponentCodePanelProps["onRepresentationModeChange"];
  onOpenSupport: () => void;
  onSelectComponent: (component: YComponent) => void;
  onOpenShare: () => void;
  onCopy: ComponentCodePanelProps["onCopy"];
  onLanguageChange: ComponentCodePanelProps["onLanguageChange"];
  onExport: ComponentCodePanelProps["onExport"];
  onRunStarlarkExample: ComponentCodePanelProps["onRunStarlarkExample"];
}>;

export function createComponentCodePanelProps(
  controller: ComponentCodeController,
): ComponentCodePanelProps {
  return {
    locale: controller.locale,
    representationMode: controller.representationMode,
    selected: controller.selected,
    components: controller.components,
    language: controller.language,
    code: controller.code,
    onRepresentationModeChange: controller.onRepresentationModeChange,
    onOpenSupport: controller.onOpenSupport,
    onSelectComponent: controller.onSelectComponent,
    onOpenShare: controller.onOpenShare,
    onCopy: controller.onCopy,
    onLanguageChange: controller.onLanguageChange,
    onExport: controller.onExport,
    onRunStarlarkExample: controller.onRunStarlarkExample,
  };
}

export type { WhyPanelState };
