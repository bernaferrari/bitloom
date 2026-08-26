import type { NodeExplanation } from "@signal-foundry/simulator-js";
import type { LocaleId } from "../lib/i18n";
import type { SimStats } from "./simulation/session";
import { WhyPanelExplanation } from "./WhyPanelExplanation";
import { WhyPanelHeader } from "./WhyPanelHeader";
import { WhyPanelProbes } from "./WhyPanelProbes";
import { WhyPanelStats } from "./WhyPanelStats";

type ProbeRow = { node: string; name: string; val: string };

export type WhyPanelProps = {
  locale: LocaleId;
  hasSelection: boolean;
  stats: SimStats | null;
  probes: readonly ProbeRow[];
  explanation: NodeExplanation | null;
  signalNames: Readonly<Record<string, string>>;
  onRunExplain: () => void;
  onOpenSupport: () => void;
  onInspectValue: (value: "X" | "Z") => void;
  onInspectNode: (node: string) => void;
  onSelectDriver: (driver: NodeExplanation["drivers"][number]) => void;
};

export function WhyPanel(props: WhyPanelProps) {
  return (
    <div class="cs-scroll min-h-0 flex-1 space-y-3 overflow-auto p-3" data-why-panel>
      <WhyPanelHeader
        locale={props.locale}
        hasSelection={props.hasSelection}
        onRunExplain={props.onRunExplain}
        onOpenSupport={props.onOpenSupport}
      />
      <WhyPanelStats
        locale={props.locale}
        stats={props.stats}
        onInspectValue={props.onInspectValue}
        onOpenSupport={props.onOpenSupport}
      />
      <WhyPanelProbes
        locale={props.locale}
        probes={props.probes}
        onInspectNode={props.onInspectNode}
        onOpenSupport={props.onOpenSupport}
      />
      <WhyPanelExplanation
        locale={props.locale}
        explanation={props.explanation}
        signalNames={props.signalNames}
        onInspectNode={props.onInspectNode}
        onSelectDriver={props.onSelectDriver}
      />
    </div>
  );
}
