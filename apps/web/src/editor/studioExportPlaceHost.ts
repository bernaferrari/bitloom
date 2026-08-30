import { sceneToSvg, type Scene } from "@signal-foundry/renderer";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { statusToolFailed } from "../lib/statusErrorCopy";
import {
  circuitDownloadStem,
  circuitFileDocument,
  circuitPartsSnapshot,
  importedCircuitSnapshot,
  starlarkGeneratedComponents,
  starlarkWiresFromPoints,
} from "./studioCircuitExport";
import { circuitToStarlarkSource as studioCircuitToStarlark } from "./studioOrthogonalize";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";
import { factoryPlacementCommand } from "./workspace/factoryPlacement";
import { placementFromOps, fsmBuiltToOps } from "./studioPlaceOps";

export type StudioExportPlacePorts = Readonly<{
  locale: () => LocaleId;
  projectName: string;
  circuitName: string;
  binding: () => { components?: unknown } | null | undefined;
  canMutate: () => boolean;
  role: () => string;
  listComponents: () => readonly unknown[];
  listWires: () => readonly unknown[];
  setStatus: (status: string) => void;
  track: (event: {
    type: "export";
    kind: "verilog" | "vhdl" | "png" | "remix" | "logisim-import";
  }) => void;
  dispatchGenerated: (command: ReturnType<typeof generatedPlacementCommand>) => void;
  dispatchFactory: (command: ReturnType<typeof factoryPlacementCommand>) => void;
  refresh: () => void;
  fitCircuitToView: () => void;
  runSim: () => void;
  setSimRunning: (v: boolean) => void;
  simRunning: () => boolean;
  rendererScene: () => Scene | null | undefined;
  canvasToPng: () => string | null;
  writeClipboard: (text: string) => Promise<void>;
  downloadBlob: (blob: Blob, name: string) => void;
  evaluateStarlark: (
    source: string,
    name: string,
  ) => Promise<{ circuit: { components: unknown[]; wires: { points: number[] }[] } }>;
  buildNetlist: () => unknown;
  netlistToBlif: (name: string, nl: unknown) => string;
  netlistToBluespec: (name: string, nl: unknown) => string;
  compileFsm: (model: unknown) => unknown;
  trafficFsm: unknown;
  counterFsm: unknown;
  fsmToOps: (built: unknown) => unknown[];
  architecturePackFromFsm: (model: unknown) => { name: string; files: Record<string, string> };
  restoreSnapshot: (binding: unknown, snap: unknown) => void;
  getDesktopBridge: () => {
    saveFile?: (opts: { name: string; data: string; mime: string }) => Promise<void>;
    openFile?: (opts: { accept: string }) => Promise<{ data: string; name: string } | null>;
  } | null;
  activeLayerId: () => string;
  factoryById: (id: string) => { id: string; requiresResearch: string } | undefined;
  researchProg: () => { unlocked: string[]; researched: string[] };
  isNodeResearched: (
    node: {
      id: string;
      title: string;
      blurb: string;
      requires: unknown[];
      track: string;
      cost: number;
    },
    prog: unknown,
  ) => boolean;
  researchNodes: readonly { id: string }[];
  researchNodeCopy: (id: string, locale: LocaleId, node: unknown) => { title: string };
  cpuFactoryCopy: (id: string, locale: LocaleId, factory: unknown) => { title: string };
  scoreCpi: (id: string) => { label: string; ipc: number } | null;
  grantFactoryAchievement: () => void;
  applyStarter: (kind: string) => void;
}>;

export type StudioExportStarlarkPorts = Pick<
  StudioExportPlacePorts,
  "locale" | "binding" | "listComponents" | "listWires" | "setStatus" | "track" | "writeClipboard"
>;

export type StudioRunStarlarkPorts = Pick<
  StudioExportPlacePorts,
  | "locale"
  | "binding"
  | "role"
  | "canMutate"
  | "setStatus"
  | "evaluateStarlark"
  | "dispatchGenerated"
  | "refresh"
  | "fitCircuitToView"
  | "runSim"
>;

export type StudioExportBlifPorts = Pick<
  StudioExportPlacePorts,
  | "locale"
  | "circuitName"
  | "buildNetlist"
  | "netlistToBlif"
  | "writeClipboard"
  | "setStatus"
  | "track"
>;

export type StudioExportSvgPorts = Pick<
  StudioExportPlacePorts,
  "locale" | "projectName" | "rendererScene" | "downloadBlob" | "setStatus" | "track"
>;

function starlarkSourceForBinding(
  p: Pick<StudioExportPlacePorts, "binding" | "listComponents" | "listWires">,
): string {
  if (!p.binding()) return 'comment("empty")\n';
  return studioCircuitToStarlark(p.listComponents() as never, p.listWires() as never);
}

export async function applyExportStarlark(p: StudioExportStarlarkPorts): Promise<void> {
  await p.writeClipboard(starlarkSourceForBinding(p));
  p.setStatus(t("status.starlarkCopied", p.locale()));
  p.track({ type: "export", kind: "verilog" });
}

export async function applyRunStarlarkSource(
  p: StudioRunStarlarkPorts,
  source: string,
  label = "generator",
): Promise<void> {
  if (!p.binding() || p.role() === "viewer" || !p.canMutate()) return;
  try {
    p.setStatus(t("status.runningStarlark", p.locale()).replace("{label}", label));
    const result = await p.evaluateStarlark(source, `${label}.star`);
    p.dispatchGenerated(
      generatedPlacementCommand(
        {
          components: starlarkGeneratedComponents(result.circuit.components as never),
          wires: starlarkWiresFromPoints(result.circuit.wires),
        },
        { origin: "starlark-generator" },
      ),
    );
    p.refresh();
    p.fitCircuitToView();
    queueMicrotask(() => p.runSim());
    p.setStatus(
      t("status.starlarkResult", p.locale())
        .replace("{label}", label)
        .replace("{parts}", String(result.circuit.components.length))
        .replace("{wires}", String(result.circuit.wires.length)),
    );
  } catch (error) {
    p.setStatus(statusToolFailed("starlark", error, p.locale()));
  }
}

export function applyExportBlif(p: StudioExportBlifPorts): void {
  const nl = p.buildNetlist();
  if (!nl) return;
  const text = p.netlistToBlif(p.circuitName.replace(/\W+/g, "_") || "circuit", nl);
  void p.writeClipboard(text).then(() => {
    p.setStatus(t("status.blifCopied", p.locale()));
    p.track({ type: "export", kind: "vhdl" });
  });
}

export function applyExportSvg(p: StudioExportSvgPorts): void {
  const scene = p.rendererScene();
  if (!scene) return;
  try {
    const svg = sceneToSvg(scene);
    p.downloadBlob(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      `${circuitDownloadStem(p.projectName)}.svg`,
    );
    p.setStatus(t("status.svgDownloaded", p.locale()));
    p.track({ type: "export", kind: "png" });
  } catch (err) {
    p.setStatus(statusToolFailed("svg", err, p.locale()));
  }
}

export function createStudioExportPlaceActions(p: StudioExportPlacePorts) {
  return {
    circuitToStarlarkSource: () => starlarkSourceForBinding(p),
    exportStarlark: () => applyExportStarlark(p),
    runStarlarkSource: (source: string, label = "generator") =>
      applyRunStarlarkSource(p, source, label),
    exportBlif: () => applyExportBlif(p),
    exportSvg: () => applyExportSvg(p),
  };
}
