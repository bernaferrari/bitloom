import { buildAddSnap, addModeForMission, isAddCoachMission } from "../lib/addCoach";
import { buildAluSnap, isAluCoachMission, type AluOp } from "../lib/aluCoach";
import { buildBitsSnap, isBitsCoachMission } from "../lib/bitsCoach";
import { buildBranchPcSnap, isBranchPcCoachMission } from "../lib/branchPcCoach";
import { buildCacheSnap, isCacheCoachMission, type CacheLine } from "../lib/cacheCoach";
import { buildClaSnap, isClaCoachMission } from "../lib/claCoach";
import { buildCmosSnap, isCmosCoachMission, type VinNorm } from "../lib/cmosCoach";
import { buildCoreRunSnap, isCoreRunCoachMission, type CoreDemoId } from "../lib/coreRunCoach";
import { buildCounterSnap, isCounterCoachMission } from "../lib/counterCoach";
import { buildCpiSnap, isCpiCoachMission, type CpiScenarioId } from "../lib/cpiCoach";
import { buildDatapathSnap, isDatapathCoachMission, type DpInstId } from "../lib/datapathCoach";
import { buildDelaySnap, isDelayCoachMission } from "../lib/delayCoach";
import { buildEdgeSnap, isEdgeCoachMission } from "../lib/edgeCoach";
import { buildFpSnap, isFpCoachMission, type FpCaseId } from "../lib/fpCoach";
import { buildFsmSnap, isFsmCoachMission, machineForMission } from "../lib/fsmCoach";
import { buildGraySnap, isGrayCoachMission } from "../lib/grayCoach";
import { buildHsSnap, isHandshakeCoachMission } from "../lib/handshakeCoach";
import { buildHdlSnap, isHdlCoachMission, type HdlCaseId } from "../lib/hdlCoach";
import type { LocaleId } from "../lib/i18n";
import { buildKMapSnap, isKMapCoachMission, type KMapCells } from "../lib/kmapCoach";
import { buildMajSnap, isMajorityCoachMission, type MajInputs } from "../lib/majorityCoach";
import { buildMembitSnap, isMembitCoachMission } from "../lib/membitCoach";
import { buildMetaSnap, isMetaCoachMission, type MetaState } from "../lib/metaCoach";
import { buildMicroSnap, isMicroCoachMission, type MicroCaseId } from "../lib/microCoach";
import {
  buildMutexSnap,
  buildTrafficPhaseSnap,
  isMutexCoachMission,
  type MutexLamps,
  type MutexSnap,
  type TrafficPhaseSnap,
} from "../lib/mutexCoach";
import { buildMuxSnap, isMuxCoachMission } from "../lib/muxCoach";
import { buildNandSnap, isNandCoachMission } from "../lib/nandCoach";
import {
  buildPathSynthSnap,
  isPathSynthCoachMission,
  type PathSynthId,
} from "../lib/pathSynthCoach";
import { buildPipeSnapshot, isPipeCoachMission, type PipeScenarioId } from "../lib/pipeCoach";
import { buildPriSnap, isPriEncCoachMission, type PriInputs } from "../lib/priEncCoach";
import { buildRegfileSnap, isRegfileCoachMission, type RegfileWidth } from "../lib/regfileCoach";
import { buildRingSnap, isRingCoachMission, ringModeForMission } from "../lib/ringCoach";
import { buildRippleSnap, isRippleCoachMission } from "../lib/rippleCoach";
import { buildRomSnap, isRomCoachMission } from "../lib/romCoach";
import { buildRvDecodeLaneSnap, buildRvSnap, isRvCoachMission, type RvFunct } from "../lib/rvCoach";
import type { RunMode } from "../lib/rv32iMini";
import { buildSetupHoldSnap, isSetupHoldCoachMission, type ShPhase } from "../lib/setupHoldCoach";
import { buildShiftSnap, isShiftCoachMission } from "../lib/shiftCoach";
import { buildJkSnap, buildSrSnap, isSrCoachMission, type SrLevel } from "../lib/srCoach";
import { buildVoltageSnap, isVoltageCoachMission, type FamilyId } from "../lib/voltageCoach";
import {
  isRvDecodeLaneMission,
  isSrJkMission,
  isTrafficMutexMission,
  labCoachSeqSnap,
} from "./labCoachTabsModel";

export function snapPipe(
  missionId: string | null | undefined,
  scenario: PipeScenarioId,
  forward: boolean,
  locale: LocaleId,
) {
  return isPipeCoachMission(missionId) ? buildPipeSnapshot(scenario, forward, locale) : null;
}

export function snapFsm(
  missionId: string | null | undefined,
  stateId: string,
  input: "0" | "1",
  lastY: string,
  trace: string[],
  locale: LocaleId,
) {
  if (!isFsmCoachMission(missionId)) return null;
  const machine = machineForMission(missionId);
  if (!machine) return null;
  return buildFsmSnap({ machine, stateId, input, lastY, trace, locale });
}

export function snapCache(
  missionId: string | null | undefined,
  lines: CacheLine[],
  hits: number,
  misses: number,
  last: { addr: number; hit: boolean; index: number; tag: number } | undefined,
  locale: LocaleId,
) {
  return isCacheCoachMission(missionId)
    ? buildCacheSnap({ lines, hits, misses, ...(last ? { last } : {}), locale })
    : null;
}

export function snapBits(missionId: string | null | undefined, bits: number[], locale: LocaleId) {
  return isBitsCoachMission(missionId) ? buildBitsSnap(bits, locale) : null;
}

export function snapKmap(missionId: string | null | undefined, cells: KMapCells, locale: LocaleId) {
  return isKMapCoachMission(missionId) ? buildKMapSnap(cells, locale) : null;
}

export function snapCmos(missionId: string | null | undefined, vin: VinNorm, locale: LocaleId) {
  return isCmosCoachMission(missionId) ? buildCmosSnap(vin, locale) : null;
}

export function snapRv(
  missionId: string | null | undefined,
  funct: RvFunct,
  a: number,
  b: number,
  branch: boolean,
  locale: LocaleId,
) {
  return isRvCoachMission(missionId)
    ? buildRvSnap({ funct, a, b, pc: 0, target: 16, branch, locale })
    : null;
}

export function snapRvDecodeLane(
  missionId: string | null | undefined,
  funct: RvFunct,
  a: number,
  b: number,
  locale: LocaleId,
) {
  if (!isRvCoachMission(missionId) || !isRvDecodeLaneMission(missionId)) return null;
  return buildRvDecodeLaneSnap({ s: (funct & 1) as 0 | 1, a, b, locale });
}

export function snapHs(
  missionId: string | null | undefined,
  valid: boolean,
  ready: boolean,
  transfers: number,
  stallBeats: number,
  lastNote: string,
  locale: LocaleId,
) {
  return isHandshakeCoachMission(missionId)
    ? buildHsSnap({ valid, ready, transfers, stallBeats, lastNote, locale })
    : null;
}

export function snapGray(missionId: string | null | undefined, index: number, locale: LocaleId) {
  return isGrayCoachMission(missionId) ? buildGraySnap({ width: 2, index, locale }) : null;
}

export function snapMeta(missionId: string | null | undefined, s: MetaState, locale: LocaleId) {
  if (!isMetaCoachMission(missionId)) return null;
  return buildMetaSnap({
    phase: s.phase,
    asyncIn: s.asyncIn,
    ff1: s.ff1,
    ff2: s.ff2,
    beats: s.beats,
    metaEvents: s.metaEvents,
    locale,
  });
}

export function snapMaj(missionId: string | null | undefined, inputs: MajInputs, locale: LocaleId) {
  return isMajorityCoachMission(missionId) ? buildMajSnap(inputs, locale) : null;
}

export function snapDelay(
  missionId: string | null | undefined,
  a: 0 | 1,
  t: number,
  locale: LocaleId,
) {
  return isDelayCoachMission(missionId) ? buildDelaySnap({ a, t, locale }) : null;
}

export function snapVolt(
  missionId: string | null | undefined,
  family: FamilyId,
  v: number,
  locale: LocaleId,
) {
  return isVoltageCoachMission(missionId) ? buildVoltageSnap({ family, v, locale }) : null;
}

export function snapCla(
  missionId: string | null | undefined,
  aBits: number[],
  bBits: number[],
  locale: LocaleId,
) {
  return isClaCoachMission(missionId) ? buildClaSnap({ aBits, bBits, locale }) : null;
}

export function snapTraffic(
  missionId: string | null | undefined,
  q1: 0 | 1,
  q0: 0 | 1,
  locale: LocaleId,
): TrafficPhaseSnap | null {
  if (!isMutexCoachMission(missionId) || !isTrafficMutexMission(missionId)) return null;
  return buildTrafficPhaseSnap(q1, q0, locale);
}

export function snapMutex(
  missionId: string | null | undefined,
  lamps: MutexLamps,
  traffic: TrafficPhaseSnap | null,
  locale: LocaleId,
): MutexSnap | TrafficPhaseSnap | null {
  if (!isMutexCoachMission(missionId)) return null;
  if (isTrafficMutexMission(missionId)) return traffic;
  return buildMutexSnap(lamps, locale);
}

export function snapPri(missionId: string | null | undefined, inputs: PriInputs, locale: LocaleId) {
  return isPriEncCoachMission(missionId) ? buildPriSnap(inputs, locale) : null;
}

export function snapSrLatch(
  missionId: string | null | undefined,
  s: 0 | 1,
  r: 0 | 1,
  q: SrLevel,
  locale: LocaleId,
) {
  if (!isSrCoachMission(missionId) || isSrJkMission(missionId)) return null;
  return buildSrSnap({ s, r, q, locale });
}

export function snapJk(
  missionId: string | null | undefined,
  j: 0 | 1,
  k: 0 | 1,
  q: 0 | 1,
  locale: LocaleId,
) {
  if (!isSrCoachMission(missionId) || !isSrJkMission(missionId)) return null;
  return buildJkSnap({ j, k, q, locale });
}

export function snapRom(
  missionId: string | null | undefined,
  a: 0 | 1,
  b: 0 | 1,
  mem: (0 | 1)[],
  locale: LocaleId,
) {
  return isRomCoachMission(missionId) ? buildRomSnap({ a, b, mem, locale }) : null;
}

export function snapRing(
  missionId: string | null | undefined,
  q: (0 | 1)[],
  si: 0 | 1,
  locale: LocaleId,
) {
  if (!isRingCoachMission(missionId)) return null;
  return buildRingSnap({ mode: ringModeForMission(missionId ?? ""), q, si, locale });
}

export function snapFp(missionId: string | null | undefined, caseId: FpCaseId, locale: LocaleId) {
  return isFpCoachMission(missionId) ? buildFpSnap(caseId, locale) : null;
}

export function snapCpi(
  missionId: string | null | undefined,
  scenario: CpiScenarioId,
  locale: LocaleId,
) {
  return isCpiCoachMission(missionId) ? buildCpiSnap(scenario, locale) : null;
}

export function snapMicro(
  missionId: string | null | undefined,
  caseId: MicroCaseId,
  locale: LocaleId,
) {
  return isMicroCoachMission(missionId) ? buildMicroSnap(caseId, locale) : null;
}

export function snapMux(
  missionId: string | null | undefined,
  a: 0 | 1,
  b: 0 | 1,
  s: 0 | 1,
  locale: LocaleId,
) {
  return isMuxCoachMission(missionId) ? buildMuxSnap(a, b, s, locale) : null;
}

export function snapAdd(
  missionId: string | null | undefined,
  a: 0 | 1,
  b: 0 | 1,
  cin: 0 | 1,
  locale: LocaleId,
) {
  if (!isAddCoachMission(missionId)) return null;
  return buildAddSnap({ mode: addModeForMission(missionId ?? null), a, b, cin, locale });
}

export function snapRf(
  missionId: string | null | undefined,
  width: RegfileWidth,
  sel: number,
  we: 0 | 1,
  d: 0 | 1,
  slots: (0 | 1)[],
  lastOp: string,
  locale: LocaleId,
) {
  if (!isRegfileCoachMission(missionId)) return null;
  return buildRegfileSnap({ width, sel, we, d, slots, lastOp, locale });
}

export function snapAlu(
  missionId: string | null | undefined,
  a: 0 | 1,
  b: 0 | 1,
  op: AluOp,
  locale: LocaleId,
) {
  return isAluCoachMission(missionId) ? buildAluSnap(a, b, op, locale) : null;
}

export function snapMem(
  missionId: string | null | undefined,
  we: 0 | 1,
  din: 0 | 1,
  q: 0 | 1,
  lastOp: string,
  locale: LocaleId,
) {
  return isMembitCoachMission(missionId) ? buildMembitSnap({ we, din, q, lastOp, locale }) : null;
}

export function snapShift(
  missionId: string | null | undefined,
  a1: 0 | 1,
  a0: 0 | 1,
  s: 0 | 1,
  locale: LocaleId,
) {
  return isShiftCoachMission(missionId) ? buildShiftSnap(a1, a0, s, locale) : null;
}

export function snapNpc(
  missionId: string | null | undefined,
  pc: number,
  tgt: number,
  taken: boolean,
  locale: LocaleId,
) {
  return isBranchPcCoachMission(missionId) ? buildBranchPcSnap({ pc, tgt, taken, locale }) : null;
}

export function snapHdl(missionId: string | null | undefined, caseId: HdlCaseId, locale: LocaleId) {
  return isHdlCoachMission(missionId) ? buildHdlSnap(caseId, locale) : null;
}

export function snapRip(
  missionId: string | null | undefined,
  a: number,
  b: number,
  locale: LocaleId,
) {
  return isRippleCoachMission(missionId) ? buildRippleSnap(a, b, locale) : null;
}

export function snapEdge(
  missionId: string | null | undefined,
  a: 0 | 1,
  q: 0 | 1,
  lastOp: string,
  locale: LocaleId,
) {
  return isEdgeCoachMission(missionId) ? buildEdgeSnap({ a, q, lastOp, locale }) : null;
}

export function snapCnt(
  missionId: string | null | undefined,
  width: 2 | 4,
  q: number,
  locale: LocaleId,
) {
  return isCounterCoachMission(missionId) ? buildCounterSnap({ width, q, locale }) : null;
}

export function snapDp(missionId: string | null | undefined, inst: DpInstId, locale: LocaleId) {
  return isDatapathCoachMission(missionId) ? buildDatapathSnap(inst, locale) : null;
}

export function snapSu(missionId: string | null | undefined, phase: ShPhase, locale: LocaleId) {
  return isSetupHoldCoachMission(missionId) ? buildSetupHoldSnap(phase, locale) : null;
}

export function snapRun(
  missionId: string | null | undefined,
  demoId: CoreDemoId,
  mode: RunMode,
  ran: boolean,
  locale: LocaleId,
) {
  return isCoreRunCoachMission(missionId) ? buildCoreRunSnap({ demoId, mode, ran, locale }) : null;
}

export function snapSyn(missionId: string | null | undefined, id: PathSynthId, locale: LocaleId) {
  return isPathSynthCoachMission(missionId) ? buildPathSynthSnap(id, locale) : null;
}

export function snapNand(
  missionId: string | null | undefined,
  a: 0 | 1,
  b: 0 | 1,
  locale: LocaleId,
) {
  return isNandCoachMission(missionId) ? buildNandSnap(a, b, locale) : null;
}

export function snapSeq(missionId: string | null | undefined, q: 0 | 1, d: 0 | 1) {
  return labCoachSeqSnap(missionId, q, d);
}
