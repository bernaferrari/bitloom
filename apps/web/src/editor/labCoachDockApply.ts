import {
  labCoachEmptyCacheLines,
  labCoachEmptyKMap,
  labCoachInitialMetaState,
  type LabCoachMissionReset,
} from "./labCoachMissionReset";
import type { LabCoachDockState } from "./labCoachDockState";

export function applyLabCoachMissionReset(
  patch: LabCoachMissionReset | null,
  s: LabCoachDockState,
): void {
  if (!patch) return;
  s.setLabCoachExpanded(patch.expanded);
  if (patch.tab) {
    s.setLabCoachTab(patch.tab);
    s.setLabCoachDomainFilter(patch.domainFilter);
  } else {
    s.setLabCoachDomainFilter(null);
  }
  if (patch.bits) s.setBits(patch.bits);
  if (patch.pipeScenario) s.setPipeScenario(patch.pipeScenario);
  if (patch.fsm) {
    s.setFsmState(patch.fsm.state);
    s.setFsmTrace(patch.fsm.trace);
    s.setFsmY(patch.fsm.y);
  }
  if (patch.cmosVin !== undefined) s.setCmosVin(patch.cmosVin);
  if (patch.fpCaseId) s.setFpCaseId(patch.fpCaseId);
  if (patch.cpiScenario) s.setCpiScenario(patch.cpiScenario);
  if (patch.microCase) s.setMicroCase(patch.microCase);
  if (patch.mux) {
    s.setMuxA(patch.mux.a);
    s.setMuxB(patch.mux.b);
    s.setMuxS(patch.mux.s);
  }
  if (patch.add) {
    s.setAddA(patch.add.a);
    s.setAddB(patch.add.b);
    s.setAddCin(patch.add.cin);
  }
  if (patch.rf) {
    s.setRfWidth(patch.rf.width);
    s.setRfSel(patch.rf.sel);
    s.setRfWe(patch.rf.we);
    s.setRfD(patch.rf.d);
    s.setRfSlots(patch.rf.slots);
    s.setRfLast(patch.rf.last);
  }
  if (patch.alu) {
    s.setAluA(patch.alu.a);
    s.setAluB(patch.alu.b);
    s.setAluOp(patch.alu.op);
  }
  if (patch.mem) {
    s.setMemWe(patch.mem.we);
    s.setMemDin(patch.mem.din);
    s.setMemQ(patch.mem.q);
    s.setMemLast(patch.mem.last);
  }
  if (patch.shift) {
    s.setShA1(patch.shift.a1);
    s.setShA0(patch.shift.a0);
    s.setShS(patch.shift.s);
  }
  if (patch.npc) {
    s.setNpcPc(patch.npc.pc);
    s.setNpcTgt(patch.npc.tgt);
    s.setNpcTaken(patch.npc.taken);
  }
  if (patch.hdlCase) s.setHdlCase(patch.hdlCase);
  if (patch.rip) {
    s.setRipA(patch.rip.a);
    s.setRipB(patch.rip.b);
  }
  if (patch.edge) {
    s.setEdgeA(patch.edge.a);
    s.setEdgeQ(patch.edge.q);
    s.setEdgeLast(patch.edge.last);
  }
  if (patch.cnt) {
    s.setCntWidth(patch.cnt.width);
    s.setCntQ(patch.cnt.q);
  }
  if (patch.dpInst) s.setDpInst(patch.dpInst);
  if (patch.suPhase) s.setSuPhase(patch.suPhase);
  if (patch.run) {
    s.setRunDemo(patch.run.demo);
    s.setRunMode(patch.run.mode);
    s.setRunArmed(patch.run.armed);
  }
  if (patch.syn) {
    s.setSynId(patch.syn.id);
    s.setSynReveal(patch.syn.reveal);
  }
  if (patch.nand) {
    s.setNandA(patch.nand.a);
    s.setNandB(patch.nand.b);
  }
  if (patch.ringQ) s.setRingQ(patch.ringQ);
  if (patch.romMem) s.setRomMem(patch.romMem);
  if (patch.kmap) s.setKmapCells(labCoachEmptyKMap());
  if (patch.meta) s.setMetaState(labCoachInitialMetaState());
  if (patch.mutex) {
    s.setMutexLamps(patch.mutex.lamps);
    s.setTrafQ1(patch.mutex.q1);
    s.setTrafQ0(patch.mutex.q0);
  }
  if (patch.cache) {
    s.setCacheLines(labCoachEmptyCacheLines());
    s.setCacheHits(0);
    s.setCacheMisses(0);
    s.setCacheStream(0);
  }
}
