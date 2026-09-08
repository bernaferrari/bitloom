import { checkHierarchyWall, recordGhostClear, type FoundryFloorState } from "../lib/foundryFloor";
import { localizeGhostDelta } from "../lib/ghostDeltaCopy";
import { localizeHierarchyMessage } from "../lib/hierarchyWallCopy";
import { type LocaleId } from "../lib/i18n";
import { missionCopy } from "../lib/missionCopy";
import { patchSession } from "../lib/studioSession";
import type { Mission, MissionCheck } from "../lib/missions";
import type { MissionFoundryGateView } from "./features/missionCompletionApply";

export function hierarchyGateForClear(
  missionId: string,
  snap: { gates: number; modules: number },
  floor: FoundryFloorState | null,
  locale: LocaleId,
): { ok: boolean; message: string } {
  try {
    if (!floor) return { ok: true, message: "" };
    const result = checkHierarchyWall(
      missionId,
      { gates: snap.gates, modules: snap.modules },
      floor,
    );
    return { ok: result.ok, message: localizeHierarchyMessage(result, locale) };
  } catch {
    return { ok: true, message: "" };
  }
}

export function persistStudioLabHint(
  storage: Pick<Storage, "removeItem" | "setItem"> | undefined,
  projectId: string,
  hint: { stageId: string; stepId: string } | null,
): void {
  if (!storage) return;
  const key = `cs:labHint:${projectId}`;
  if (!hint) {
    storage.removeItem(key);
    return;
  }
  storage.setItem(key, JSON.stringify({ ...hint, at: Date.now() }));
}

export function recordStudioGhostClear(input: {
  mission: Mission;
  locale: LocaleId;
  snap: { gates: number; wires: number; area: number; delay: number; modules: number };
  floor: FoundryFloorState;
  underBudget: boolean;
  patchFoundry: (next: FoundryFloorState) => void;
}): string | null {
  try {
    const prevGhost = input.floor.ghosts[input.mission.id];
    input.patchFoundry(
      recordGhostClear(input.floor, input.mission.id, input.snap, {
        title:
          missionCopy(input.mission.id, input.locale, input.mission).title || input.mission.title,
        underBudget: input.underBudget,
      }),
    );
    return localizeGhostDelta(prevGhost, input.snap, input.locale)?.text ?? null;
  } catch {
    return null;
  }
}

export function applyFoundryBlocked(
  gate: Extract<MissionFoundryGateView, { kind: "blocked" }>,
  p: {
    checkedCircuit: MissionCheck | null;
    setStatus: (status: string) => void;
    setMissionCheck: (
      check: Extract<MissionFoundryGateView, { kind: "blocked" }>["failure"],
    ) => void;
    setMissionCheckGate: (
      check: Extract<MissionFoundryGateView, { kind: "blocked" }>["failure"],
    ) => void;
    setFailKind: (kind: "budget") => void;
    playFailPulse: () => void;
    focusCmosForge: () => void;
    setInspectorTab: (tab: "mission" | "props") => void;
    setRightPanelOpen: (open: boolean) => void;
  },
): void {
  const measured = p.checkedCircuit;
  const failure = measured?.ok
    ? {
        ...measured,
        ok: false as const,
        ...(gate.failure.completionBlocked
          ? { completionBlocked: gate.failure.completionBlocked }
          : {}),
        message: gate.failure.message,
      }
    : gate.failure;
  p.setStatus(gate.status);
  p.setMissionCheck(failure);
  p.setMissionCheckGate(failure);
  patchSession({ check: failure });
  if (gate.playFailPulse) {
    p.setFailKind("budget");
    try {
      p.playFailPulse();
    } catch {
      /* */
    }
  } else if (gate.focusCmosForge) {
    p.focusCmosForge();
  }
  p.setInspectorTab(gate.focus);
  p.setRightPanelOpen(true);
}

export function markStudioOnboardAfterClear(
  mark: (step: "test_structure" | "next_mission") => void,
): void {
  try {
    mark("test_structure");
    mark("next_mission");
  } catch {
    /* */
  }
}
