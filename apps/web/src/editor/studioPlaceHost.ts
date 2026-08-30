import {
  architecturePackFromFsm,
  compileFsmToCircuit,
  exampleCounterFsm,
  exampleTrafficFsm,
  netlistToBluespec,
} from "@signal-foundry/hdl";
import type { Netlist } from "@signal-foundry/simulator-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { codeToCircuit, placeAluBitBlock } from "../lib/codeToCircuit";
import type { ElaboratePlacement } from "../lib/elaboratePlace";
import type { BooleanNetwork, ElaborateInput } from "../lib/implementationDepth";
import { pocketModuleCopy } from "../lib/ownershipCopy";
import { pocketModuleSeed, POCKET_MODULES, type ModuleState } from "../lib/ownership";
import type { AchievementId } from "../lib/achievements";
import { scoreCpi } from "../lib/cpiModel";
import { factoryById } from "../lib/cpuFactoriesMulti";
import { cpuFactoryCopy } from "../lib/cpuFactoryCopy";
import { researchNodeCopy } from "../lib/researchCopy";
import {
  isNodeResearched,
  RESEARCH_NODES,
  researchNode,
  saveResearchProgress,
  type ResearchProgress,
} from "../lib/researchTreeMulti";
import { statusToolFailed } from "../lib/statusErrorCopy";
import { pocketStampPosition } from "./studioMissionUi";
import { fsmBuiltToOps, placementFromOps, type PlaceOp } from "./studioPlaceOps";
import type { BatchEditorCommand } from "./document/commands";
import { factoryPlacementCommand } from "./workspace/factoryPlacement";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";

export type StudioPlaceExportTrack = Readonly<{ type: "export"; kind: "verilog" }>;

export type StudioPlaceCircuitPorts = Readonly<{
  binding: unknown;
  canMutate: () => boolean;
  dispatch: (command: BatchEditorCommand) => void;
  layerId: () => string;
  refresh: () => void;
  simRunning: () => boolean;
  setSimRunning: (running: boolean) => void;
  runSim: () => void;
}>;

export type StudioPlaceReadyPorts = Readonly<{
  ready: boolean;
  locale: LocaleId;
  refresh: () => void;
  runSim: () => void;
  setStatus: (status: string) => void;
}>;

export function applyPlaceElaboratedNet(
  p: StudioPlaceReadyPorts & {
    kind: "not" | "and" | "or" | "nand" | "nor" | "xor" | "xnor";
    elaborateExpr: (expr: ElaborateInput) => BooleanNetwork;
    placementFromNetwork: (
      net: BooleanNetwork,
      origin: { x: number; y: number },
    ) => ElaboratePlacement;
    dispatch: (placement: ElaboratePlacement) => void;
    openProps: () => void;
  },
): void {
  if (!p.ready) return;
  const net = p.elaborateExpr(
    p.kind === "not" ? { kind: "not", a: "A" } : { kind: p.kind, a: "A", b: "B" },
  );
  p.dispatch(p.placementFromNetwork(net, { x: 220, y: 200 }));
  p.refresh();
  queueMicrotask(() => p.runSim());
  p.setStatus(t("status.elaborated", p.locale).replace("{expr}", String(net.expr ?? p.kind)));
  p.openProps();
}

export function applyPlaceCodeToCircuit(
  p: StudioPlaceReadyPorts & {
    src?: string | undefined;
    selectedCode?: string | undefined;
    dispatch: (placement: ElaboratePlacement) => void;
    estimate: (net: BooleanNetwork) => { area: number; delay: number };
    grantAchievement: (id: AchievementId) => void;
  },
): void {
  if (!p.ready) return;
  const code = p.src ?? p.selectedCode ?? "y = a and b";
  const result = codeToCircuit(code, { x: 220, y: 200 });
  if (result.kind === "structure") {
    p.dispatch(result.place);
    const ad = p.estimate(result.net);
    p.setStatus(
      t("status.codeToCircuit", p.locale)
        .replace("{expr}", String(result.net.expr ?? result.net.title))
        .replace("{area}", String(ad.area))
        .replace("{delay}", String(ad.delay)),
    );
    p.grantAchievement("code_is_structure");
  } else {
    p.dispatch({ components: [result.codeBlock], wires: [] });
    p.setStatus(t("status.codeBlackbox", p.locale));
  }
  p.refresh();
  queueMicrotask(() => p.runSim());
}

export function applyPlaceAluBitNest(
  p: StudioPlaceReadyPorts & {
    dispatch: (placement: ElaboratePlacement) => void;
    advanceOwnership: (moduleId: string, state: ModuleState) => void;
  },
): void {
  if (!p.ready) return;
  p.dispatch(placeAluBitBlock({ x: 240, y: 200 }));
  p.advanceOwnership("alu_bit", "authored");
  p.setStatus(t("status.blockNestAlu", p.locale));
  p.refresh();
  queueMicrotask(() => p.runSim());
}

export function applyPlacePocketModule(p: {
  ready: boolean;
  locale: LocaleId;
  moduleId: string;
  componentCount: number;
  dispatchPlace: (command: {
    type: "component.place";
    typeId: string;
    position: { x: number; y: number };
    options: { label: string; layerId?: string; code?: string };
  }) => void;
  layerId: () => string;
  advanceOwnership: (moduleId: string, state: ModuleState) => void;
  refresh: () => void;
  setStatus: (status: string) => void;
}): void {
  if (!p.ready) return;
  const seed = pocketModuleSeed(p.moduleId);
  if (!seed) {
    p.setStatus(t("status.noSeedModule", p.locale));
    return;
  }
  const meta = POCKET_MODULES.find((module) => module.id === p.moduleId);
  const copy = pocketModuleCopy(p.moduleId, p.locale, {
    title: meta?.title ?? seed.label,
    blurb: meta?.blurb ?? "",
  });
  const label = copy.title || seed.label;
  p.dispatchPlace({
    type: "component.place",
    typeId: seed.typeId,
    position: pocketStampPosition(p.componentCount),
    options: { label, layerId: p.layerId(), ...(seed.code ? { code: seed.code } : {}) },
  });
  p.advanceOwnership(p.moduleId, "observed");
  p.setStatus(t("status.pocket", p.locale).replace("{label}", label).replace("{id}", p.moduleId));
  if (p.moduleId === "cpu_core") {
    p.setStatus(t("status.pocketCoreNote", p.locale).replace("{label}", label));
  }
  p.refresh();
}

export function applyPlaceCircuitOps(
  p: StudioPlaceCircuitPorts & {
    ops: readonly PlaceOp[];
  },
): void {
  if (!p.binding || !p.canMutate()) return;
  p.dispatch(generatedPlacementCommand(placementFromOps(p.ops), { layerId: p.layerId() }));
  p.refresh();
  if (!p.simRunning()) p.setSimRunning(true);
  queueMicrotask(() => p.runSim());
}

export function applyPlaceFsmExample(
  p: StudioPlaceCircuitPorts & {
    kind?: "traffic" | "counter";
    locale: LocaleId;
    setStatus: (status: string) => void;
    track: (event: StudioPlaceExportTrack) => void;
  },
): void {
  const model = p.kind === "counter" ? exampleCounterFsm : exampleTrafficFsm;
  try {
    applyPlaceCircuitOps({ ...p, ops: [...fsmBuiltToOps(compileFsmToCircuit(model))] });
    p.setStatus(t("status.fsmEdit", p.locale).replace("{name}", model.name ?? model.id));
    p.track({ type: "export", kind: "verilog" });
  } catch (error) {
    p.setStatus(statusToolFailed("fsm", error, p.locale));
  }
}

export function applyExportFsmBluespec(p: {
  kind?: "traffic" | "counter";
  locale: LocaleId;
  writeClipboard: (text: string) => void | Promise<void>;
  setStatus: (status: string) => void;
  track: (event: StudioPlaceExportTrack) => void;
}): void {
  const model = p.kind === "counter" ? exampleCounterFsm : exampleTrafficFsm;
  const pack = architecturePackFromFsm(model);
  const bsv = pack.files[`${pack.name}.bsv`] ?? Object.values(pack.files)[0] ?? "";
  void p.writeClipboard(bsv);
  p.setStatus(t("status.bluespecFsm", p.locale));
  p.track({ type: "export", kind: "verilog" });
}

export function applyExportNetlistBluespec(p: {
  locale: LocaleId;
  circuitName: string;
  buildNetlist: () => Netlist | null | undefined;
  writeClipboard: (text: string) => void | Promise<void>;
  setStatus: (status: string) => void;
}): void {
  try {
    const nl = p.buildNetlist();
    if (!nl) {
      p.setStatus(t("status.noNetlist", p.locale));
      return;
    }
    const src = netlistToBluespec(p.circuitName || "circuit", nl);
    void p.writeClipboard(src);
    p.setStatus(t("status.bluespecNetlist", p.locale));
  } catch (error) {
    p.setStatus(statusToolFailed("bsv", error, p.locale));
  }
}

export function applyPlaceCpuFactory(p: {
  id: string;
  binding: unknown;
  canMutate: () => boolean;
  locale: LocaleId;
  researchProg: () => ResearchProgress;
  dispatch: (command: BatchEditorCommand) => void;
  layerId: () => string;
  setStatus: (status: string) => void;
  grantAchievement: (id: AchievementId) => void;
  track: (event: StudioPlaceExportTrack) => void;
  refresh: () => void;
  fitCircuitToView: () => void;
}): void {
  const factory = factoryById(p.id);
  if (!factory || !p.binding || !p.canMutate()) return;
  const prog = p.researchProg();
  const researched =
    prog.unlocked.includes(factory.requiresResearch) ||
    prog.researched.includes(factory.requiresResearch) ||
    isNodeResearched(
      {
        id: factory.requiresResearch,
        title: "",
        blurb: "",
        requires: [],
        track: "isa",
        cost: 0,
      },
      prog,
    );
  if (!researched) {
    const node = RESEARCH_NODES.find((entry) => entry.id === factory.requiresResearch);
    p.setStatus(
      node
        ? t("research.factoryPreview", p.locale).replace(
            "{title}",
            researchNodeCopy(node.id, p.locale, node).title,
          )
        : t("research.factoryPreviewRec", p.locale),
    );
  }
  p.dispatch(factoryPlacementCommand(factory, p.layerId()));
  const cpi = scoreCpi(factory.id);
  p.setStatus(
    cpi
      ? t("status.factoryCpi", p.locale)
          .replace("{isa}", cpuFactoryCopy(factory.id, p.locale, factory).title)
          .replace("{cpi}", cpi.label)
          .replace("{ipc}", String(cpi.ipc))
      : t("status.factoryIsa", p.locale).replace(
          "{isa}",
          cpuFactoryCopy(factory.id, p.locale, factory).title,
        ),
  );
  p.grantAchievement("factory_floor");
  p.track({ type: "export", kind: "verilog" });
  p.refresh();
  p.fitCircuitToView();
}

export function applyDoResearch(p: {
  id: string;
  locale: LocaleId;
  researchProg: () => ResearchProgress;
  setResearchProg: (next: ResearchProgress) => void;
  setStatus: (status: string) => void;
}): void {
  const next = researchNode(p.researchProg(), p.id);
  p.setResearchProg(next);
  saveResearchProgress(next);
  const node = RESEARCH_NODES.find((entry) => entry.id === p.id);
  p.setStatus(
    node
      ? t("research.researched", p.locale).replace(
          "{title}",
          researchNodeCopy(node.id, p.locale, node).title,
        )
      : t("research.researchedPlain", p.locale),
  );
}
