import { t, type LocaleId } from "../lib/i18n";
import type { MissionCheck } from "../lib/missions";
import { explainSummaryCopy } from "../lib/explainSummaryCopy";
import { humanizeExplainText, humanizeNode } from "./labels";
import {
  applyFailVectorDrives,
  componentIdByLabel as labeledComponentId,
  ercLocateSelection,
  applyStudioInspectNode,
  locateErcTarget,
  resolveLabeledEmitterNode as labeledEmitterNode,
  resolveWhyNode,
  WHY_INPUT_TYPES,
  WHY_OUTPUT_TYPES,
} from "./studioInspectExplain";
import { applySelectFailOutputs, applyAskWhyOnFail } from "./studioInspectHost";
import type { YComponent, YWire } from "@signal-foundry/collab";
import { listComponents } from "@signal-foundry/collab";

export type StudioInspectPorts = Readonly<{
  locale: () => LocaleId;
  binding: () => unknown;
  selectedOne: () => { id: string } | null;
  nodeByCompPin: () => Record<string, string>;
  probeRows: () => readonly ({ name?: string; val?: unknown; node?: string } & Record<string, unknown>)[];
  missionCheck: () => MissionCheck | null;
  lastFailTrace: () => {
    row: number;
    inn: Record<string, string>;
    outs: string[];
    missionId: string;
  } | null;
  simRunning: () => boolean;
  setSimRunning: (on: boolean) => void;
  runSim: () => void;
  components: () => YComponent[];
  wires: () => YWire[];
  inputDrives: () => Record<string, string>;
  setInputDrives: (drives: Record<string, string>) => void;
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  signalNames: () => Record<string, string>;
  lastEngine: () => unknown;
  setSimulationDiagnostic: (diag: unknown) => void;
  setExplanation: (explanation: unknown) => void;
  setDebugOpen: (open: boolean) => void;
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  setStatus: (status: string) => void;
  track: (event: { type: string; node?: string }) => void;
  fitSelection: () => void;
}>;

export interface StudioInspectActions {
  askWhy(): void;
  askWhyOnFail(outLabel?: string): void;
  inspectNode(node: string): void;
  locateErcIssue(issue: { objectId?: string | null; code: string }): void;
  selectFailOutputs(outs: string[] | null | undefined): boolean;
  applyFailVector(failIn: Record<string, string> | null | undefined): boolean;
}

/** Inspect / explain / fail-trace actions + ERC locate (verbatim move). */
export function createStudioInspectActions(
  p: StudioInspectPorts,
): StudioInspectActions {
  function askWhy() {
    const node = resolveWhyNode(
      p.selectedOne()?.id ?? null,
      p.nodeByCompPin(),
      p.probeRows() as never,
    );
    if (!node) {
      p.setExplanation(null);
      p.setInspectorTab("debug");
      p.setRightPanelOpen(true);
      p.setStatus(t("status.whySelect", p.locale()));
      return;
    }
    inspectNode(node);
    p.setInspectorTab("debug");
    p.setRightPanelOpen(true);
    p.setStatus(t("status.whyCausal", p.locale()));
  }

  function componentIdForLabel(label: string, kinds: ReadonlySet<string>): string | null {
    if (!p.binding()) return null;
    return labeledComponentId(listComponents(p.binding() as never), label, kinds);
  }

  function resolveEmitterNode(label: string): string | null {
    if (!p.binding()) return null;
    return labeledEmitterNode(
      label,
      p.nodeByCompPin(),
      componentIdForLabel(label, WHY_OUTPUT_TYPES),
      p.probeRows(),
    );
  }

  function applyFailVector(failIn: Record<string, string> | null | undefined): boolean {
    if (!p.binding()) return false;
    const plan = applyFailVectorDrives(
      failIn,
      listComponents(p.binding() as never),
      p.inputDrives(),
      WHY_INPUT_TYPES,
    );
    if (plan.applied) p.setInputDrives(plan.next);
    return plan.applied;
  }

  function selectFailOutputs(outs: string[] | null | undefined): boolean {
    return (
      !!p.binding() &&
      applySelectFailOutputs(
        outs,
        listComponents(p.binding() as never),
        p.setSelectedIds,
        p.setSelectedWireIds,
      )
    );
  }

  function askWhyOnFail(outLabel?: string) {
    const ck = p.missionCheck();
    const trace = p.lastFailTrace();
    applyAskWhyOnFail({
      locale: p.locale(),
      failIn: ck?.failIn ?? trace?.inn,
      applyFailVector,
      simRunning: p.simRunning(),
      setSimRunning: p.setSimRunning,
      runSim: p.runSim,
      outLabel,
      failOutputs: ck?.failOutputs,
      traceOuts: trace?.outs,
      resolveEmitter: resolveEmitterNode,
      idForLabel: (label) => componentIdForLabel(label, WHY_OUTPUT_TYPES),
      setSelectedIds: p.setSelectedIds,
      askWhy,
      inspectNode,
      setInspectorTab: p.setInspectorTab,
      setRightPanelOpen: p.setRightPanelOpen,
      setStatus: p.setStatus,
      failRow: ck?.failRow,
      traceRow: trace?.row,
    });
  }

  function inspectNode(node: string) {
    const names = p.signalNames();
    const pretty = names[node] ?? humanizeNode(node);
    const engine = p.lastEngine();
    applyStudioInspectNode({
      node,
      hasEngine: !!engine,
      runSim: p.runSim,
      enableExplanation: () => !!(engine as EngineRef)?.enableExplanation(),
      applyDiagnostic: () => {
        if (engine) p.setSimulationDiagnostic((engine as EngineRef).diagnostic());
      },
      explanation: engine ? ((engine as EngineRef).explain(node) ?? null) : null,
      pretty,
      probeRows: p.probeRows() as never,
      humanizeSummary: (summary) =>
        explainSummaryCopy(
          humanizeExplainText(summary, { ...names, [node]: pretty }, p.locale()),
          p.locale(),
        ),
      assignTemplate: t("status.assignValue", p.locale()),
      noProbe: t("why.fallbackNoProbe", p.locale()),
      fallback: t("why.fallbackSummary", p.locale()),
      explainEq: t("status.explainEq", p.locale()),
      noExplanation: t("status.noExplanation", p.locale()),
      setExplanation: p.setExplanation as never,
      setStatus: p.setStatus,
      openDebug: () => {
        p.setDebugOpen(true);
        p.setInspectorTab("debug");
      },
      track: (inspected) => p.track({ type: "debug_inspect", node: inspected }),
    });
  }

  function locateErcIssue(issue: { objectId?: string | null; code: string }): void {
    if (!p.binding() || !issue.objectId) return;
    const traceStart = performance.now();
    const target = locateErcTarget(issue.objectId, p.components(), p.wires());
    if (!target) return;
    const located = ercLocateSelection(target);
    p.setSelectedIds(located.selectedIds);
    p.setSelectedWireIds(located.selectedWireIds);
    p.setDebugOpen(true);
    p.setInspectorTab("debug");
    p.setStatus(t("status.ercLocated", p.locale()).replace("{code}", issue.code));
    try {
      const trace = window as unknown as { __csErcLocateTrace?: Record<string, number> };
      trace.__csErcLocateTrace = { handlerMs: performance.now() - traceStart };
      queueMicrotask(() => {
        trace.__csErcLocateTrace = {
          ...trace.__csErcLocateTrace,
          microtaskMs: performance.now() - traceStart,
        };
      });
      requestAnimationFrame(() => {
        trace.__csErcLocateTrace = {
          ...trace.__csErcLocateTrace,
          rafMs: performance.now() - traceStart,
        };
      });
    } catch {
      /* diagnostics are best effort */
    }
    // Selection and diagnostic status are the interaction-critical work. The
    // camera refit rebuilds the renderer scene, so let the browser paint the
    // selected object first and frame it during idle time on large boards.
    window.setTimeout(() => p.fitSelection(), 120);
  }

  return {
    askWhy,
    askWhyOnFail,
    inspectNode,
    locateErcIssue,
    selectFailOutputs,
    applyFailVector,
  };
}

type EngineRef = {
  enableExplanation(): boolean;
  diagnostic(): unknown;
  explain(node: string): { summary: string; value: unknown } | null | undefined;
};
