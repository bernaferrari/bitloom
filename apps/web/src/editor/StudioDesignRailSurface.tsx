import type { ArchitecturePanelProps, ResearchPanelProps } from "./ProductLabsPanels";
import type { ComponentCodePanelProps } from "./ComponentCodePanel";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";
import { DesignRailPanels } from "./DesignRailPanels";
import type { ShareCardProps } from "./ShareCard";
import type { WhyPanelProps } from "./WhyPanel";
import type { DesignRailTab } from "./designRailModel";

type VisiblePanel<T> = { visible: boolean; props: T };
type DirectOrVisible<T> = T | VisiblePanel<T>;

export type StudioDesignRailSurfaceProps = Readonly<{
  tabs: readonly { id: DesignRailTab; label: string }[];
  active: DesignRailTab;
  focusClamped: boolean;
  collapseTitle: string;
  collapseLabel: string;
  onSelect: (tab: DesignRailTab) => void;
  onCollapse: () => void;
  research: DirectOrVisible<ResearchPanelProps>;
  architecture: DirectOrVisible<ArchitecturePanelProps>;
  share: DirectOrVisible<Omit<ShareCardProps, "visible">>;
  debug: DirectOrVisible<WhyPanelProps>;
  code: DirectOrVisible<ComponentCodePanelProps>;
  properties: DirectOrVisible<InspectorPropertiesPanelProps>;
}>;

function isVisiblePanel<T>(value: DirectOrVisible<T>): value is VisiblePanel<T> {
  return typeof value === "object" && value !== null && "visible" in value && "props" in value;
}

function visiblePanel<T>(
  value: DirectOrVisible<T>,
  active: DesignRailTab,
  id: DesignRailTab,
): VisiblePanel<T> {
  if (isVisiblePanel(value)) return value;
  return { visible: active === id, props: value };
}

/**
 * Owns design-rail tab visibility and panel composition. The editor supplies
 * snapshots and typed action ports; this surface never reaches into Yjs.
 */
export function StudioDesignRailSurface(props: StudioDesignRailSurfaceProps) {
  return (
    <>
      <DesignRailPanels
        tabs={props.tabs}
        active={props.active}
        focusClamped={props.focusClamped}
        collapseTitle={props.collapseTitle}
        collapseLabel={props.collapseLabel}
        onSelect={props.onSelect}
        onCollapse={props.onCollapse}
        research={visiblePanel(props.research, props.active, "research")}
        architecture={visiblePanel(props.architecture, props.active, "arch")}
        share={visiblePanel(props.share, props.active, "share")}
        debug={visiblePanel(props.debug, props.active, "debug")}
        code={visiblePanel(props.code, props.active, "code")}
        properties={visiblePanel(props.properties, props.active, "props")}
      />
    </>
  );
}
