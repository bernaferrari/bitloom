import { listComponents, listJunctions, listWires } from "@signal-foundry/collab";
import type { StudioShellPort } from "./studioShellPort";
import { analyzeWireCrossing, wireCrossingCommand } from "./wiring/wireCrossing";
import { wireCrossingCopy } from "./wiring/wireCrossingCopy";

export function createStudioCrossingActions(getShell: () => StudioShellPort) {
  const analysis = () => { const shell = getShell(); shell.documentRevision(); return analyzeWireCrossing({
    wires: shell.binding ? listWires(shell.binding) : shell.wires(),
    junctions: shell.binding ? listJunctions(shell.binding) : [],
    components: shell.binding ? listComponents(shell.binding) : shell.components(),
    layers: shell.circuitLayers(), selectedWireIds: shell.selectedWireIds(),
    selectedComponentIds: shell.selectedIds(), canMutate: shell.canMutate?.() ?? false,
  }); };
  return { analysis, change: () => {
    const shell = getShell();
    const current = analysis(), command = wireCrossingCommand(current);
    if (!command) { shell.setStatus(wireCrossingCopy(current, shell.localeId()).description); return; }
    const result = shell.dispatchDocumentCommand(command as Extract<typeof command, { type: "junction.add" | "junction.delete" }>);
    if (result === null || result === false) return;
    shell.refresh(); if (shell.simRunning()) shell.runSim();
    shell.setStatus(wireCrossingCopy(current, shell.localeId()).status);
  } };
}
