import { uiText as t, type LocaleId } from "../../lib/i18n";
import { missionCheckMessageCopy } from "../../lib/missionCheckCopy";
import type { Mission, MissionCheck } from "../../lib/missions";
import type { StuckState } from "../../lib/steamBridge";
import { evaluateStudioMissionCheck } from "./evaluateStudioMissionCheck";

export type StudioMissionCheckRunnerPorts = Readonly<{
  hasBinding: () => boolean;
  components: () => readonly { id: string | number; typeId: string }[];
  wires: () => readonly { points?: unknown }[];
  checkMission: (
    mission: Mission,
    components: readonly { id: string | number; typeId: string }[],
    wires: readonly { points?: unknown }[],
  ) => MissionCheck | null;
  activeMission: () => Mission | null;
  locale: () => LocaleId;
  requirePrediction: () => boolean;
  getPredictionLocked: () => boolean;
  blueprintMode: () => boolean;
  cmosForgeOpened: () => boolean;
  implLevel: () => string;
  bossPhase: () => "living" | "static";
  check: (mission: Mission) => MissionCheck;
  cmosInspectSatisfied: (input: {
    structureOk: boolean;
    forgeOpened: boolean;
    implLevel: string;
  }) => boolean;
  noteFail: (signature: string) => StuckState;
  stuckThreshold: (state: StuckState) => boolean;
  formatPredMismatch: (result: MissionCheck) => string | null;
  selectFailOutputs: (outputs: MissionCheck["failOutputs"]) => boolean;
  applyFailVector: (failIn: NonNullable<MissionCheck["failIn"]>) => void;
  simRunning: () => boolean;
  markOnboard: () => void;
  clearSelection: () => void;
  setCheck: (result: MissionCheck) => void;
  setStuckOpen: (open: boolean) => void;
  setCelebrate: (on: boolean) => void;
  playFailPulse: () => void;
  setFailKind: (kind: "predict" | "test" | "budget") => void;
  setCollapse: (on: boolean) => void;
  setStatus: (message: string) => void;
  openMissionInspector: () => void;
  enterBossStaticFinale: () => void;
  setMissionCheck: (result: MissionCheck | null) => void;
  bumpCheckEpoch: () => void;
  completeMissionFoundry: (mission: Mission) => void;
  clearStuck: () => void;
  setSimRunning: (running: boolean) => void;
  runSim: () => void;
  schedule: (task: () => void, delayMs: number) => number;
}>;

function installDebugHooks(p: StudioMissionCheckRunnerPorts, run: () => unknown): void {
  try {
    const w = window as unknown as {
      __csRunMissionCheck?: () => unknown;
      __csDebugBoard?: () => unknown;
    };
    w.__csRunMissionCheck = run;
    w.__csDebugBoard = () => {
      if (!p.hasBinding()) return { err: "no binding" };
      const current = p.activeMission();
      const comps = p.components();
      const wires = p.wires();
      const points = wires[0]?.points as string | unknown[] | undefined;
      const result = current ? p.checkMission(current, comps, wires) : null;
      return {
        missionId: current?.id,
        nComp: comps.length,
        nWire: wires.length,
        wire0: points?.slice?.(0, 8) ?? wires[0],
        pred: p.getPredictionLocked(),
        ds: typeof document !== "undefined" ? document.documentElement.dataset.predLocked : "",
        result,
      };
    };
  } catch {
    /* ignore */
  }
}

export function exposeStudioMissionCheck(run: () => unknown): void {
  try {
    (window as unknown as { __csRunMissionCheck?: () => unknown }).__csRunMissionCheck = run;
  } catch {
    /* ignore */
  }
}

function pulseFail(
  p: StudioMissionCheckRunnerPorts,
  kind: "predict" | "test" | "budget",
  status: string,
  delayMs: number,
): void {
  p.setCelebrate(false);
  p.playFailPulse();
  p.setFailKind(kind);
  p.setCollapse(true);
  p.setStatus(status);
  p.schedule(() => p.setCollapse(false), delayMs);
}

export function executeStudioMissionCheck(
  p: StudioMissionCheckRunnerPorts,
): MissionCheck | undefined {
  installDebugHooks(p, () => executeStudioMissionCheck(p));
  if (!p.hasBinding()) return;
  const current = p.activeMission();
  if (!current) return;
  return evaluateStudioMissionCheck({
    locale: p.locale(),
    mission: current,
    requirePrediction: p.requirePrediction(),
    getPredictionLocked: p.getPredictionLocked,
    blueprintMode: p.blueprintMode(),
    componentCount: p.components().length,
    wireCount: p.wires().length,
    cmosForgeOpened: p.cmosForgeOpened(),
    implLevel: p.implLevel(),
    bossPhase: p.bossPhase(),
    check: p.check,
    cmosInspectSatisfied: p.cmosInspectSatisfied,
    noteFail: p.noteFail,
    stuckThreshold: p.stuckThreshold,
    formatPredMismatch: p.formatPredMismatch,
    selectFailOutputs: p.selectFailOutputs,
    applyFailVector: p.applyFailVector,
    simRunning: p.simRunning(),
    markOnboard: p.markOnboard,
    clearSelection: p.clearSelection,
    setCheck: p.setCheck,
    onPredictFirst: (state) => {
      if (p.stuckThreshold(state)) p.setStuckOpen(true);
      pulseFail(p, "predict", t("status.predictFirstLock", p.locale()), 2000);
      p.openMissionInspector();
    },
    onBossLiving: () => {
      p.enterBossStaticFinale();
      p.setMissionCheck(null);
      p.setStatus(t("status.livingHalfCleared", p.locale()));
      p.bumpCheckEpoch();
    },
    onBossStatic: () => {
      p.setStatus(t("status.staticFinaleSubmit", p.locale()));
      p.openMissionInspector();
    },
    onPass: (passed) => {
      p.clearStuck();
      p.completeMissionFoundry(passed);
    },
    onStructureFail: (result, state) => {
      if (p.stuckThreshold(state)) p.setStuckOpen(true);
      pulseFail(
        p,
        "test",
        missionCheckMessageCopy(result.message, p.locale()) ||
          t("status.labelPinsMatch", p.locale()),
        1800,
      );
    },
    onTruthFail: (result, status, state) => {
      if (p.stuckThreshold(state)) p.setStuckOpen(true);
      pulseFail(p, result.budgetFail ? "budget" : "test", status, 1800);
    },
    setSimRunning: p.setSimRunning,
    runSim: p.runSim,
  });
}
