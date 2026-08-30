import type { YComponent } from "@signal-foundry/collab";
import type { NodeExplanation } from "@signal-foundry/simulator-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { componentDisplayName } from "./labels";
import type { DesignRailTab } from "./designRailModel";
import type { StudioDesignRailSurfaceProps } from "./StudioDesignRailSurface";
import type { WhyPanelProps } from "./WhyPanel";
import type { ComponentCodePanelProps } from "./ComponentCodePanel";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";
import type { ResearchPanelProps } from "./ProductLabsPanels";
import {
  createDesignRailArchitectureProps,
  createDesignRailShareProps,
  createDesignRailSurfaceProps,
  type DesignRailArchitecturePorts,
  type DesignRailSharePorts,
} from "./designRailSurfaceModel";
import { createComponentCodePanelProps, createWhyPanelProps } from "./studioPanelModels";
import {
  createInspectorPropertiesProps,
  type InspectorPropertiesController,
} from "./inspectorPropertiesModel";

export type DesignRailInspectPorts = Readonly<{
  locale: LocaleId;
  probes: () => WhyPanelProps["probes"];
  inspectNode: (node: string) => void;
  openDebug: () => void;
  setStatus: (message: string) => void;
  selectComponent: (id: string) => void;
}>;

export function createDesignRailInspectActions(
  ports: DesignRailInspectPorts,
): Pick<WhyPanelProps, "onInspectValue" | "onSelectDriver"> {
  return {
    onInspectValue: (value) => {
      ports.setStatus(t(value === "X" ? "why.statXTip" : "why.statZTip", ports.locale));
      const row = ports.probes().find((probe) => probe.val === value);
      if (row?.node) ports.inspectNode(row.node);
      else ports.openDebug();
    },
    onSelectDriver: (driver: NodeExplanation["drivers"][number]) => {
      ports.selectComponent(driver.gateId);
      const fan = driver.inputs?.find((input) => input.node)?.node;
      if (fan) ports.inspectNode(fan);
      ports.setStatus(
        t("status.whyDriver", ports.locale)
          .replace("{kind}", driver.kind)
          .replace("{val}", String(driver.contribution)),
      );
    },
  };
}

export type DesignRailCodeActionPorts = Readonly<{
  locale: LocaleId;
  selectedCode: () => string;
  setStatus: (message: string) => void;
  selectComponent: (component: YComponent) => void;
  openShare: () => void;
  exportVerilog: () => void;
  exportStarlark: () => void;
  exportVhdl: () => void;
  runStarlark: (example: "inverter" | "half_adder") => void;
  copyText: (text: string) => Promise<void> | void;
}>;

export function createDesignRailCodeActions(ports: DesignRailCodeActionPorts) {
  return {
    onSelectComponent: (component: YComponent) => {
      ports.selectComponent(component);
      ports.setStatus(
        t("status.codeComponent", ports.locale).replace("{name}", componentDisplayName(component)),
      );
    },
    onOpenShare: ports.openShare,
    onCopy: async () => {
      await ports.copyText(ports.selectedCode());
      ports.setStatus(t("status.componentCodeCopied", ports.locale));
    },
    onExport: (language: ComponentCodePanelProps["language"]) => {
      if (language === "verilog") ports.exportVerilog();
      else if (language === "starlark") ports.exportStarlark();
      else ports.exportVhdl();
    },
    onRunStarlarkExample: ports.runStarlark,
  };
}

export type DesignRailPropertyActionPorts = Readonly<{
  locale: LocaleId;
  setStatus: (message: string) => void;
  selectComponent: (component: YComponent) => void;
  openQuest: () => void;
  openCode: () => void;
  openSubcircuit: (component: YComponent) => void;
  markCmosOpened: () => void;
  grantCmosAchievement: () => void;
}>;

export function createDesignRailPropertyActions(ports: DesignRailPropertyActionPorts) {
  return {
    onSelectComponent: (component: YComponent) => {
      ports.selectComponent(component);
      ports.setStatus(
        t("status.selectedName", ports.locale).replace("{name}", componentDisplayName(component)),
      );
    },
    onOpenQuest: ports.openQuest,
    onOpenCode: ports.openCode,
    onOpenSubcircuit: (component: YComponent) => {
      if (!component.refCircuitId) return;
      ports.openSubcircuit(component);
      ports.setStatus(
        t("status.openModule", ports.locale).replace(
          "{name}",
          component.label || component.refCircuitId || "chip",
        ),
      );
    },
    onImplementationLevelChange: (
      level: InspectorPropertiesPanelProps["implementationLevel"],
      setLevel: (next: InspectorPropertiesPanelProps["implementationLevel"]) => void,
    ) => {
      setLevel(level);
      if (level === "cmos") {
        ports.markCmosOpened();
        ports.grantCmosAchievement();
      }
    },
  };
}

export type StudioDesignRailOwner = Readonly<{
  locale: LocaleId;
  whyEnabled: boolean;
  active: DesignRailTab;
  focusClamped: boolean;
  onSelect: (tab: DesignRailTab) => void;
  onCollapse: () => void;
  research: ResearchPanelProps;
  architecture: DesignRailArchitecturePorts;
  share: DesignRailSharePorts;
  debug: Omit<Parameters<typeof createWhyPanelProps>[0], "onInspectValue" | "onSelectDriver"> &
    DesignRailInspectPorts;
  code: Omit<
    Parameters<typeof createComponentCodePanelProps>[0],
    "onSelectComponent" | "onOpenShare" | "onCopy" | "onExport" | "onRunStarlarkExample"
  > &
    DesignRailCodeActionPorts;
  properties: Omit<
    InspectorPropertiesController,
    | "onSelectComponent"
    | "onOpenQuest"
    | "onOpenCode"
    | "onOpenSubcircuit"
    | "onImplementationLevelChange"
  > &
    DesignRailPropertyActionPorts &
    Readonly<{
      setImplementationLevel: (level: InspectorPropertiesPanelProps["implementationLevel"]) => void;
    }>;
}>;

/** Builds the full design-rail surface from editor-owned snapshots and ports. */
export function buildStudioDesignRailSurface(
  owner: StudioDesignRailOwner,
): StudioDesignRailSurfaceProps {
  const inspect = createDesignRailInspectActions(owner.debug);
  const codeActions = createDesignRailCodeActions(owner.code);
  const propertyActions = createDesignRailPropertyActions(owner.properties);
  return createDesignRailSurfaceProps({
    locale: owner.locale,
    whyEnabled: owner.whyEnabled,
    active: owner.active,
    focusClamped: owner.focusClamped,
    onSelect: owner.onSelect,
    onCollapse: owner.onCollapse,
    research: owner.research,
    architecture: createDesignRailArchitectureProps(owner.architecture),
    share: createDesignRailShareProps(owner.share),
    debug: createWhyPanelProps({
      ...owner.debug,
      ...inspect,
    }),
    code: createComponentCodePanelProps({
      ...owner.code,
      ...codeActions,
    }),
    properties: createInspectorPropertiesProps({
      ...owner.properties,
      onSelectComponent: propertyActions.onSelectComponent,
      onOpenQuest: propertyActions.onOpenQuest,
      onOpenCode: propertyActions.onOpenCode,
      onOpenSubcircuit: propertyActions.onOpenSubcircuit,
      onImplementationLevelChange: (level) =>
        propertyActions.onImplementationLevelChange(level, owner.properties.setImplementationLevel),
    }),
  });
}
