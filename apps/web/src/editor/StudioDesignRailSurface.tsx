import type { JSX } from "solid-js";
import type { ArchitecturePanelProps, ResearchPanelProps } from "./ProductLabsPanels";
import type { ComponentCodePanelProps } from "./ComponentCodePanel";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";
import { DesignRailPanels } from "./DesignRailPanels";
import type { ShareCardProps } from "./ShareCard";
import type { WhyPanelProps } from "./WhyPanel";
import type { DesignRailTab } from "./designRailModel";
import { resolveVisibleRailTab } from "./studioDesignRailPolicy";
export { resolveVisibleRailTab } from "./studioDesignRailPolicy";

type VisiblePanel<T> = { visible: boolean; props: T };

export type StudioDesignRailSurfaceProps = Readonly<{
  tabs: readonly { id: DesignRailTab; label: string }[];
  active: DesignRailTab;
  focusClamped: boolean;
  collapseTitle: string;
  collapseLabel: string;
  onSelect: (tab: DesignRailTab) => void;
  onCollapse: () => void;
  research: ResearchPanelProps;
  architecture: ArchitecturePanelProps;
  share: Omit<ShareCardProps, "visible">;
  debug: WhyPanelProps;
  code: ComponentCodePanelProps;
  properties: InspectorPropertiesPanelProps;
  hiddenTabs?: readonly DesignRailTab[];
  beforePanels?: JSX.Element;
}>;

function visiblePanel<T>(value: T, active: DesignRailTab, id: DesignRailTab): VisiblePanel<T> {
  return { visible: active === id, props: value };
}

/**
 * Owns design-rail tab visibility and panel composition. The editor supplies
 * snapshots and typed action ports; this surface never reaches into Yjs.
 */
export function StudioDesignRailSurface(props: StudioDesignRailSurfaceProps) {
  const visibleTabs = () => props.tabs.filter((tab) => !props.hiddenTabs?.includes(tab.id));
  const active = () => resolveVisibleRailTab(props.active, props.tabs, props.hiddenTabs);
  return (
    <DesignRailPanels
      tabs={visibleTabs()}
      active={active()}
      focusClamped={props.focusClamped}
      collapseTitle={props.collapseTitle}
      collapseLabel={props.collapseLabel}
      onSelect={props.onSelect}
      onCollapse={props.onCollapse}
      beforePanels={props.beforePanels}
      research={visiblePanel(props.research, active(), "research")}
      architecture={visiblePanel(props.architecture, active(), "arch")}
      share={visiblePanel(props.share, active(), "share")}
      debug={visiblePanel(props.debug, active(), "debug")}
      code={visiblePanel(props.code, active(), "code")}
      properties={visiblePanel(props.properties, active(), "props")}
    />
  );
}
