import { t, type LocaleId } from "../lib/i18n";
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
import type { CircuitBinding, YComponent } from "@signal-foundry/collab";

import type { AchievementId } from "../lib/achievements";
import type { Netlist } from "@signal-foundry/simulator-js";
type PlaceOp = Parameters<typeof applyPlaceCircuitOps>[0]["ops"];

export type StudioExportMediaPorts = Readonly<{
  locale: () => LocaleId;
  projectName: string;
  circuitName: string;
  binding: () => CircuitBinding | undefined;
  canvas: () => HTMLCanvasElement | null;
  listComponents: () => readonly unknown[];
  listWires: () => readonly unknown[];
  writeClipboard: (text: string) => Promise<void>;
  setStatus: (status: string) => void;
  track: (event: { type: string; kind?: string }) => void;
  downloadUrl: (url: string, filename: string) => void;
  canMutate: () => boolean;
  buildNetlist: () => Netlist | null | undefined;
  grantAchievement: (id: AchievementId) => void;
  getDesktopBridge: () => unknown;
  restoreSnapshot: (binding: unknown, snap: unknown) => void;
  refresh: () => void;
  dispatch: (command: never) => unknown;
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
  const mediaTrack = (event: { type: string; kind?: string }) => {
    p.track(event as never);
  };
  const remixPorts: Record<string, unknown> = {
    locale: p.locale,
    projectName: p.projectName,
    circuitName: p.circuitName,
    binding: p.binding,
    listComponents: p.listComponents,
    listWires: p.listWires,
    writeClipboard: p.writeClipboard,
    setStatus: p.setStatus,
    track: mediaTrack,
  };
  const exportPng = () =>
    applyExportPng({
      locale: p.locale,
      projectName: p.projectName,
      setStatus: p.setStatus,
      downloadUrl: p.downloadUrl,
      canvas: p.canvas(),
      track: mediaTrack as never,
    });
  const copyRemixJson = () => applyCopyRemixJson(remixPorts as never);
  const desktopSaveCircuit = () =>
    applyDesktopSaveCircuit({ ...remixPorts, getDesktopBridge: p.getDesktopBridge } as never);
  const desktopOpenCircuit = () =>
    applyDesktopOpenCircuit({
      locale: p.locale,
      binding: p.binding as never,
      getDesktopBridge: p.getDesktopBridge as never,
      restoreSnapshot: p.restoreSnapshot,
      refresh: p.refresh,
      setStatus: p.setStatus,
      track: mediaTrack,
    });
  const placeCircuitOps = (ops: PlaceOp) =>
    applyPlaceCircuitOps({
      binding: p.binding(),
      canMutate: p.canMutate,
      dispatch: p.dispatch as never,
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
      dispatch: p.dispatch as never,
      layerId: p.layerId,
      refresh: p.refresh,
      simRunning: p.simRunning,
      setSimRunning: p.setSimRunning,
      runSim: p.runSim,
      kind,
      locale: p.locale(),
      setStatus: p.setStatus,
      track: p.track as never,
    });
  const exportFsmBluespec = (kind: "traffic" | "counter" = "traffic") =>
    applyExportFsmBluespec({
      kind,
      locale: p.locale(),
      writeClipboard: p.writeClipboard,
      setStatus: p.setStatus,
      track: p.track as never,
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
      dispatch: p.dispatch as never,
      layerId: p.layerId,
      setStatus: p.setStatus,
      grantAchievement: p.grantAchievement,
      track: p.track as never,
      refresh: p.refresh,
      fitCircuitToView: p.refresh,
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
