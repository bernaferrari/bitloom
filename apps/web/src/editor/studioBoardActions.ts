import { uiText as t, type LocaleId } from "../lib/i18n";
import type { Mission } from "../lib/missions";
import type { EdgeWaveSample } from "../lib/foundryFloor";

export function focusBlueprintAnswer(): void {
  document.querySelector<HTMLTextAreaElement>("[data-blueprint-answer]")?.focus();
}

let pendingPropsFocus: (() => void) | undefined;

export function cancelPropsLabelFocus(): void {
  pendingPropsFocus?.();
}

export function focusPropsLabel(): void {
  cancelPropsLabelFocus();
  const studio = document.querySelector<HTMLElement>(".cs-studio");
  const label = studio?.querySelector<HTMLInputElement>("[data-props-label]");
  if (label) {
    label.focus({ preventScroll: true });
    return;
  }
  if (!studio) return;
  // A cold design rail has no frame deadline. The command owns focus until its
  // input mounts, another interaction begins, or this workspace is removed.
  const observer = new MutationObserver(() => {
    if (!studio.isConnected) {
      cancel();
      return;
    }
    const mountedLabel = studio.querySelector<HTMLInputElement>("[data-props-label]");
    if (!mountedLabel) return;
    cancel();
    mountedLabel.focus({ preventScroll: true });
  });
  const cancel = () => {
    observer.disconnect();
    document.removeEventListener("keydown", cancel, true);
    document.removeEventListener("pointerdown", cancel, true);
    document.removeEventListener("focusin", cancel, true);
    if (pendingPropsFocus === cancel) pendingPropsFocus = undefined;
  };
  pendingPropsFocus = cancel;
  observer.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("keydown", cancel, true);
  document.addEventListener("pointerdown", cancel, true);
  document.addEventListener("focusin", cancel, true);
}

export function focusPredictionCoach(): void {
  document
    .querySelector<HTMLElement>("[data-pred-coach]")
    ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  document
    .querySelector<HTMLElement>("[data-pred-outputs] button, [data-pred-out] button")
    ?.focus?.();
}

export function gateCountExcludingIo<T extends { typeId: string }>(
  components: readonly T[],
): number {
  return components.filter(
    (component) =>
      component.typeId !== "C-INPUT" &&
      component.typeId !== "C-OUTPUT" &&
      component.typeId !== "C-CLOCK",
  ).length;
}

export function armRecommendedOrEditCode(input: {
  recommended: string | null;
  choosePlaceType: (typeId: string) => void;
  setStatus: (message: string) => void;
  locale: LocaleId;
  findCode: () => { id: string | number } | undefined;
  editCode: (id: string) => void;
}): boolean {
  if (input.recommended) {
    input.choosePlaceType(input.recommended);
    input.setStatus(
      t("status.clickPlace", input.locale).replace("{name}", input.recommended.replace(/^C-/, "")),
    );
    return true;
  }
  const code = input.findCode();
  if (!code) return false;
  input.editCode(String(code.id));
  return true;
}

export function applyMissionBoardSeed(input: {
  mission: Mission | null;
  seed: (mission: Mission, opts?: { force?: boolean }) => void;
  setStatus: (message: string) => void;
  locale: LocaleId;
}): void {
  const mission = input.mission;
  if (!mission) return;
  try {
    input.seed(mission, { force: true });
    input.setStatus(t("status.seedApplied", input.locale));
  } catch {
    try {
      input.seed(mission);
    } catch {
      input.setStatus(t("status.seedApplyFailed", input.locale));
    }
  }
}

export function missionGlossarySource(
  mission: { id: string; desire?: string; hint?: string } | null,
  copy: { title: string; blurb: string; goal: string; desire?: string },
): string {
  if (!mission) return "";
  return `${copy.title} ${copy.blurb} ${copy.goal} ${copy.desire || mission.desire || ""} ${mission.hint || ""}`;
}

export function applyLogicOnlyPathChoice(input: {
  locale: LocaleId;
  projectId: string;
  completedMissions: readonly string[];
  openMission: (id: string) => void;
  setLabHint: (hint: { stageId: string; stepId: string }) => void;
  setStatus: (status: string) => void;
  setClearedToast: (value: null) => void;
  bumpCampaign: () => void;
  grantPathWalker: () => void;
  openMissionRail: () => void;
  choosePath: typeof import("./studioMissionRailActions").applyArchitecturePathChoice;
}): void {
  input.setClearedToast(null);
  input.bumpCampaign();
  input.grantPathWalker();
  input.choosePath("logic_only", {
    locale: input.locale,
    projectId: input.projectId,
    completedMissions: input.completedMissions,
    openMission: input.openMission,
    setLabHint: input.setLabHint,
    setStatus: input.setStatus,
  });
  input.openMissionRail();
}

export function persistTourStep(step: number): void {
  try {
    localStorage.setItem("circuit-studio.tour.v1", String(step));
  } catch {
    /* */
  }
}

export async function tickSequentialWave(input: {
  simRunning: boolean;
  setSimRunning: (running: boolean) => void;
  runSim: () => void | Promise<boolean | void>;
  sample: () => Record<string, string>;
  clockPhase: () => string;
  setEdgeWave: (update: (wave: EdgeWaveSample[]) => EdgeWaveSample[]) => void;
  pushSample: (wave: EdgeWaveSample[], sample: EdgeWaveSample) => EdgeWaveSample[];
}): Promise<void> {
  if (!input.simRunning) input.setSimRunning(true);
  try {
    if ((await input.runSim()) === false) return;
  } catch {
    return;
  }
  const values = input.sample();
  input.setEdgeWave(() => []);
  input.setEdgeWave((wave) =>
    input.pushSample(wave, {
      t: 1,
      edge: "tick",
      values: { ...values, CLK: String(input.clockPhase()) },
    }),
  );
}

export function firstOpenElective(
  missions: readonly { id: string }[],
  completed: readonly string[],
): string | undefined {
  return (
    missions.find((entry) => entry.id === "sf.ring3") ??
    missions.find((entry) => entry.id === "sf.meta-sync") ??
    missions.find((entry) => !completed.includes(entry.id))
  )?.id;
}
/** Keyboard focus follows the active projection of the same board. */
export function focusBoardCanvas(canvas: HTMLCanvasElement | null | undefined) {
  const spatial = canvas
    ?.closest("[data-projection]")
    ?.querySelector<HTMLCanvasElement>('.cs-spatial-layer[data-view-active="true"] canvas');
  (spatial ?? canvas)?.focus({ preventScroll: true });
}
