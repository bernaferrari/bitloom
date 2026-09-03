import { Show, type JSX } from "solid-js";
import {
  ArchitecturePanel,
  ResearchPanel,
  type ArchitecturePanelProps,
  type ResearchPanelProps,
} from "./ProductLabsPanels";
import { ComponentCodePanel, type ComponentCodePanelProps } from "./ComponentCodePanel";
import {
  InspectorPropertiesPanel,
  type InspectorPropertiesPanelProps,
} from "./InspectorPropertiesPanel";
import { InspectorTabBar } from "./InspectorTabBar";
import { ShareCard, type ShareCardProps } from "./ShareCard";
import { WhyPanel, type WhyPanelProps } from "./WhyPanel";
import type { DesignRailTab } from "./designRailModel";

export type { DesignRailTab } from "./designRailModel";

type VisiblePanel<T> = {
  visible: boolean;
  props: T;
};

export type DesignRailPanelsProps = {
  tabs: readonly { id: DesignRailTab; label: string }[];
  active: DesignRailTab;
  focusClamped: boolean;
  collapseTitle: string;
  collapseLabel: string;
  onSelect: (tab: DesignRailTab) => void;
  onCollapse: () => void;
  beforePanels?: JSX.Element;
  research: VisiblePanel<ResearchPanelProps>;
  architecture: VisiblePanel<ArchitecturePanelProps>;
  share: VisiblePanel<Omit<ShareCardProps, "visible">>;
  debug: VisiblePanel<WhyPanelProps>;
  code: VisiblePanel<ComponentCodePanelProps>;
  properties: VisiblePanel<InspectorPropertiesPanelProps>;
};

export function DesignRailPanels(props: DesignRailPanelsProps) {
  return (
    <>
      <InspectorTabBar
        tabs={props.tabs}
        active={props.active}
        focusClamped={props.focusClamped}
        collapseTitle={props.collapseTitle}
        collapseLabel={props.collapseLabel}
        onSelect={props.onSelect}
        onCollapse={props.onCollapse}
      />
      {props.beforePanels}
      <Show when={props.research.visible}>
        <ResearchPanel {...props.research.props} />
      </Show>
      <Show when={props.architecture.visible}>
        <ArchitecturePanel {...props.architecture.props} />
      </Show>
      <Show when={props.share.visible}>
        <ShareCard {...props.share.props} visible />
      </Show>
      <Show when={props.debug.visible}>
        <WhyPanel {...props.debug.props} />
      </Show>
      <Show when={props.code.visible}>
        <ComponentCodePanel {...props.code.props} />
      </Show>
      <Show when={props.properties.visible}>
        <InspectorPropertiesPanel {...props.properties.props} />
      </Show>
    </>
  );
}
