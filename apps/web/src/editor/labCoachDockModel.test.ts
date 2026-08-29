import { describe, expect, it } from "vitest";
import { domainLabel, faceLiving, tabLabel } from "./labCoachCopy";
import { labCoachMissionReset } from "./labCoachMissionReset";
import {
  buildLabCoachTabs,
  isLivingTabLabel,
  isRvDecodeLaneMission,
  isSrJkMission,
  isTrafficMutexMission,
  labCoachSeqSnap,
} from "./labCoachTabsModel";
import {
  labCoachBitsWrapLabel,
  labCoachKmapSop,
  labCoachPipeBubbleAttr,
  labCoachPipeStageCell,
} from "./labCoachEarlyView";
import {
  labCoachCacheAmatLabel,
  labCoachCacheHitMiss,
  labCoachCacheLineLabel,
  labCoachCacheMissPct,
  labCoachFsmActiveAttr,
  labCoachFsmInputPin,
  labCoachFsmIsMealy,
  labCoachFsmNodeLabel,
  labCoachFsmResetNote,
  labCoachFsmToggleInput,
  labCoachFsmTraceLine,
  labCoachFsmTraceTail,
} from "./labCoachPipeBitsView";
import { labCoachFlagAttr, labCoachRfLastOp, labCoachToggleBit } from "./labCoachAluIoView";
import {
  labCoachJkArmNote,
  labCoachRingHotLabel,
  labCoachRingOneHotAttr,
  labCoachRingPosedgeNote,
  labCoachRingSeedNote,
  labCoachRingTitle,
  labCoachRomActiveAttr,
  labCoachRomXorNote,
  labCoachMutexBugLabel,
  labCoachMutexLegalNote,
  labCoachMutexMultiNote,
  labCoachSeqMatches,
  labCoachSeqToggle,
  labCoachSrKind,
  labCoachTrafficNextNote,
  MUTEX_LAMP_KEYS,
} from "./labCoachSeqMemView";
import {
  bumpNpcPc,
  bumpNpcTgt,
  labCoachAluLaneOn,
  labCoachMemDNextLabel,
  memHoldDemo,
  nextRfSel,
  npcForceTakenStatus,
  npcModeLabel,
  shiftDemo,
  shiftModeLabel,
} from "./labCoachNpcRfModel";
import { labCoachMoreLabel } from "./labCoachChromeModel";
import {
  snapCla,
  snapAdd,
  snapAlu,
  snapCpi,
  snapCnt,
  snapDelay,
  snapDp,
  snapEdge,
  snapFp,
  snapGray,
  snapHdl,
  snapHs,
  snapJk,
  snapMaj,
  snapMem,
  snapMeta,
  snapMicro,
  snapMutex,
  snapMux,
  snapNand,
  snapNpc,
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
  snapVolt,
} from "./labCoachSnaps";
import { initialMetaState } from "../lib/metaCoach";
import { labCoachDomain, preferredLabCoachTab } from "../lib/labCoachPolicy";

describe("lab coach copy", () => {
  it("appends Living Device when the face lacks it", () => {
    expect(faceLiving("Seq", "en")).toMatch(/Living Device/);
    expect(faceLiving("Seq", "pt-BR")).toMatch(/Dispositivo Vivo/);
  });

  it("does not double-stamp Living Device", () => {
    expect(faceLiving("Hazard · Living Device", "en")).toBe("Hazard · Living Device");
    expect(faceLiving("Risco · Dispositivo Vivo", "pt-BR")).toBe("Risco · Dispositivo Vivo");
  });

  it("falls back to catalog domain labels", () => {
    expect(domainLabel("bool", "en")).toBeTruthy();
    expect(domainLabel("unknown-domain", "en")).toBe("unknown-domain");
  });

  it("uses fallback tab label when i18n key is missing", () => {
    expect(tabLabel("not-a-real-tab", "Shl", "en")).toBe("Shl");
  });
});

describe("lab coach tabs + gates", () => {
  it("builds tabs only for present snaps, in dock order", () => {
    const tabs = buildLabCoachTabs({ seq: true, pipe: { cpi: 1 }, nand: { y: 0 } }, (spec) =>
      isLivingTabLabel(spec.label) ? `${spec.label} · Living Device` : spec.label,
    );
    expect(tabs.map((t) => t.id)).toEqual(["seq", "pipe", "nand"]);
    expect(tabs[0]!.label).toMatch(/Seq/);
  });

  it("gates seq snap on mission id", () => {
    expect(labCoachSeqSnap(null, 0, 1)).toBeNull();
    expect(labCoachSeqSnap("sf.and", 0, 1)).toBeNull();
    expect(labCoachSeqSnap("sf.reg-hold", 1, 0)).toEqual({ q: 1, d: 0 });
    expect(labCoachSeqSnap("sf.fsm-toggle", 0, 1)).toEqual({ q: 0, d: 1 });
  });

  it("detects traffic / jk / rv-decode lanes", () => {
    expect(isTrafficMutexMission("sf.traffic")).toBe(true);
    expect(isTrafficMutexMission("sf.mutex-light")).toBe(false);
    expect(isSrJkMission("sf.jk-ff")).toBe(true);
    expect(isSrJkMission("sf.sr-nor")).toBe(false);
    expect(isRvDecodeLaneMission("sf.rv-decode")).toBe(true);
    expect(isRvDecodeLaneMission("sf.rv32i-sum")).toBe(false);
  });
});

describe("lab coach mid-panel snaps", () => {
  it("builds rv / handshake / gray / cla only for matching missions", () => {
    expect(snapRv("sf.rv-decode", 0, 3, 1, false, "en")).toBeTruthy();
    expect(snapRv("sf.and", 0, 3, 1, false, "en")).toBeNull();
    expect(snapRvDecodeLane("sf.rv-decode", 0, 3, 1, "en")).toBeTruthy();
    expect(snapRvDecodeLane("sf.rv32i-sum", 0, 3, 1, "en")).toBeNull();
    expect(snapHs("sf.handshake", true, true, 0, 0, "", "en")).toBeTruthy();
    expect(snapHs("sf.and", true, true, 0, 0, "", "en")).toBeNull();
    expect(snapGray("sf.gray2", 0, "en")).toBeTruthy();
    expect(snapCla("sf.cla-idea", [1, 0, 1, 0], [1, 1, 0, 0], "en")).toBeTruthy();
  });

  it("builds meta / maj / delay / volt only for matching missions", () => {
    expect(snapMeta("sf.meta-sync", initialMetaState(), "en")).toBeTruthy();
    expect(snapMeta("sf.and", initialMetaState(), "en")).toBeNull();
    expect(snapMaj("sf.pla-sop", { a: 0, b: 0, c: 0 }, "en")).toBeTruthy();
    expect(snapDelay("sf.timing-delay", 0, -1, "en")).toBeTruthy();
    expect(snapVolt("sf.voltage", "cmos5", 2.5, "en")).toBeTruthy();
    expect(snapVolt("sf.and", "cmos5", 2.5, "en")).toBeNull();
  });
});

describe("lab coach seq/mem snaps", () => {
  it("builds mutex / pri / sr / rom only for matching missions", () => {
    expect(snapMutex("sf.mutex-light", { g: 1, y: 0, r: 0 }, null, "en")).toBeTruthy();
    expect(snapMutex("sf.and", { g: 1, y: 0, r: 0 }, null, "en")).toBeNull();
    expect(snapPri("sf.pri-enc", { a: 0, b: 0 }, "en")).toBeTruthy();
    expect(snapSrLatch("sf.sr-nor", 0, 0, 0, "en")).toBeTruthy();
    expect(snapJk("sf.jk-ff", 0, 0, 0, "en")).toBeTruthy();
    expect(snapJk("sf.sr-nor", 0, 0, 0, "en")).toBeNull();
    expect(snapRom("sf.rom-lut", 0, 0, [0, 1, 1, 0], "en")).toBeTruthy();
  });

  it("builds ring / fp / cpi / seq only for matching missions", () => {
    expect(snapRing("sf.ring3", [1, 0, 0], 0, "en")).toBeTruthy();
    expect(snapFp("sf.fp-order", "neg_vs_pos", "en")).toBeTruthy();
    expect(snapCpi("sf.cpi-reflect", "load_use", "en")).toBeTruthy();
    expect(snapSeq("sf.reg-hold", 0, 1)).toEqual({ q: 0, d: 1 });
    expect(snapSeq("sf.and", 0, 1)).toBeNull();
  });
});

describe("lab coach path/run snaps", () => {
  it("builds nand / syn / run / su only for matching missions", () => {
    expect(snapNand("sf.gate1-boss", 1, 1, "en")).toBeTruthy();
    expect(snapNand("sf.mux21", 1, 1, "en")).toBeNull();
    expect(snapSyn("sf.path-synth", "alu_select", "en")).toBeTruthy();
    expect(snapRun("sf.rv32i-sum", "sum3", "single", false, "en")).toBeTruthy();
    expect(snapSu("sf.setup-hold", "idle", "en")).toBeTruthy();
  });

  it("builds dp / cnt / edge / rip / hdl only for matching missions", () => {
    expect(snapDp("sf.datapath1", "add", "en")).toBeTruthy();
    expect(snapCnt("sf.counter2", 2, 0, "en")).toBeTruthy();
    expect(snapEdge("sf.edge-rise", 0, 0, "idle", "en")).toBeTruthy();
    expect(snapRip("sf.add-w4", 0xa, 0x6, "en")).toBeTruthy();
    expect(snapHdl("sf.code-and", "and2", "en")).toBeTruthy();
    expect(snapHdl("sf.and", "and2", "en")).toBeNull();
  });
});

describe("lab coach alu/io snaps", () => {
  it("builds npc / shl / mem / alu only for matching missions", () => {
    expect(snapNpc("sf.branch-pc", 0x100, 0x140, false, "en")).toBeTruthy();
    expect(snapShift("sf.shift2", 1, 0, 0, "en")).toBeTruthy();
    expect(snapMem("sf.mem-bit", 0, 1, 0, "idle", "en")).toBeTruthy();
    expect(snapAlu("sf.alu-bit", 1, 1, 0, "en")).toBeTruthy();
    expect(snapAlu("sf.blink", 1, 1, 0, "en")).toBeNull();
  });

  it("builds rf / mux / add / isa only for matching missions", () => {
    expect(snapRf("sf.regfile2", 2, 0, 0, 1, [0, 0], "idle", "en")).toBeTruthy();
    expect(snapMux("sf.mux21", 0, 1, 0, "en")).toBeTruthy();
    expect(snapAdd("sf.half-add", 1, 1, 0, "en")).toBeTruthy();
    expect(snapMicro("sf.x86-micro", "load_rm", "en")).toBeTruthy();
    expect(snapMicro("sf.blink", "load_rm", "en")).toBeNull();
  });
});

describe("lab coach early view", () => {
  it("formats pipe stage cells and kmap SOP fallback", () => {
    expect(labCoachPipeStageCell({ bubble: true })).toBe("bubble");
    expect(labCoachPipeStageCell({ inst: "LW", forwardFrom: "M" })).toBe("LW ←M");
    expect(labCoachKmapSop(undefined)).toBe("SOP?");
    expect(labCoachKmapSop("A+B")).toBe("A+B");
    expect(labCoachBitsWrapLabel()).toBe("+1 wrap");
    expect(labCoachPipeBubbleAttr(true)).toBe("1");
    expect(labCoachPipeBubbleAttr(false)).toBe("0");
  });
});

describe("lab coach alu/io view", () => {
  it("maps taken/write flags and bit toggles", () => {
    expect(labCoachFlagAttr(true)).toBe("1");
    expect(labCoachFlagAttr(false)).toBe("0");
    expect(labCoachRfLastOp(true, 2)).toBe("wrote slot 2");
    expect(labCoachRfLastOp(false, 0)).toBe("held");
    expect(labCoachToggleBit(1)).toBe(0);
    expect(labCoachToggleBit(0)).toBe(1);
  });
});

describe("lab coach pipe/bits view", () => {
  it("formats FSM nodes and cache lines", () => {
    expect(labCoachFsmActiveAttr(true)).toBe("1");
    expect(labCoachFsmNodeLabel("S0", "1")).toBe("S0·1");
    expect(labCoachFsmNodeLabel("S0", undefined)).toBe("S0");
    expect(labCoachFsmInputPin("toggle")).toBe("T");
    expect(labCoachFsmInputPin("seq10")).toBe("A");
    expect(labCoachFsmToggleInput("0")).toBe("1");
    expect(labCoachFsmResetNote()).toBe("FSM reset");
    expect(labCoachFsmTraceLine("S0", "1", "S1", "0")).toBe("S0/A=1→S1 Y=0");
    expect(labCoachCacheHitMiss(true)).toBe("HIT");
    expect(labCoachCacheLineLabel(2, true, 7)).toBe("L2:t7");
    expect(labCoachCacheLineLabel(1, false, 0)).toBe("L1:inv");
    expect(labCoachCacheMissPct(0.25)).toBe("25%");
    expect(labCoachFsmIsMealy("seq10")).toBe(true);
    expect(labCoachFsmIsMealy("toggle")).toBe(false);
    expect(labCoachFsmTraceTail(["a", "b", "c", "d", "e"], 3)).toBe("c · d · e");
    expect(labCoachCacheAmatLabel(2.5)).toBe("AMAT 2.5");
  });
});

describe("lab coach npc/rf model", () => {
  it("bumps NPC, labels modes, and cycles RF select", () => {
    expect(bumpNpcPc(0x100)).toBe(0x104);
    expect(bumpNpcTgt(0x200)).toBe(0x210);
    expect(npcModeLabel(true)).toBe("taken");
    expect(npcModeLabel(false)).toBe("seq");
    expect(npcForceTakenStatus()).toMatch(/TGT/);
    expect(shiftModeLabel(1)).toBe("<<1");
    expect(shiftModeLabel(0)).toBe("pass");
    expect(shiftDemo()).toMatchObject({ a1: 1, a0: 1, s: 1 });
    expect(memHoldDemo().we).toBe(0);
    expect(nextRfSel(3, 4)).toBe(0);
    expect(labCoachAluLaneOn(3, 3)).toBe(true);
    expect(labCoachAluLaneOn(1, 3)).toBe(false);
    expect(labCoachMemDNextLabel(1)).toBe("D→1");
  });
});

describe("lab coach seq/mem view", () => {
  it("labels SR vs JK and mutex lamp keys", () => {
    expect(labCoachSrKind(true)).toBe("jk");
    expect(labCoachSrKind(false)).toBe("sr");
    expect(labCoachJkArmNote()).toMatch(/J=K=1/);
    expect(MUTEX_LAMP_KEYS).toEqual(["g", "y", "r"]);
    expect(labCoachRomActiveAttr(true)).toBe("1");
    expect(labCoachRomXorNote()).toMatch(/XOR/);
    expect(labCoachRingTitle(undefined)).toBe("Ring");
    expect(labCoachRingHotLabel(true, 1)).toBe("one-hot");
    expect(labCoachRingHotLabel(false, 2)).toBe("pop 2");
    expect(labCoachRingOneHotAttr(false)).toBe("0");
    expect(labCoachRingPosedgeNote()).toBe("Posedge");
    expect(labCoachRingSeedNote()).toMatch(/100/);
    expect(labCoachSeqMatches(1, 1)).toBe(true);
    expect(labCoachSeqMatches(1, 0)).toBe(false);
    expect(labCoachSeqToggle(1)).toBe(0);
    expect(labCoachSeqToggle(0)).toBe(1);
    expect(labCoachMutexLegalNote()).toMatch(/one-hot/);
    expect(labCoachMutexMultiNote()).toMatch(/Multi-hot/);
    expect(labCoachTrafficNextNote()).toMatch(/traffic/);
    expect(labCoachMutexBugLabel()).toBe("bug");
  });
});

describe("lab coach dock state + apply", () => {
  it("starts on seq with I/O-lab defaults", async () => {
    const { createLabCoachDockState } = await import("./labCoachDockState");
    const s = createLabCoachDockState();
    expect(s.labCoachTab()).toBe("seq");
    expect(s.labCoachExpanded()).toBe(false);
    expect(s.pipeScenario()).toBe("load_use");
    expect(s.nandA()).toBe(1);
    expect(s.nandB()).toBe(1);
    expect(s.addA()).toBe(1);
    expect(s.muxB()).toBe(1);
  });

  it("applyLabCoachMissionReset collapses and prefers the mission tab", async () => {
    const { createLabCoachDockState } = await import("./labCoachDockState");
    const { applyLabCoachMissionReset } = await import("./labCoachDockApply");
    const s = createLabCoachDockState();
    const patch = labCoachMissionReset("sf.pipe-hazard");
    applyLabCoachMissionReset(patch, s);
    expect(s.labCoachExpanded()).toBe(false);
    expect(s.labCoachTab()).toBe(preferredLabCoachTab("sf.pipe-hazard"));
    expect(s.pipeScenario()).toBeTruthy();
  });
});

describe("lab coach chrome", () => {
  it("labels more / less / remaining count", () => {
    expect(labCoachMoreLabel(true, 4, "en")).toBeTruthy();
    expect(labCoachMoreLabel(false, 0, "en")).toBeTruthy();
    expect(labCoachMoreLabel(false, 3, "en")).toMatch(/3/);
  });
});

describe("lab coach mission reset", () => {
  it("collapses dock and prefers the mission tab", () => {
    const r = labCoachMissionReset("sf.pipe-hazard")!;
    expect(r.expanded).toBe(false);
    expect(r.tab).toBe(preferredLabCoachTab("sf.pipe-hazard"));
    expect(r.domainFilter).toBe(labCoachDomain(r.tab!));
    expect(r.pipeScenario).toBeTruthy();
  });

  it("returns null without a mission", () => {
    expect(labCoachMissionReset(null)).toBeNull();
  });

  it("seeds bits / add / nand / cache / mutex defaults", () => {
    expect(labCoachMissionReset("sf.or-static")!.bits).toEqual(expect.any(Array));
    expect(labCoachMissionReset("sf.half-add")!.add).toEqual({ a: 1, b: 1, cin: 0 });
    expect(labCoachMissionReset("sf.gate1-boss")!.nand).toEqual({ a: 1, b: 1 });
    expect(labCoachMissionReset("sf.cache-hit")!.cache).toBe(true);
    expect(labCoachMissionReset("sf.mutex-light")!.mutex).toEqual({
      lamps: { g: 1, y: 0, r: 0 },
      q1: 0,
      q0: 0,
    });
  });
});
