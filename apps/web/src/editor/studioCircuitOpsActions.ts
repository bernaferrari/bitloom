import { type LocaleId } from "../lib/i18n";
import {
  applyExportPng,
  applyCopyRemixJson,
  applyDesktopSaveCircuit,
  applyDesktopOpenCircuit,
} from "./studioExportMedia";
import {
  applyPlaceCircuitOps,
  applyPlaceFsmExample,
  applyExportFsmBluespec,
  applyExportNetlistBluespec,
  applyPlaceCpuFactory,
  applyDoResearch,
} from "./studioPlaceHost";
import type { ResearchProgress } from "../lib/researchTreeMulti";
import type { CircuitBinding, YComponent, YWire } from "@signal-foundry/collab";

import type { AchievementId } from "../lib/achievements";
import type { Netlist } from "@signal-foundry/simulator-js";
import type { AnalyticsEvent } from "../lib/analytics";
import type { DesktopBridge } from "../lib/desktop";
import type { BatchEditorCommand } from "./document/commands";
import type { StudioImportedCircuitSnapshot } from "./studioExportMedia";
import type { ProjectDocument } from "@signal-foundry/project-model";
type PlaceOp = Parameters<typeof applyPlaceCircuitOps>[0]["ops"];

export type StudioExportMediaPorts = Readonly<{
  locale: () => LocaleId;
  projectName: string;
  circuitName: string;
  project?: () => ProjectDocument;
  binding: () => CircuitBinding | undefined;
  canvas: () => HTMLCanvasElement | null;
  listComponents: () => readonly YComponent[];
  listWires: () => readonly YWire[];
  writeClipboard: (text: string) => Promise<void>;
  setStatus: (status: string) => void;
  track: (event: AnalyticsEvent) => void;
  downloadUrl: (url: string, filename: string) => void;
  canMutate: () => boolean;
  buildNetlist: () => Netlist | null | undefined;
  grantAchievement: (id: AchievementId) => void;
  getDesktopBridge: () => DesktopBridge | null;
  restoreSnapshot: (binding: CircuitBinding, snap: StudioImportedCircuitSnapshot) => void | boolean;
  refresh: () => void;
  fitCircuitToView: () => void;
  dispatch: (command: BatchEditorCommand) => void;
  layerId: () => string;
  simRunning: () => boolean;
  setSimRunning: (on: boolean) => void;
  runSim: () => void;
  researchProg: () => ResearchProgress;
  setResearchProg: (next: ResearchProgress) => void;
}>;

export interface StudioExportMediaActions {
  exportPng(): void;
  copyRemixJson(): Promise<void>;
  desktopSaveCircuit(): Promise<void>;
  desktopOpenCircuit(): Promise<void>;
  placeCircuitOps(ops: PlaceOp): void;
  placeFsmExample(kind?: "traffic" | "counter"): void;
  exportFsmBluespec(kind?: "traffic" | "counter"): void;
  exportNetlistBluespec(): void;
  placeCpuFactory(id: string): void;
  doResearch(id: string): void;
}

/** Export media + circuit-ops placement actions (verbatim move). */
export function createStudioExportMediaActions(
  p: StudioExportMediaPorts,
): StudioExportMediaActions {
  const exportPng = () =>
    applyExportPng({
      locale: p.locale,
      projectName: p.projectName,
      setStatus: p.setStatus,
      downloadUrl: p.downloadUrl,
      canvas: p.canvas(),
      track: p.track,
    });
  const copyRemixJson = () =>
    applyCopyRemixJson({
      locale: p.locale,
      projectName: p.projectName,
      circuitName: p.circuitName,
      ...(p.project ? { project: p.project } : {}),
      binding: p.binding,
      listComponents: p.listComponents,
      listWires: p.listWires,
      writeClipboard: p.writeClipboard,
      setStatus: p.setStatus,
      track: p.track,
    });
  const desktopSaveCircuit = () =>
    applyDesktopSaveCircuit({
      locale: p.locale,
      projectName: p.projectName,
      circuitName: p.circuitName,
      ...(p.project ? { project: p.project } : {}),
      binding: p.binding,
      listComponents: p.listComponents,
      listWires: p.listWires,
      writeClipboard: p.writeClipboard,
      setStatus: p.setStatus,
      track: p.track,
      getDesktopBridge: p.getDesktopBridge,
    });
  const desktopOpenCircuit = () =>
    applyDesktopOpenCircuit({
      locale: p.locale,
      binding: p.binding,
      canMutate: p.canMutate,
      getDesktopBridge: p.getDesktopBridge,
      restoreSnapshot: p.restoreSnapshot,
      refresh: () => {
        p.refresh();
        p.fitCircuitToView();
      },
      setStatus: p.setStatus,
      track: p.track,
    });
  const placeCircuitOps = (ops: PlaceOp) =>
    applyPlaceCircuitOps({
      binding: p.binding(),
      canMutate: p.canMutate,
      dispatch: p.dispatch,
      layerId: p.layerId,
      refresh: p.refresh,
      simRunning: p.simRunning,
      setSimRunning: p.setSimRunning,
      runSim: p.runSim,
      ops,
    });
  const placeFsmExample = (kind: "traffic" | "counter" = "traffic") =>
    applyPlaceFsmExample({
      binding: p.binding(),
      canMutate: p.canMutate,
      dispatch: p.dispatch,
      layerId: p.layerId,
      refresh: p.refresh,
      simRunning: p.simRunning,
      setSimRunning: p.setSimRunning,
      runSim: p.runSim,
      kind,
      locale: p.locale(),
      setStatus: p.setStatus,
      track: p.track,
    });
  const exportFsmBluespec = (kind: "traffic" | "counter" = "traffic") =>
    applyExportFsmBluespec({
      kind,
      locale: p.locale(),
      writeClipboard: p.writeClipboard,
      setStatus: p.setStatus,
      track: p.track,
    });
  const exportNetlistBluespec = () =>
    applyExportNetlistBluespec({
      locale: p.locale(),
      circuitName: p.circuitName,
      buildNetlist: p.buildNetlist,
      writeClipboard: p.writeClipboard,
      setStatus: p.setStatus,
    });
  const placeCpuFactory = (id: string) =>
    applyPlaceCpuFactory({
      id,
      binding: p.binding(),
      canMutate: p.canMutate,
      locale: p.locale(),
      researchProg: p.researchProg,
      dispatch: p.dispatch,
      layerId: p.layerId,
      setStatus: p.setStatus,
      grantAchievement: p.grantAchievement,
      track: p.track,
      refresh: p.refresh,
      fitCircuitToView: p.fitCircuitToView,
    });
  const doResearch = (id: string) =>
    applyDoResearch({
      id,
      locale: p.locale(),
      researchProg: p.researchProg,
      setResearchProg: p.setResearchProg,
      setStatus: p.setStatus,
    });

  return {
    exportPng,
    copyRemixJson,
    desktopSaveCircuit,
    desktopOpenCircuit,
    placeCircuitOps,
    placeFsmExample,
    exportFsmBluespec,
    exportNetlistBluespec,
    placeCpuFactory,
    doResearch,
  };
}
