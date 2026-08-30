import { uiText as t, type LocaleId } from "../lib/i18n";
import type { FocusPref } from "../lib/focusMode";
import { loadMissionProgress, saveMissionProgress } from "../lib/missions";
import type { StudioRecoverySurfaceProps } from "./studioRecoverySurfaceTypes";
import type { Mission } from "../lib/missions";

export function persistFreePlaySession(projectId: string): void {
  try {
    sessionStorage.removeItem(`cs:mission:${projectId}`);
    sessionStorage.setItem(`cs:seed:${projectId}`, "blank");
    sessionStorage.setItem(`cs:freePlay:${projectId}`, "1");
  } catch {
    /* private */
  }
  try {
    saveMissionProgress({ ...loadMissionProgress(), activeId: "" });
  } catch {
    /* ignore */
  }
}

export function dismissLocalTip(key: "circuit-studio.keyTip" | "circuit-studio.padTip"): void {
  try {
    localStorage.setItem(key, "1");
  } catch {
    /* ignore */
  }
}

export function questHintStatus(
  locale: LocaleId,
  missionHint: string,
  failRowMissing: boolean,
): string {
  return (
    missionHint ||
    (failRowMissing ? t("status.readCoachTip", locale) : t("status.checkFailingRow", locale))
  );
}

export function applyQuestHint(p: {
  mission: Mission | null;
  locale: LocaleId;
  failRowMissing: boolean;
  recordHint: (id: string, kind: "quest-hint") => void;
  scaffoldHint: (mission: { id: string; hint?: string }) => string;
}): string {
  if (p.mission) p.recordHint(p.mission.id, "quest-hint");
  return questHintStatus(p.locale, p.mission ? p.scaffoldHint(p.mission) : "", p.failRowMissing);
}

export function foldNonContractSelection<T extends { id: string | number; typeId: string }>(
  components: readonly T[],
  contractType: string,
): string[] {
  return components
    .filter((component) => component.typeId !== contractType)
    .map((component) => String(component.id));
}

export function scrollPredictCoach(): void {
  document
    .querySelector<HTMLElement>("[data-pred-coach]")
    ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

export function scrollKeymapCard(): void {
  document
    .querySelector("[data-keymap-card]")
    ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

export type StudioRecoveryActionPorts = Readonly<{
  locale: LocaleId;
  projectId: string;
  runCoachAction: () => void;
  openSupport: StudioRecoverySurfaceProps["actions"]["onOpenSupport"];
  foldSelected: () => void;
  goNextOrOpen: (id: string) => void;
  clearedNextId: () => string | undefined;
  clearClearedToast: () => void;
  setFreePlay: () => void;
  persistFreePlay: () => void;
  restoreSeed: () => void;
  openInspector: (tab: "mission" | "debug") => void;
  closeStuck: () => void;
  oscillationStuck: () => boolean;
  askWhyOnFail: () => void;
  focusPredict: () => void;
  nextLabId: () => string | undefined;
  openMission: (id: string) => void;
  confirmReset: () => boolean;
  resetProgress: () => void;
  stageNextId: () => string | null;
  clearStageToast: () => void;
  dismissKeyboardTip: () => void;
  dismissControllerTip: () => void;
  resume: () => void;
  openKeymap: () => void;
  openSettings: () => void;
  setQuitConfirm: (confirming: boolean) => void;
  scrollToPredict: () => void;
  recordQuestHint: () => void;
  focusWhy: () => void;
  focusCmos: () => void;
  focusPref: () => FocusPref;
  setFocusPref: (next: FocusPref) => void;
  saveFocusPref: (next: FocusPref) => void;
}>;

export function stuckLabPathLabel(
  id: string | undefined,
  beat: { beat: number; beats: number; theme?: string | null } | null,
  locale: LocaleId,
): string | null {
  if (!id) return null;
  if (!beat) return t("stuck.labPath", locale);
  const theme = beat.theme ? ` · ${beat.theme}` : "";
  return t("stuck.labPathBeat", locale)
    .replace("{beat}", String(beat.beat))
    .replace("{beats}", String(beat.beats))
    .replace("{theme}", theme);
}

export function createStudioRecoveryActions(
  p: StudioRecoveryActionPorts,
): StudioRecoverySurfaceProps["actions"] {
  return {
    onAction: p.runCoachAction,
    onOpenSupport: p.openSupport,
    onFoldModule: p.foldSelected,
    onNextMission: () => {
      const id = p.clearedNextId();
      p.clearClearedToast();
      if (id) p.goNextOrOpen(id);
    },
    onEnterFreePlay: () => {
      p.clearClearedToast();
      p.setFreePlay();
      p.persistFreePlay();
    },
    onKeepReviewing: p.clearClearedToast,
    onRestoreSeed: p.restoreSeed,
    onOpenQuest: () => {
      p.openInspector("mission");
      p.closeStuck();
    },
    onOpenPrediction: () => {
      p.focusPredict();
      p.closeStuck();
    },
    onOpenWhy: () => {
      if (p.oscillationStuck()) p.openInspector("debug");
      else p.askWhyOnFail();
      p.closeStuck();
    },
    onOpenNextLab: () => {
      const id = p.nextLabId();
      if (id) p.openMission(id);
      p.closeStuck();
    },
    onResetProgress: () => {
      if (!p.confirmReset()) return;
      p.resetProgress();
    },
    onDismissStuck: p.closeStuck,
    onOpenProgressSupport: () => p.openSupport("progress"),
    onStartNext: () => {
      const id = p.stageNextId();
      if (id) p.openMission(id);
      p.clearStageToast();
    },
    onOpenDeckSupport: () => p.openSupport("deck"),
    onDismissKeyboardTip: p.dismissKeyboardTip,
    onDismissControllerTip: p.dismissControllerTip,
    onResume: p.resume,
    onOpenKeymap: p.openKeymap,
    onOpenSettings: p.openSettings,
    onQuitConfirmChange: p.setQuitConfirm,
    onOpenQuestLock: p.scrollToPredict,
    onOpenQuestHint: () => {
      p.recordQuestHint();
      p.openInspector("mission");
    },
    onFocusWhy: p.focusWhy,
    onFocusPredict: p.focusPredict,
    onFocusCmosForge: p.focusCmos,
    onCycleFocus: () => {
      const current = p.focusPref();
      const next = current === "auto" ? "on" : current === "on" ? "off" : "auto";
      p.setFocusPref(next);
      p.saveFocusPref(next);
    },
  };
}

export function freePlayStatus(locale: LocaleId): string {
  return `${t("status.spineComplete", locale)} · ${t("status.freePlay", locale)}`;
}

export function applyProgressReset(p: {
  resetLocalProgress: (scope: "progress") => void;
  clearStuck: () => void;
  setStatus: (message: string) => void;
  locale: LocaleId;
  reload: () => void;
}): void {
  p.resetLocalProgress("progress");
  p.clearStuck();
  p.setStatus(t("status.progressResetQuest", p.locale));
  try {
    p.reload();
  } catch {
    /* */
  }
}

export function applyFreePlayWorkspace(p: {
  setActiveMission: (mission: null) => void;
  setActiveMissionId?: (id: string) => void;
  persistWorkspaceMode: (mode: "freeplay") => void;
  setBlueprintMode: (enabled: boolean) => void;
  setMissionCheck: (check: null) => void;
  setInspectorTab: (tab: "mission") => void;
  setRightPanelOpen: (open: boolean) => void;
  setStatus: (message: string) => void;
  locale: LocaleId;
}): void {
  p.setActiveMission(null);
  try {
    p.setActiveMissionId?.("");
  } catch {
    /* optional */
  }
  p.persistWorkspaceMode("freeplay");
  p.setBlueprintMode(false);
  p.setMissionCheck(null);
  p.setInspectorTab("mission");
  p.setRightPanelOpen(true);
  p.setStatus(freePlayStatus(p.locale));
}
