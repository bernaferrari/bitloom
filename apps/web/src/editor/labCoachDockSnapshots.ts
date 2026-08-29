import { createMemo } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import {
  snapAdd,
  snapAlu,
  snapBits,
  snapCache,
  snapCla,
  snapCmos,
  snapCnt,
  snapCpi,
  snapDelay,
  snapDp,
  snapEdge,
  snapFp,
  snapFsm,
  snapGray,
  snapHdl,
  snapHs,
  snapJk,
  snapKmap,
  snapMaj,
  snapMem,
  snapMeta,
  snapMicro,
  snapMutex,
  snapMux,
  snapNand,
  snapNpc,
  snapPipe,
  snapPri,
  snapRf,
  snapRing,
  snapRip,
  snapRom,
  snapRun,
  snapRv,
  snapRvDecodeLane,
  snapSeq,
  snapShift,
  snapSrLatch,
  snapSu,
  snapSyn,
  snapTraffic,
  snapVolt,
} from "./labCoachSnaps";
import { isSrJkMission, isTrafficMutexMission } from "./labCoachTabsModel";
import type { LabCoachDockState } from "./labCoachDockState";

export function createLabCoachDockSnapshots(
  s: LabCoachDockState,
  missionId: () => string | null | undefined,
  locale: () => LocaleId,
) {
  const mid = missionId;
  const loc = locale;
  const pipeScenario = s.pipeScenario;
  const pipeForward = s.pipeForward;
  const fsmState = s.fsmState;
  const fsmInput = s.fsmInput;
  const fsmY = s.fsmY;
  const fsmTrace = s.fsmTrace;
  const cacheLines = s.cacheLines;
  const cacheHits = s.cacheHits;
  const cacheMisses = s.cacheMisses;
  const cacheLast = s.cacheLast;
  const bits = s.bits;
  const kmapCells = s.kmapCells;
  const cmosVin = s.cmosVin;
  const rvFunct = s.rvFunct;
  const rvA = s.rvA;
  const rvB = s.rvB;
  const rvBranch = s.rvBranch;
  const hsValid = s.hsValid;
  const hsReady = s.hsReady;
  const hsTransfers = s.hsTransfers;
  const hsStalls = s.hsStalls;
  const hsNote = s.hsNote;
  const grayIndex = s.grayIndex;
  const metaState = s.metaState;
  const majIn = s.majIn;
  const delayA = s.delayA;
  const delayT = s.delayT;
  const voltFamily = s.voltFamily;
  const voltV = s.voltV;
  const claA = s.claA;
  const claB = s.claB;
  const mutexLamps = s.mutexLamps;
  const trafQ1 = s.trafQ1;
  const trafQ0 = s.trafQ0;
  const priIn = s.priIn;
  const srS = s.srS;
  const srR = s.srR;
  const srQ = s.srQ;
  const jkJ = s.jkJ;
  const jkK = s.jkK;
  const jkQ = s.jkQ;
  const romA = s.romA;
  const romB = s.romB;
  const romMem = s.romMem;
  const ringQ = s.ringQ;
  const ringSi = s.ringSi;
  const fpCaseId = s.fpCaseId;
  const cpiScenario = s.cpiScenario;
  const microCase = s.microCase;
  const muxA = s.muxA;
  const muxB = s.muxB;
  const muxS = s.muxS;
  const addA = s.addA;
  const addB = s.addB;
  const addCin = s.addCin;
  const rfWidth = s.rfWidth;
  const rfSel = s.rfSel;
  const rfWe = s.rfWe;
  const rfD = s.rfD;
  const rfSlots = s.rfSlots;
  const rfLast = s.rfLast;
  const aluA = s.aluA;
  const aluB = s.aluB;
  const aluOp = s.aluOp;
  const memWe = s.memWe;
  const memDin = s.memDin;
  const memQ = s.memQ;
  const memLast = s.memLast;
  const shA1 = s.shA1;
  const shA0 = s.shA0;
  const shS = s.shS;
  const npcPc = s.npcPc;
  const npcTgt = s.npcTgt;
  const npcTaken = s.npcTaken;
  const hdlCase = s.hdlCase;
  const ripA = s.ripA;
  const ripB = s.ripB;
  const edgeA = s.edgeA;
  const edgeQ = s.edgeQ;
  const edgeLast = s.edgeLast;
  const cntWidth = s.cntWidth;
  const cntQ = s.cntQ;
  const dpInst = s.dpInst;
  const suPhase = s.suPhase;
  const runDemo = s.runDemo;
  const runMode = s.runMode;
  const runArmed = s.runArmed;
  const synId = s.synId;
  const nandA = s.nandA;
  const nandB = s.nandB;
  const seqQ = s.seqQ;
  const seqD = s.seqD;

  const pipeSnap = createMemo(() => snapPipe(mid(), pipeScenario(), pipeForward(), loc()));
  const fsmSnap = createMemo(() =>
    snapFsm(mid(), fsmState(), fsmInput(), fsmY(), fsmTrace(), loc()),
  );
  const cacheSnap = createMemo(() =>
    snapCache(mid(), cacheLines(), cacheHits(), cacheMisses(), cacheLast(), loc()),
  );
  const bitsSnap = createMemo(() => snapBits(mid(), bits(), loc()));
  const kmapSnap = createMemo(() => snapKmap(mid(), kmapCells(), loc()));
  const cmosSnap = createMemo(() => snapCmos(mid(), cmosVin(), loc()));
  const rvSnap = createMemo(() => snapRv(mid(), rvFunct(), rvA(), rvB(), rvBranch(), loc()));
  const rvDecodeLane = createMemo(() => snapRvDecodeLane(mid(), rvFunct(), rvA(), rvB(), loc()));
  const hsSnap = createMemo(() =>
    snapHs(mid(), hsValid(), hsReady(), hsTransfers(), hsStalls(), hsNote(), loc()),
  );
  const graySnap = createMemo(() => snapGray(mid(), grayIndex(), loc()));
  const metaSnap = createMemo(() => snapMeta(mid(), metaState(), loc()));
  const majSnap = createMemo(() => snapMaj(mid(), majIn(), loc()));
  const delaySnap = createMemo(() => snapDelay(mid(), delayA(), delayT(), loc()));
  const voltSnap = createMemo(() => snapVolt(mid(), voltFamily(), voltV(), loc()));
  const claSnap = createMemo(() => snapCla(mid(), claA(), claB(), loc()));
  const isTrafficMutex = createMemo(() => isTrafficMutexMission(mid()));
  const trafficSnap = createMemo(() => snapTraffic(mid(), trafQ1(), trafQ0(), loc()));
  const mutexSnap = createMemo(() => snapMutex(mid(), mutexLamps(), trafficSnap(), loc()));
  const priSnap = createMemo(() => snapPri(mid(), priIn(), loc()));
  const srIsJk = createMemo(() => isSrJkMission(mid()));
  const srLatchSnap = createMemo(() => snapSrLatch(mid(), srS(), srR(), srQ(), loc()));
  const jkSnap = createMemo(() => snapJk(mid(), jkJ(), jkK(), jkQ(), loc()));
  const srSnap = createMemo(() => srLatchSnap() ?? jkSnap());
  const romSnap = createMemo(() => snapRom(mid(), romA(), romB(), romMem(), loc()));
  const ringSnap = createMemo(() => snapRing(mid(), ringQ(), ringSi(), loc()));
  const fpSnap = createMemo(() => snapFp(mid(), fpCaseId(), loc()));
  const cpiSnap = createMemo(() => snapCpi(mid(), cpiScenario(), loc()));
  const microSnap = createMemo(() => snapMicro(mid(), microCase(), loc()));
  const muxSnap = createMemo(() => snapMux(mid(), muxA(), muxB(), muxS(), loc()));
  const addSnap = createMemo(() => snapAdd(mid(), addA(), addB(), addCin(), loc()));
  const rfSnap = createMemo(() =>
    snapRf(mid(), rfWidth(), rfSel(), rfWe(), rfD(), rfSlots(), rfLast(), loc()),
  );
  const aluSnap = createMemo(() => snapAlu(mid(), aluA(), aluB(), aluOp(), loc()));
  const memSnap = createMemo(() => snapMem(mid(), memWe(), memDin(), memQ(), memLast(), loc()));
  const shiftSnap = createMemo(() => snapShift(mid(), shA1(), shA0(), shS(), loc()));
  const npcSnap = createMemo(() => snapNpc(mid(), npcPc(), npcTgt(), npcTaken(), loc()));
  const hdlSnap = createMemo(() => snapHdl(mid(), hdlCase(), loc()));
  const ripSnap = createMemo(() => snapRip(mid(), ripA(), ripB(), loc()));
  const edgeSnap = createMemo(() => snapEdge(mid(), edgeA(), edgeQ(), edgeLast(), loc()));
  const cntSnap = createMemo(() => snapCnt(mid(), cntWidth(), cntQ(), loc()));
  const dpSnap = createMemo(() => snapDp(mid(), dpInst(), loc()));
  const suSnap = createMemo(() => snapSu(mid(), suPhase(), loc()));
  const runSnap = createMemo(() => snapRun(mid(), runDemo(), runMode(), runArmed(), loc()));
  const synSnap = createMemo(() => snapSyn(mid(), synId(), loc()));
  const nandSnap = createMemo(() => snapNand(mid(), nandA(), nandB(), loc()));
  const seqSnap = createMemo(() => snapSeq(mid(), seqQ(), seqD()));

  return {
    pipeSnap,
    fsmSnap,
    cacheSnap,
    bitsSnap,
    kmapSnap,
    cmosSnap,
    rvSnap,
    rvDecodeLane,
    hsSnap,
    graySnap,
    metaSnap,
    majSnap,
    delaySnap,
    voltSnap,
    claSnap,
    isTrafficMutex,
    trafficSnap,
    mutexSnap,
    priSnap,
    srIsJk,
    srLatchSnap,
    jkSnap,
    srSnap,
    romSnap,
    ringSnap,
    fpSnap,
    cpiSnap,
    microSnap,
    muxSnap,
    addSnap,
    rfSnap,
    aluSnap,
    memSnap,
    shiftSnap,
    npcSnap,
    hdlSnap,
    ripSnap,
    edgeSnap,
    cntSnap,
    dpSnap,
    suSnap,
    runSnap,
    synSnap,
    nandSnap,
    seqSnap,
  };
}

export type LabCoachDockSnapshots = ReturnType<typeof createLabCoachDockSnapshots>;
