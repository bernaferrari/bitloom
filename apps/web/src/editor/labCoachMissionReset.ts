import { isAddCoachMission } from "../lib/addCoach";
import { isAluCoachMission, type AluOp } from "../lib/aluCoach";
import { defaultWidthForMission, isBitsCoachMission, valueToBits } from "../lib/bitsCoach";
import { isBranchPcCoachMission } from "../lib/branchPcCoach";
import { emptyCacheLines, isCacheCoachMission } from "../lib/cacheCoach";
import { isCmosCoachMission, type VinNorm } from "../lib/cmosCoach";
import { isCoreRunCoachMission, type CoreDemoId } from "../lib/coreRunCoach";
import { counterWidthForMission, isCounterCoachMission } from "../lib/counterCoach";
import { isCpiCoachMission, type CpiScenarioId } from "../lib/cpiCoach";
import { isDatapathCoachMission, type DpInstId } from "../lib/datapathCoach";
import { isEdgeCoachMission } from "../lib/edgeCoach";
import { isFpCoachMission, type FpCaseId } from "../lib/fpCoach";
import { initialFsmState, isFsmCoachMission, machineForMission } from "../lib/fsmCoach";
import { isHdlCoachMission, type HdlCaseId } from "../lib/hdlCoach";
import { emptyKMap, isKMapCoachMission } from "../lib/kmapCoach";
import {
  labCoachDomain,
  preferredLabCoachTab,
  type LabCoachDomain,
  type LabCoachTabId,
} from "../lib/labCoachPolicy";
import { isMembitCoachMission } from "../lib/membitCoach";
import { initialMetaState, isMetaCoachMission } from "../lib/metaCoach";
import { isMicroCoachMission, type MicroCaseId } from "../lib/microCoach";
import { isMuxCoachMission } from "../lib/muxCoach";
import { isMutexCoachMission } from "../lib/mutexCoach";
import { isNandCoachMission } from "../lib/nandCoach";
import { isPathSynthCoachMission, type PathSynthId } from "../lib/pathSynthCoach";
import { isPipeCoachMission, preferredPipeScenario, type PipeScenarioId } from "../lib/pipeCoach";
import {
  emptySlots,
  isRegfileCoachMission,
  regfileWidthForMission,
  type RegfileWidth,
} from "../lib/regfileCoach";
import { isRingCoachMission, seedRing } from "../lib/ringCoach";
import { isRippleCoachMission } from "../lib/rippleCoach";
import { defaultXorRom, isRomCoachMission } from "../lib/romCoach";
import { isSetupHoldCoachMission, type ShPhase } from "../lib/setupHoldCoach";
import { isShiftCoachMission } from "../lib/shiftCoach";
import type { RunMode } from "../lib/rv32iMini";

export type LabCoachMissionReset = Readonly<{
  expanded: false;
  tab: LabCoachTabId | null;
  domainFilter: LabCoachDomain | null;
  bits?: number[];
  pipeScenario?: PipeScenarioId;
  fsm?: { state: string; trace: string[]; y: "0" };
  cmosVin?: VinNorm;
  fpCaseId?: FpCaseId;
  cpiScenario?: CpiScenarioId;
  microCase?: MicroCaseId;
  mux?: { a: 0 | 1; b: 0 | 1; s: 0 | 1 };
  add?: { a: 0 | 1; b: 0 | 1; cin: 0 | 1 };
  rf?: { width: RegfileWidth; sel: number; we: 0 | 1; d: 0 | 1; slots: (0 | 1)[]; last: string };
  alu?: { a: 0 | 1; b: 0 | 1; op: AluOp };
  mem?: { we: 0 | 1; din: 0 | 1; q: 0 | 1; last: string };
  shift?: { a1: 0 | 1; a0: 0 | 1; s: 0 | 1 };
  npc?: { pc: number; tgt: number; taken: false };
  hdlCase?: HdlCaseId;
  rip?: { a: number; b: number };
  edge?: { a: 0 | 1; q: 0 | 1; last: string };
  cnt?: { width: 2 | 4; q: number };
  dpInst?: DpInstId;
  suPhase?: ShPhase;
  run?: { demo: CoreDemoId; mode: RunMode; armed: false };
  syn?: { id: PathSynthId; reveal: false };
  nand?: { a: 0 | 1; b: 0 | 1 };
  ringQ?: (0 | 1)[];
  romMem?: (0 | 1)[];
  kmap?: true;
  meta?: true;
  mutex?: { lamps: { g: 1; y: 0; r: 0 }; q1: 0; q0: 0 };
  cache?: true;
}>;

export function labCoachMissionReset(
  missionId: string | null | undefined,
): LabCoachMissionReset | null {
  if (!missionId) return null;
  const pref = preferredLabCoachTab(missionId);
  const patch: {
    -readonly [K in keyof LabCoachMissionReset]: LabCoachMissionReset[K];
  } = {
    expanded: false,
    tab: pref,
    domainFilter: pref ? labCoachDomain(pref) : null,
  };
  if (isBitsCoachMission(missionId)) {
    patch.bits = valueToBits(0, defaultWidthForMission(missionId));
  }
  if (isPipeCoachMission(missionId)) patch.pipeScenario = preferredPipeScenario(missionId);
  if (isFsmCoachMission(missionId)) {
    const m = machineForMission(missionId);
    patch.fsm = { state: m ? initialFsmState(m) : "S0", trace: [], y: "0" };
  }
  if (isCmosCoachMission(missionId)) patch.cmosVin = 0.5;
  if (isFpCoachMission(missionId)) patch.fpCaseId = "neg_vs_pos";
  if (isCpiCoachMission(missionId)) patch.cpiScenario = "load_use";
  if (isMicroCoachMission(missionId)) patch.microCase = "load_rm";
  if (isMuxCoachMission(missionId)) patch.mux = { a: 0, b: 1, s: 0 };
  if (isAddCoachMission(missionId)) patch.add = { a: 1, b: 1, cin: 0 };
  if (isRegfileCoachMission(missionId)) {
    const w = regfileWidthForMission(missionId);
    patch.rf = { width: w, sel: 0, we: 0, d: 1, slots: emptySlots(w), last: "idle" };
  }
  if (isAluCoachMission(missionId)) patch.alu = { a: 1, b: 1, op: 0 };
  if (isMembitCoachMission(missionId)) patch.mem = { we: 0, din: 1, q: 0, last: "idle" };
  if (isShiftCoachMission(missionId)) patch.shift = { a1: 1, a0: 0, s: 0 };
  if (isBranchPcCoachMission(missionId)) patch.npc = { pc: 0x100, tgt: 0x140, taken: false };
  if (isHdlCoachMission(missionId)) patch.hdlCase = "and2";
  if (isRippleCoachMission(missionId)) patch.rip = { a: 0xa, b: 0x6 };
  if (isEdgeCoachMission(missionId)) patch.edge = { a: 0, q: 0, last: "idle" };
  if (isCounterCoachMission(missionId)) {
    patch.cnt = { width: counterWidthForMission(missionId), q: 0 };
  }
  if (isDatapathCoachMission(missionId)) patch.dpInst = "add";
  if (isSetupHoldCoachMission(missionId)) patch.suPhase = "idle";
  if (isCoreRunCoachMission(missionId)) patch.run = { demo: "sum3", mode: "single", armed: false };
  if (isPathSynthCoachMission(missionId)) patch.syn = { id: "alu_select", reveal: false };
  if (isNandCoachMission(missionId)) patch.nand = { a: 1, b: 1 };
  if (isRingCoachMission(missionId)) patch.ringQ = seedRing(3);
  if (isRomCoachMission(missionId)) patch.romMem = defaultXorRom();
  if (isKMapCoachMission(missionId)) patch.kmap = true;
  if (isMetaCoachMission(missionId)) patch.meta = true;
  if (isMutexCoachMission(missionId)) patch.mutex = { lamps: { g: 1, y: 0, r: 0 }, q1: 0, q0: 0 };
  if (isCacheCoachMission(missionId)) patch.cache = true;
  return patch;
}

export function labCoachEmptyCacheLines(): ReturnType<typeof emptyCacheLines> {
  return emptyCacheLines();
}

export function labCoachEmptyKMap(): ReturnType<typeof emptyKMap> {
  return emptyKMap();
}

export function labCoachInitialMetaState(): ReturnType<typeof initialMetaState> {
  return initialMetaState();
}
