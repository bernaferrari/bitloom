import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  getActiveLayerId,
  listComponents,
  listJunctions,
  listLayers,
  listWires,
  type CircuitBinding,
} from "@signal-foundry/collab";
import { createComponentId } from "@signal-foundry/core";
import { foldSelectionToModule, type FoldModuleResult } from "../lib/foldModule";
import { promoteFoldPorts, childHasIoPorts } from "../lib/promoteFoldPorts";
import { runStudioFoldModule, foldSealToast } from "./studioFoldModule";
import { registerFoldedModule, type FoundryFloorState } from "../lib/foundryFloor";
import { runPostBossCoachAction } from "./features/PostBossCoachController";
import type { PostBossCoachController } from "./features/PostBossCoachTypes";
import type { Mission } from "../lib/missions";
import type { OpaqueStudioSession } from "./studioAppSession";
import type { FirstHourCampaignEvent } from "./firstHourCampaignOwner";
import { loadProject } from "../lib/projectStore";

// The app `s` object is a live closure; builders stay structural (same as studioAppSession).
interface FoldCoachHostView {
  localeId: () => LocaleId;
  getBinding: () => CircuitBinding | undefined;
  getCollaborationController: (() => { canMutate(): boolean } | undefined) | undefined;
  role: () => "owner" | "editor" | "viewer";
  projectId: string;
  circuitId: string;
  selectedIds: () => readonly string[];
  projectLive: () => { circuits: readonly { id: unknown }[] };
  activeMission: () => Mission | null;
  setProjectLive: (project: FoldModuleResult["project"]) => void;
  dispatchDocumentCommand: (command: unknown) => unknown;
  circuitLibrary: () => Record<string, unknown>;
  setCircuitLibrary: (lib: Record<string, unknown>) => void;
  loadCircuitSnapshot: (circuitId: string) => Promise<unknown>;
  setSelectedIds: (ids: string[]) => void;
  setTool: (tool: string) => void;
  refresh: () => void;
  runSimSync: () => void;
  setStatus: (status: string) => void;
  setNextUnlockToast: (toast: string | null) => void;
  track: (event: { type: string; count?: number }) => void;
  foundryFloor: () => FoundryFloorState;
  patchFoundry: (next: FoundryFloorState) => void;
  getArmFoundryModule: () => (id: string) => void;

  // coach action ports
  bossPhase: () => "living" | "static";
  completedMissions: () => readonly string[];
  setPredictionLocked: (locked: boolean) => void;
  setImplLevel: (level: "cmos") => void;
  setInspectorTab: (tab: "mission" | "props" | "arch") => void;
  setRightOpen: (open: boolean) => void;
  setRightPanelOpen: (open: boolean) => void;
  completeMissionFoundry: (m: Mission) => void;
  grantAchievement: (id: string) => void;
  onPlayCampaignEvent?: (event: FirstHourCampaignEvent) => void;
}

function session(s: OpaqueStudioSession): FoldCoachHostView {
  return s as unknown as FoldCoachHostView;
}

function listBindingComponents(s: FoldCoachHostView, binding: CircuitBinding) {
  return listComponents(binding);
}

function listBindingWires(s: FoldCoachHostView, binding: CircuitBinding) {
  return listWires(binding);
}

/** Selection → subcircuit fold flow (verbatim move of the app's foldModule body). */
export async function applyStudioFoldModule(bag: OpaqueStudioSession): Promise<void> {
  const s = session(bag);
  await runStudioFoldModule({
    operationKey: `${s.projectId}/${s.circuitId}`,
    locale: s.localeId(),
    canMutate: () => !!s.getBinding() && !!s.getCollaborationController?.()?.canMutate(),
    role: s.role,
    selectedIds: s.selectedIds,
    circuitCount: () => s.projectLive().circuits.length,
    foldSelection: (name, ids) => {
      const binding = s.getBinding()!;
      return foldSelectionToModule(
        s.projectId,
        name,
        listBindingComponents(s, binding),
        listBindingWires(s, binding),
        [...ids],
        s.circuitId,
        listJunctions(binding),
        { layers: listLayers(binding), activeLayerId: getActiveLayerId(binding) },
      );
    },
    setProjectLive: s.setProjectLive,
    currentProject: () => loadProject(s.projectId),
    createSubcircuitId: () => String(createComponentId()),
    dispatchBatch: (commands) =>
      s.dispatchDocumentCommand({ type: "batch", commands: commands as never }),
    refreshChildLibrary: async (result) => {
      const lib = { ...s.circuitLibrary() };
      lib[result.childCircuitId] = {
        components: result.childComponents,
        wires: result.childWires,
        junctions: result.childJunctions ?? [],
        ...(result.childLayers ? { layers: result.childLayers } : {}),
        ...(result.childActiveLayerId ? { activeLayerId: result.childActiveLayerId } : {}),
      };
      for (const circuit of result.project.circuits) {
        if (circuit.id === result.childCircuitId) continue;
        const snap = (await s.loadCircuitSnapshot(String(circuit.id))) as
          | { components: unknown; wires: unknown }
          | null
          | undefined;
        if (snap) lib[String(circuit.id)] = snap;
      }
      s.setCircuitLibrary(lib);
    },
    childHasIoPorts,
    promotePorts: (subId, origin, components) =>
      promoteFoldPorts(s.getBinding()!, subId, origin, components as never),
    setSelectedIds: s.setSelectedIds,
    setTool: s.setTool,
    refresh: s.refresh,
    runSimSync: s.runSimSync,
    setStatus: s.setStatus,
    celebrateSeal: (name) => {
      s.setNextUnlockToast(foldSealToast(s.localeId(), name));
      window.setTimeout(() => s.setNextUnlockToast(null), 4800);
    },
    trackFold: (count) => s.track({ type: "group_create", count }),
    registerFold: (result) => {
      s.onPlayCampaignEvent?.("chip-made");
      s.patchFoundry(
        registerFoldedModule(s.foundryFloor(), {
          name: result.childName,
          ref: result.childCircuitId,
          kind: "subcircuit",
          gates: result.componentCount,
          ...(s.activeMission()?.id ? { fromMissionId: s.activeMission()!.id } : {}),
        }),
      );
    },
    armStamp: (result) => {
      s.getArmFoundryModule()(result.childCircuitId);
      s.setStatus(t("status.makeChipArmedStamp", s.localeId()).replace("{name}", result.childName));
    },
  });
}

/** Post-boss coach action runner (verbatim move of the app's runCoachAction body). */
export function applyStudioCoachAction(bag: OpaqueStudioSession): void {
  const s = session(bag);
  const activeBinding = s.getBinding();
  if (!activeBinding) return;
  const controller: PostBossCoachController = {
    actions: {
      readComponents: () => listBindingComponents(s, activeBinding),
      readWires: () => listBindingWires(s, activeBinding),
      dispatch: s.dispatchDocumentCommand as PostBossCoachController["actions"]["dispatch"],
    },
    locale: s.localeId(),
    getMission: s.activeMission,
    getBossPhase: s.bossPhase,
    getCompletedMissions: s.completedMissions,
    setStatus: s.setStatus,
    setTool: s.setTool as PostBossCoachController["setTool"],
    setImplementationLevel: s.setImplLevel,
    setInspectorTab: s.setInspectorTab,
    setRightOpen: s.setRightOpen,
    setRightPanelOpen: s.setRightPanelOpen,
    setSelectedIds: s.setSelectedIds,
    completeMission: (m: Mission) => s.completeMissionFoundry(m),
    grantAchievement: s.grantAchievement,
    runMissionCheck: () => bagRunMissionCheck(bag),
  };
  runPostBossCoachAction(controller);
}

function bagRunMissionCheck(bag: OpaqueStudioSession): unknown {
  const view = bag as { runCoachMissionCheck?: () => unknown };
  return view.runCoachMissionCheck?.();
}
