import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  touchModuleUse,
  type EdgeWaveSample,
  type FoundryFloorState,
  type WallBudgetMeter,
} from "../lib/foundryFloor";
import { addCircuitToProject, loadProject, saveProject } from "../lib/projectStore";
import { primaryNextVerb, type PrimaryNextAction } from "../lib/labCoachPolicy";
import {
  planChainWidthModules,
  planStampWidthModules,
  sampleSeqLabeledValues as sampleStudioSeqLabeled,
} from "./studioStampActions";
import { applyChainWidthModules, applyStampWidthModules } from "./studioStampApply";
import {
  applyArmFoundryModule,
  applyDistributeClockTree,
  applyStepClockEdge,
} from "./studioFoundryActions";
import { goStudioFoundryFloorNav } from "./studioFoundryFloorNav";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";
import { planPrimaryNext } from "./studioPrimaryNext";
import type { BatchEditorCommand } from "./document/commands";
import type { DesignRailTab } from "./designRailModel";
import type { SimulationSession } from "./simulation/SimulationSession";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { listComponents, type CircuitBinding, type YComponent } from "@signal-foundry/collab";
import type { Logic } from "@signal-foundry/simulator-js";

const GRID = 10;

/** Kept alive from the app spine; zero callers repo-wide (moved verbatim). */
export function costSnapDelay(snap: { delay: number }) {
  return { delay: snap.delay };
}

/** Keep folded factory modules when re-seeding mission jobs on the floor. */
export function preserveModules(seedOpts?: { wipe?: boolean }) {
  return seedOpts?.wipe !== true;
}

export type StudioFoundryWidthPorts = Readonly<{
  locale: () => LocaleId;
  binding: () => CircuitBinding | undefined;
  canMutate: () => boolean;
  floor: () => FoundryFloorState;
  patchFoundry: (next: FoundryFloorState) => void;
  setArmedFoundryMod: (mod: { id: string; ref: string; name: string } | null) => void;
  choosePlaceType: (typeId: string) => void;
  setStatus: (status: string) => void;
  wallMeterSnap: () => WallBudgetMeter | null;
  components: () => YComponent[];
  snapToGrid: (pt: { x: number; y: number }, grid: number) => { x: number; y: number };
  dispatchDocumentCommand: (command: BatchEditorCommand) => unknown;
  activeLayerId: () => string;
  setTool: (tool: string) => void;
  simRunning: () => boolean;
  setSimRunning: (on: boolean) => void;
  runSim: () => void | Promise<boolean | void>;
  refresh: () => void;
  probeRows: () => readonly { name?: string; val?: unknown }[];
  nodeByCompPin: () => Record<string, string>;
  inputDrives: () => Record<string, Logic>;
  setInputDrives: (drives: Record<string, Logic>) => void;
  lastEngine: () => SimulationSession | null;
  clockPhase: () => Logic;
  setClockPhase: (phase: string) => void;
  setClockStepPending?: (pending: boolean) => void;
  edgeWave: () => EdgeWaveSample[];
  setEdgeWave: (fn: (w: EdgeWaveSample[]) => EdgeWaveSample[]) => void;
  projectId: string;
  liveProject: () => ProjectDocument;
  fallbackProject: ProjectDocument;
  onSelectCircuit: (circuitId: string) => void;
  primaryNext: () => PrimaryNextAction | null;
  goNextMission: () => void;
  setProjectLive: (project: unknown) => void;
  runMissionCheckRef: { current: (() => unknown) | null };
  setMissionOpen: (open: boolean) => void;
  setInspectorTab: (tab: DesignRailTab) => void;
  setRightPanelOpen: (open: boolean) => void;
}>;

export interface StudioFoundryWidthActions {
  armFoundryModule(ref: string): void;
  stampWidthModules(): { x: number; y: number }[];
  chainWidthModules(): unknown[];
  distributeClockTree(): unknown[];
  sampleSeqLabeledValues(): Record<string, string>;
  stepClockEdge(): Promise<void>;
  goFoundryFloorNav(): void;
  runPrimaryNext(): void;
}

/** Foundry floor width-stamp / clock-tree / primary-next actions (verbatim move). */
export function createStudioFoundryWidthActions(
  p: StudioFoundryWidthPorts,
): StudioFoundryWidthActions {
  const armFoundryModule = (ref: string) =>
    applyArmFoundryModule({
      locale: p.locale(),
      ref,
      floor: p.floor(),
      patchFoundry: (next) => p.patchFoundry(next as FoundryFloorState),
      setArmed: p.setArmedFoundryMod,
      choosePlaceType: p.choosePlaceType,
      setStatus: p.setStatus,
    });

  function stampWidthModules() {
    const floor = p.floor();
    return applyStampWidthModules({
      locale: p.locale(),
      plan: planStampWidthModules({
        canMutate: !!p.binding() && p.canMutate(),
        module: floor.modules[0],
        need: Math.max(1, p.wallMeterSnap()?.stamp?.need ?? 4),
        existing: p.components(),
        snap: (pt) => p.snapToGrid(pt, GRID),
        grid: GRID,
      }),
      dispatch: (components) =>
        p.dispatchDocumentCommand(generatedPlacementCommand({ components, wires: [] })),
      touchUses: (moduleId, placed) => {
        try {
          let next = floor;
          for (let i = 0; i < placed; i++) next = touchModuleUse(next, moduleId);
          p.patchFoundry(next);
        } catch {
          /* */
        }
      },
      setStatus: p.setStatus,
      armWire: () => {
        p.setTool("wire");
        p.setArmedFoundryMod(null);
        if (!p.simRunning()) p.setSimRunning(true);
        queueMicrotask(() => {
          try {
            p.runSim();
          } catch {
            /* */
          }
        });
      },
      refresh: p.refresh,
    });
  }

  function chainWidthModules() {
    return applyChainWidthModules({
      locale: p.locale(),
      plan: planChainWidthModules({
        hasBoard: !!p.binding(),
        components: p.components(),
        layerId: p.activeLayerId(),
      }),
      dispatchWires: (wires) =>
        p.dispatchDocumentCommand(generatedPlacementCommand({ components: [], wires })),
      setStatus: p.setStatus,
      armWire: () => {
        p.setTool("wire");
        if (!p.simRunning()) p.setSimRunning(true);
        queueMicrotask(() => {
          try {
            p.runSim();
          } catch {
            /* */
          }
        });
      },
      refresh: p.refresh,
    });
  }

  const distributeClockTree = () =>
    applyDistributeClockTree({
      locale: p.locale(),
      ready: !!p.binding() && p.canMutate(),
      components: p.components(),
      layerId: p.activeLayerId(),
      dispatchWires: (wires) =>
        p.dispatchDocumentCommand(
          generatedPlacementCommand({
            components: [],
            wires: wires as Parameters<typeof generatedPlacementCommand>[0]["wires"],
          }),
        ),
      setStatus: p.setStatus,
      armEdge: (links) => {
        p.setEdgeWave(() => []);
        if (!p.simRunning()) p.setSimRunning(true);
        p.setStatus(
          t("status.clockTreeDone", p.locale()).replace("{n}", String(links)) +
            " · " +
            t("status.seqEdgeOpen", p.locale()).replace(
              "{title}",
              t("status.clockTree", p.locale()),
            ),
        );
        queueMicrotask(() => {
          document.querySelector<HTMLElement>("[data-seq-edge-step]")?.focus();
        });
      },
      refresh: p.refresh,
    });

  function sampleSeqLabeledValues(): Record<string, string> {
    return sampleStudioSeqLabeled({
      probeRows: p.probeRows(),
      ...(p.binding() ? { components: listComponents(p.binding()!) } : {}),
      pinMap: p.nodeByCompPin(),
      drives: p.inputDrives(),
      ...(p.lastEngine() ? { engineGet: (node) => p.lastEngine()?.get(node) } : {}),
    });
  }

  let clockSteps = Promise.resolve();
  let pendingClockSteps = 0;
  const stepClockEdge = () => {
    pendingClockSteps += 1;
    p.setClockStepPending?.(true);
    const performStep = async () => {
      const clocks = p
        .components()
        .filter((c) => c.typeId === "C-INPUT" && String(c.label ?? "").toUpperCase() === "CLK");
      const phase = clocks.length
        ? (p.inputDrives()[String(clocks[0]!.id)] ?? "0")
        : p.clockPhase();
      const driveClock = (value: string) => {
        p.setClockPhase(value);
        const drives = { ...p.inputDrives() };
        for (const clock of clocks) drives[String(clock.id)] = value === "1" ? "1" : "0";
        if (clocks.length) p.setInputDrives(drives);
      };
      await applyStepClockEdge({
        locale: p.locale(),
        clockPhase: phase,
        setSimRunning: p.setSimRunning,
        simRunning: p.simRunning(),
        runSim: p.runSim,
        sample: sampleSeqLabeledValues,
        setClockPhase: driveClock,
        edgeWave: p.edgeWave,
        setEdgeWave: p.setEdgeWave,
        setStatus: p.setStatus,
      });
    };
    clockSteps = clockSteps.then(performStep, performStep).finally(() => {
      pendingClockSteps -= 1;
      p.setClockStepPending?.(pendingClockSteps > 0);
    });
    return clockSteps;
  };

  function goFoundryFloorNav() {
    goStudioFoundryFloorNav({
      locale: p.locale(),
      projectId: p.projectId,
      liveProject: p.liveProject,
      fallbackProject: p.fallbackProject,
      loadProject,
      saveProject: (project) => saveProject(project as Parameters<typeof saveProject>[0]),
      setProjectLive: p.setProjectLive,
      addCircuitToProject,
      onSelectCircuit: p.onSelectCircuit,
      setStatus: p.setStatus,
    });
  }

  function runPrimaryNext() {
    const a = p.primaryNext();
    if (!a) return;
    const plan = planPrimaryNext(primaryNextVerb(a.id));
    if (plan === "open-rail") {
      p.setMissionOpen(true);
      p.setInspectorTab("mission");
      p.setRightPanelOpen(true);
      p.setStatus(a.detail);
      return;
    }
    if (plan === "run-check") {
      try {
        p.runMissionCheckRef.current?.();
      } catch {
        p.setStatus(a.detail);
      }
      return;
    }
    if (plan === "advance") {
      try {
        p.goNextMission();
      } catch {
        /* */
      }
    }
  }

  return {
    armFoundryModule,
    stampWidthModules,
    chainWidthModules,
    distributeClockTree,
    sampleSeqLabeledValues,
    stepClockEdge,
    goFoundryFloorNav,
    runPrimaryNext,
  };
}
