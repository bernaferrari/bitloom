import { uiText as t, type LocaleId } from "../lib/i18n";
import { coachToastCopy } from "../lib/coachToastCopy";
import type { Mission } from "../lib/missions";
import { nextMissionAfterClear } from "../lib/nextMission";
import { needsPathChoice, type ArchitecturePathId } from "../lib/campaignPaths";

export type StudioGoNextMissionPorts = Readonly<{
  locale: LocaleId;
  current: Mission | null;
  markNextOnboard: () => void;
  campaign: () => {
    completed: readonly string[];
    pathId?: string | null;
    certificationComplete?: boolean;
  };
  unlockedIds: (campaign: {
    completed: readonly string[];
    certificationComplete?: boolean;
  }) => Set<string>;
  catalog: readonly Mission[];
  capsuleLockedReason: (
    id: string,
    completed: readonly string[],
    certComplete: boolean,
    locale: LocaleId,
  ) => string | null;
  setStatus: (status: string) => void;
  openMissionRail: () => void;
  markCertFinished: () => void;
  bumpCheck: () => void;
  stayOnClear: () => boolean;
  persistWorkspaceMode: (mode: "mission", id: string) => void;
  setActiveMission: (mission: Mission) => void;
  resetPredGate: (requirePrediction: boolean) => void;
  setActiveMissionId: (id: string) => void;
  patchSession: (patch: Record<string, unknown>) => void;
  setMissionCheckGate: (check: null) => void;
  setBlueprintMode: (enabled: boolean) => void;
  isBlueprintDesk: (mission: Mission) => boolean;
  setMissionCheck: (check: null) => void;
  setMissionOpen: (open: boolean) => void;
  clearSelection: () => void;
  persistActiveId: (id: string) => void;
  missionTitle: (mission: Mission) => string;
  openMissionById: (id: string, opts: { forceSeed: boolean }) => void;
}>;

export function goStudioNextMission(p: StudioGoNextMissionPorts): void {
  const current = p.current;
  if (!current) return;
  p.markNextOnboard();
  const campaign = p.campaign();
  const completed = [...campaign.completed];
  const unlocked = p.unlockedIds(campaign);
  const nextId = nextMissionAfterClear({
    completed,
    currentId: current.id,
    unlockedIds: unlocked,
    catalogIds: p.catalog.map((mission) => mission.id),
    ...(campaign.pathId != null ? { pathId: campaign.pathId } : {}),
  });
  let next = nextId ? p.catalog.find((mission) => mission.id === nextId) : undefined;
  if (!next) {
    if (
      needsPathChoice({
        completed,
        certificationComplete: !!campaign.certificationComplete,
        ...(campaign.pathId != null ? { pathId: campaign.pathId as ArchitecturePathId } : {}),
      })
    ) {
      p.openMissionRail();
      p.markCertFinished();
      p.setStatus(t("status.certCompletePath", p.locale));
      p.bumpCheck();
      return;
    }
    // Peek at a locked later mission for a clear reason
    const index = p.catalog.findIndex((mission) => mission.id === current.id);
    const locked = p.catalog
      .slice(Math.max(0, index) + 1)
      .find((mission) => !unlocked.has(mission.id));
    if (locked) {
      p.setStatus(
        p.capsuleLockedReason(
          locked.id,
          campaign.completed,
          !!campaign.certificationComplete,
          p.locale,
        ) || coachToastCopy("Locked by curriculum stage", p.locale),
      );
      p.openMissionRail();
      p.bumpCheck();
      return;
    }
    next = p.catalog.find(
      (mission) =>
        unlocked.has(mission.id) && !completed.includes(mission.id) && mission.id !== current.id,
    );
    if (!next) {
      p.setStatus(t("status.noFurtherMissions", p.locale));
      return;
    }
  }
  if (p.stayOnClear()) {
    // Keep current board — only switch mission metadata (no auto seed wipe)
    p.persistWorkspaceMode("mission", next.id);
    p.setActiveMission(next);
    p.resetPredGate(!!next.requirePrediction);
    p.setActiveMissionId(next.id);
    p.patchSession({
      missionId: next.id,
      check: null,
      predictionLocked: !next.requirePrediction,
      blueprintMode: next.scaffold === "blueprint" || next.kind === "static_cert",
    });
    p.setMissionCheckGate(null);
    p.setBlueprintMode(p.isBlueprintDesk(next));
    p.setMissionCheck(null);
    p.setMissionOpen(true);
    p.openMissionRail();
    p.clearSelection();
    p.persistActiveId(next.id);
    p.setStatus(t("status.nextMissionKept", p.locale).replace("{title}", p.missionTitle(next)));
    p.bumpCheck();
    return;
  }
  // Default: open with lab seed / blueprint desk handling
  p.openMissionById(next.id, { forceSeed: true });
  p.setMissionOpen(true);
  p.clearSelection();
  p.persistActiveId(next.id);
}
