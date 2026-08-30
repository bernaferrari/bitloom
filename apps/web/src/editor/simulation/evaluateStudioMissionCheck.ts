import { uiText as t, type LocaleId } from "../../lib/i18n";
import { coachToastCopy } from "../../lib/coachToastCopy";
import { missionCheckMessageCopy } from "../../lib/missionCheckCopy";
import type { Mission, MissionCheck } from "../../lib/missions";
import { isPredictionLocked } from "./missionFeedbackApply";
import type { StuckState } from "../../lib/steamBridge";

export type StudioMissionCheckPorts = Readonly<{
  locale: LocaleId;
  mission: Mission;
  requirePrediction: boolean;
  getPredictionLocked: () => boolean;
  blueprintMode: boolean;
  componentCount: number;
  wireCount: number;
  cmosForgeOpened: boolean;
  implLevel: string;
  bossPhase: "living" | "static";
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
  simRunning: boolean;
  markOnboard: () => void;
  clearSelection: () => void;
  setCheck: (result: MissionCheck) => void;
  onPredictFirst: (state: StuckState) => void;
  onBossLiving: () => void;
  onBossStatic: () => void;
  onPass: (mission: Mission) => void;
  onStructureFail: (result: MissionCheck, state: StuckState) => void;
  onTruthFail: (result: MissionCheck, status: string, state: StuckState) => void;
  setSimRunning: (running: boolean) => void;
  runSim: () => void;
}>;

export function evaluateStudioMissionCheck(p: StudioMissionCheckPorts): MissionCheck | undefined {
  p.markOnboard();
  const predIsLocked = isPredictionLocked(p.getPredictionLocked);
  const mission = p.mission;
  if (
    p.requirePrediction &&
    !predIsLocked &&
    !p.blueprintMode &&
    mission.scaffold !== "blueprint" &&
    mission.kind !== "static_cert"
  ) {
    const state = p.noteFail("predict-first");
    p.onPredictFirst(state);
    return {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows: [],
      passed: 0,
      total: mission.rows.length,
      message: coachToastCopy(
        "Prediction required before testing — MIT-style commit then verify",
        p.locale,
      ),
    };
  }
  p.clearSelection();
  let result = p.check(mission);
  if (
    mission.id === "sf.cmos-inv" &&
    !p.cmosInspectSatisfied({
      structureOk: result.ok,
      forgeOpened: p.cmosForgeOpened,
      implLevel: p.implLevel,
    })
  ) {
    result = {
      ok: false,
      missingInputs: [],
      missingOutputs: [],
      rows: [],
      passed: 0,
      total: mission.rows.length,
      message: coachToastCopy(
        "Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)",
        p.locale,
      ),
    };
  }
  p.setCheck(result);
  if (result.ok) {
    if (mission.id === "sf.gate1-boss") {
      if (p.bossPhase === "living") p.onBossLiving();
      else p.onBossStatic();
      return result;
    }
    p.onPass(mission);
  } else if (result.missingInputs.length || result.missingOutputs.length) {
    const state = p.noteFail(`${p.componentCount}:${p.wireCount}:${result.message ?? ""}`);
    p.onStructureFail(result, state);
  } else {
    const state = p.noteFail(
      `${p.componentCount}:${p.wireCount}:${result.passed}/${result.total}:${result.message ?? ""}`,
    );
    let failStatus = result.budgetFail
      ? missionCheckMessageCopy(result.message, p.locale) || t("status.overBudget", p.locale)
      : missionCheckMessageCopy(result.message, p.locale) ||
        t("coach.genericFail", p.locale) ||
        t("status.truthBridgeCollapse", p.locale)
          .replace("{passed}", String(result.passed))
          .replace("{total}", String(result.total));
    if (!result.budgetFail) {
      const predTip = p.formatPredMismatch(result);
      if (predTip) failStatus = `${predTip} · ${failStatus}`;
    }
    p.onTruthFail(result, failStatus, state);
    if (!result.budgetFail && result.failIn && Object.keys(result.failIn).length > 0) {
      p.applyFailVector(result.failIn);
      const lit = p.selectFailOutputs(result.failOutputs);
      if (!p.simRunning) p.setSimRunning(true);
      if (lit) {
        /* caller appends lamp status */
      }
    }
  }
  p.runSim();
  return result;
}
