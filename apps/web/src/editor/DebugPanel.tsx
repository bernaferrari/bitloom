import { Show } from "solid-js";
import type { NodeExplanation } from "@signal-foundry/simulator-js";
import type { SimulationDiagnostic } from "./simulation/SimulationSession";
import type { WaveSample } from "./simulation/session";
import { configuredLocale } from "../lib/i18n";
import { WaveformPanel } from "./WaveformPanel";
import type { ErcIssue } from "./diagnostics/erc";
import { DebugPanelDiagnostics } from "./DebugPanelDiagnostics";
import { DebugPanelHeader } from "./DebugPanelHeader";
import { DebugPanelStats } from "./DebugPanelStats";
import { DebugProbeLists } from "./DebugProbeLists";
import { DebugWhyValue } from "./DebugWhyValue";
import {
  type ProbeRow,
  type SimStats,
  simulationDiagnosticView,
  watchedProbes,
  waveformSignals,
} from "./debugPanelModel";

export type { ProbeRow, SimStats };

export type DebugPanelProps = {
  open: boolean;
  stats: SimStats | null;
  probes: ProbeRow[];
  watches: string[];
  explanation: NodeExplanation | null;
  simulationDiagnostic?: SimulationDiagnostic;
  ercIssues?: readonly ErcIssue[];
  breakpoints?: string[];
  breakArmed?: boolean;
  wave: readonly WaveSample[];
  onToggleWatch: (node: string) => void;
  onToggleBreakpoint: (node: string) => void;
  onInspect: (node: string) => void;
  onLocateIssue?: (issue: ErcIssue) => void;
  onClearWave: () => void;
  onExportVcd: () => void;
  onClose: () => void;
};

export function DebugPanel(props: DebugPanelProps) {
  const locale = () => configuredLocale();
  let panel: HTMLDivElement | undefined;
  let returnFocus: HTMLElement | null = null;
  const close = () => {
    if (panel?.contains(document.activeElement) && returnFocus?.isConnected) returnFocus.focus();
    props.onClose();
  };
  return (
    <Show when={props.open}>
      <div
        ref={(element) => {
          panel = element;
          const active = document.activeElement;
          returnFocus = active instanceof HTMLElement && !element.contains(active) ? active : null;
        }}
        class="absolute bottom-12 left-2.5 z-30 flex ui-max-h-debug ui-w-debug flex-col gap-2.5 overflow-y-auto rounded-lg border border-border/90 bg-popover/95 p-3 shadow-2xl backdrop-blur-xl"
        role="region"
        aria-labelledby="debug-panel-title"
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.isComposing) return;
          event.preventDefault();
          event.stopPropagation();
          close();
        }}
      >
        <DebugPanelHeader locale={locale()} onClose={close} />
        <DebugPanelDiagnostics
          locale={locale()}
          diagnostic={simulationDiagnosticView(props.simulationDiagnostic)}
          {...(props.ercIssues ? { ercIssues: props.ercIssues } : {})}
          {...(props.onLocateIssue ? { onLocateIssue: props.onLocateIssue } : {})}
        />
        <DebugPanelStats locale={locale()} stats={props.stats} />
        <WaveformPanel
          locale={locale()}
          wave={props.wave}
          signals={waveformSignals(props.probes)}
          onClear={props.onClearWave}
          onExportVcd={props.onExportVcd}
        />
        <DebugProbeLists
          locale={locale()}
          probes={props.probes}
          watched={watchedProbes(props.probes, props.watches)}
          watches={props.watches}
          {...(props.breakpoints ? { breakpoints: props.breakpoints } : {})}
          onInspect={props.onInspect}
          onToggleWatch={props.onToggleWatch}
          onToggleBreakpoint={props.onToggleBreakpoint}
        />
        <Show when={props.explanation}>
          {(ex) => <DebugWhyValue locale={locale()} explanation={ex()} />}
        </Show>
      </div>
    </Show>
  );
}
