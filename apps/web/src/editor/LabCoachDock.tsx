import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { localizeCoachFace } from "../lib/coachFaceCopy";
import { For, Show, createEffect, createMemo, createSignal, type JSX } from "solid-js";
import {
  filterLabCoachTabsByDomain,
  LAB_COACH_DOMAIN_LABEL,
  LAB_COACH_TAB_CAP,
  labCoachDockAllowed,
  labCoachDomain,
  orderLabCoachTabs,
  preferredLabCoachTab,
  type LabCoachDomain,
  type LabCoachTabId,
} from "../lib/labCoachPolicy";
import {
  buildAddSnap,
  isAddCoachMission,
  addModeForMission,
} from "../lib/addCoach";
import {
  buildAluSnap,
  nextAluOp,
  isAluCoachMission,
  type AluOp,
} from "../lib/aluCoach";
import {
  valueToBits,
  toggleBit,
  buildBitsSnap,
  addOneWithWrap,
  isBitsCoachMission,
  defaultWidthForMission,
} from "../lib/bitsCoach";
import {
  buildBranchPcSnap,
  isBranchPcCoachMission,
} from "../lib/branchPcCoach";
import {
  emptyCacheLines,
  accessCache,
  buildCacheSnap,
  isCacheCoachMission,
  nextDemoAddr,
  type CacheLine,
} from "../lib/cacheCoach";
import {
  buildClaSnap,
  toggleClaBit,
  isClaCoachMission,
} from "../lib/claCoach";
import {
  vinSteps,
  buildCmosSnap,
  nextVin,
  isCmosCoachMission,
  type VinNorm,
} from "../lib/cmosCoach";
import {
  buildCoreRunSnap,
  nextCoreDemo,
  isCoreRunCoachMission,
  type CoreDemoId,
} from "../lib/coreRunCoach";
import {
  buildCounterSnap,
  counterWidthForMission,
  isCounterCoachMission,
} from "../lib/counterCoach";
import {
  buildCpiSnap,
  nextCpiScenario,
  isCpiCoachMission,
  type CpiScenarioId,
} from "../lib/cpiCoach";
import {
  buildDatapathSnap,
  nextDpInst,
  isDatapathCoachMission,
  type DpInstId,
} from "../lib/datapathCoach";
import {
  buildDelaySnap,
  stepDelayTime,
  isDelayCoachMission,
} from "../lib/delayCoach";
import {
  edgeY,
  buildEdgeSnap,
  isEdgeCoachMission,
} from "../lib/edgeCoach";
import {
  buildFpSnap,
  nextFpCase,
  isFpCoachMission,
  type FpCaseId,
} from "../lib/fpCoach";
import {
  initialFsmState,
  stepFsm,
  buildFsmSnap,
  machineForMission,
  isFsmCoachMission,
} from "../lib/fsmCoach";
import {
  buildGraySnap,
  isGrayCoachMission,
} from "../lib/grayCoach";
import {
  buildHsSnap,
  stepHandshake,
  isHandshakeCoachMission,
} from "../lib/handshakeCoach";
import {
  buildHdlSnap,
  nextHdlCase,
  isHdlCoachMission,
  type HdlCaseId,
} from "../lib/hdlCoach";
import {
  emptyKMap,
  toggleKCell,
  buildKMapSnap,
  paintAorB,
  isKMapCoachMission,
  KMAP_LABELS,
  type KMapCells,
} from "../lib/kmapCoach";
import {
  buildMajSnap,
  toggleMajInput,
  isMajorityCoachMission,
  type MajInputs,
} from "../lib/majorityCoach";
import {
  membitDNext,
  buildMembitSnap,
  isMembitCoachMission,
} from "../lib/membitCoach";
import {
  buildMetaSnap,
  forceMetaSample,
  initialMetaState,
  isMetaCoachMission,
  metaPhaseLabel,
  stepMetaClock,
  toggleAsync,
  type MetaState,
} from "../lib/metaCoach";
import {
  buildMicroSnap,
  isMicroCoachMission,
  nextMicroCase,
  type MicroCaseId,
} from "../lib/microCoach";
import {
  buildMutexSnap,
  buildTrafficPhaseSnap,
  isMutexCoachMission,
  nextLegalPhase,
  nextTrafficQ,
  toggleLamp,
  type MutexLamps,
  type MutexSnap,
  type TrafficPhaseSnap,
} from "../lib/mutexCoach";
import {
  buildMuxSnap,
  isMuxCoachMission,
} from "../lib/muxCoach";
import {
  buildNandSnap,
  isNandCoachMission,
} from "../lib/nandCoach";
import {
  buildPathSynthSnap,
  isPathSynthCoachMission,
  nextPathSynth,
  type PathSynthId,
} from "../lib/pathSynthCoach";
import {
  buildPipeSnapshot,
  isPipeCoachMission,
  nextPipeScenario,
  type PipeScenarioId,
} from "../lib/pipeCoach";
import {
  buildPriSnap,
  isPriEncCoachMission,
  togglePri,
  type PriInputs,
} from "../lib/priEncCoach";
import {
  buildRegfileSnap,
  emptySlots,
  isRegfileCoachMission,
  regfileWidthForMission,
  writeRegfile,
  type RegfileWidth,
} from "../lib/regfileCoach";
import {
  buildRingSnap,
  isRingCoachMission,
  ringModeForMission,
  rotateRing,
  seedRing,
  shiftIn,
} from "../lib/ringCoach";
import {
  buildRippleSnap,
  isRippleCoachMission,
} from "../lib/rippleCoach";
import {
  addrOf,
  buildRomSnap,
  defaultXorRom,
  isRomCoachMission,
  toggleRomCell,
} from "../lib/romCoach";
import {
  buildRvDecodeLaneSnap,
  buildRvSnap,
  cycleFunct,
  isRvCoachMission,
  type RvFunct,
} from "../lib/rvCoach";
import type { RunMode } from "../lib/rv32iMini";
import {
  buildSetupHoldSnap,
  isSetupHoldCoachMission,
  nextSetupHoldPhase,
  type ShPhase,
} from "../lib/setupHoldCoach";
import {
  buildShiftSnap,
  isShiftCoachMission,
} from "../lib/shiftCoach";
import {
  buildJkSnap,
  buildSrSnap,
  isSrCoachMission,
  jkNext,
  stepSr,
  type JkSnap,
  type SrLevel,
  type SrSnap,
} from "../lib/srCoach";
import {
  buildVoltageSnap,
  clsLabel,
  isVoltageCoachMission,
  stepVoltage,
  type FamilyId,
} from "../lib/voltageCoach";

export type LabCoachDockProps = {
  missionId: string | null | undefined;
  completedCount?: number;
  /** Campaign path difficulty — gentle opens coach earlier. */
  pathDifficulty?: "gentle" | "standard" | "hardline" | null;
  onStatus?: (msg: string) => void;
  onApplyBoard?: () => void;
};

type Tab = { id: LabCoachTabId; label: string };

export function LabCoachDock(props: LabCoachDockProps): JSX.Element {
  const localeId = () => configuredLocale() as LocaleId;
  const domainLabel = (dom: string) => {
    const key = `coach.domain.${dom}` as Parameters<typeof t>[0];
    const out = t(key, localeId());
    return out === key ? (LAB_COACH_DOMAIN_LABEL as Record<string, string>)[dom] ?? dom : out;
  };
  const tabLabel = (id: string, fallback: string) => {
    const key = `coach.tab.${id}` as Parameters<typeof t>[0];
    const out = t(key, localeId());
    return out === key ? fallback : out;
  };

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

  const allowed = createMemo(() =>
    labCoachDockAllowed(props.missionId, props.completedCount ?? 0, props.pathDifficulty),
  );

  const pipeSnap = createMemo(() =>
    isPipeCoachMission(props.missionId)
      ? buildPipeSnapshot(pipeScenario(), pipeForward(), localeId())
      : null,
  );
  const fsmSnap = createMemo(() => {
    if (!isFsmCoachMission(props.missionId)) return null;
    const machine = machineForMission(props.missionId);
    if (!machine) return null;
    return buildFsmSnap({
      machine,
      stateId: fsmState(),
      input: fsmInput(),
      lastY: fsmY(),
      trace: fsmTrace(),
      locale: localeId(),
    });
  });
  const cacheSnap = createMemo(() =>
    isCacheCoachMission(props.missionId)
      ? buildCacheSnap({
          lines: cacheLines(),
          hits: cacheHits(),
          misses: cacheMisses(),
          ...(cacheLast() ? { last: cacheLast()! } : {}),
          locale: localeId(),
        })
      : null,
  );
  const bitsSnap = createMemo(() =>
    isBitsCoachMission(props.missionId) ? buildBitsSnap(bits(), localeId()) : null,
  );
  const kmapSnap = createMemo(() =>
    isKMapCoachMission(props.missionId) ? buildKMapSnap(kmapCells(), localeId()) : null,
  );
  const cmosSnap = createMemo(() =>
    isCmosCoachMission(props.missionId) ? buildCmosSnap(cmosVin(), localeId()) : null,
  );
  const rvSnap = createMemo(() =>
    isRvCoachMission(props.missionId)
      ? buildRvSnap({
          funct: rvFunct(),
          a: rvA(),
          b: rvB(),
          pc: 0,
          target: 16,
          branch: rvBranch(),
          locale: localeId(),
        })
      : null,
  );
  const rvDecodeLane = createMemo(() => {
    if (!isRvCoachMission(props.missionId)) return null;
    if (!/rv-decode/i.test(props.missionId || "")) return null;
    return buildRvDecodeLaneSnap({
      s: (rvFunct() & 1) as 0 | 1,
      a: rvA(),
      b: rvB(),
      locale: localeId(),
    });
  });
  const hsSnap = createMemo(() =>
    isHandshakeCoachMission(props.missionId)
      ? buildHsSnap({
          valid: hsValid(),
          ready: hsReady(),
          transfers: hsTransfers(),
          stallBeats: hsStalls(),
          lastNote: hsNote(),
          locale: localeId(),
        })
      : null,
  );
  const graySnap = createMemo(() =>
    isGrayCoachMission(props.missionId)
      ? buildGraySnap({ width: 2, index: grayIndex(), locale: localeId() })
      : null,
  );
  const metaSnap = createMemo(() => {
    if (!isMetaCoachMission(props.missionId)) return null;
    const s = metaState();
    return buildMetaSnap({
      phase: s.phase,
      asyncIn: s.asyncIn,
      ff1: s.ff1,
      ff2: s.ff2,
      beats: s.beats,
      metaEvents: s.metaEvents,
      locale: localeId(),
    });
  });
  const majSnap = createMemo(() =>
    isMajorityCoachMission(props.missionId) ? buildMajSnap(majIn(), localeId()) : null,
  );
  const delaySnap = createMemo(() =>
    isDelayCoachMission(props.missionId)
      ? buildDelaySnap({ a: delayA(), t: delayT(), locale: localeId() })
      : null,
  );
  const voltSnap = createMemo(() =>
    isVoltageCoachMission(props.missionId)
      ? buildVoltageSnap({ family: voltFamily(), v: voltV(), locale: localeId() })
      : null,
  );
  const claSnap = createMemo(() =>
    isClaCoachMission(props.missionId)
      ? buildClaSnap({ aBits: claA(), bBits: claB(), locale: localeId() })
      : null,
  );
  const isTrafficMutex = createMemo(() => /traffic/i.test(props.missionId || ""));
  const trafficSnap = createMemo((): TrafficPhaseSnap | null => {
    if (!isMutexCoachMission(props.missionId) || !isTrafficMutex()) return null;
    return buildTrafficPhaseSnap(trafQ1(), trafQ0(), localeId());
  });
  const mutexSnap = createMemo((): MutexSnap | TrafficPhaseSnap | null => {
    if (!isMutexCoachMission(props.missionId)) return null;
    if (isTrafficMutex()) return trafficSnap();
    return buildMutexSnap(mutexLamps(), localeId());
  });
  const priSnap = createMemo(() =>
    isPriEncCoachMission(props.missionId) ? buildPriSnap(priIn(), localeId()) : null,
  );
  const srIsJk = createMemo(() => /jk/i.test(props.missionId || ""));
  const srLatchSnap = createMemo((): SrSnap | null => {
    if (!isSrCoachMission(props.missionId) || srIsJk()) return null;
    return buildSrSnap({ s: srS(), r: srR(), q: srQ(), locale: localeId() });
  });
  const jkSnap = createMemo((): JkSnap | null => {
    if (!isSrCoachMission(props.missionId) || !srIsJk()) return null;
    return buildJkSnap({ j: jkJ(), k: jkK(), q: jkQ(), locale: localeId() });
  });
  /** Union for tab visibility / mission gate */
  const srSnap = createMemo(() => srLatchSnap() ?? jkSnap());
  const romSnap = createMemo(() =>
    isRomCoachMission(props.missionId)
      ? buildRomSnap({ a: romA(), b: romB(), mem: romMem(), locale: localeId() })
      : null,
  );
  const ringSnap = createMemo(() => {
    if (!isRingCoachMission(props.missionId)) return null;
    return buildRingSnap({
      mode: ringModeForMission(props.missionId ?? ""),
      q: ringQ(),
      si: ringSi(),
      locale: localeId(),
    });
  });
  const fpSnap = createMemo(() =>
    isFpCoachMission(props.missionId) ? buildFpSnap(fpCaseId(), localeId()) : null,
  );
  const cpiSnap = createMemo(() =>
    isCpiCoachMission(props.missionId) ? buildCpiSnap(cpiScenario(), localeId()) : null,
  );
  const microSnap = createMemo(() =>
    isMicroCoachMission(props.missionId) ? buildMicroSnap(microCase(), localeId()) : null,
  );
  const muxSnap = createMemo(() =>
    isMuxCoachMission(props.missionId) ? buildMuxSnap(muxA(), muxB(), muxS(), localeId()) : null,
  );
  const addSnap = createMemo(() => {
    if (!isAddCoachMission(props.missionId)) return null;
    return buildAddSnap({
      mode: addModeForMission(props.missionId ?? null),
      a: addA(),
      b: addB(),
      cin: addCin(),
      locale: localeId(),
    });
  });
  const rfSnap = createMemo(() => {
    if (!isRegfileCoachMission(props.missionId)) return null;
    return buildRegfileSnap({
      width: rfWidth(),
      sel: rfSel(),
      we: rfWe(),
      d: rfD(),
      slots: rfSlots(),
      lastOp: rfLast(),
      locale: localeId(),
    });
  });
  const aluSnap = createMemo(() =>
    isAluCoachMission(props.missionId) ? buildAluSnap(aluA(), aluB(), aluOp(), localeId()) : null,
  );
  const memSnap = createMemo(() =>
    isMembitCoachMission(props.missionId)
      ? buildMembitSnap({ we: memWe(), din: memDin(), q: memQ(), lastOp: memLast(), locale: localeId() })
      : null,
  );
  const shiftSnap = createMemo(() =>
    isShiftCoachMission(props.missionId) ? buildShiftSnap(shA1(), shA0(), shS(), localeId()) : null,
  );
  const npcSnap = createMemo(() =>
    isBranchPcCoachMission(props.missionId)
      ? buildBranchPcSnap({ pc: npcPc(), tgt: npcTgt(), taken: npcTaken(), locale: localeId() })
      : null,
  );
  const hdlSnap = createMemo(() =>
    isHdlCoachMission(props.missionId) ? buildHdlSnap(hdlCase(), localeId()) : null,
  );
  const ripSnap = createMemo(() =>
    isRippleCoachMission(props.missionId) ? buildRippleSnap(ripA(), ripB(), localeId()) : null,
  );
  const edgeSnap = createMemo(() =>
    isEdgeCoachMission(props.missionId)
      ? buildEdgeSnap({ a: edgeA(), q: edgeQ(), lastOp: edgeLast(), locale: localeId() })
      : null,
  );
  const cntSnap = createMemo(() =>
    isCounterCoachMission(props.missionId)
      ? buildCounterSnap({ width: cntWidth(), q: cntQ(), locale: localeId() })
      : null,
  );
  const dpSnap = createMemo(() =>
    isDatapathCoachMission(props.missionId) ? buildDatapathSnap(dpInst(), localeId()) : null,
  );
  const suSnap = createMemo(() =>
    isSetupHoldCoachMission(props.missionId) ? buildSetupHoldSnap(suPhase(), localeId()) : null,
  );
  const runSnap = createMemo(() =>
    isCoreRunCoachMission(props.missionId)
      ? buildCoreRunSnap({ demoId: runDemo(), mode: runMode(), ran: runArmed(), locale: localeId() })
      : null,
  );
  const synSnap = createMemo(() =>
    isPathSynthCoachMission(props.missionId) ? buildPathSynthSnap(synId(), localeId()) : null,
  );
  const nandSnap = createMemo(() =>
    isNandCoachMission(props.missionId) ? buildNandSnap(nandA(), nandB(), localeId()) : null,
  );
  const seqSnap = createMemo(() => {
    const id = props.missionId;
    if (!id) return null;
    if (!/seq|setup|hold|reg|edge|toggle|jk|sr|ring|shift|gray|counter|fsm/i.test(id))
      return null;
    return { q: seqQ(), d: seqD() };
  });

  const labCoachTabs = createMemo((): Tab[] => {
    const tabs: Tab[] = [];
    if (seqSnap()) tabs.push({ id: "seq", label: localizeCoachFace("Seq", localeId()) });
    if (pipeSnap()) tabs.push({ id: "pipe", label: t("coach.tab.pipe", localeId()) });
    if (fsmSnap()) tabs.push({ id: "fsm", label: t("coach.tab.fsm", localeId()) });
    if (cacheSnap()) tabs.push({ id: "cache", label: t("coach.tab.cache", localeId()) });
    if (bitsSnap()) tabs.push({ id: "bits", label: t("coach.tab.bits", localeId()) });
    if (kmapSnap()) tabs.push({ id: "kmap", label: t("coach.tab.kmap", localeId()) });
    if (cmosSnap()) tabs.push({ id: "cmos", label: t("coach.tab.cmos", localeId()) });
    if (rvSnap()) tabs.push({ id: "rv", label: t("coach.tab.rv", localeId()) });
    if (hsSnap()) tabs.push({ id: "hs", label: t("coach.tab.handshake", localeId()) });
    if (graySnap()) tabs.push({ id: "gray", label: t("coach.tab.gray", localeId()) });
    if (metaSnap()) tabs.push({ id: "meta", label: t("coach.tab.meta", localeId()) });
    if (majSnap()) tabs.push({ id: "maj", label: localizeCoachFace("Maj", localeId()) });
    if (delaySnap()) tabs.push({ id: "delay", label: t("coach.tab.delay", localeId()) });
    if (voltSnap()) tabs.push({ id: "volt", label: t("coach.tab.volt", localeId()) });
    if (claSnap()) tabs.push({ id: "cla", label: t("coach.tab.cla", localeId()) });
    if (mutexSnap()) tabs.push({ id: "mutex", label: localizeCoachFace("1-hot", localeId()) });
    if (priSnap()) tabs.push({ id: "pri", label: t("coach.tab.priority", localeId()) });
    if (srSnap()) tabs.push({ id: "sr", label: localizeCoachFace("SR/JK", localeId()) });
    if (romSnap()) tabs.push({ id: "rom", label: t("coach.tab.rom", localeId()) });
    if (ringSnap()) tabs.push({ id: "ring", label: t("coach.tab.ring", localeId()) });
    if (fpSnap()) tabs.push({ id: "fp", label: t("coach.tab.fp", localeId()) });
    if (cpiSnap()) tabs.push({ id: "cpi", label: t("coach.tab.cpi", localeId()) });
    if (microSnap()) tabs.push({ id: "isa", label: t("coach.tab.isa", localeId()) });
    if (muxSnap()) tabs.push({ id: "mux", label: t("coach.tab.mux", localeId()) });
    if (addSnap()) tabs.push({ id: "add", label: t("coach.tab.add", localeId()) });
    if (rfSnap()) tabs.push({ id: "rf", label: t("coach.tab.rf", localeId()) });
    if (aluSnap()) tabs.push({ id: "alu", label: t("coach.tab.alu", localeId()) });
    if (memSnap()) tabs.push({ id: "mem", label: t("coach.tab.mem", localeId()) });
    if (shiftSnap()) tabs.push({ id: "shl", label: localizeCoachFace("Shl", localeId()) });
    if (npcSnap()) tabs.push({ id: "npc", label: t("coach.tab.npc", localeId()) });
    if (hdlSnap()) tabs.push({ id: "hdl", label: t("coach.tab.hdl", localeId()) });
    if (ripSnap()) tabs.push({ id: "rip", label: localizeCoachFace("Rip", localeId()) });
    if (edgeSnap()) tabs.push({ id: "edge", label: t("coach.tab.edge", localeId()) });
    if (cntSnap()) tabs.push({ id: "cnt", label: t("coach.tab.counter", localeId()) });
    if (dpSnap()) tabs.push({ id: "dp", label: t("coach.tab.datapath", localeId()) });
    if (suSnap()) tabs.push({ id: "su", label: t("coach.tab.setupHold", localeId()) });
    if (runSnap()) tabs.push({ id: "run", label: localizeCoachFace("Run", localeId()) });
    if (synSnap()) tabs.push({ id: "syn", label: localizeCoachFace("Syn", localeId()) });
    if (nandSnap()) tabs.push({ id: "nand", label: t("coach.tab.nand", localeId()) });
    return tabs;
  });

  const labCoachDomains = createMemo(() => {
    const set = new Set<LabCoachDomain>();
    for (const t of labCoachTabs()) set.add(labCoachDomain(t.id));
    return [...set];
  });

  const labCoachTabsVisible = createMemo(() => {
    const base = labCoachTabs();
    const domain = labCoachExpanded() ? labCoachDomainFilter() : null;
    const scoped = filterLabCoachTabsByDomain(base, domain);
    return orderLabCoachTabs({
      tabs: scoped,
      activeId: labCoachTab(),
      missionId: props.missionId ?? null,
      expanded: labCoachExpanded(),
      cap: LAB_COACH_TAB_CAP,
    });
  });

  createEffect(() => {
    const id = props.missionId;
    if (!id) return;
    // lab-coach-focus-collapse
    setLabCoachExpanded(false);
    const pref = preferredLabCoachTab(id);
    if (pref) {
      setLabCoachTab(pref);
      setLabCoachDomainFilter(labCoachDomain(pref));
    } else {
      setLabCoachDomainFilter(null);
    }
    // contract anchors
    if (pref === "pipe") setLabCoachTab("pipe");
    if (pref === "isa") setLabCoachTab("isa");
    if (pref === "mux") setLabCoachTab("mux");
    if (pref === "add") setLabCoachTab("add");
    if (pref === "rf") setLabCoachTab("rf");
    if (pref === "alu") setLabCoachTab("alu");
    if (pref === "mem") setLabCoachTab("mem");
    if (pref === "shl") setLabCoachTab("shl");
    if (pref === "npc") setLabCoachTab("npc");
    if (pref === "hdl") setLabCoachTab("hdl");
    if (pref === "rip") setLabCoachTab("rip");
    if (pref === "edge") setLabCoachTab("edge");
    if (pref === "cnt") setLabCoachTab("cnt");
    if (pref === "dp") setLabCoachTab("dp");
    if (pref === "su") setLabCoachTab("su");
    if (pref === "run") setLabCoachTab("run");
    if (pref === "syn") setLabCoachTab("syn");
    if (pref === "nand") setLabCoachTab("nand");

    if (isBitsCoachMission(id)) {
      const w = defaultWidthForMission(id);
      setBits(valueToBits(0, w));
    }
    if (isPipeCoachMission(id)) setPipeScenario("load_use");
    if (isFsmCoachMission(id)) {
      const m = machineForMission(id);
      if (m) setFsmState(initialFsmState(m));
      setFsmTrace([]);
      setFsmY("0");
    }
    if (isCmosCoachMission(id)) setCmosVin(0.5);
    if (isFpCoachMission(id)) setFpCaseId("neg_vs_pos");
    if (isCpiCoachMission(id)) setCpiScenario("load_use");
    if (isMicroCoachMission(id)) setMicroCase("load_rm");
    if (isMuxCoachMission(id)) {
      setMuxA(0);
      setMuxB(1);
      setMuxS(0);
    }
    if (isAddCoachMission(id)) {
      setAddA(1);
      setAddB(1);
      setAddCin(0);
    }
    if (isRegfileCoachMission(id)) {
      const w = regfileWidthForMission(id);
      setRfWidth(w);
      setRfSel(0);
      setRfWe(0);
      setRfD(1);
      setRfSlots(emptySlots(w));
      setRfLast("idle");
    }
    if (isAluCoachMission(id)) {
      setAluA(1);
      setAluB(1);
      setAluOp(0);
    }
    if (isMembitCoachMission(id)) {
      setMemWe(0);
      setMemDin(1);
      setMemQ(0);
      setMemLast("idle");
    }
    if (isShiftCoachMission(id)) {
      setShA1(1);
      setShA0(0);
      setShS(0);
    }
    if (isBranchPcCoachMission(id)) {
      setNpcPc(0x100);
      setNpcTgt(0x140);
      setNpcTaken(false);
    }
    if (isHdlCoachMission(id)) setHdlCase("and2");
    if (isRippleCoachMission(id)) {
      setRipA(0xa);
      setRipB(0x6);
    }
    if (isEdgeCoachMission(id)) {
      setEdgeA(0);
      setEdgeQ(0);
      setEdgeLast("idle");
    }
    if (isCounterCoachMission(id)) {
      const w = counterWidthForMission(id);
      setCntWidth(w);
      setCntQ(0);
    }
    if (isDatapathCoachMission(id)) setDpInst("add");
    if (isSetupHoldCoachMission(id)) setSuPhase("idle");
    if (isCoreRunCoachMission(id)) {
      setRunDemo("sum3");
      setRunMode("single");
      setRunArmed(false);
    }
    if (isPathSynthCoachMission(id)) {
      setSynId("alu_select");
      setSynReveal(false);
    }
    if (isNandCoachMission(id)) {
      setNandA(1);
      setNandB(1);
    }
    if (isRingCoachMission(id)) setRingQ(seedRing(3));
    if (isRomCoachMission(id)) setRomMem(defaultXorRom());
    if (isKMapCoachMission(id)) setKmapCells(emptyKMap());
    if (isMetaCoachMission(id)) setMetaState(initialMetaState());
    if (isMutexCoachMission(id)) {
      setMutexLamps({ g: 1, y: 0, r: 0 });
      setTrafQ1(0);
      setTrafQ0(0);
    }
    if (isCacheCoachMission(id)) {
      setCacheLines(emptyCacheLines());
      setCacheHits(0);
      setCacheMisses(0);
      setCacheStream(0);
    }
  });

  const status = (msg: string) => {
    const m = msg ?? "";
    props.onStatus?.(localizeCoachFace(m, localeId()));
  };

  return (
    <Show when={allowed() && labCoachTabs().length > 0}>
      <div
        class="pointer-events-auto absolute bottom-3 left-3 z-30 max-w-[min(22rem,92vw)]"
        data-lab-coach-dock
      >
        <div class="rounded-lg border border-border/60 bg-background/90 p-1.5 shadow-lg backdrop-blur">
          <div class="mb-1 flex items-center justify-between gap-1" data-lab-coach-header>
            <span class="text-[9px] font-650 opacity-90" data-lab-coach-title>
              {t("coach.dockTitle", localeId())}
            </span>
            <span class="text-[8px] opacity-60" data-lab-coach-hint>
              {t("coach.dockHint", localeId())}
            </span>
          </div>
          <p class="mb-1 text-[8px] leading-snug opacity-75" data-lab-coach-tip>
            {t("coach.liveFaceTip", localeId())}
          </p>
          <Show when={labCoachExpanded() && labCoachDomains().length > 1}>
            <div class="mb-1 flex flex-wrap items-center gap-1" data-lab-coach-domains>
              <button
                type="button"
                class={`cs-chip cs-chip--xs ${labCoachDomainFilter() === null ? "cs-chip--on" : ""}`}
                data-lab-coach-domain-all
                onClick={() => setLabCoachDomainFilter(null)}
              >{t("coach.all", localeId())}</button>
              <For each={labCoachDomains()}>
                {(d) => (
                  <button
                    type="button"
                    class={`cs-chip cs-chip--xs ${labCoachDomainFilter() === d ? "cs-chip--on" : ""}`}
                    data-lab-coach-domain={d}
                    onClick={() => {
                      setLabCoachDomainFilter(d);
                      const first = labCoachTabs().find((t) => labCoachDomain(t.id) === d);
                      if (first) setLabCoachTab(first.id);
                    }}
                  >
                    {domainLabel(d)}
                  </button>
                )}
              </For>
            </div>
          </Show>
          <div class="mb-1 flex flex-wrap items-center gap-1" data-lab-coach-tabs>
            <For each={labCoachTabsVisible()}>
              {(tab) => (
                <button
                  type="button"
                  class={`cs-chip cs-chip--xs ${labCoachTab() === tab.id ? "cs-chip--on" : ""}`}
                  data-lab-coach-tab={tab.id}
                  onClick={() => setLabCoachTab(tab.id)}
                >
                  {tabLabel(tab.id, tab.label)}
                </button>
              )}
            </For>
            <Show when={labCoachTabs().length > 1 || labCoachExpanded()}>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-lab-coach-more
                onClick={() => setLabCoachExpanded((e) => !e)}
              >
                {labCoachExpanded()
                  ? t("coach.less", localeId())
                  : labCoachTabs().length - labCoachTabsVisible().length > 0
                    ? t("coach.moreCount", localeId()).replace("{n}", String(labCoachTabs().length - labCoachTabsVisible().length))
                    : t("coach.more", localeId())}
              </button>
            </Show>
          </div>

          
          <Show when={!!props.onApplyBoard && !!props.missionId}>
            <div class="mb-1">
              <button
                type="button"
                class="cs-btn cs-btn--xs w-full"
                data-coach-apply
                onClick={() => props.onApplyBoard?.()}
              >{t("coach.applyLabSeed", localeId())}</button>
            </div>
          </Show>

          <Show when={labCoachTab() === "pipe" && pipeSnap()}>
            <div class="text-[9px] leading-snug" data-pipe-coach data-pipe-stages data-pipe-hazard={pipeSnap()!.hazard}>
              <div class="mb-0.5 font-650">
                {t("coach.sec.pipe", localeId())} · {localizeCoachFace(pipeSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-pipe-cpi>
                  CPI {pipeSnap()!.cpi}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-pipe-stalls>
                  {t("coach.chip.stall", localeId())} {pipeSnap()!.stalls}
                </span>
              </div>
              <div class="mb-1 flex flex-wrap gap-1" data-pipe-stage-row>
                <For each={pipeSnap()!.stages}>
                  {(s) => (
                    <span
                      class={`cs-chip cs-chip--xs ${s.bubble ? "cs-chip--warn" : ""}`}
                      data-pipe-stage={s.name}
                      data-pipe-bubble={s.bubble ? "1" : "0"}
                    >
                      {s.name}:{s.bubble ? "bubble" : s.inst || "·"}
                      {s.forwardFrom ? ` ←${s.forwardFrom}` : ""}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-0.5 opacity-80" data-pipe-blurb>
                {localizeCoachFace(pipeSnap()!.blurb, localeId())}
              </p>
              <p class="mb-0.5 text-[8px] opacity-70" data-pipe-fix>
                {t("coach.fixLabel", localeId())}: {localizeCoachFace(pipeSnap()!.fix, localeId())}
              </p>
              <p class="mb-1 text-[8px] opacity-70" data-pipe-cpi-blurb>
                {localizeCoachFace(pipeSnap()!.cpiBlurb, localeId())}
              </p>
              <label class="mb-1 flex items-center gap-1" data-pipe-forward-label>
                <input
                  type="checkbox"
                  checked={pipeForward()}
                  data-pipe-forward-toggle
                  onChange={(e) => setPipeForward(e.currentTarget.checked)}
                />{t("coach.forwarding", localeId())}</label>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-pipe-next
                onClick={() => {
                  const n = nextPipeScenario(pipeScenario());
                  setPipeScenario(n);
                  status(localizeCoachFace(buildPipeSnapshot(n, pipeForward(), localeId()).title, localeId()));
                }}
              >{t("coach.nextHazard", localeId())}</button>
            </div>
          </Show>

                    
          <Show when={labCoachTab() === "fsm" && fsmSnap()}>
            <div
              class="text-[9px]"
              data-fsm-coach
              data-fsm-nodes
              data-fsm-machine={fsmSnap()!.machine}
            >
              <div class="mb-0.5 font-650">
                {t("coach.sec.fsm", localeId())} · {localizeCoachFace(fsmSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-fsm-y>
                  Y={fsmSnap()!.lastY}
                </span>
                <Show when={fsmSnap()!.machine === "seq10"}>
                  <span class="cs-chip cs-chip--xs ml-1" data-fsm-mealy>{t("coach.mealy", localeId())}</span>
                </Show>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-0.5 font-mono text-[8px]" data-fsm-graph>
                <For each={fsmSnap()!.nodes}>
                  {(n) => (
                    <span
                      class={`cs-chip cs-chip--xs ${n.id === fsmSnap()!.stateId ? "cs-chip--on" : ""}`}
                      data-fsm-node={n.id}
                      data-fsm-active={n.id === fsmSnap()!.stateId ? "1" : "0"}
                    >
                      {n.label}
                      {n.out ? `·${n.out}` : ""}
                    </span>
                  )}
                </For>
              </div>
              <div class="mb-0.5 font-mono text-[8px]" data-fsm-state>
                {t("coach.chip.state", localeId())} {fsmSnap()!.stateId} · {t("coach.chip.in", localeId())} {fsmSnap()!.input}
              </div>
              <p class="mb-0.5 opacity-80" data-fsm-blurb>
                {localizeCoachFace(fsmSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] text-sky-100/90" data-fsm-why>
                {localizeCoachFace(fsmSnap()!.whyState, localeId())}
              </p>
              <Show when={fsmSnap()!.trace.length > 0}>
                <div class="mb-1 font-mono text-[8px] opacity-70" data-fsm-trace>
                  {fsmSnap()!.trace.slice(-4).join(" · ")}
                </div>
              </Show>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-fsm-step
                onClick={() => {
                  const m = machineForMission(props.missionId);
                  if (!m) return;
                  const prev = fsmState();
                  const inp = fsmInput();
                  const r = stepFsm(m, prev, inp, localeId());
                  setFsmState(r.stateId);
                  setFsmY(r.y);
                  setFsmTrace((tr) => [
                    ...tr.slice(-6),
                    `${prev}/A=${inp}→${r.stateId} Y=${r.y}`,
                  ]);
                  status(r.note || t("coach.yEquals", localeId()).replace("{y}", String(r.y)));
                }}
              >{t("coach.step", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-fsm-input
                onClick={() => setFsmInput((v) => (v === "0" ? "1" : "0"))}
              >
                {fsmSnap()!.machine === "toggle" ? "T" : "A"}={fsmInput()}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-fsm-reset
                onClick={() => {
                  const m = machineForMission(props.missionId);
                  if (!m) return;
                  setFsmState(initialFsmState(m));
                  setFsmY("0");
                  setFsmTrace([]);
                  status(localizeCoachFace("FSM reset", localeId()));
                }}
              >{t("coach.reset", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "cache" && cacheSnap()}>
            <div class="text-[9px]" data-cache-coach data-cache-lines>
              <div class="mb-0.5 font-650">{t("coach.cache", localeId())}<span class="cs-chip cs-chip--xs ml-1" data-cache-rate>
                  {t("coach.chip.miss", localeId())} {(cacheSnap()!.missRate * 100).toFixed(0)}%
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-cache-stats>
                <span class="cs-chip cs-chip--xs">{t("coach.chip.hit", localeId())} {cacheSnap()!.hits}</span>
                <span class="cs-chip cs-chip--xs">{t("coach.chip.miss", localeId())} {cacheSnap()!.misses}</span>
                <span class="cs-chip cs-chip--xs" data-cache-amat>
                  AMAT {cacheSnap()!.amat}
                </span>
              </div>
              <Show when={cacheSnap()!.last}>
                <div class="mb-0.5 font-mono text-[8px]" data-cache-last>
                  {t("coach.cache.last", localeId())} {t("coach.cache.addr", localeId())}={cacheSnap()!.last!.addr} {t("coach.cache.idx", localeId())}={cacheSnap()!.last!.index} {t("coach.cache.tag", localeId())}={cacheSnap()!.last!.tag}{" "}
                  <span data-cache-hitmiss>{cacheSnap()!.last!.hit ? localizeCoachFace("HIT", localeId()) : localizeCoachFace("MISS", localeId())}</span>
                </div>
              </Show>
              <div class="mb-1 grid grid-cols-2 gap-0.5 font-mono text-[8px]" data-cache-line-table>
                <For each={cacheSnap()!.lines}>
                  {(ln) => (
                    <span class="cs-chip cs-chip--xs">
                      L{ln.index}:{ln.valid ? `t${ln.tag}` : "inv"}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-1 opacity-80" data-cache-blurb>
                {localizeCoachFace(cacheSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-cache-step
                onClick={() => {
                  const step = nextDemoAddr(cacheStream());
                  setCacheStream(step.nextIndex);
                  const r = accessCache(cacheLines(), step.addr, localeId());
                  setCacheLines(r.lines);
                  setCacheLast({ addr: r.addr, hit: r.hit, index: r.index, tag: r.tag });
                  if (r.hit) setCacheHits((h) => h + 1);
                  else setCacheMisses((m) => m + 1);
                  status(r.note);
                }}
              >{t("coach.accessNext", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "bits" && bitsSnap()}>
            <div class="text-[9px]" data-bits-coach data-bits-width={bitsSnap()!.width}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(bitsSnap()!.title || "Bits", localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-bits-hex>
                  {bitsSnap()!.hex}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-bits-values>
                <span class="cs-chip cs-chip--xs" data-bits-u>
                  u={bitsSnap()!.unsigned}
                </span>
                <span class="cs-chip cs-chip--xs" data-bits-s>
                  s={bitsSnap()!.signed}
                </span>
                <span class="cs-chip cs-chip--xs" data-bits-bin>
                  b{bitsSnap()!.bin}
                </span>
              </div>
              <div class="mb-1 flex flex-wrap gap-0.5 font-mono" data-bits-row>
                <For each={bitsSnap()!.bits}>
                  {(b, i) => (
                    <button
                      type="button"
                      class={`cs-chip cs-chip--xs ${i() === 0 ? "cs-chip--warn" : ""}`}
                      data-bits-bit={i()}
                      data-bits-msb={i() === 0 ? "1" : "0"}
                      onClick={() => setBits(toggleBit(bits(), i()))}
                    >
                      {b}
                    </button>
                  )}
                </For>
              </div>
              <p class="mb-0.5 opacity-80" data-bits-blurb>
                {localizeCoachFace(bitsSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] opacity-70" data-bits-overflow>
                {localizeCoachFace(bitsSnap()!.overflowNote, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-bits-add1
                onClick={() => {
                  const r = addOneWithWrap(bits(), localeId());
                  setBits(r.bits);
                  status(r.note);
                }}
              >
                +1 wrap
              </button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "kmap" && kmapSnap()}>
            <div class="text-[9px]" data-kmap-coach>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(kmapSnap()!.title || "K-map", localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-kmap-sop>
                  {kmapSnap()!.sop || "SOP?"}
                </span>
                <Show when={kmapSnap()!.covered}>
                  <span class="cs-chip cs-chip--xs ml-1" data-kmap-covered>
                    covered
                  </span>
                </Show>
              </div>
              <div class="mb-0.5 text-[8px] opacity-70" data-kmap-legend>{t("coach.abCellsGray", localeId())}</div>
              <div class="mb-1 grid grid-cols-4 gap-0.5" data-kmap-grid>
                <For each={KMAP_LABELS}>
                  {(lab) => (
                    <button
                      type="button"
                      class={`cs-chip cs-chip--xs ${kmapCells()[lab.i] ? "cs-chip--on" : ""}`}
                      data-kmap-cell={lab.i}
                      data-kmap-ab={lab.ab}
                      onClick={() => setKmapCells(toggleKCell(kmapCells(), lab.i))}
                    >
                      <span class="block text-[7px] opacity-70">{lab.ab}</span>
                      {kmapCells()[lab.i] ? "1" : "0"}
                    </button>
                  )}
                </For>
              </div>
              <Show when={kmapSnap()!.groups.length > 0}>
                <div class="mb-1 flex flex-wrap gap-1 text-[8px]" data-kmap-groups>
                  <For each={kmapSnap()!.groups}>
                    {(g) => (
                      <span class="cs-chip cs-chip--xs" data-kmap-group={g.id}>
                        {g.term} ({g.size})
                      </span>
                    )}
                  </For>
                </div>
              </Show>
              <p class="mb-1 opacity-80" data-kmap-blurb>
                {localizeCoachFace(kmapSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-kmap-paint-aorb
                onClick={() => setKmapCells(paintAorB())}
              >{t("coach.paintAB", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-kmap-clear
                onClick={() => setKmapCells(emptyKMap())}
              >{t("coach.clear", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "cmos" && cmosSnap()}>
            <div class="text-[9px]" data-cmos-coach data-cmos-path={localizeCoachFace(cmosSnap()!.path, localeId())}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(cmosSnap()!.title || "CMOS INV · levels", localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-cmos-y>
                  Y={cmosSnap()!.yLogic}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-cmos-levels>
                <span class="cs-chip cs-chip--xs" data-cmos-vin>
                  Vin {cmosSnap()!.vinLabel}
                </span>
                <span class="cs-chip cs-chip--xs" data-cmos-vout>
                  Vout {cmosSnap()!.voutLabel}
                </span>
                <span class="cs-chip cs-chip--xs" data-cmos-region-in>
                  in:{cmosSnap()!.regionIn}
                </span>
                <span class="cs-chip cs-chip--xs" data-cmos-region-out>
                  out:{cmosSnap()!.regionOut}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 text-[8px]" data-cmos-fets>
                <span class="cs-chip cs-chip--xs" data-cmos-pmos>
                  P {cmosSnap()!.pmosOn ? localizeCoachFace("ON", localeId()) : localizeCoachFace("off", localeId())}
                </span>
                <span class="cs-chip cs-chip--xs" data-cmos-nmos>
                  N {cmosSnap()!.nmosOn ? localizeCoachFace("ON", localeId()) : localizeCoachFace("off", localeId())}
                </span>
                <span class="cs-chip cs-chip--xs" data-cmos-path-chip>
                  {cmosSnap()!.path}
                </span>
                <span class="cs-chip cs-chip--xs" data-cmos-nml>
                  NML {cmosSnap()!.noiseMarginLow}
                </span>
                <span class="cs-chip cs-chip--xs" data-cmos-nmh>
                  NMH {cmosSnap()!.noiseMarginHigh}
                </span>
              </div>
              <div class="mb-1 flex flex-wrap gap-0.5" data-cmos-vin-steps>
                <For each={vinSteps()}>
                  {(v) => (
                    <button
                      type="button"
                      class={`cs-chip cs-chip--xs ${cmosVin() === v ? "cs-chip--on" : ""}`}
                      data-cmos-vin-preset={v}
                      onClick={() => {
                        setCmosVin(v);
                        status(localizeCoachFace(buildCmosSnap(v, localeId()).blurb, localeId()));
                      }}
                    >
                      {v}
                    </button>
                  )}
                </For>
              </div>
              <p class="mb-1 opacity-80" data-cmos-blurb>
                {localizeCoachFace(cmosSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] text-sky-100/90" data-cmos-rule>
                {t("cmos.forgeTip", localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-cmos-vin-step
                onClick={() => {
                  const n = nextVin(cmosVin());
                  setCmosVin(n);
                  status(localizeCoachFace(buildCmosSnap(n, localeId()).path, localeId()));
                }}
              >{t("coach.stepVin", localeId())}</button>
            </div>
          </Show>

          
          
          <Show when={labCoachTab() === "rv" && rvSnap()}>
            <div class="text-[9px]" data-rv-coach data-rv-mode={rvDecodeLane() ? "lanes" : "funct"}>
              <Show when={!!rvDecodeLane()}>
                <div>
                  <div class="mb-0.5 font-650">
                    {localizeCoachFace(rvDecodeLane()!.title, localeId())} · {rvDecodeLane()!.op}
                    <span class="cs-chip cs-chip--xs ml-1" data-rv-funct>
                      S={rvDecodeLane()!.s}
                    </span>
                    <span class="cs-chip cs-chip--xs ml-1" data-rv-y>
                      Y={rvDecodeLane()!.y}
                    </span>
                  </div>
                  <p class="mb-0.5 font-mono" data-rv-decode-line>
                    {localizeCoachFace(rvDecodeLane()!.formula, localeId())}
                  </p>
                  <div class="mb-1 flex flex-wrap gap-1 text-[8px]" data-rv-lanes>
                    <span
                      class={`cs-chip cs-chip--xs ${rvDecodeLane()!.s === 0 ? "cs-chip--on" : ""}`}
                      data-rv-lane={"xor"}
                    >{t("coach.s0xor", localeId())}</span>
                    <span
                      class={`cs-chip cs-chip--xs ${rvDecodeLane()!.s === 1 ? "cs-chip--on" : ""}`}
                      data-rv-lane={"or"}
                    >{t("coach.s1or", localeId())}</span>
                  </div>
                  <p class="mb-1 opacity-80" data-rv-blurb>
                    {localizeCoachFace(rvDecodeLane()!.blurb, localeId())}
                  </p>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs"
                    data-rv-a
                    onClick={() => setRvA((v) => (v + 1) & 15)}
                  >
                    A={rvA() & 15}
                  </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs ml-1"
                    data-rv-b
                    onClick={() => setRvB((v) => (v + 1) & 15)}
                  >
                    B={rvB() & 15}
                  </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs ml-1"
                    data-rv-s
                    data-rv-branch-toggle
                    onClick={() => setRvFunct(((rvFunct() & 1) ^ 1) as RvFunct)}
                  >{t("coach.toggleS", localeId())}</button>
                </div>
              </Show>
              <Show when={!rvDecodeLane()}>
                <div>
                  <div class="mb-0.5 font-650" data-rv-funct>
                    RV · {rvSnap()!.op}
                    <span class="cs-chip cs-chip--xs ml-1">funct={rvFunct()}</span>
                  </div>
                  <p class="mb-0.5 font-mono text-[8px]" data-rv-decode-line>
                    {localizeCoachFace(rvSnap()!.decodeLine, localeId())}
                  </p>
                  <p class="mb-1 opacity-80" data-rv-blurb>
                    {localizeCoachFace(rvSnap()!.blurb, localeId())}
                  </p>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs"
                    data-rv-cycle-funct
                    onClick={() => setRvFunct(cycleFunct(rvFunct()))}
                  >{t("coach.cycleFunct", localeId())}</button>
                  <label class="ml-2 inline-flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={rvBranch()}
                      data-rv-branch-toggle
                      onChange={(e) => setRvBranch(e.currentTarget.checked)}
                    />
                    branch
                  </label>
                  <p class="mt-1 font-mono text-[8px] opacity-80" data-rv-pc-line>
                    {localizeCoachFace(rvSnap()!.pcLine, localeId())}
                  </p>
                </div>
              </Show>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "hs" && hsSnap()}>
            <div class="text-[9px]" data-hs-coach data-hs-beat data-hs-phase={hsSnap()!.phase}>
              <div class="mb-0.5 font-650">
                Handshake · {hsSnap()!.phase.toUpperCase()}
                <Show when={hsSnap()!.fire}>
                  <span class="cs-chip cs-chip--xs ml-1" data-hs-fire>{t("coach.fire", localeId())}</span>
                </Show>
              </div>
              <div class="mb-1 flex flex-wrap gap-1 font-mono text-[8px]" data-hs-pins>
                <span
                  class={`cs-chip cs-chip--xs ${hsSnap()!.valid ? "cs-chip--on" : ""}`}
                  data-hs-valid
                >
                  VALID={hsSnap()!.valid ? 1 : 0}
                </span>
                <span
                  class={`cs-chip cs-chip--xs ${hsSnap()!.ready ? "cs-chip--on" : ""}`}
                  data-hs-ready
                >
                  READY={hsSnap()!.ready ? 1 : 0}
                </span>
                <span class="cs-chip cs-chip--xs" data-hs-xfers>
                  {t("coach.chip.xfer", localeId())} {hsSnap()!.transfers}
                </span>
                <span class="cs-chip cs-chip--xs" data-hs-stalls>
                  {t("coach.chip.stall", localeId())} {hsSnap()!.stallBeats}
                </span>
              </div>
              <p class="mb-0.5 font-mono text-[8px] opacity-80" data-hs-rule>{t("coach.transferIff", localeId())}</p>
              <p class="mb-1 opacity-80" data-hs-blurb>
                {localizeCoachFace(hsSnap()!.blurb, localeId())}
              </p>
              <Show when={!!hsSnap()!.lastNote}>
                <p class="mb-1 text-[8px] text-sky-100/90" data-hs-note>
                  {localizeCoachFace(hsSnap()!.lastNote, localeId())}
                </p>
              </Show>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-hs-toggle-valid
                onClick={() => {
                  const nextValid = !hsValid();
                  setHsValid(nextValid);
                  const r = stepHandshake({ valid: nextValid,
                    ready: hsReady(),
                    transfers: hsTransfers(),
                    stallBeats: hsStalls(),
                    locale: localeId(),
                  });
                  setHsTransfers(r.transfers);
                  setHsStalls(r.stallBeats);
                  setHsNote(r.note);
                  status(r.note);
                }}
              >{t("coach.toggleValid", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-hs-toggle-ready
                onClick={() => {
                  const nextReady = !hsReady();
                  setHsReady(nextReady);
                  const r = stepHandshake({ valid: hsValid(),
                    ready: nextReady,
                    transfers: hsTransfers(),
                    stallBeats: hsStalls(),
                    locale: localeId(),
                  });
                  setHsTransfers(r.transfers);
                  setHsStalls(r.stallBeats);
                  setHsNote(r.note);
                  status(r.note);
                }}
              >{t("coach.toggleReady", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-hs-beat-step
                onClick={() => {
                  const r = stepHandshake({ valid: hsValid(),
                    ready: hsReady(),
                    transfers: hsTransfers(),
                    stallBeats: hsStalls(),
                    locale: localeId(),
                  });
                  setHsTransfers(r.transfers);
                  setHsStalls(r.stallBeats);
                  setHsNote(r.note);
                  status(r.note);
                }}
              >{t("coach.beat", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "gray" && graySnap()}>
            <div class="text-[9px]" data-gray-coach data-gray-single={graySnap()!.singleBit ? "1" : "0"}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(graySnap()!.title || "Gray", localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-gray-index>
                  n={graySnap()!.index}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-gray-single-chip>
                  {graySnap()!.singleBit ? localizeCoachFace("1-bit OK", localeId()) : localizeCoachFace("multi-bit!", localeId())}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-gray-bits>
                <span class="cs-chip cs-chip--xs" data-gray-bin>
                  {t("coach.grayBin", localeId())} {graySnap()!.binBits}
                </span>
                <span class="cs-chip cs-chip--xs" data-gray-code>
                  {t("coach.grayCode", localeId())} {graySnap()!.grayBits}
                </span>
                <span class="cs-chip cs-chip--xs" data-gray-prev>
                  {t("coach.grayPrev", localeId())} {graySnap()!.prevGrayBits}
                </span>
              </div>
              <Show when={graySnap()!.flipped.length > 0}>
                <div class="mb-0.5 text-[8px]" data-gray-flips>
                  {t("coach.grayFlips", localeId()).replace("{bits}", graySnap()!.flipped.join(","))}
                </div>
              </Show>
              <div class="mb-1 flex flex-wrap gap-0.5 font-mono text-[8px]" data-gray-seq>
                <For each={graySnap()!.sequence}>
                  {(row) => (
                    <span
                      class={`cs-chip cs-chip--xs ${row.i === graySnap()!.index ? "cs-chip--on" : ""}`}
                      data-gray-seq-i={row.i}
                    >
                      {row.bits}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-1 opacity-80" data-gray-blurb>
                {localizeCoachFace(graySnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-gray-step-btn
                onClick={() => setGrayIndex((n) => n + 1)}
              >{t("coach.step", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "meta" && metaSnap()}>
            <div class="text-[9px]" data-meta-coach data-meta-phase={metaSnap()!.phase}>
              <div class="mb-0.5 font-650">{t("coach.twoFlopSync", localeId())}<span class="cs-chip cs-chip--xs ml-1" data-meta-phase-chip>
                  {metaPhaseLabel(metaSnap()!.phase, localeId())}
                </span>
              </div>
              <div class="mb-1 flex flex-wrap gap-1 font-mono text-[8px]" data-meta-chain>
                <span class="cs-chip cs-chip--xs">async={metaSnap()!.asyncIn ? 1 : 0}</span>
                <span class="cs-chip cs-chip--xs" data-meta-ff1>
                  FF1={metaSnap()!.ff1}
                </span>
                <span class="cs-chip cs-chip--xs" data-meta-ff2>
                  FF2={metaSnap()!.ff2}
                </span>
                <span class="cs-chip cs-chip--xs" data-meta-safe>
                  out={metaSnap()!.safeOut}
                </span>
              </div>
              <p class="mb-0.5 opacity-80" data-meta-blurb>
                {localizeCoachFace(metaSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] text-sky-100/90" data-meta-why>
                {localizeCoachFace(metaSnap()!.whyTwo, localeId())}
              </p>
              <div class="mb-1 font-mono text-[8px] opacity-70" data-meta-stats>
                {t("coach.chip.beats", localeId())} {metaSnap()!.beats} · {t("coach.chip.metaEvents", localeId())} {metaSnap()!.metaEvents}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-meta-async
                onClick={() => setMetaState(toggleAsync(metaState()))}
              >{t("coach.toggleAsync", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-meta-clock
                onClick={() => setMetaState(stepMetaClock(metaState()))}
              >{t("coach.clock", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-meta-force
                onClick={() => setMetaState(forceMetaSample(metaState()))}
              >{t("coach.forceSample", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "maj" && majSnap()}>
            <div class="text-[9px]" data-maj-coach data-maj-tt data-maj-y={majSnap()!.y}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(majSnap()!.title || "Majority", localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-maj-y-chip>
                  Y={majSnap()!.y}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-maj-ones>
                  {t("coach.chip.ones", localeId())} {majSnap()!.onesCount}
                </span>
              </div>
              <div class="mb-0.5 font-mono text-[8px]" data-maj-sop>
                {majSnap()!.sop || "AB+AC+BC"}
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1" data-maj-terms>
                <For each={majSnap()!.terms}>
                  {(t) => (
                    <span
                      class={`cs-chip cs-chip--xs ${t.on ? "cs-chip--on" : ""}`}
                      data-maj-term={t.id}
                      data-maj-term-on={t.on ? "1" : "0"}
                    >
                      {t.expr}{t.on ? "·ON" : ""}
                    </span>
                  )}
                </For>
              </div>
              <div class="mb-1 grid grid-cols-4 gap-0.5 font-mono text-[8px]" data-maj-rows>
                <For each={majSnap()!.rows}>
                  {(r) => (
                    <span
                      class={`cs-chip cs-chip--xs ${r.active ? "cs-chip--on" : ""}`}
                      data-maj-row={`${r.a}${r.b}${r.c}`}
                    >
                      {r.a}{r.b}{r.c}→{r.y}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-0.5 opacity-80" data-maj-blurb>
                {localizeCoachFace(majSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] opacity-70" data-maj-pla>
                {localizeCoachFace(majSnap()!.plaLine, localeId())}
              </p>
              <For each={["a", "b", "c"] as const}>
                {(k) => (
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mr-1"
                    data-maj-toggle={k}
                    onClick={() => {
                      setMajIn(toggleMajInput(majIn(), k));
                      status(t("coach.bitFlipped", localeId()).replace("{bit}", k.toUpperCase()));
                    }}
                  >
                    {k.toUpperCase()}={majIn()[k]}
                  </button>
                )}
              </For>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "delay" && delaySnap()}>
            <div class="text-[9px]" data-delay-coach data-delay-phase={delaySnap()!.phase}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(delaySnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-delay-y>
                  Y={delaySnap()!.yNow}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-delay-phase-chip>
                  {delaySnap()!.phase}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-delay-params>
                <span class="cs-chip cs-chip--xs">A={delaySnap()!.a}</span>
                <span class="cs-chip cs-chip--xs" data-delay-t>
                  t={delaySnap()!.t}
                </span>
                <span class="cs-chip cs-chip--xs" data-delay-tcd>
                  tcd={delaySnap()!.tcd}
                </span>
                <span class="cs-chip cs-chip--xs" data-delay-tpd>
                  tpd={delaySnap()!.tpd}
                </span>
              </div>
              <div class="mb-1 flex flex-wrap gap-1 text-[8px]" data-delay-timeline>
                <For each={delaySnap()!.timeline}>
                  {(pt) => (
                    <span class="cs-chip cs-chip--xs" data-delay-mark={pt.label}>
                      t={pt.t} {pt.label} Y={pt.y}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-1 opacity-80" data-delay-blurb>
                {localizeCoachFace(delaySnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-delay-flip
                onClick={() => {
                  setDelayA((v) => (v ? 0 : 1));
                  setDelayT(0);
                  status(localizeCoachFace("A flipped - watch tcd then tpd", localeId()));
                }}
              >{t("coach.flipA", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-delay-step
                onClick={() => {
                  const n = stepDelayTime(delayT(), delaySnap()!.tpd);
                  setDelayT(n);
                  status(localizeCoachFace(buildDelaySnap({ a: delayA(), t: n, locale: localeId() }).blurb, localeId()));
                }}
              >
                +t
              </button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "volt" && voltSnap()}>
            <div class="text-[9px]" data-volt-coach data-volt-cls={voltSnap()!.cls}>
              <div class="mb-0.5 font-650" data-volt-probe>
                {localizeCoachFace(voltSnap()!.title || "Levels", localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-volt-family>
                  {voltSnap()!.family}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-volt-class>
                  {localizeCoachFace(voltSnap()!.clsLabel, localeId())}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-volt-levels>
                <span class="cs-chip cs-chip--xs">Vin={voltSnap()!.v.toFixed(2)}V</span>
                <span class="cs-chip cs-chip--xs" data-volt-nml>
                  NML {voltSnap()!.nml}V
                </span>
                <span class="cs-chip cs-chip--xs" data-volt-nmh>
                  NMH {voltSnap()!.nmh}V
                </span>
                <span
                  class="cs-chip cs-chip--xs"
                  data-volt-compose
                  data-volt-compose-ok={voltSnap()!.composeOk ? "1" : "0"}
                >
                  {localizeCoachFace("compose", localeId())} {voltSnap()!.composeOk ? localizeCoachFace("ok", localeId()) : localizeCoachFace("warn", localeId())}
                </span>
              </div>
              <div class="mb-1 flex flex-wrap gap-0.5" data-volt-probes>
                <For each={voltSnap()!.probes}>
                  {(p) => (
                    <button
                      type="button"
                      class="cs-chip cs-chip--xs"
                      data-volt-probe-v={p.v}
                      onClick={() => {
                        setVoltV(p.v);
                        status(t("coach.voltageProbe", localeId()).replace("{v}", String(p.v)).replace("{note}", localizeCoachFace(p.note, localeId())));
                      }}
                    >
                      {p.v}V {clsLabel(p.cls)}
                    </button>
                  )}
                </For>
              </div>
              <p class="mb-1 opacity-80" data-volt-blurb>
                {localizeCoachFace(voltSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-volt-sweep
                onClick={() => {
                  const n = stepVoltage(voltV());
                  setVoltV(n);
                  status(localizeCoachFace(buildVoltageSnap({ family: voltFamily(), v: n, locale: localeId() }).clsLabel, localeId()));
                }}
              >{t("coach.sweepVin", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-volt-family-toggle
                onClick={() =>
                  setVoltFamily((f) => {
                    const n = f === "cmos5" ? "ttl" : "cmos5";
                    status(localizeCoachFace(n === "ttl" ? "TTL-like thresholds" : "CMOS 5V thresholds", localeId()));
                    return n;
                  })
                }
              >{t("coach.family", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "cla" && claSnap()}>
            <div class="text-[9px]" data-cla-coach>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(claSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-cla-sum>
                  {t("coach.chip.sum", localeId())} {claSnap()!.sumValue}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-cla-depth>
                <span class="cs-chip cs-chip--xs">{t("coach.chip.rippleHops", localeId())} {claSnap()!.rippleDepth}</span>
                <span class="cs-chip cs-chip--xs" data-cla-cla-depth>
                  CLA depth ~{claSnap()!.claDepth}
                </span>
                <span class="cs-chip cs-chip--xs" data-cla-group-g>
                  G={claSnap()!.groupG}
                </span>
                <span class="cs-chip cs-chip--xs" data-cla-group-p>
                  P={claSnap()!.groupP}
                </span>
              </div>
              <div class="mb-0.5 font-mono text-[8px]" data-cla-gp-line>
                {localizeCoachFace(claSnap()!.gpLine, localeId())}
              </div>
              <div class="mb-1 grid grid-cols-4 gap-0.5 font-mono text-[8px]" data-cla-bits>
                <For each={claSnap()!.bits}>
                  {(b) => (
                    <span class="cs-chip cs-chip--xs" data-cla-bit={b.i}>
                      [{b.i}] s{b.sum} c{b.cOut}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-1 opacity-80" data-cla-blurb>
                {localizeCoachFace(claSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-cla-a0
                onClick={() => setClaA(toggleClaBit(claA(), 0))}
              >{t("coach.toggleA0", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-cla-b0
                onClick={() => setClaB(toggleClaBit(claB(), 0))}
              >{t("coach.toggleB0", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-cla-a1
                onClick={() => setClaA(toggleClaBit(claA(), 1))}
              >
                A1
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-cla-b1
                onClick={() => setClaB(toggleClaBit(claB(), 1))}
              >
                B1
              </button>
            </div>
          </Show>

          
          
          <Show when={labCoachTab() === "mutex" && mutexSnap()}>
            <div
              class="text-[9px]"
              data-mutex-coach
              data-mutex-kind={mutexSnap()!.kind}
              data-mutex-safe={mutexSnap()!.safe}
            >
              <div class="mb-0.5 font-650">
                {localizeCoachFace(mutexSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-mutex-safe-chip>
                  SAFE={mutexSnap()!.safe}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-mutex-pop>
                  {t("coach.chip.pop", localeId())} {mutexSnap()!.popcount}
                </span>
                <Show when={mutexSnap()!.kind !== "one"}>
                  <span class="cs-chip cs-chip--xs ml-1" data-mutex-bug>
                    bug
                  </span>
                </Show>
              </div>
              <Show
                when={isTrafficMutex() && trafficSnap()}
                fallback={
                  <>
                    <div class="mb-0.5 flex flex-wrap gap-1" data-mutex-lamps>
                      <For each={["g", "y", "r"] as const}>
                        {(k) => (
                          <span
                            class={`cs-chip cs-chip--xs ${mutexLamps()[k] ? "cs-chip--on" : ""}`}
                            data-mutex-lamp-state={k}
                          >
                            {k.toUpperCase()}={mutexLamps()[k]}
                          </span>
                        )}
                      </For>
                    </div>
                    <p class="mb-0.5 font-mono text-[8px]" data-mutex-bool>
                      {localizeCoachFace(mutexSnap()!.boolLine, localeId())}
                    </p>
                    <p class="mb-1 opacity-80" data-mutex-blurb>
                      {localizeCoachFace(mutexSnap()!.blurb, localeId())}
                    </p>
                    <For each={["g", "y", "r"] as const}>
                      {(k) => (
                        <button
                          type="button"
                          class="cs-btn cs-btn--xs mr-1"
                          data-mutex-lamp={k}
                          onClick={() => setMutexLamps(toggleLamp(mutexLamps(), k))}
                        >
                          {t("coach.mutex.toggle", localeId())} {k.toUpperCase()}
                        </button>
                      )}
                    </For>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs"
                      data-mutex-legal
                      onClick={() => {
                        setMutexLamps(nextLegalPhase(mutexLamps()));
                        status(localizeCoachFace("Legal one-hot walk", localeId()));
                      }}
                    >{t("coach.legalWalk", localeId())}</button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs ml-1"
                      data-mutex-multi
                      onClick={() => {
                        setMutexLamps({ g: 1, y: 1, r: 0 });
                        status(localizeCoachFace("Multi-hot bug", localeId()));
                      }}
                    >{t("coach.forceMulti", localeId())}</button>
                  </>
                }
              >
                <Show when={trafficSnap()}>
                  {(ts) => (
                    <>
                      <div class="mb-0.5 font-mono text-[8px]" data-traffic-phase>
                        {ts().phaseLabel} · Q={ts().q1}
                        {ts().q0}
                      </div>
                      <p class="mb-0.5 font-mono text-[8px]" data-traffic-decode>
                        {ts().decodeLine}
                      </p>
                    </>
                  )}
                </Show>
                <div class="mb-1 flex flex-wrap gap-1" data-traffic-lamps>
                  <span class="cs-chip cs-chip--xs">G={mutexSnap()!.lamps.g}</span>
                  <span class="cs-chip cs-chip--xs">Y={mutexSnap()!.lamps.y}</span>
                  <span class="cs-chip cs-chip--xs">R={mutexSnap()!.lamps.r}</span>
                </div>
                <p class="mb-1 opacity-80" data-mutex-blurb>
                  {localizeCoachFace(mutexSnap()!.blurb, localeId())}
                </p>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs"
                  data-traffic-next data-traffic-tick
                  onClick={() => {
                    const n = nextTrafficQ(trafQ1(), trafQ0());
                    setTrafQ1(n.q1);
                    setTrafQ0(n.q0);
                    status(localizeCoachFace("Next traffic phase", localeId()));
                  }}
                >{t("coach.nextPhase", localeId())}</button>
              </Show>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "pri" && priSnap()}>
            <div class="text-[9px]" data-pri-coach data-pri-code={localizeCoachFace(priSnap()!.code, localeId())}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(priSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-pri-y>
                  Y={priSnap()!.y1}{priSnap()!.y0}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-pri-v>
                  V={priSnap()!.v}
                </span>
              </div>
              <div class="mb-1 grid grid-cols-2 gap-0.5 font-mono text-[8px]" data-pri-table>
                <For each={priSnap()!.table}>
                  {(r) => (
                    <span
                      class={`cs-chip cs-chip--xs ${r.active ? "cs-chip--on" : ""}`}
                      data-pri-row={`${r.a}${r.b}`}
                    >
                      AB={r.a}{r.b} → Y{r.y1}{r.y0} V{r.v}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-1 opacity-80" data-pri-blurb>
                {localizeCoachFace(priSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-pri-a
                onClick={() => setPriIn(togglePri(priIn(), "a"))}
              >
                A={priIn().a}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-pri-b
                onClick={() => setPriIn(togglePri(priIn(), "b"))}
              >
                B={priIn().b}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-pri-both
                onClick={() => {
                  setPriIn({ a: 1, b: 1 });
                  status(localizeCoachFace("Both request — A still wins", localeId()));
                }}
              >{t("coach.bothReq", localeId())}</button>
            </div>
          </Show>

          
          
          <Show when={labCoachTab() === "sr" && srSnap()}>
            <div class="text-[9px]" data-sr-coach data-sr-kind={srIsJk() ? "jk" : "sr"}>
              <Show
                when={srIsJk() && jkSnap()}
                fallback={
                  <Show when={srLatchSnap()}>
                    {(snap) => (
                      <>
                        <div class="mb-0.5 font-650">
                          {localizeCoachFace(snap().title, localeId())}
                          <span class="cs-chip cs-chip--xs ml-1" data-sr-q>
                            Q={String(snap().q)}
                          </span>
                          <span class="cs-chip cs-chip--xs ml-1" data-sr-mode>
                            {snap().mode}
                          </span>
                          <Show when={snap().mode === "illegal"}>
                            <span class="cs-chip cs-chip--xs ml-1" data-sr-illegal>{t("coach.illegal11", localeId())}</span>
                          </Show>
                        </div>
                        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-sr-pins>
                          <span class="cs-chip cs-chip--xs">S={srS()}</span>
                          <span class="cs-chip cs-chip--xs">R={srR()}</span>
                          <span class="cs-chip cs-chip--xs" data-sr-qb>
                            Qb={String(snap().qb)}
                          </span>
                        </div>
                        <p class="mb-0.5 font-mono text-[8px]" data-sr-nor>
                          {snap().norLine}
                        </p>
                        <p class="mb-1 opacity-80" data-sr-blurb>
                          {localizeCoachFace(snap().blurb, localeId())}
                        </p>
                        <button
                          type="button"
                          class="cs-btn cs-btn--xs"
                          data-sr-eval
                          onClick={() => {
                            const n = stepSr({ s: srS(), r: srR(), q: srQ() });
                            setSrQ(n.q);
                            status(n.mode);
                          }}
                        >{t("coach.eval", localeId())}</button>
                        <button
                          type="button"
                          class="cs-btn cs-btn--xs ml-1"
                          data-sr-set
                          onClick={() => {
                            setSrS(1);
                            setSrR(0);
                          }}
                        >{t("coach.set", localeId())}</button>
                        <button
                          type="button"
                          class="cs-btn cs-btn--xs ml-1"
                          data-sr-reset
                          onClick={() => {
                            setSrS(0);
                            setSrR(1);
                          }}
                        >{t("coach.reset", localeId())}</button>
                        <button
                          type="button"
                          class="cs-btn cs-btn--xs ml-1"
                          data-sr-hold
                          onClick={() => {
                            setSrS(0);
                            setSrR(0);
                          }}
                        >{t("coach.hold00", localeId())}</button>
                        <button
                          type="button"
                          class="cs-btn cs-btn--xs ml-1"
                          data-sr-force11
                          onClick={() => {
                            setSrS(1);
                            setSrR(1);
                            status(localizeCoachFace("Illegal S=R=1", localeId()));
                          }}
                        >{t("coach.force11", localeId())}</button>
                      </>
                    )}
                  </Show>
                }
              >
                <Show when={jkSnap()}>
                  {(snap) => (
                    <>
                      <div class="mb-0.5 font-650">
                        {localizeCoachFace(snap().title, localeId())}
                        <span class="cs-chip cs-chip--xs ml-1" data-jk-q>
                          Q={jkQ()}
                        </span>
                        <span class="cs-chip cs-chip--xs ml-1" data-jk-action>
                          {snap().action}
                        </span>
                        <span class="cs-chip cs-chip--xs ml-1" data-jk-next>
                          Q+={snap().qNext}
                        </span>
                      </div>
                      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-jk-pins>
                        <span class="cs-chip cs-chip--xs">J={jkJ()}</span>
                        <span class="cs-chip cs-chip--xs">K={jkK()}</span>
                        <span class="cs-chip cs-chip--xs" data-jk-d>
                          D={snap().d}
                        </span>
                      </div>
                      <p class="mb-1 opacity-80" data-jk-blurb>
                        {localizeCoachFace(snap().blurb, localeId())}
                      </p>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs"
                        data-jk-edge
                        onClick={() => {
                          const n = jkNext(jkJ(), jkK(), jkQ());
                          setJkQ(n.qNext);
                          status(n.action);
                        }}
                      >{t("coach.posedge", localeId())}</button>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs ml-1"
                        data-jk-j
                        onClick={() => setJkJ((v) => (v ? 0 : 1))}
                      >
                        J={jkJ()}
                      </button>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs ml-1"
                        data-jk-k
                        onClick={() => setJkK((v) => (v ? 0 : 1))}
                      >
                        K={jkK()}
                      </button>
                      <button
                        type="button"
                        class="cs-btn cs-btn--xs ml-1"
                        data-jk-toggle
                        onClick={() => {
                          setJkJ(1);
                          setJkK(1);
                          status(localizeCoachFace("J=K=1 toggle armed", localeId()));
                        }}
                      >{t("coach.jkEq1", localeId())}</button>
                    </>
                  )}
                </Show>
              </Show>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "rom" && romSnap()}>
            <div class="text-[9px]" data-rom-coach data-rom-addr={romSnap()!.addr}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(romSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-rom-y>
                  Y={romSnap()!.y}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-rom-ab>
                <span class="cs-chip cs-chip--xs">A={romSnap()!.a}</span>
                <span class="cs-chip cs-chip--xs">B={romSnap()!.b}</span>
                <span class="cs-chip cs-chip--xs" data-rom-addr-chip>
                  {t("coach.chip.addr", localeId())} {romSnap()!.addr}
                </span>
              </div>
              <div class="mb-1 grid grid-cols-4 gap-0.5 font-mono text-[8px]" data-rom-table>
                <For each={romSnap()!.rows}>
                  {(row) => (
                    <button
                      type="button"
                      class={`cs-chip cs-chip--xs ${row.active ? "cs-chip--on" : ""}`}
                      data-rom-cell={row.addr}
                      data-rom-active={row.active ? "1" : "0"}
                      onClick={() => {
                        setRomMem(toggleRomCell(romMem(), row.addr));
                        status(t("coach.lutToggled", localeId()).replace("{addr}", row.ab));
                      }}
                    >
                      {row.ab}→{row.y}
                    </button>
                  )}
                </For>
              </div>
              <p class="mb-1 opacity-80" data-rom-blurb>
                {localizeCoachFace(romSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-rom-xor
                onClick={() => {
                  setRomMem(defaultXorRom());
                  status(localizeCoachFace("Loaded A XOR B LUT", localeId()));
                }}
              >{t("coach.loadXor", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-rom-a
                onClick={() => setRomA((v) => (v ? 0 : 1))}
              >
                A={romA()}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-rom-b
                onClick={() => setRomB((v) => (v ? 0 : 1))}
              >
                B={romB()}
              </button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "ring" && ringSnap()}>
            <div
              class="text-[9px]"
              data-ring-coach
              data-ring-mode={ringSnap()!.mode}
              data-ring-onehot={ringSnap()!.oneHot ? "1" : "0"}
            >
              <div class="mb-0.5 font-650">
                {localizeCoachFace(ringSnap()!.title || "Ring", localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-ring-mode-chip>
                  {ringSnap()!.mode}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-ring-hot>
                  {ringSnap()!.oneHot ? "one-hot" : `pop ${ringSnap()!.popcount}`}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-ring-bits>
                <For each={ringSnap()!.q}>
                  {(b, i) => (
                    <span class="cs-chip cs-chip--xs" data-ring-q={i()}>
                      Q{i()}={b}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-0.5 font-mono text-[8px]" data-ring-line>
                {localizeCoachFace(ringSnap()!.bitsLine, localeId())}
              </p>
              <p class="mb-1 opacity-80" data-ring-blurb>
                {localizeCoachFace(ringSnap()!.blurb, localeId())}
              </p>
              <Show when={ringSnap()!.mode === "shift"}>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mr-1"
                  data-ring-si
                  onClick={() => setRingSi((v) => (v ? 0 : 1))}
                >
                  SI={ringSi()}
                </button>
              </Show>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-ring-edge
                onClick={() => {
                  const mode = ringModeForMission(props.missionId ?? "");
                  if (mode === "shift") setRingQ(shiftIn(ringQ(), ringSi()));
                  else setRingQ(rotateRing(ringQ()));
                  status(localizeCoachFace("Posedge", localeId()));
                }}
              >{t("coach.posedge", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-ring-seed
                onClick={() => {
                  setRingQ(seedRing(3));
                  status(localizeCoachFace("Seeded one-hot 100", localeId()));
                }}
              >{t("coach.seed100", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "fp" && fpSnap()}>
            <div class="text-[9px]" data-fp-coach data-fp-case={fpSnap()!.c.id}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(fpSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-fp-label>
                  {localizeCoachFace(fpSnap()!.c.label, localeId())}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-fp-values>
                <span class="cs-chip cs-chip--xs" data-fp-a>
                  A={fpSnap()!.c.a}
                </span>
                <span class="cs-chip cs-chip--xs" data-fp-b>
                  B={fpSnap()!.c.b}
                </span>
              </div>
              <div class="mb-0.5 font-mono text-[8px]" data-fp-fields>
                A {t("coach.fp.sign", localeId())}{fpSnap()!.c.fieldsA.s} {t("coach.fp.exp", localeId())}{fpSnap()!.c.fieldsA.e} {t("coach.fp.frac", localeId())}{fpSnap()!.c.fieldsA.f}
                {" · "}
                B {t("coach.fp.sign", localeId())}{fpSnap()!.c.fieldsB.s} {t("coach.fp.exp", localeId())}{fpSnap()!.c.fieldsB.e} {t("coach.fp.frac", localeId())}{fpSnap()!.c.fieldsB.f}
              </div>
              <div class="mb-0.5" data-fp-ieee-order>
                IEEE: <span data-fp-ieee>{fpSnap()!.c.ieeeOrder}</span>
                {" · "}
                {t("coach.fp.rawBits", localeId())}: <span data-fp-int>{fpSnap()!.c.intOrder}</span>
              </div>
              <p class="mb-0.5 opacity-80" data-fp-blurb>
                {localizeCoachFace(fpSnap()!.c.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] text-amber-100/90" data-fp-pitfall>
                {localizeCoachFace(fpSnap()!.pitfall, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-fp-next
                onClick={() => {
                  const n = nextFpCase(fpCaseId());
                  setFpCaseId(n);
                  status(localizeCoachFace(buildFpSnap(n, localeId()).c.label, localeId()));
                }}
              >{t("coach.nextCase", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "cpi" && cpiSnap()}>
            <div class="text-[9px]" data-cpi-coach data-cpi-scenario={cpiSnap()!.scenario}>
              <div class="mb-0.5 font-650">
                {t("coach.sec.cpi", localeId())} · {localizeCoachFace(cpiSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-cpi-value>
                  {cpiSnap()!.cpi}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-cpi-stats>
                <span class="cs-chip cs-chip--xs" data-cpi-insts>
                  {t("coach.runInst", localeId())} {cpiSnap()!.instructions}
                </span>
                <span class="cs-chip cs-chip--xs" data-cpi-stalls>
                  {t("coach.chip.stall", localeId())} {cpiSnap()!.stallCycles}
                </span>
                <span class="cs-chip cs-chip--xs" data-cpi-total>
                  {t("coach.runCyc", localeId())} {cpiSnap()!.totalCycles}
                </span>
              </div>
              <p class="mb-0.5 font-mono text-[8px]" data-cpi-formula>
                {localizeCoachFace(cpiSnap()!.formula, localeId())}
              </p>
              <p class="mb-0.5 opacity-80" data-cpi-blurb>
                {localizeCoachFace(cpiSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] opacity-70" data-cpi-mitigation>
                {t("coach.fixLabel", localeId())}: {localizeCoachFace(cpiSnap()!.mitigation, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-cpi-next
                onClick={() => {
                  const n = nextCpiScenario(cpiScenario());
                  setCpiScenario(n);
                  status(localizeCoachFace(buildCpiSnap(n, localeId()).formula, localeId()));
                }}
              >{t("coach.nextScenario", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "seq" && true}>
            <div class="text-[9px]" data-seq-coach data-seq-d={seqD()} data-seq-q={seqQ()}>
              <div class="mb-0.5 font-650">{t("coach.dFfEdge", localeId())}<span class="cs-chip cs-chip--xs ml-1" data-seq-d-chip>
                  D={seqD()}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-seq-q-chip>
                  Q={seqQ()}
                </span>
              </div>
              <p class="mb-1 opacity-80" data-seq-blurb>
                {seqD() === seqQ()
                  ? t("coach.seq.dMatchesQ", localeId())
                  : t("coach.seq.dDiffersQ", localeId())}
              </p>
              <p class="mb-1 text-[8px] opacity-70" data-seq-rule>
                {t("coach.rule.seqEdge", localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-seq-toggle-d
                onClick={() => setSeqD((v) => (v ? 0 : 1))}
              >{t("coach.toggleD", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-seq-posedge
                onClick={() => {
                  setSeqQ(seqD());
                  status(t("coach.capturedQ", localeId()).replace("{q}", String(seqD())));
                }}
              >{t("coach.posedgeCapture", localeId())}</button>
            </div>
          </Show>
          
          <Show when={labCoachTab() === "nand" && nandSnap()}>
            <div class="text-[9px]" data-nand-coach data-nand-match={nandSnap()!.match ? "1" : "0"}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(nandSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-nand-y>
                  Y={nandSnap()!.nand}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-nand-match>
                  {nandSnap()!.match ? t("coach.nand.dmOk", localeId()) : t("coach.nand.mismatch", localeId())}
                </span>
              </div>
              <p class="mb-0.5 font-mono" data-nand-formula>
                {localizeCoachFace(nandSnap()!.formula, localeId())}
              </p>
              <div class="mb-1 flex flex-wrap gap-1 font-mono text-[8px]" data-nand-vals>
                <span class="cs-chip cs-chip--xs" data-nand-gate>
                  NOT(A AND B)={nandSnap()!.nand}
                </span>
                <span class="cs-chip cs-chip--xs" data-nand-dm>
                  NOT A OR NOT B={nandSnap()!.demorgan}
                </span>
              </div>
              <p class="mb-1 opacity-80" data-nand-blurb>
                {localizeCoachFace(nandSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-nand-a
                onClick={() => setNandA((v) => (v ? 0 : 1))}
              >
                A={nandA()}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-nand-b
                onClick={() => setNandB((v) => (v ? 0 : 1))}
              >
                B={nandB()}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-nand-both1
                onClick={() => {
                  setNandA(1);
                  setNandB(1);
                  status(localizeCoachFace("Both 1 — only row that kills NAND", localeId()));
                }}
              >{t("coach.abEq1", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "syn" && synSnap()}>
            <div class="text-[9px]" data-pathsynth-coach data-syn-id={synSnap()!.id}>
              <div class="mb-0.5 font-650">
                {t("coach.sec.pathSynth", localeId())} · {localizeCoachFace(synSnap()!.title, localeId())}
              </div>
              <p class="mb-1 font-650 text-sky-50/95" data-syn-prompt>
                {localizeCoachFace(synSnap()!.prompt, localeId())}
              </p>
              <p class="mb-1 opacity-80" data-syn-blurb>
                {localizeCoachFace(synSnap()!.blurb, localeId())}
              </p>
              <Show when={synReveal()}>
                <div class="mb-1 rounded border border-border/40 bg-black/25 p-1" data-syn-model>
                  <div class="mb-0.5 text-[8px] font-650 opacity-70">{t("coach.modelAnswer", localeId())}</div>
                  <p class="mb-1" data-syn-model-text>
                    {localizeCoachFace(synSnap()!.model, localeId())}
                  </p>
                  <ul class="list-inside list-disc text-[8px]" data-syn-check>
                    <For each={synSnap()!.checklist}>{(c) => <li data-syn-check-item>{localizeCoachFace(c, localeId())}</li>}</For>
                  </ul>
                </div>
              </Show>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-syn-reveal
                onClick={() => {
                  setSynReveal((v) => {
                    const n = !v;
                    status(n ? t("coach.modelShown", localeId()) : t("coach.hideModelStatus", localeId()));
                    return n;
                  });
                }}
              >
                {synReveal() ? t("coach.hideModel", localeId()) : t("coach.revealModel", localeId())}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-syn-next
                onClick={() => {
                  const n = nextPathSynth(synId());
                  setSynId(n);
                  setSynReveal(false);
                  status(localizeCoachFace(buildPathSynthSnap(n, localeId()).title, localeId()));
                }}
              >
                {t("coach.nextPrompt", localeId())}
              </button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "run" && runSnap()}>
            <div class="text-[9px]" data-corerun-coach data-run-demo={runSnap()!.demoId} data-run-armed={runArmed() ? "1" : "0"}>
              <p class="mb-1 text-[8px] text-sky-100/90" data-run-rule>
                {t("core.runTip", localeId())}
              </p>
              <div class="mb-0.5 font-650">
                {t("coach.sec.core", localeId())} · {localizeCoachFace(runSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-run-mode>
                  {runSnap()!.mode === "pipe5"
                    ? t("coach.runModePipe5", localeId())
                    : t("coach.runModeSingle", localeId())}
                </span>
                <Show when={runSnap()!.expectOk !== null}>
                  <span class="cs-chip cs-chip--xs ml-1" data-run-expect>
                    {runSnap()!.expectOk ? localizeCoachFace("PASS", localeId()) : localizeCoachFace("FAIL", localeId())}
                  </span>
                </Show>
              </div>
              <pre class="mb-1 max-h-20 overflow-auto rounded bg-black/30 p-1 font-mono text-[8px] leading-snug" data-run-source>
                {runSnap()!.source}
              </pre>
              <Show when={runSnap()!.result}>
                <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-run-stats>
                  <span class="cs-chip cs-chip--xs" data-run-insts>
                    {t("coach.runInst", localeId())} {runSnap()!.result!.instructions}
                  </span>
                  <span class="cs-chip cs-chip--xs" data-run-cyc>
                    {t("coach.runCyc", localeId())} {runSnap()!.result!.cycles}
                  </span>
                  <span class="cs-chip cs-chip--xs" data-run-cpi>
                    CPI {runSnap()!.result!.cpi.toFixed(2)}
                  </span>
                  <Show when={runSnap()!.result!.stalls}>
                    <span class="cs-chip cs-chip--xs" data-run-stalls>
                      {t("coach.runStall", localeId())} {runSnap()!.result!.stalls}
                    </span>
                  </Show>
                </div>
              </Show>
              <p class="mb-0.5 font-mono text-[8px]" data-run-expect-line>
                {localizeCoachFace(runSnap()!.expectLine, localeId())}
              </p>
              <p class="mb-0.5 opacity-80" data-run-blurb>
                {localizeCoachFace(runSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] text-sky-100/90" data-run-takeaway>
                {localizeCoachFace(runSnap()!.takeaway, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-run-go
                onClick={() => {
                  setRunArmed(true);
                  const s = buildCoreRunSnap({
                    demoId: runDemo(),
                    mode: runMode(),
                    ran: true,
                    locale: localeId(),
                  });
                  status(localizeCoachFace(s.takeaway, localeId()) + " · " + localizeCoachFace(s.expectLine, localeId()));
                }}
              >{t("coach.runCore", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-run-pipe
                onClick={() => {
                  setRunMode((m) => (m === "single" ? "pipe5" : "single"));
                  setRunArmed(false);
                  status(localizeCoachFace("Mode toggled — run again", localeId()));
                }}
              >{t("coach.mode", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-run-next
                onClick={() => {
                  const n = nextCoreDemo(runDemo());
                  setRunDemo(n);
                  setRunArmed(false);
                  status(localizeCoachFace(buildCoreRunSnap({ demoId: n, mode: runMode(), ran: false, locale: localeId() }).title, localeId()));
                }}
              >{t("coach.nextDemo", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "su" && suSnap()}>
            <div class="text-[9px]" data-setuphold-coach data-su-phase={suSnap()!.phase}>
              <div class="mb-0.5 font-650">
                {t("coach.sec.setupHold", localeId())} · {localizeCoachFace(suSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-su-flags>
                  su={suSnap()!.setupOk ? t("coach.ok", localeId()) : t("coach.fail", localeId())} · h={suSnap()!.holdOk ? t("coach.ok", localeId()) : t("coach.fail", localeId())}
                </span>
              </div>
              <div class="mb-1 flex flex-wrap gap-1 font-mono" data-su-pins>
                <span class="cs-chip cs-chip--xs" data-su-clk>
                  CLK={suSnap()!.clk}
                </span>
                <span class="cs-chip cs-chip--xs" data-su-d>
                  D={suSnap()!.d}
                </span>
                <span class="cs-chip cs-chip--xs" data-su-q>
                  Q={suSnap()!.q}
                </span>
              </div>
              <p class="mb-0.5 font-mono text-[8px] opacity-80" data-su-contract>
                {localizeCoachFace(suSnap()!.contract, localeId())}
              </p>
              <p class="mb-1 opacity-80" data-su-blurb>
                {localizeCoachFace(suSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] opacity-70" data-su-takeaway>
                {localizeCoachFace(suSnap()!.takeaway, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-su-next data-su-step
                onClick={() => {
                  const n = nextSetupHoldPhase(suPhase());
                  setSuPhase(n);
                  status(localizeCoachFace(buildSetupHoldSnap(n, localeId()).title, localeId()));
                }}
              >{t("coach.nextBeat", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-su-hold-fail
                onClick={() => {
                  setSuPhase("hold_fail");
                  status(localizeCoachFace(buildSetupHoldSnap("hold_fail", localeId()).title, localeId()));
                }}
              >{t("coach.holdFail", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-su-setup-fail
                onClick={() => {
                  setSuPhase("setup_fail");
                  status(localizeCoachFace(buildSetupHoldSnap("setup_fail", localeId()).title, localeId()));
                }}
              >{t("coach.setupFail", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "dp" && dpSnap()}>
            <div class="text-[9px]" data-datapath-coach data-dp-inst={dpSnap()!.inst}>
              <div class="mb-0.5 font-650">
                {t("coach.sec.datapath", localeId())} · {localizeCoachFace(dpSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1 font-mono" data-dp-asm>
                  {dpSnap()!.asm}
                </span>
              </div>
              <div class="mb-1 flex flex-wrap gap-0.5" data-dp-blocks>
                <For each={["PC", "IMEM", "RF", "ALU", "DMEM", "NPC"] as const}>
                  {(b) => (
                    <span
                      class={`cs-chip cs-chip--xs ${dpSnap()!.active.includes(b) ? "cs-chip--on" : "opacity-40"}`}
                      data-dp-block={b}
                      data-dp-active={dpSnap()!.active.includes(b) ? "1" : "0"}
                    >
                      {b}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-0.5 font-mono text-[8px]" data-dp-path>
                {localizeCoachFace(dpSnap()!.pathLine, localeId())}
              </p>
              <p class="mb-0.5 font-mono text-[8px] opacity-80" data-dp-ctrl>
                {localizeCoachFace(dpSnap()!.ctrlLine, localeId())}
              </p>
              <p class="mb-0.5 opacity-80" data-dp-blurb>
                {localizeCoachFace(dpSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] text-sky-100/90" data-dp-takeaway>
                {localizeCoachFace(dpSnap()!.takeaway, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-dp-next
                onClick={() => {
                  const n = nextDpInst(dpInst());
                  setDpInst(n);
                  status(localizeCoachFace(buildDatapathSnap(n, localeId()).takeaway, localeId()));
                }}
              >{t("coach.nextInst", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "cnt" && cntSnap()}>
            <div class="text-[9px]" data-counter-coach data-counter-width={cntSnap()!.width}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(cntSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-counter-q>
                  Q={cntSnap()!.bits}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-counter-next>
                  →{cntSnap()!.nextBits}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-0.5 font-mono text-[8px]" data-counter-bits>
                <For each={cntSnap()!.bits.split("")}>
                  {(b, i) => (
                    <span class="cs-chip cs-chip--xs" data-counter-bit={i()}>
                      b{i()}={b}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-0.5 font-mono text-[8px]" data-counter-formula>
                {localizeCoachFace(cntSnap()!.formula, localeId())}
              </p>
              <p class="mb-1 opacity-80" data-counter-blurb>
                {localizeCoachFace(cntSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-counter-clock
                onClick={() => {
                  const m = (1 << cntWidth()) - 1;
                  const nq = (cntQ() + 1) & m;
                  setCntQ(nq);
                  status(t("coach.counterSnap", localeId()).replace("{bits}", buildCounterSnap({ width: cntWidth(), q: nq, locale: localeId() }).bits));
                }}
              >{t("coach.posedgePlus1", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-counter-reset
                onClick={() => {
                  setCntQ(0);
                  status(localizeCoachFace("Counter reset", localeId()));
                }}
              >{t("coach.reset0", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-counter-wrap-demo
                onClick={() => {
                  const m = (1 << cntWidth()) - 1;
                  setCntQ(m);
                  status(localizeCoachFace("Armed at max — next +1 wraps to 0", localeId()));
                }}
              >{t("coach.armWrap", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "edge" && edgeSnap()}>
            <div class="text-[9px]" data-edge-coach data-edge-y={edgeSnap()!.y}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(edgeSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-edge-y-chip>
                  Y={edgeSnap()!.y}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-edge-last>
                  {localizeCoachFace(edgeSnap()!.lastOp, localeId())}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-edge-state>
                <span class="cs-chip cs-chip--xs" data-edge-a-chip>
                  A={edgeSnap()!.a}
                </span>
                <span class="cs-chip cs-chip--xs" data-edge-q-chip>
                  Q={edgeSnap()!.q}
                </span>
              </div>
              <p class="mb-0.5 font-mono text-[8px]" data-edge-formula>
                {localizeCoachFace(edgeSnap()!.formula, localeId())}
              </p>
              <p class="mb-1 opacity-80" data-edge-blurb>
                {localizeCoachFace(edgeSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-edge-a
                onClick={() => setEdgeA((v) => (v ? 0 : 1))}
              >{t("coach.toggleA", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-edge-clock
                onClick={() => {
                  const y = edgeY(edgeA(), edgeQ());
                  setEdgeQ(edgeA());
                  setEdgeLast(y ? "pulsed" : "sampled");
                  status(localizeCoachFace(y ? "Rise pulse then Q←A" : "Sampled A into Q", localeId()));
                }}
              >{t("coach.posedgeClk", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-edge-reset
                onClick={() => {
                  setEdgeA(0);
                  setEdgeQ(0);
                  setEdgeLast("reset");
                  status(localizeCoachFace("Edge detector reset", localeId()));
                }}
              >{t("coach.reset", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-edge-rise-demo
                onClick={() => {
                  setEdgeA(0);
                  setEdgeQ(0);
                  setEdgeLast("armed");
                  setEdgeA(1);
                  status(localizeCoachFace("A rose while Q=0 — Y should pulse", localeId()));
                }}
              >{t("coach.demoRise", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "rip" && ripSnap()}>
            <div class="text-[9px]" data-ripple-coach data-ripple-demo data-ripple-depth={ripSnap()!.depth}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(ripSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-ripple-sum>
                  {localizeCoachFace(ripSnap()!.formula, localeId())}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-ripple-depth-chip>
                  {t("coach.chip.depth", localeId())} {ripSnap()!.depth}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-ripple-carries>
                <For each={ripSnap()!.carries}>
                  {(c, i) => (
                    <span class="cs-chip cs-chip--xs" data-ripple-c={i()}>
                      c{i()}={c}
                    </span>
                  )}
                </For>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-ripple-bits>
                <For each={ripSnap()!.bitSums}>
                  {(s, i) => (
                    <span class="cs-chip cs-chip--xs" data-ripple-s={i()}>
                      s{i()}={s}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-1 opacity-80" data-ripple-blurb>
                {localizeCoachFace(ripSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-ripple-a
                onClick={() => setRipA((v) => (v + 1) & 15)}
              >
                A=0x{ripA().toString(16)}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-ripple-b
                onClick={() => setRipB((v) => (v + 3) & 15)}
              >
                B=0x{ripB().toString(16)}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-ripple-max
                onClick={() => {
                  setRipA(15);
                  setRipB(15);
                  status(localizeCoachFace("Max nibble — watch Cout", localeId()));
                }}
              >
                A=B=F
              </button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "hdl" && hdlSnap()}>
            <div class="text-[9px]" data-hdl-coach data-hdl-case={hdlSnap()!.caseId}>
              <div class="mb-0.5 font-650">
                {t("coach.sec.hdl", localeId())} · {localizeCoachFace(hdlSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-hdl-pins>
                  {localizeCoachFace(hdlSnap()!.pinLine, localeId())}
                </span>
              </div>
              <pre class="mb-1 max-h-24 overflow-auto rounded bg-black/30 p-1 font-mono text-[8px] leading-snug" data-hdl-source>
                {hdlSnap()!.source}
              </pre>
              <div class="mb-1 flex flex-wrap gap-1" data-hdl-port-list>
                <For each={hdlSnap()!.inputs}>
                  {(p) => (
                    <span class="cs-chip cs-chip--xs" data-hdl-in={p}>
                      {t("coach.chip.in", localeId())} {p}
                    </span>
                  )}
                </For>
                <For each={hdlSnap()!.outputs}>
                  {(p) => (
                    <span class="cs-chip cs-chip--xs" data-hdl-out={p}>
                      {t("coach.chip.out", localeId())} {p}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-0.5 opacity-80" data-hdl-blurb>
                {localizeCoachFace(hdlSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] text-sky-100/90" data-hdl-takeaway>
                {localizeCoachFace(hdlSnap()!.takeaway, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-hdl-next
                onClick={() => {
                  const n = nextHdlCase(hdlCase());
                  setHdlCase(n);
                  status(localizeCoachFace(buildHdlSnap(n, localeId()).takeaway, localeId()));
                }}
              >{t("coach.nextCase", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "npc" && npcSnap()}>
            <div class="text-[9px]" data-npc-coach data-npc-taken={npcSnap()!.taken ? "1" : "0"}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(npcSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-npc-next>
                  {t("coach.npc.next", localeId())} 0x{npcSnap()!.next.toString(16)}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-npc-mode>
                  {npcSnap()!.taken ? localizeCoachFace("taken", localeId()) : localizeCoachFace("seq", localeId())}
                </span>
              </div>
              <p class="mb-0.5 font-mono text-[8px]" data-npc-formula>
                {localizeCoachFace(npcSnap()!.formula, localeId())}
              </p>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-npc-vals>
                <span class="cs-chip cs-chip--xs" data-npc-pc>
                  {t("coach.npc.pc", localeId())} 0x{npcSnap()!.pc.toString(16)}
                </span>
                <span class="cs-chip cs-chip--xs" data-npc-tgt>
                  {t("coach.npc.tgt", localeId())} 0x{npcSnap()!.tgt.toString(16)}
                </span>
                <span class="cs-chip cs-chip--xs" data-npc-seq>
                  PC+4 0x{(npcSnap()!.pc + 4).toString(16)}
                </span>
              </div>
              <p class="mb-1 opacity-80" data-npc-blurb>
                {localizeCoachFace(npcSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-npc-taken
                onClick={() => setNpcTaken((v) => !v)}
              >
                TAKEN={npcTaken() ? 1 : 0}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-npc-bump-pc
                onClick={() => setNpcPc((p) => p + 4)}
              >{t("coach.pcPlus4", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-npc-bump-tgt
                onClick={() => setNpcTgt((t) => t + 0x10)}
              >{t("coach.tgtPlus", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-npc-take-demo
                onClick={() => {
                  setNpcTaken(true);
                  status(localizeCoachFace("Taken — NEXT must equal TGT", localeId()));
                }}
              >{t("coach.forceTaken", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "shl" && shiftSnap()}>
            <div class="text-[9px]" data-shift-coach data-shift-s={shiftSnap()!.s}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(shiftSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-shift-y>
                  Y={shiftSnap()!.y1}{shiftSnap()!.y0}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-shift-mode>
                  {shiftSnap()!.s ? localizeCoachFace("<<1", localeId()) : localizeCoachFace("pass", localeId())}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-shift-wires>
                <span class="cs-chip cs-chip--xs" data-shift-in>
                  A={shiftSnap()!.a1}{shiftSnap()!.a0}
                </span>
                <span class="cs-chip cs-chip--xs" data-shift-out>
                  Y={shiftSnap()!.y1}{shiftSnap()!.y0}
                </span>
              </div>
              <p class="mb-0.5 font-mono text-[8px]" data-shift-formula>
                {localizeCoachFace(shiftSnap()!.formula, localeId())}
              </p>
              <p class="mb-1 opacity-80" data-shift-blurb>
                {localizeCoachFace(shiftSnap()!.blurb, localeId())}
              </p>
              <button type="button" class="cs-btn cs-btn--xs" data-shift-a1 onClick={() => setShA1((v) => (v ? 0 : 1))}>
                A1={shA1()}
              </button>
              <button type="button" class="cs-btn cs-btn--xs ml-1" data-shift-a0 onClick={() => setShA0((v) => (v ? 0 : 1))}>
                A0={shA0()}
              </button>
              <button type="button" class="cs-btn cs-btn--xs ml-1" data-shift-s onClick={() => setShS((v) => (v ? 0 : 1))}>
                S={shS()}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-shift-demo
                onClick={() => {
                  setShA1(1);
                  setShA0(1);
                  setShS(1);
                  status(localizeCoachFace("<<1 of 11 → Y=10 (zero fill LSB)", localeId()));
                }}
              >
                {t("coach.demoShift", localeId())}
              </button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "mem" && memSnap()}>
            <div class="text-[9px]" data-mem-coach data-mem-we={memSnap()!.we}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(memSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-mem-q>
                  Q={memSnap()!.q}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-mem-dnext>
                  D→{memSnap()!.dNext}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-mem-last>
                  {localizeCoachFace(memSnap()!.lastOp, localeId())}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-mem-pins>
                <span class="cs-chip cs-chip--xs" data-mem-we-chip>
                  WE={memSnap()!.we}
                </span>
                <span class="cs-chip cs-chip--xs" data-mem-din-chip>
                  Din={memSnap()!.din}
                </span>
              </div>
              <p class="mb-0.5 font-mono text-[8px]" data-mem-formula>
                {localizeCoachFace(memSnap()!.formula, localeId())}
              </p>
              <p class="mb-1 opacity-80" data-mem-blurb>
                {localizeCoachFace(memSnap()!.blurb, localeId())}
              </p>
              <button type="button" class="cs-btn cs-btn--xs" data-mem-we onClick={() => setMemWe((v) => (v ? 0 : 1))}>{t("coach.toggleWe", localeId())}</button>
              <button type="button" class="cs-btn cs-btn--xs ml-1" data-mem-din onClick={() => setMemDin((v) => (v ? 0 : 1))}>{t("coach.toggleDin", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-mem-clock
                onClick={() => {
                  const n = membitDNext(memWe(), memDin(), memQ());
                  setMemQ(n);
                  setMemLast(memWe() ? localizeCoachFace("load", localeId()) : localizeCoachFace("hold", localeId()));
                  status(localizeCoachFace(memWe() ? "Loaded Din on posedge" : "Held Q on posedge", localeId()));
                }}
              >{t("coach.posedgeClk", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-mem-hold-demo
                onClick={() => {
                  setMemWe(0);
                  setMemDin(1);
                  status(localizeCoachFace("WE=0 · Din ignored — next edge holds Q", localeId()));
                }}
              >{t("coach.proveHold", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "alu" && aluSnap()}>
            <div class="text-[9px]" data-alu-coach data-alu-op={aluSnap()!.op}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(aluSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-alu-op-name>
                  {aluSnap()!.opName}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-alu-y>
                  Y={aluSnap()!.y}
                </span>
                <Show when={aluSnap()!.op === 3}>
                  <span class="cs-chip cs-chip--xs ml-1" data-alu-cout>
                    Cout={aluSnap()!.cout}
                  </span>
                </Show>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-alu-lanes>
                <For each={["XOR", "OR", "AND", "ADD"] as const}>
                  {(name, i) => (
                    <button
                      type="button"
                      class={`cs-chip cs-chip--xs ${aluOp() === i() ? "cs-chip--on" : ""}`}
                      data-alu-lane={i()}
                      onClick={() => setAluOp(i() as 0 | 1 | 2 | 3)}
                    >
                      {name}
                    </button>
                  )}
                </For>
              </div>
              <p class="mb-0.5 font-mono text-[8px]" data-alu-formula>
                {localizeCoachFace(aluSnap()!.formula, localeId())}
              </p>
              <p class="mb-1 opacity-80" data-alu-blurb>
                {localizeCoachFace(aluSnap()!.blurb, localeId())}
              </p>
              <button type="button" class="cs-btn cs-btn--xs" data-alu-a onClick={() => setAluA((v) => (v ? 0 : 1))}>
                A={aluA()}
              </button>
              <button type="button" class="cs-btn cs-btn--xs ml-1" data-alu-b onClick={() => setAluB((v) => (v ? 0 : 1))}>
                B={aluB()}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-alu-op
                onClick={() => setAluOp(nextAluOp(aluOp()))}
              >{t("coach.nextOp", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "rf" && rfSnap()}>
            <div class="text-[9px]" data-rf-coach data-rf-width={rfSnap()!.width} data-rf-we={rfSnap()!.we}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(rfSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-rf-q>
                  Q={rfSnap()!.q}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-rf-last>
                  {localizeCoachFace(rfSnap()!.lastOp, localeId())}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-rf-slots>
                <For each={rfSnap()!.slots}>
                  {(bit, i) => (
                    <span
                      class={`cs-chip cs-chip--xs ${i() === rfSnap()!.sel ? "cs-chip--on" : ""}`}
                      data-rf-slot={i()}
                    >
                      R{i()}={bit}
                    </span>
                  )}
                </For>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-rf-ports>
                <span class="cs-chip cs-chip--xs" data-rf-sel-chip>
                  SEL={rfSnap()!.selBits}
                </span>
                <span class="cs-chip cs-chip--xs" data-rf-d-chip>
                  D={rfSnap()!.d}
                </span>
                <span class="cs-chip cs-chip--xs" data-rf-we-chip>
                  WE={rfSnap()!.we}
                </span>
              </div>
              <p class="mb-1 opacity-80" data-rf-blurb>
                {localizeCoachFace(rfSnap()!.blurb, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-rf-sel
                onClick={() => setRfSel((v) => (v + 1) % rfWidth())}
              >{t("coach.nextSel", localeId())}</button>
              <button type="button" class="cs-btn cs-btn--xs ml-1" data-rf-d onClick={() => setRfD((v) => (v ? 0 : 1))}>{t("coach.toggleD", localeId())}</button>
              <button type="button" class="cs-btn cs-btn--xs ml-1" data-rf-we onClick={() => setRfWe((v) => (v ? 0 : 1))}>{t("coach.toggleWe", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-rf-clock
                onClick={() => {
                  const r = writeRegfile(rfSlots(), { sel: rfSel(), we: rfWe(), d: rfD() });
                  setRfSlots(r.slots);
                  setRfLast(r.wrote ? `wrote slot ${rfSel()}` : "held");
                  status(r.wrote ? t("coach.rfWrote", localeId()).replace("{slot}", String(rfSel())) : t("coach.rfHold", localeId()));
                }}
              >{t("coach.posedgeClk", localeId())}</button>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "mux" && muxSnap()}>
            <div class="text-[9px]" data-mux-coach data-mux-s={muxSnap()!.s} data-mux-y={muxSnap()!.y}>
              <div class="mb-0.5 font-650">
                {localizeCoachFace(muxSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-mux-y-chip>
                  Y={muxSnap()!.y}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-mux-path>
                  {muxSnap()!.s ? localizeCoachFace("B path", localeId()) : localizeCoachFace("A path", localeId())}
                </span>
              </div>
              <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[8px]" data-mux-pins>
                <span class={`cs-chip cs-chip--xs ${!muxSnap()!.s ? "cs-chip--on" : ""}`} data-mux-lane-a>
                  A={muxSnap()!.a}
                </span>
                <span class={`cs-chip cs-chip--xs ${muxSnap()!.s ? "cs-chip--on" : ""}`} data-mux-lane-b>
                  B={muxSnap()!.b}
                </span>
                <span class="cs-chip cs-chip--xs" data-mux-s-chip>
                  S={muxSnap()!.s}
                </span>
              </div>
              <p class="mb-0.5 font-mono text-[8px]" data-mux-formula>
                {localizeCoachFace(muxSnap()!.formula, localeId())}
              </p>
              <p class="mb-1 opacity-80" data-mux-blurb>
                {localizeCoachFace(muxSnap()!.blurb, localeId())}
              </p>
              <button type="button" class="cs-btn cs-btn--xs" data-mux-a onClick={() => setMuxA((v) => (v ? 0 : 1))}>{t("coach.toggleA", localeId())}</button>
              <button type="button" class="cs-btn cs-btn--xs ml-1" data-mux-b onClick={() => setMuxB((v) => (v ? 0 : 1))}>{t("coach.toggleB", localeId())}</button>
              <button type="button" class="cs-btn cs-btn--xs ml-1" data-mux-s onClick={() => setMuxS((v) => (v ? 0 : 1))}>{t("coach.toggleS", localeId())}</button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-mux-prove
                onClick={() => {
                  setMuxA(0);
                  setMuxB(1);
                  setMuxS(0);
                  status(localizeCoachFace("S=0 → Y must follow A (0), ignore B", localeId()));
                }}
              >{t("coach.proveS0", localeId())}</button>
            </div>
          </Show>
          
          <Show when={labCoachTab() === "add" && addSnap()}>
            <div class="text-[9px]" data-add-coach data-add-mode={addSnap()!.mode}>
              <p class="mb-1 text-[8px] text-sky-100/90" data-add-rule>
                {t("coach.rule.addStamp", localeId())}
              </p>
              <Show when={addSnap()!.mode === "eq" || addSnap()!.mode === "gt"}>
                <div>
                  <div class="mb-0.5 font-650">
                    {localizeCoachFace(addSnap()!.title, localeId())} Y={addSnap()!.y}
                    <span class="cs-chip cs-chip--xs ml-1" data-add-y>
                      {addSnap()!.mode === "eq" ? localizeCoachFace("EQ", localeId()) : localizeCoachFace("GT", localeId())}={addSnap()!.y}
                    </span>
                  </div>
                  <p class="mb-0.5 font-mono" data-add-formula>
                    {localizeCoachFace(addSnap()!.formula, localeId())}
                  </p>
                  <p class="mb-1 opacity-80" data-add-blurb>{localizeCoachFace(addSnap()!.blurb, localeId())}</p>
                  <button type="button" class="cs-btn cs-btn--xs" data-add-a onClick={() => setAddA((v) => (v ? 0 : 1))}>
                    A={addA()}
                  </button>
                  <button type="button" class="cs-btn cs-btn--xs ml-1" data-add-b onClick={() => setAddB((v) => (v ? 0 : 1))}>
                    B={addB()}
                  </button>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs ml-1"
                    data-add-match
                    onClick={() => {
                      setAddA(1);
                      setAddB(1);
                    }}
                  >{t("coach.abEq1", localeId())}</button>
                </div>
              </Show>
              <Show when={addSnap()!.mode === "half" || addSnap()!.mode === "full"}>
                <div>
                  <div class="mb-0.5 font-650">
                    {localizeCoachFace(addSnap()!.title, localeId())} S={addSnap()!.sum} C={addSnap()!.cout}
                  </div>
                  <p class="mb-0.5 font-mono" data-add-formula>
                    {localizeCoachFace(addSnap()!.formula, localeId())}
                  </p>
                  <p class="mb-1 opacity-80" data-add-blurb>{localizeCoachFace(addSnap()!.blurb, localeId())}</p>
                  <button type="button" class="cs-btn cs-btn--xs" data-add-a onClick={() => setAddA((v) => (v ? 0 : 1))}>
                    A={addA()}
                  </button>
                  <button type="button" class="cs-btn cs-btn--xs ml-1" data-add-b onClick={() => setAddB((v) => (v ? 0 : 1))}>
                    B={addB()}
                  </button>
                  <Show when={addSnap()!.mode === "full"}>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs ml-1"
                      data-add-cin
                      onClick={() => setAddCin((v) => (v ? 0 : 1))}
                    >
                      Cin={addCin()}
                    </button>
                  </Show>
                </div>
              </Show>
            </div>
          </Show>

          
          <Show when={labCoachTab() === "isa" && microSnap()}>
            <div
              class="text-[9px] leading-snug"
              data-isa-coach
              data-micro-coach
              data-isa-case={microSnap()!.caseId}
              data-isa-cost={microSnap()!.decodeCost}
            >
              <div class="mb-0.5 font-650">
                {t("coach.sec.isa", localeId())} · {localizeCoachFace(microSnap()!.title, localeId())}
                <span class="cs-chip cs-chip--xs ml-1" data-isa-cost-chip>
                  {t("coach.chip.decode", localeId())}{" "}
                  {microSnap()!.decodeCost === "low"
                    ? t("coach.decodeCost.low", localeId())
                    : microSnap()!.decodeCost === "high"
                      ? t("coach.decodeCost.high", localeId())
                      : t("coach.decodeCost.mid", localeId())}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-isa-uop-count>
                  {microSnap()!.microOps.length}{" "}
                  {microSnap()!.microOps.length === 1
                    ? t("coach.isa.uop", localeId())
                    : t("coach.isa.uops", localeId())}
                </span>
              </div>
              <p class="mb-0.5 font-mono" data-isa-x86>
                {t("coach.isa.x86", localeId())}: {microSnap()!.x86Surface}
              </p>
              <div class="mb-0.5" data-isa-uops>
                <For each={microSnap()!.microOps}>
                  {(u) => (
                    <div class="cs-chip cs-chip--xs mb-0.5 block w-full text-left" data-isa-uop={u.id}>
                      {t("coach.isa.uop", localeId())} {u.label} — {localizeCoachFace(u.note, localeId())}
                    </div>
                  )}
                </For>
              </div>
              <p class="mb-0.5 opacity-90" data-isa-rv>
                {t("coach.isa.rv", localeId())}: {localizeCoachFace(microSnap()!.rvAnalog, localeId())}
              </p>
              <p class="mb-0.5 opacity-80" data-isa-blurb>
                {localizeCoachFace(microSnap()!.blurb, localeId())}
              </p>
              <p class="mb-1 text-[8px] text-sky-100/90" data-isa-takeaway>
                {localizeCoachFace(microSnap()!.takeaway, localeId())}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-isa-next
                onClick={() => {
                  const n = nextMicroCase(microCase());
                  setMicroCase(n);
                  status(localizeCoachFace(buildMicroSnap(n, localeId()).takeaway, localeId()));
                }}
              >{t("coach.nextCase", localeId())}</button>
            </div>
          </Show>
        </div>
      </div>
    </Show>
  );
}
