import { analyzeErc, type ErcIssue } from "./diagnostics/erc";
import { createErcWorkerClient, type ErcWorkerClient } from "./diagnostics/ercWorkerClient";
import { ercDiagnosticsPath } from "./studioSimRun";
import type { SimulationErcInput } from "./simulation/pipeline";

export type ErcDiagnosticsHostPorts = Readonly<{
  documentRevision: () => number;
  setErcIssues: (issues: ReturnType<typeof analyzeErc>) => void;
}>;

export interface ErcDiagnosticsHost {
  update(input: SimulationErcInput): void;
  dispose(): void;
}

/** Revision-tokened ERC analysis with worker offload (verbatim move from the app). */
export function createErcDiagnosticsHost(p: ErcDiagnosticsHostPorts): ErcDiagnosticsHost {
  let ercAnalysisToken = 0;
  let ercWorkerClient: ErcWorkerClient | null = null;
  return {
    update(input: SimulationErcInput): void {
      const { components, wires, junctions, nets, legacyAmbiguousWireIds } = input;
      const revision = p.documentRevision();
      const token = ++ercAnalysisToken;
      const applyInline = () =>
        p.setErcIssues(analyzeErc(components, wires, legacyAmbiguousWireIds, { junctions, nets }));
      const path = ercDiagnosticsPath(components.length, wires.length, !!ercWorkerClient);
      if (path === "inline") {
        applyInline();
        return;
      }
      ercWorkerClient ??= createErcWorkerClient();
      if (
        !ercWorkerClient ||
        ercDiagnosticsPath(components.length, wires.length, true) === "fallback"
      ) {
        applyInline();
        return;
      }
      void ercWorkerClient
        .run(revision, components, wires, legacyAmbiguousWireIds, junctions, nets)
        .then((issues) => {
          if (token === ercAnalysisToken && revision === p.documentRevision())
            p.setErcIssues([...issues]);
        })
        .catch(() => {
          if (token === ercAnalysisToken && revision === p.documentRevision()) applyInline();
        });
    },
    dispose(): void {
      ercWorkerClient?.dispose();
      ercWorkerClient = null;
    },
  };
}

export type { ErcIssue };
