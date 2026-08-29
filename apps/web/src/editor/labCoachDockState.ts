import { createSignal } from "solid-js";
import { valueToBits } from "../lib/bitsCoach";
import { emptyCacheLines, type CacheLine } from "../lib/cacheCoach";
import type { VinNorm } from "../lib/cmosCoach";
import type { CoreDemoId } from "../lib/coreRunCoach";
import type { CpiScenarioId } from "../lib/cpiCoach";
import type { DpInstId } from "../lib/datapathCoach";
import type { FpCaseId } from "../lib/fpCoach";
import type { HdlCaseId } from "../lib/hdlCoach";
import { emptyKMap, type KMapCells } from "../lib/kmapCoach";
import type { LabCoachDomain, LabCoachTabId } from "../lib/labCoachPolicy";
import type { MajInputs } from "../lib/majorityCoach";
import { initialMetaState, type MetaState } from "../lib/metaCoach";
import type { MicroCaseId } from "../lib/microCoach";
import type { MutexLamps } from "../lib/mutexCoach";
import type { PathSynthId } from "../lib/pathSynthCoach";
import type { PipeScenarioId } from "../lib/pipeCoach";
import type { PriInputs } from "../lib/priEncCoach";
import type { RegfileWidth } from "../lib/regfileCoach";
import { defaultXorRom } from "../lib/romCoach";
import type { RvFunct } from "../lib/rvCoach";
import type { RunMode } from "../lib/rv32iMini";
import type { ShPhase } from "../lib/setupHoldCoach";
import type { AluOp } from "../lib/aluCoach";
import type { SrLevel } from "../lib/srCoach";
import type { FamilyId } from "../lib/voltageCoach";

export function createLabCoachDockState() {
  const [labCoachTab, setLabCoachTab] = createSignal<LabCoachTabId>("seq");
  const [labCoachExpanded, setLabCoachExpanded] = createSignal(false);
  const [labCoachDomainFilter, setLabCoachDomainFilter] = createSignal<LabCoachDomain | null>(null);

  const [pipeScenario, setPipeScenario] = createSignal<PipeScenarioId>("load_use");
  const [pipeForward, setPipeForward] = createSignal(true);
  const [fsmState, setFsmState] = createSignal("S0");
  const [fsmInput, setFsmInput] = createSignal<"0" | "1">("0");
  const [fsmY, setFsmY] = createSignal("0");
  const [fsmTrace, setFsmTrace] = createSignal<string[]>([]);
  const [cacheLines, setCacheLines] = createSignal<CacheLine[]>(emptyCacheLines());
  const [cacheStream, setCacheStream] = createSignal(0);
  const [cacheHits, setCacheHits] = createSignal(0);
  const [cacheMisses, setCacheMisses] = createSignal(0);
  const [cacheLast, setCacheLast] = createSignal<
    { addr: number; hit: boolean; index: number; tag: number } | undefined
  >(undefined);
  const [bits, setBits] = createSignal<number[]>(valueToBits(0, 4));
  const [kmapCells, setKmapCells] = createSignal<KMapCells>(emptyKMap());
  const [cmosVin, setCmosVin] = createSignal<VinNorm>(0.5);
  const [rvFunct, setRvFunct] = createSignal<RvFunct>(0);
  const [rvBranch, setRvBranch] = createSignal(false);
  const [rvA, setRvA] = createSignal(3);
  const [rvB, setRvB] = createSignal(1);
  const [hsValid, setHsValid] = createSignal(false);
  const [hsReady, setHsReady] = createSignal(true);
  const [hsTransfers, setHsTransfers] = createSignal(0);
  const [hsStalls, setHsStalls] = createSignal(0);
  const [hsNote, setHsNote] = createSignal("");
  const [grayIndex, setGrayIndex] = createSignal(0);
  const [metaState, setMetaState] = createSignal<MetaState>(initialMetaState());
  const [majIn, setMajIn] = createSignal<MajInputs>({ a: 0, b: 0, c: 0 });
  const [delayT, setDelayT] = createSignal(-1);
  const [delayA, setDelayA] = createSignal(0 as 0 | 1);
  const [voltFamily, setVoltFamily] = createSignal<FamilyId>("cmos5");
  const [voltV, setVoltV] = createSignal(2.5);
  const [claA, setClaA] = createSignal([1, 0, 1, 0]);
  const [claB, setClaB] = createSignal([1, 1, 0, 0]);
  const [mutexLamps, setMutexLamps] = createSignal<MutexLamps>({ g: 1, y: 0, r: 0 });
  const [trafQ1, setTrafQ1] = createSignal<0 | 1>(0);
  const [trafQ0, setTrafQ0] = createSignal<0 | 1>(0);
  const [priIn, setPriIn] = createSignal<PriInputs>({ a: 0, b: 0 });
  const [srS, setSrS] = createSignal(0 as 0 | 1);
  const [srR, setSrR] = createSignal(0 as 0 | 1);
  const [srQ, setSrQ] = createSignal(0 as SrLevel);
  const [jkJ, setJkJ] = createSignal(0 as 0 | 1);
  const [jkK, setJkK] = createSignal(0 as 0 | 1);
  const [jkQ, setJkQ] = createSignal(0 as 0 | 1);
  const [romMem, setRomMem] = createSignal(defaultXorRom());
  const [romA, setRomA] = createSignal(0 as 0 | 1);
  const [romB, setRomB] = createSignal(0 as 0 | 1);
  const [ringQ, setRingQ] = createSignal<(0 | 1)[]>([1, 0, 0]);
  const [ringSi, setRingSi] = createSignal(0 as 0 | 1);
  const [fpCaseId, setFpCaseId] = createSignal<FpCaseId>("neg_vs_pos");
  const [cpiScenario, setCpiScenario] = createSignal<CpiScenarioId>("load_use");
  const [microCase, setMicroCase] = createSignal<MicroCaseId>("load_rm");
  const [muxA, setMuxA] = createSignal<0 | 1>(0);
  const [muxB, setMuxB] = createSignal<0 | 1>(1);
  const [muxS, setMuxS] = createSignal<0 | 1>(0);
  const [addA, setAddA] = createSignal<0 | 1>(1);
  const [addB, setAddB] = createSignal<0 | 1>(1);
  const [addCin, setAddCin] = createSignal<0 | 1>(0);
  const [rfSel, setRfSel] = createSignal(0);
  const [rfWe, setRfWe] = createSignal<0 | 1>(0);
  const [rfD, setRfD] = createSignal<0 | 1>(1);
  const [rfSlots, setRfSlots] = createSignal<(0 | 1)[]>([0, 0]);
  const [rfWidth, setRfWidth] = createSignal<RegfileWidth>(2);
  const [rfLast, setRfLast] = createSignal("idle");
  const [aluA, setAluA] = createSignal<0 | 1>(1);
  const [aluB, setAluB] = createSignal<0 | 1>(1);
  const [aluOp, setAluOp] = createSignal<AluOp>(0);
  const [memWe, setMemWe] = createSignal<0 | 1>(0);
  const [memDin, setMemDin] = createSignal<0 | 1>(1);
  const [memQ, setMemQ] = createSignal<0 | 1>(0);
  const [memLast, setMemLast] = createSignal("idle");
  const [shA1, setShA1] = createSignal<0 | 1>(1);
  const [shA0, setShA0] = createSignal<0 | 1>(0);
  const [shS, setShS] = createSignal<0 | 1>(0);
  const [npcPc, setNpcPc] = createSignal(0x100);
  const [npcTgt, setNpcTgt] = createSignal(0x140);
  const [npcTaken, setNpcTaken] = createSignal(false);
  const [hdlCase, setHdlCase] = createSignal<HdlCaseId>("and2");
  const [ripA, setRipA] = createSignal(0xa);
  const [ripB, setRipB] = createSignal(0x6);
  const [edgeA, setEdgeA] = createSignal<0 | 1>(0);
  const [edgeQ, setEdgeQ] = createSignal<0 | 1>(0);
  const [edgeLast, setEdgeLast] = createSignal("idle");
  const [cntQ, setCntQ] = createSignal(0);
  const [cntWidth, setCntWidth] = createSignal<2 | 4>(2);
  const [dpInst, setDpInst] = createSignal<DpInstId>("add");
  const [suPhase, setSuPhase] = createSignal<ShPhase>("idle");
  const [runDemo, setRunDemo] = createSignal<CoreDemoId>("sum3");
  const [runMode, setRunMode] = createSignal<RunMode>("single");
  const [runArmed, setRunArmed] = createSignal(false);
  const [synId, setSynId] = createSignal<PathSynthId>("alu_select");
  const [synReveal, setSynReveal] = createSignal(false);
  const [nandA, setNandA] = createSignal<0 | 1>(1);
  const [nandB, setNandB] = createSignal<0 | 1>(1);
  const [seqQ, setSeqQ] = createSignal(0 as 0 | 1);
  const [seqD, setSeqD] = createSignal(0 as 0 | 1);

  return {
    labCoachTab,
    setLabCoachTab,
    labCoachExpanded,
    setLabCoachExpanded,
    labCoachDomainFilter,
    setLabCoachDomainFilter,
    pipeScenario,
    setPipeScenario,
    pipeForward,
    setPipeForward,
    fsmState,
    setFsmState,
    fsmInput,
    setFsmInput,
    fsmY,
    setFsmY,
    fsmTrace,
    setFsmTrace,
    cacheLines,
    setCacheLines,
    cacheStream,
    setCacheStream,
    cacheHits,
    setCacheHits,
    cacheMisses,
    setCacheMisses,
    cacheLast,
    setCacheLast,
    bits,
    setBits,
    kmapCells,
    setKmapCells,
    cmosVin,
    setCmosVin,
    rvFunct,
    setRvFunct,
    rvBranch,
    setRvBranch,
    rvA,
    setRvA,
    rvB,
    setRvB,
    hsValid,
    setHsValid,
    hsReady,
    setHsReady,
    hsTransfers,
    setHsTransfers,
    hsStalls,
    setHsStalls,
    hsNote,
    setHsNote,
    grayIndex,
    setGrayIndex,
    metaState,
    setMetaState,
    majIn,
    setMajIn,
    delayT,
    setDelayT,
    delayA,
    setDelayA,
    voltFamily,
    setVoltFamily,
    voltV,
    setVoltV,
    claA,
    setClaA,
    claB,
    setClaB,
    mutexLamps,
    setMutexLamps,
    trafQ1,
    setTrafQ1,
    trafQ0,
    setTrafQ0,
    priIn,
    setPriIn,
    srS,
    setSrS,
    srR,
    setSrR,
    srQ,
    setSrQ,
    jkJ,
    setJkJ,
    jkK,
    setJkK,
    jkQ,
    setJkQ,
    romMem,
    setRomMem,
    romA,
    setRomA,
    romB,
    setRomB,
    ringQ,
    setRingQ,
    ringSi,
    setRingSi,
    fpCaseId,
    setFpCaseId,
    cpiScenario,
    setCpiScenario,
    microCase,
    setMicroCase,
    muxA,
    setMuxA,
    muxB,
    setMuxB,
    muxS,
    setMuxS,
    addA,
    setAddA,
    addB,
    setAddB,
    addCin,
    setAddCin,
    rfSel,
    setRfSel,
    rfWe,
    setRfWe,
    rfD,
    setRfD,
    rfSlots,
    setRfSlots,
    rfWidth,
    setRfWidth,
    rfLast,
    setRfLast,
    aluA,
    setAluA,
    aluB,
    setAluB,
    aluOp,
    setAluOp,
    memWe,
    setMemWe,
    memDin,
    setMemDin,
    memQ,
    setMemQ,
    memLast,
    setMemLast,
    shA1,
    setShA1,
    shA0,
    setShA0,
    shS,
    setShS,
    npcPc,
    setNpcPc,
    npcTgt,
    setNpcTgt,
    npcTaken,
    setNpcTaken,
    hdlCase,
    setHdlCase,
    ripA,
    setRipA,
    ripB,
    setRipB,
    edgeA,
    setEdgeA,
    edgeQ,
    setEdgeQ,
    edgeLast,
    setEdgeLast,
    cntQ,
    setCntQ,
    cntWidth,
    setCntWidth,
    dpInst,
    setDpInst,
    suPhase,
    setSuPhase,
    runDemo,
    setRunDemo,
    runMode,
    setRunMode,
    runArmed,
    setRunArmed,
    synId,
    setSynId,
    synReveal,
    setSynReveal,
    nandA,
    setNandA,
    nandB,
    setNandB,
    seqQ,
    setSeqQ,
    seqD,
    setSeqD,
  };
}

export type LabCoachDockState = ReturnType<typeof createLabCoachDockState>;
