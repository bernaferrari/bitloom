import type { Mission } from "../../lib/missions";
import { markOnboardStep, type OnboardState } from "../../lib/onboardingChecklist";
import type { CircuitId } from "@signal-foundry/core";
import type { NamedVersion, YComponent } from "@signal-foundry/collab";
import type { EditorTool } from "../tools";

type MissionRestore = Readonly<{
  loadedMission: Mission | null;
  seed: string | null;
}>;

export type StudioWorkspaceHydrationPorts = Readonly<{
  projectId: string;
  circuitId: CircuitId | string;
  loaded: boolean;
  mission: MissionRestore;
  sessionStorage?: Storage | undefined;
  listComponents: () => readonly YComponent[];
  activeMission: () => Mission | null;
  setInspectorTab: (tab: "mission") => void;
  setOnboard: (state: OnboardState) => void;
  applyStarterSeed: (seed: string) => void;
  resolveMissionSeed: (mission: Mission) => string | undefined;
  recommendedPlaceType: (
    mission: Mission | null,
    components: readonly YComponent[],
  ) => string | null | undefined;
  choosePlaceType: (typeId: string) => void;
  tool: () => string;
  setTool: (tool: EditorTool | string) => void;
  ensureContractFrame: (mission: Mission) => void;
  requiresPrediction: () => boolean;
  setSeededEmpty: (value: boolean) => void;
  refresh: () => void;
  fitCircuitToView: (padding?: number) => void;
  runSimulation: () => void;
  readVersions: () => string | null;
  setVersions: (versions: NamedVersion[]) => void;
  queueMicrotask: (task: () => void) => void;
  schedule: (task: () => void, delayMs: number) => void;
  isActive?: () => boolean;
}>;

function clearLaunchSession(ports: StudioWorkspaceHydrationPorts): void {
  try {
    ports.sessionStorage?.removeItem(`cs:seed:${ports.projectId}`);
    ports.sessionStorage?.removeItem(`cs:mission:${ports.projectId}`);
  } catch {
    // Session storage is optional and can be unavailable in privacy modes.
  }
}

function restoreVersions(ports: StudioWorkspaceHydrationPorts): void {
  try {
    const raw = ports.readVersions();
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) ports.setVersions(parsed as NamedVersion[]);
  } catch {
    // A malformed local version cache must not block opening the circuit.
  }
}

/**
 * Applies mission/starter state after document hydration without owning Solid
 * signals, Yjs bindings, or renderer state. The scheduling hooks make the
 * camera-settle behavior deterministic in characterization tests.
 */
export function restoreStudioWorkspace(ports: StudioWorkspaceHydrationPorts): void {
  const isCurrent = () => ports.isActive?.() ?? true;
  if (!isCurrent()) return;
  const queue = (task: () => void) => ports.queueMicrotask(() => isCurrent() && task());
  const schedule = (task: () => void, delayMs: number) =>
    ports.schedule(() => isCurrent() && task(), delayMs);
  const active = ports.mission.loadedMission;
  const seed = ports.mission.seed;
  const boardComponentCount = ports.listComponents().length;
  const emptyBoard = boardComponentCount === 0;

  if (emptyBoard) {
    if (ports.activeMission()) ports.setInspectorTab("mission");
    ports.setOnboard(markOnboardStep("open_quest"));
    const missionSeed =
      active && active.scaffold !== "blueprint" && active.kind !== "static_cert"
        ? ports.resolveMissionSeed(active)
        : undefined;
    const seedToApply = seed && seed !== "blank" ? seed : missionSeed || undefined;
    if (seedToApply) {
      ports.applyStarterSeed(seedToApply);
      clearLaunchSession(ports);
      queue(() => {
        try {
          const mission = ports.activeMission();
          const components = ports.listComponents();
          const recommended = ports.recommendedPlaceType(mission, components);
          if (recommended) {
            ports.choosePlaceType(recommended);
          } else if (
            ports.tool() === "place" &&
            components.some((component) => component.typeId === "C-CODE")
          ) {
            // Wide CODE boards need a clear view of pins after a seed.
            ports.setTool("select");
          }
        } catch {
          // A malformed optional mission seed should not block the workspace.
        }
        try {
          const mission = ports.activeMission();
          if (mission && (mission.scaffold === "living" || ports.requiresPrediction())) {
            ports.ensureContractFrame(mission);
          }
        } catch {
          // Contract framing is best-effort during the first render pass.
        }
        ports.refresh();
        ports.fitCircuitToView(72);
        schedule(() => {
          try {
            const mission = ports.activeMission();
            if (mission && (mission.scaffold === "living" || ports.requiresPrediction())) {
              ports.ensureContractFrame(mission);
            }
          } catch {
            // A late geometry pass must remain non-blocking.
          }
          ports.refresh();
          ports.fitCircuitToView(72);
        }, 160);
      });
    } else if (!ports.loaded) {
      ports.setSeededEmpty(false);
    } else {
      ports.setSeededEmpty(true);
      queue(() => {
        ports.fitCircuitToView();
        ports.runSimulation();
      });
    }
  } else {
    ports.setSeededEmpty(true);
    queue(() => {
      ports.fitCircuitToView();
      ports.runSimulation();
    });
  }

  restoreVersions(ports);
  ports.refresh();
}
