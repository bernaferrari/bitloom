import { uiText as t, type LocaleId } from "../lib/i18n";
import { seedForMissionId } from "../lib/missionSeed";
import type { Mission } from "../lib/missions";
import type { BatchEditorCommand } from "./document/commands";
import { clearCircuitCommand } from "./workspace/clearCircuit";

export type StudioSeedBoardPart = Readonly<{ id: unknown }>;

export type StudioSeedMissionBoardPorts = Readonly<{
  binding: unknown | null | undefined;
  canMutate: boolean;
  mission: Mission;
  force?: boolean;
  listComponents: () => readonly StudioSeedBoardPart[];
  listWires: () => readonly StudioSeedBoardPart[];
  listJunctions: () => readonly StudioSeedBoardPart[];
  dispatchClear: (command: BatchEditorCommand) => void;
  resetStarterSeedGuard: () => void;
  applyStarterSeed: (seed: string) => void;
}>;

export type StudioRestoreActiveMissionSeedPorts = Readonly<{
  mission: Mission | null | undefined;
  openMissionById: (id: string, opts: { forceSeed: boolean }) => void;
  seedMissionBoard: (mission: Mission, opts?: { force?: boolean }) => void;
  setStatus: (status: string) => void;
  locale: LocaleId;
}>;

export type StudioFocusCmosForgePorts = Readonly<{
  binding: unknown | null | undefined;
  components: readonly { id: unknown; typeId: string }[];
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  setTool: (tool: string) => void;
  setStatus: (status: string) => void;
  locale: LocaleId;
}>;

export type StudioFocusPredictCoachPorts = Readonly<{
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  setStatus: (status: string) => void;
  locale: LocaleId;
  queueMicrotask?: (task: () => void) => void;
  document?: Pick<Document, "querySelector">;
}>;

export function applySeedMissionBoard(p: StudioSeedMissionBoardPorts): void {
  if (!p.binding || !p.canMutate) return;
  const seed = seedForMissionId(p.mission.id, p.mission.seed) || p.mission.seed;
  if (!seed || seed === "blank") return;
  const comps = p.listComponents();
  if (comps.length > 0 && !p.force) return;
  if (comps.length > 0 && p.force) {
    p.dispatchClear(
      clearCircuitCommand({
        componentIds: p.listComponents().map((component) => String(component.id)),
        wireIds: p.listWires().map((wire) => String(wire.id)),
        junctionIds: p.listJunctions().map((junction) => String(junction.id)),
      }),
    );
  }
  p.resetStarterSeedGuard();
  p.applyStarterSeed(seed);
}

/** Softlock / stuck rescue: reopen mission and force the taught seed onto the board. */
export function applyRestoreActiveMissionSeed(p: StudioRestoreActiveMissionSeedPorts): boolean {
  const m = p.mission;
  if (!m) return false;
  try {
    p.openMissionById(m.id, { forceSeed: true });
  } catch {
    /* */
  }
  try {
    p.seedMissionBoard(m, { force: true });
  } catch {
    try {
      p.seedMissionBoard(m);
    } catch {
      /* */
    }
  }
  p.setStatus(t("status.seedRestored", p.locale));
  return true;
}

/** CMOS inspect lab: select NOT and open props so strangers find pMOS/nMOS depth. */
export function applyFocusCmosForge(p: StudioFocusCmosForgePorts): void {
  if (!p.binding) return;
  const hit = p.components.find((c) => c.typeId === "C-NOT" || c.typeId === "C-NAND");
  if (hit) {
    p.setSelectedIds([String(hit.id)]);
    p.setSelectedWireIds([]);
  }
  p.setInspectorTab("props");
  p.setRightPanelOpen(true);
  p.setTool("select");
  p.setStatus(t("status.openCmosFirst", p.locale));
}

export function applyFocusPredictCoach(p: StudioFocusPredictCoachPorts): void {
  p.setInspectorTab("mission");
  p.setRightPanelOpen(true);
  const schedule = p.queueMicrotask ?? queueMicrotask.bind(globalThis);
  const root = p.document ?? (typeof document === "undefined" ? undefined : document);
  schedule(() => {
    try {
      root?.querySelector<HTMLElement>("[data-pred-coach]")?.scrollIntoView({ block: "nearest" });
    } catch {
      /* */
    }
    try {
      root
        ?.querySelector<HTMLElement>(
          "[data-pred-outputs] button, [data-pred-out] button, [data-pred-coach] button",
        )
        ?.focus?.();
    } catch {
      /* */
    }
  });
  p.setStatus(t("fail.openQuestLock", p.locale));
}
