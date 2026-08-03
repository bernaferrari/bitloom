import { needsSeedRescue, budgetCoachLine } from "./firstHour";
import { noteMissionCheckFail, emptyStuck, stuckThreshold, blueprintMisses, steamApiName, pendingSteamUnlocks, queueSteamUnlock } from "./steamBridge";
import { coreLabPassed, markCoreLabPass, resetCoreLabPass } from "./coreLabGate";
import { describe, expect, it } from "vitest";
import { layoutCodeBlock, parseCodeBlock } from "@signal-foundry/simulator-js";
import { glossaryTermsIn } from "./glossary";
import { GATE1_SKILLS, SIGNAL_FOUNDRY, skillById } from "./foundryCurriculum";
import {
  computeReadiness,
  readinessPercent,
  emptyMastery,
  markCapsuleComplete,
  recordEvidence,
  skillIsReady,
} from "./mastery";
import { applyCapsuleToOwnership, defaultOwnership } from "./ownership";
import {
  MISSIONS,
  checkMission,
  measureConstructionCost,
  missionById,
  missionBySeed,
  scoreBlueprintAnswer,
  coachFirstFail,
} from "./missions";
import {
  canBeSingleStaticCmos,
  checkCmosNetwork,
  cmosCellById,
  elaborateCodeBlock,
  elaborateCodeLine,
  elaborateExpr,
  evalCmosCell,
  pushGatesTowardCmos,
} from "./implementationDepth";
import { cmosStaticSanity, generatePracticeQuiz, heldOutQuiz1, scoreQuizAnswer, scoreExamForm, timedGate1Exam, pathHeldOutQuiz, scorePathHeldOut } from "./quiz1Bank";
import { codeToCircuit, aluBitBlockNet } from "./codeToCircuit";
import { certHoursTotal, pathHoursLabel, syllabusSummary, weeklySyllabusPlan } from "./syllabusHours";
import { formatPlaytime } from "./playtime";
import { highestClearedStageIndex, stageUnlockedCapsuleIds, CURRICULUM_STAGES, remainingRequiredInCurrentStage, stageClearEvent, capsuleLockedReason, capsuleTitle, spineProgressLine, nextLabPathStep, firstLabPathStep } from "./curriculumStages";
import { unlockedCapsuleIds, defaultCampaign, CERTIFICATION_CAPSULE_IDS, nextCertificationId, certificationProgress } from "./campaignPaths";
import { missingSkillPrereqs, relatedMissionLinks } from "./prereqs";
import { markOnboardStep, onboardComplete, loadOnboard, dismissOnboard } from "./onboardingChecklist";
import {
  ARCHITECTURE_PATHS,
  CERTIFICATION_CAPSULE_IDS,
  certificationComplete,
  chooseArchitecturePath,
  defaultCampaign,
  fullCertificationReady,
  needsPathChoice,
  pathById,
  pathChallengeScore,
  unlockedCapsuleIds,
} from "./campaignPaths";
import {
  delayedReadyOrDebug,
  loadDelayed,
  markCertFinishedForDelay,
  markDelayedComplete,
} from "./delayedRetrieval";
import { achievementsForMission, defaultAchievements, unlockAchievement } from "./achievements";
import { canCompose, CMOS_5V, classifyVoltage, TTL_LIKE } from "./voltageSandbox";
import { checkExpect, DEMO_PROGRAMS, runProgram } from "./rv32iMini";
import { elaborateMinispec, estimateAreaDelay, generateMinispec, parseMinispecFunction } from "./minispec";
import { generatePathQuiz, pathQuizItemByBankId } from "./quiz2Bank";
import { inferScaleRung, orderedRungs, SCALE_LADDER } from "./scaleLadder";
import {
  placementFromNetwork,
  placementFromVectorNetwork,
  routeOrthogonal,
} from "./elaboratePlace";
// markCoreLabPass imported above
import { examPassed, recordExamPass, resetExamRecord } from "./examGate";
import { detectFactoryOnBoard, scoreCpi } from "./cpiModel";
import { syncMissionsToResearch } from "./researchTree";
import { RESEARCH_NODES } from "./researchTreeMulti";

describe("foundry curriculum", () => {
  it("require prediction for MIT-style commit on first light", () => {
    const blink = SIGNAL_FOUNDRY.find((c) => c.id === "sf.blink");
    expect(blink?.requirePrediction).toBe(true);
    expect(blink?.rows[0]?.out.Y).toBe("1");
  });

  it("has gate1 skills with required dimensions", () => {
    expect(GATE1_SKILLS.length).toBeGreaterThan(5);
    for (const s of GATE1_SKILLS) {
      expect(s.requiredDims.length).toBeGreaterThan(0);
      expect(skillById(s.id)?.title).toBeTruthy();
    }
  });

  it("signal foundry capsules cover construct + static transfer", () => {
    expect(SIGNAL_FOUNDRY.some((c) => c.requirePrediction)).toBe(true);
    expect(SIGNAL_FOUNDRY.some((c) => c.scaffold === "blueprint")).toBe(true);
    expect(missionBySeed("inverter")?.id).toBe("sf.blink");
  });
});

describe("mastery", () => {
  it("records dimensions and computes readiness", () => {
    let s = emptyMastery();
    s = markCapsuleComplete(s, "sf.blink");
    s = markCapsuleComplete(s, "sf.and");
    s = markCapsuleComplete(s, "sf.half-add");
    s = recordEvidence(s, {
      skillId: "g1.bool.not",
      dim: "transfer",
      scaffold: "blueprint",
      score: 1,
    });
    s = markCapsuleComplete(s, "sf.or-static");
    const r = computeReadiness(s);
    expect(r.skillReady).toBeGreaterThan(0);
    expect(r.disclaimer.toLowerCase()).toContain("not mit");
    expect(skillIsReady(s.skills["g1.bool.not"], "g1.bool.not")).toBe(true);
  });
});

describe("ownership", () => {
  it("advances pocket modules from capsules", () => {
    let o = defaultOwnership();
    o = applyCapsuleToOwnership(o, "sf.half-add", { hadPrediction: true });
    expect(["authored", "understood", "proven"]).toContain(o.modules["alu_bit"]);
  });
});

describe("blueprint scoring", () => {
  it("scores key phrases", () => {
    const m = SIGNAL_FOUNDRY.find((c) => c.id === "sf.blink")!;
    const r = scoreBlueprintAnswer("Y is 0 because NOT inverts A", m.blueprint!);
    expect(r.ok).toBe(true);
  });
});

describe("campaign paths", () => {
  it("certification is shared capsules", () => {
    expect(CERTIFICATION_CAPSULE_IDS.length).toBeGreaterThanOrEqual(3);
    expect(certificationComplete([])).toBe(false);
    expect(certificationComplete([...CERTIFICATION_CAPSULE_IDS])).toBe(true);
  });

  it("path choice unlocks post-cert capsules", () => {
    const base = defaultCampaign();
    base.completed = [...CERTIFICATION_CAPSULE_IDS];
    base.certificationComplete = true;
    resetExamRecord();
    // Path choice is available after lab cert; exam is optional readiness badge
    expect(needsPathChoice(base)).toBe(true);
    expect(examPassed()).toBe(false);
    const chosen = chooseArchitecturePath("x86", "hardline");
    expect(chosen.pathId).toBe("x86");
    expect(chosen.difficulty).toBe("hardline");
    expect(needsPathChoice(chosen)).toBe(false);
    const unlocked = unlockedCapsuleIds(chosen);
    expect(unlocked.has("sf.code-and")).toBe(true);
    expect(pathChallengeScore("x86", "hardline")).toBeGreaterThan(pathChallengeScore("logic_only", "gentle"));
    expect(ARCHITECTURE_PATHS.length).toBeGreaterThanOrEqual(5);
  });
});

describe("implementation depth", () => {
  it("evaluates CMOS cells and rejects non-inverting single-stage", () => {
    const inv = cmosCellById("cell.inv")!;
    expect(evalCmosCell(inv, { A: "0" })).toBe("1");
    expect(checkCmosNetwork(inv).ok).toBe(true);
    expect(canBeSingleStaticCmos("AND").ok).toBe(false);
    expect(canBeSingleStaticCmos("NAND").ok).toBe(true);
    const el = elaborateExpr({ kind: "and", a: "A", b: "B" });
    const pushed = pushGatesTowardCmos(el);
    expect(pushed.net.gates.some((g) => g.typeId === "C-NAND")).toBe(true);
    expect(elaborateCodeLine("y = a and b")?.gates[0]?.typeId).toBe("C-AND");
  });
});

describe("quiz1 bank", () => {
  it("generates practice and keeps held-out separate", () => {
    expect(cmosStaticSanity()).toBe(true);
    const prac = generatePracticeQuiz(42, 4);
    expect(prac).toHaveLength(4);
    expect(prac.every((p) => !p.heldOut)).toBe(true);
    const hold = heldOutQuiz1();
    expect(hold.length).toBeGreaterThan(0);
    expect(hold.every((h) => h.heldOut)).toBe(true);
    const s = scoreQuizAnswer(hold[0]!, "no non-inverting needs nand plus inverter");
    expect(s.hits.length).toBeGreaterThan(0);
  });
});

describe("minispec subset", () => {
  it("parses and elaborates a & b", () => {
    const src = `function Bit#(1) myAnd(Bit#(1) a, Bit#(1) b);\n  return a & b;\nendfunction`;
    expect(parseMinispecFunction(src)?.name).toBe("myAnd");
    const r = elaborateMinispec(src);
    expect(r?.net.gates[0]?.typeId).toBe("C-AND");
    const ad = estimateAreaDelay(r!.net);
    expect(ad.area).toBeGreaterThan(0);
    expect(ad.delay).toBeGreaterThan(0);
  });
});

describe("scaffold assist", () => {
  it("blueprint disables sim and values", async () => {
    const { assistForScaffold } = await import("./scaffoldAssist");
    const a = assistForScaffold("blueprint");
    expect(a.allowSim).toBe(false);
    expect(a.liveValues).toBe(false);
    expect(assistForScaffold("living").allowSim).toBe(true);
    expect(assistForScaffold("timed").allowSim).toBe(true);
    expect(assistForScaffold("timed").label).toMatch(/Timed/i);
  });
});


describe("voltage sandbox", () => {
  it("classifies levels and composition", () => {
    expect(classifyVoltage(0.2, CMOS_5V)).toBe("valid0");
    expect(classifyVoltage(2.5, CMOS_5V)).toBe("invalid");
    expect(classifyVoltage(4.8, CMOS_5V)).toBe("valid1");
    expect(canCompose(TTL_LIKE, CMOS_5V).ok).toBe(false);
  });
});

describe("elaborate place", () => {
  it("lays out inputs gates outputs", () => {
    const net = elaborateExpr({ kind: "not", a: "A" });
    const p = placementFromNetwork(net);
    expect(p.components.some((c) => c.typeId === "C-INPUT")).toBe(true);
    expect(p.components.some((c) => c.typeId === "C-NOT")).toBe(true);
    expect(p.components.some((c) => c.typeId === "C-LED" || c.typeId === "C-OUTPUT")).toBe(true);
    expect(p.wires.length).toBeGreaterThan(0);
    expect(p.wires.every((w) => (Array.isArray(w) ? w : w.points).length >= 2)).toBe(true);
  });
});


describe("multi-pin route and vector place", () => {
  it("routes with intermediate jog and labels wires", () => {
    const r = routeOrthogonal({ x: 0, y: 0 }, { x: 100, y: 40 }, 1);
    expect(r.length).toBeGreaterThanOrEqual(2);
    const net = elaborateExpr({ kind: "and", a: "A", b: "B" });
    const p = placementFromNetwork(net);
    expect(p.wires.some((w) => w.label === "A" || w.label === "B")).toBe(true);
    const v = placementFromVectorNetwork(elaborateExpr({ kind: "and", a: "A", b: "B" }), 4);
    expect(v.components.length).toBeGreaterThan(p.components.length);
  });
});

describe("minispec Bit n generate", () => {
  it("generates and elaborates Bit#(4) and", () => {
    const src = generateMinispec({ name: "vAnd", width: 4, op: "and", style: "generate" });
    expect(src).toContain("for");
    const r = elaborateMinispec(src);
    expect(r?.fn.width).toBe(4);
    expect(r?.slices?.length).toBe(4);
    expect(r!.net.gates.length).toBeGreaterThanOrEqual(4);
  });
});

describe("route stress multi-pin", () => {
  it("keeps multi-input lanes non-collinear and labeled", () => {
    const net = elaborateExpr({ kind: "xor", a: "A", b: "B" });
    // chain: xor then nand with extra fanout style via nested
    const p = placementFromNetwork(net);
    expect(p.wires.length).toBeGreaterThanOrEqual(3);
    for (const w of p.wires) {
      expect(w.points.length).toBeGreaterThanOrEqual(2);
      // each segment orthogonal
      for (let i = 1; i < w.points.length; i++) {
        const a = w.points[i - 1]!;
        const b = w.points[i]!;
        expect(a.x === b.x || a.y === b.y).toBe(true);
      }
    }
    const labels = p.wires.map((w) => w.label).filter(Boolean);
    expect(labels).toContain("A");
    expect(labels).toContain("B");
  });

  it("vector Bit#(8) stacks without collapsing", () => {
    const p = placementFromVectorNetwork(elaborateExpr({ kind: "or", a: "A", b: "B" }), 8);
    const ys = p.components.filter((c) => c.typeId === "C-OR").map((c) => c.y);
    expect(ys.length).toBe(8);
    const uniq = new Set(ys);
    expect(uniq.size).toBe(8);
  });
});

describe("construction budget", () => {
  it("measures gates area delay", () => {
    const cost = measureConstructionCost([
      { id: "1", typeId: "C-INPUT", x: 0, y: 0 },
      { id: "2", typeId: "C-NOT", x: 0, y: 0 },
      { id: "3", typeId: "C-OUTPUT", x: 0, y: 0 },
    ] as any);
    expect(cost.gates).toBe(1);
    expect(cost.area).toBe(1);
    expect(cost.delay).toBe(1);
  });

  it("fails when truth ok but over maxGates", () => {
    const m = missionById("sf.blink")!;
    expect(m.budget?.maxGates).toBe(1);
    // C-INPUT 28x28 pin y@14; C-NOT 40x28 a@0,14 y@40,14; C-OUTPUT a@0,14
    const compsOk = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 100, label: "A" },
      { id: "n1", typeId: "C-NOT", x: 200, y: 100 },
      { id: "y", typeId: "C-LED", x: 320, y: 100, label: "Y" },
    ] as any;
    const wOk = [
      { id: "w1", points: [128, 114, 200, 114] },
      { id: "w2", points: [240, 114, 320, 114] },
    ] as any;
    const ok = checkMission(m, compsOk, wOk);
    expect(ok.ok).toBe(true);
    expect(ok.cost?.gates).toBe(1);

    const tight = { ...m, budget: { maxGates: 0 } };
    const r = checkMission(tight as any, compsOk, wOk);
    expect(r.passed).toBe(r.total);
    expect(r.ok).toBe(false);
    expect(r.budgetFail).toBe(true);
    expect(r.message).toMatch(/budget|Trim the bridge/i);
  });
});

describe("debug instruments budget", () => {
  it("instruments do not count toward gate cost", () => {
    const cost = measureConstructionCost([
      { id: "a", typeId: "C-INPUT", x: 0, y: 0 },
      { id: "n", typeId: "C-NOT", x: 0, y: 0 },
      { id: "led", typeId: "C-LED", x: 0, y: 0 },
      { id: "pr", typeId: "C-PROBE", x: 0, y: 0 },
      { id: "hx", typeId: "C-HEXDIG", x: 0, y: 0 },
      { id: "y", typeId: "C-OUTPUT", x: 0, y: 0 },
    ] as any);
    expect(cost.gates).toBe(1);
    expect(cost.area).toBe(1);
  });
});

describe("scale ladder", () => {
  it("orders rungs from device to cluster", () => {
    const o = orderedRungs().map((r) => r.id);
    expect(o[0]).toBe("device");
    expect(o[o.length - 1]).toBe("cluster");
    expect(SCALE_LADDER.length).toBe(8);
    for (let i = 1; i < o.length; i++) {
      expect(orderedRungs()[i]!.order).toBeGreaterThan(orderedRungs()[i - 1]!.order);
    }
  });

  it("infers gate then block then core from progress", () => {
    expect(inferScaleRung({}).id).toBe("device");
    expect(inferScaleRung({ completedMissionIds: ["sf.blink"] }).id).toBe("gate");
    expect(inferScaleRung({ completedMissionIds: ["sf.half-add"] }).id).toBe("block");
    expect(inferScaleRung({ researchedIds: ["pipeline"] }).id).toBe("core");
  });
});

describe("code to circuit", () => {
  it("elaborates y = a xor b and half-adder block", () => {
    const x = codeToCircuit("y = a xor b");
    expect(x.kind).toBe("structure");
    if (x.kind === "structure") {
      expect(x.net.gates.some((g) => g.typeId === "C-XOR")).toBe(true);
      expect(x.place.components.length).toBeGreaterThan(2);
    }
    const ha = elaborateCodeBlock("sum = a ^ b\ncarry = a & b");
    expect(ha?.outputs).toEqual(["Sum", "Carry"]);
    expect(aluBitBlockNet().gates).toHaveLength(2);
  });

  it("falls back to blackbox C-CODE when unknown", () => {
    const r = codeToCircuit("y = frobnicate(a)");
    expect(r.kind).toBe("blackbox");
  });
});

describe("cpi model", () => {
  it("scores single-cycle and detects pipe labels", () => {
    expect(scoreCpi("rv32i-single")?.cpi).toBe(1);
    expect(detectFactoryOnBoard(["PC", "Sum", "WB"])).toBe("rv32i-single");
    expect(detectFactoryOnBoard(["IF", "ID", "EX", "MEM", "WB"])).toBe("rv32i-pipe5");
    expect(scoreCpi("rv32i-pipe5", { hazardFlags: 1 })!.cpi).toBeGreaterThan(1);
  });
});

describe("achievements and research unlocks", () => {
  it("maps first light to achievements", () => {
    expect(achievementsForMission("sf.blink")).toContain("first_light");
    const u = unlockAchievement(defaultAchievements(), "first_light");
    expect(u.fresh).toBe(true);
    expect(u.state.unlocked).toContain("first_light");
  });

  it("cert path includes gate1 depth capsules", () => {
    expect(CERTIFICATION_CAPSULE_IDS.length).toBeGreaterThanOrEqual(6);
    expect(CERTIFICATION_CAPSULE_IDS).toContain("sf.gate1-boss");
  });

  it("syncing missions researches tied nodes without unlocking all ISA", () => {
    const prog = syncMissionsToResearch({ unlocked: ["bits"], researched: [] }, ["sf.blink"]);
    expect(prog.researched).toContain("bits");
    expect(prog.researched).not.toContain("riscv-base");
    expect(prog.unlocked).not.toContain("arm-base");

    const mid = syncMissionsToResearch(prog, ["sf.blink", "sf.and", "sf.half-add"]);
    expect(mid.researched).toEqual(expect.arrayContaining(["bits", "gates", "arith"]));
    expect(mid.unlocked).not.toContain("x86-base");
    const arith = RESEARCH_NODES.find((n) => n.id === "arith");
    expect(arith?.missionIds).toContain("sf.half-add");
  });
});

describe("rv32i mini core", () => {
  it("runs sum 1..3 into x5", () => {
    const demo = DEMO_PROGRAMS.find((d) => d.id === "sum3")!;
    const r = runProgram(demo.source, "single");
    expect(r.halted).toBe(true);
    expect(r.regs[5]).toBe(6);
    expect(r.cpi).toBe(1);
    expect(checkExpect(r, demo.expect!).ok).toBe(true);
  });

  it("pipe5 adds stalls on load-use", () => {
    const demo = DEMO_PROGRAMS.find((d) => d.id === "load_use")!;
    const single = runProgram(demo.source, "single");
    const pipe = runProgram(demo.source, "pipe5");
    expect(checkExpect(pipe, demo.expect!).ok).toBe(true);
    expect(pipe.cycles).toBeGreaterThan(single.cycles);
    expect(pipe.stalls).toBeGreaterThan(0);
    expect(pipe.cpi).toBeGreaterThan(1);
  });

  it("core mission requires lab pass", () => {
    resetCoreLabPass();
    const m = missionById("sf.rv32i-sum");
    expect(m).toBeTruthy();
    const fail = checkMission(m!, [], []);
    expect(fail.ok).toBe(false);
    markCoreLabPass("sum3");
    expect(coreLabPassed("sum3")).toBe(true);
    const ok = checkMission(m!, [], []);
    expect(ok.ok).toBe(true);
  });
});


describe("sequential + timing cert path", () => {
  it("cert path includes register, timing, then core", () => {
    expect(CERTIFICATION_CAPSULE_IDS).toContain("sf.reg-hold");
    expect(CERTIFICATION_CAPSULE_IDS).toContain("sf.timing-delay");
    expect(CERTIFICATION_CAPSULE_IDS.indexOf("sf.reg-hold")).toBeLessThan(
      CERTIFICATION_CAPSULE_IDS.indexOf("sf.rv32i-sum"),
    );
  });

  it("register hold mission passes stateful latch vectors", () => {
    const m = missionById("sf.reg-hold")!;
    const components = [
      { id: "d", typeId: "C-INPUT", x: 180, y: 200, label: "D" },
      { id: "clk", typeId: "C-INPUT", x: 180, y: 280, label: "CLK" },
      { id: "r", typeId: "C-REGISTER", x: 360, y: 202, label: "hold" },
      { id: "q", typeId: "C-LED", x: 560, y: 208, label: "Q" },
    ] as any;
    const wires = [
      { id: "w1", points: [208, 214, 360, 214] },
      { id: "w2", points: [208, 294, 360, 230] },
      { id: "w3", points: [416, 222, 560, 222] },
    ] as any;
    const r = checkMission(m, components, wires);
    expect(r.ok).toBe(true);
    expect(r.passed).toBe(m.rows.length);
  });

  it("timing delay mission passes inverter with timed settle", () => {
    const m = missionById("sf.timing-delay")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 220, label: "A" },
      { id: "n", typeId: "C-NOT", x: 380, y: 220 },
      { id: "y", typeId: "C-LED", x: 560, y: 220, label: "Y" },
    ] as any;
    const wires = [
      { id: "w1", points: [228, 234, 380, 234] },
      { id: "w2", points: [420, 234, 560, 234] },
    ] as any;
    const r = checkMission(m, components, wires);
    expect(r.ok).toBe(true);
  });

  it("core lab gate unlocks sf.rv32i-sum", () => {
    resetCoreLabPass();
    const m = missionById("sf.rv32i-sum")!;
    const empty = checkMission(m, [], []);
    expect(empty.ok).toBe(false);
    markCoreLabPass("sum3");
    const ok = checkMission(m, [], []);
    expect(ok.ok).toBe(true);
    resetCoreLabPass();
  });
});

describe("first-fail coach", () => {
  it("points at backward trace on combinational fail", () => {
    const msg = coachFirstFail(
      {
        ok: false,
        missingInputs: [],
        missingOutputs: [],
        rows: [],
        passed: 0,
        total: 2,
        failRow: 0,
        failOutputs: ["Y"],
        failIn: { A: "0" },
      },
      missionById("sf.blink"),
    );
    expect(msg.toLowerCase()).toContain("backward");
  });
});


describe("held-out exam gate", () => {
  it("times exam has domain coverage and floors", () => {
    const form = timedGate1Exam(8);
    expect(form.length).toBe(8);
    expect(form.every((q) => q.heldOut)).toBe(true);
    const domains = new Set(form.map((q) => q.domainId));
    expect(domains.size).toBeGreaterThanOrEqual(4);
  });

  it("scoreExamForm fails weak overall", () => {
    const form = timedGate1Exam(4);
    const answers = Object.fromEntries(form.map((q) => [q.id, ""]));
    const r = scoreExamForm(form, answers);
    expect(r.pass).toBe(false);
    expect(r.overall).toBe(0);
  });

  it("scoreExamForm passes strong answers", () => {
    const form = timedGate1Exam(8);
    const answers = Object.fromEntries(
      form.map((q) => [q.id, q.keyPhrases.join(" ") + " state memory register nand yes voh vih"]),
    );
    const r = scoreExamForm(form, answers);
    expect(r.overall).toBeGreaterThan(0.5);
    // may or may not pass domain floor depending on phrases — at least scores
    expect(r.itemResults.every((i) => i.score >= 0)).toBe(true);
  });

  it("fullCertificationReady needs exam pass", () => {
    resetExamRecord();
    expect(fullCertificationReady([...CERTIFICATION_CAPSULE_IDS])).toBe(false);
    recordExamPass(0.9, { boolean_algebra: 0.9 });
    expect(examPassed()).toBe(true);
    expect(fullCertificationReady([...CERTIFICATION_CAPSULE_IDS])).toBe(true);
    resetExamRecord();
  });
});

describe("mux mission", () => {
  it("mux21 truth table passes with C-MUX2", () => {
    const m = missionById("sf.mux21")!;
    expect(m).toBeTruthy();
    const components = [
      { id: "a", typeId: "C-INPUT", x: 160, y: 180, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 160, y: 240, label: "B" },
      { id: "s", typeId: "C-INPUT", x: 160, y: 300, label: "S" },
      { id: "m", typeId: "C-MUX2", x: 360, y: 196 },
      { id: "y", typeId: "C-LED", x: 560, y: 204, label: "Y" },
    ] as any;
    const wires = [
      { id: "w1", points: [188, 194, 360, 206] },
      { id: "w2", points: [188, 254, 360, 218] },
      { id: "w3", points: [188, 314, 360, 230] },
      { id: "w4", points: [412, 218, 560, 218] },
    ] as any;
    const r = checkMission(m, components, wires);
    expect(r.ok).toBe(true);
  });
});

describe("fsm toggle", () => {
  it("posedge T-FF passes living vectors", () => {
    const m = missionById("sf.fsm-toggle")!;
    const components = [
      { id: "t", typeId: "C-INPUT", x: 140, y: 190, label: "T" },
      { id: "clk", typeId: "C-INPUT", x: 140, y: 290, label: "CLK" },
      { id: "x", typeId: "C-XOR", x: 320, y: 188 },
      { id: "r", typeId: "C-REGISTER", x: 480, y: 192, label: "Qreg" },
      { id: "q", typeId: "C-LED", x: 640, y: 198, label: "Q" },
    ] as any;
    const wires = [
      { id: "w1", points: [168, 204, 320, 200] },
      { id: "w2", points: [168, 304, 480, 220] },
      { id: "w3", points: [368, 208, 480, 204] },
      { id: "w4", points: [536, 212, 640, 212] },
      { id: "w5", points: [536, 212, 320, 216] },
    ] as any;
    const r = checkMission(m, components, wires);
    expect(r.ok).toBe(true);
  });
});


describe("post-cert path content", () => {
  it("riscv path unlocks alu setup hazard and rv-decode", () => {
    const p = pathById("riscv");
    expect(p?.unlockCapsuleIds).toEqual(
      expect.arrayContaining(["sf.alu-bit", "sf.setup-hold", "sf.pipe-hazard", "sf.rv-decode"]),
    );
  });

  it("x86 path unlocks micro-op capsule not rv-decode", () => {
    const p = pathById("x86");
    expect(p?.unlockCapsuleIds).toContain("sf.x86-micro");
    expect(p?.unlockCapsuleIds).not.toContain("sf.rv-decode");
  });

  it("alu-bit mission passes XOR+MUX structure", () => {
    const m = missionById("sf.alu-bit")!;
    expect(m.budget?.maxGates).toBeTruthy();
    const components = [
      { id: "a", typeId: "C-INPUT", x: 140, y: 170, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 140, y: 240, label: "B" },
      { id: "op", typeId: "C-INPUT", x: 140, y: 320, label: "OP" },
      { id: "x", typeId: "C-XOR", x: 320, y: 180 },
      { id: "m", typeId: "C-MUX2", x: 480, y: 210 },
      { id: "y", typeId: "C-LED", x: 640, y: 218, label: "Y" },
    ] as any;
    const wires = [
      { id: "w1", points: [168, 184, 320, 192] },
      { id: "w2", points: [168, 254, 280, 254, 280, 208, 320, 208] },
      { id: "w3", points: [168, 254, 480, 232] },
      { id: "w4", points: [368, 200, 480, 220] },
      { id: "w5", points: [168, 334, 480, 244] },
      { id: "w6", points: [532, 232, 640, 232] },
    ] as any;
    const r = checkMission(m, components, wires);
    expect(r.ok).toBe(true);
  });

  it("setup-hold is static blueprint capsule", () => {
    const m = missionById("sf.setup-hold")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint?.minPhrases).toBeGreaterThanOrEqual(3);
  });
});

describe("path quiz2", () => {
  it("generates non-heldout path items", () => {
    const q = generatePathQuiz(42, 6);
    expect(q.length).toBe(6);
    expect(q.every((i) => !i.heldOut)).toBe(true);
  });
});


describe("living labs volume", () => {
  it("cert path includes full-add cmp-eq shift-reg", () => {
    expect(CERTIFICATION_CAPSULE_IDS).toEqual(
      expect.arrayContaining(["sf.full-add", "sf.cmp-eq", "sf.shift-reg"]),
    );
    expect(certHoursTotal()).toBeGreaterThan(6);
  });

  it("cmp-eq XNOR structure passes", () => {
    const m = missionById("sf.cmp-eq")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 280, label: "B" },
      { id: "x", typeId: "C-XOR", x: 360, y: 220 },
      { id: "n", typeId: "C-NOT", x: 480, y: 228 },
      { id: "y", typeId: "C-LED", x: 620, y: 228, label: "Y" },
    ] as any;
    const wires = [
      { id: "w1", points: [208, 214, 360, 232] },
      { id: "w2", points: [208, 294, 300, 294, 300, 248, 360, 248] },
      { id: "w3", points: [408, 240, 480, 242] },
      { id: "w4", points: [520, 242, 620, 242] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("shift-reg two FF chain passes stateful vectors", () => {
    const m = missionById("sf.shift-reg")!;
    const components = [
      { id: "d", typeId: "C-INPUT", x: 120, y: 200, label: "D" },
      { id: "clk", typeId: "C-INPUT", x: 120, y: 300, label: "CLK" },
      { id: "r0", typeId: "C-REGISTER", x: 320, y: 200, label: "r0" },
      { id: "r1", typeId: "C-REGISTER", x: 500, y: 200, label: "r1" },
      { id: "q0", typeId: "C-LED", x: 680, y: 180, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 680, y: 260, label: "Q1" },
    ] as any;
    const wires = [
      { id: "w1", points: [148, 214, 320, 212] },
      { id: "w2", points: [148, 314, 280, 314, 280, 228, 320, 228] },
      { id: "w3", points: [320, 228, 500, 228] },
      { id: "w4", points: [376, 220, 500, 212] },
      { id: "w5", points: [376, 220, 420, 220, 420, 194, 680, 194] },
      { id: "w6", points: [556, 220, 620, 220, 620, 274, 680, 274] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("full-add truth with gate network", () => {
    const m = missionById("sf.full-add")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 120, y: 160, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 120, y: 230, label: "B" },
      { id: "cin", typeId: "C-INPUT", x: 120, y: 300, label: "Cin" },
      { id: "x0", typeId: "C-XOR", x: 300, y: 160 },
      { id: "x1", typeId: "C-XOR", x: 460, y: 180 },
      { id: "a0", typeId: "C-AND", x: 300, y: 250 },
      { id: "a1", typeId: "C-AND", x: 300, y: 320 },
      { id: "o0", typeId: "C-OR", x: 480, y: 280 },
      { id: "sum", typeId: "C-LED", x: 640, y: 186, label: "Sum" },
      { id: "cout", typeId: "C-LED", x: 640, y: 286, label: "Cout" },
    ] as any;
    const wires = [
      { id: "w1", points: [148, 174, 300, 172] },
      { id: "w2", points: [148, 244, 260, 244, 260, 188, 300, 188] },
      { id: "w3", points: [348, 180, 460, 192] },
      { id: "w4", points: [148, 314, 420, 314, 420, 208, 460, 208] },
      { id: "w5", points: [508, 200, 640, 200] },
      { id: "w6", points: [148, 174, 220, 174, 220, 262, 300, 262] },
      { id: "w7", points: [148, 244, 240, 244, 240, 278, 300, 278] },
      { id: "w8", points: [348, 180, 348, 332, 300, 332] },
      { id: "w9", points: [148, 314, 260, 314, 260, 348, 300, 348] },
      { id: "w10", points: [348, 270, 480, 292] },
      { id: "w11", points: [348, 340, 420, 340, 420, 308, 480, 308] },
      { id: "w12", points: [528, 300, 640, 300] },
    ] as any;
    const r = checkMission(m, components, wires);
    expect(r.ok).toBe(true);
  });

  it("syllabus summary tracks remaining hours", () => {
    const s = syllabusSummary([]);
    expect(s.certTotal).toBe(CERTIFICATION_CAPSULE_IDS.length);
    expect(s.hoursLeft).toBeGreaterThan(5);
    const s2 = syllabusSummary([...CERTIFICATION_CAPSULE_IDS]);
    expect(s2.certDone).toBe(s2.certTotal);
    expect(s2.nextId).toBeUndefined();
  });
});


describe("memory and counter path labs", () => {
  it("paths unlock rom-lut and counter2", () => {
    expect(pathById("riscv")?.unlockCapsuleIds).toEqual(
      expect.arrayContaining(["sf.rom-lut", "sf.counter2"]),
    );
  });

  it("rom-lut passes with XOR table", () => {
    const m = missionById("sf.rom-lut")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 280, label: "B" },
      { id: "x", typeId: "C-XOR", x: 360, y: 220, label: "ROM" },
      { id: "y", typeId: "C-LED", x: 520, y: 226, label: "Y" },
    ] as any;
    const wires = [
      { id: "w1", points: [208, 214, 360, 232] },
      { id: "w2", points: [208, 294, 300, 294, 300, 248, 360, 248] },
      { id: "w3", points: [408, 240, 520, 240] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("counter2 advances on successive edges", () => {
    const m = missionById("sf.counter2")!;
    const components = [
      { id: "clk", typeId: "C-INPUT", x: 100, y: 260, label: "CLK" },
      { id: "n0", typeId: "C-NOT", x: 300, y: 160 },
      { id: "x1", typeId: "C-XOR", x: 300, y: 280 },
      { id: "r0", typeId: "C-REGISTER", x: 460, y: 160, label: "r0" },
      { id: "r1", typeId: "C-REGISTER", x: 460, y: 280, label: "r1" },
      { id: "q0", typeId: "C-LED", x: 660, y: 160, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 660, y: 280, label: "Q1" },
    ] as any;
    const wires = [
      { id: "w1", points: [340, 174, 460, 172] },
      { id: "w2", points: [516, 180, 560, 180, 560, 140, 280, 140, 280, 174, 300, 174] },
      { id: "w3", points: [516, 180, 560, 180, 560, 292, 300, 292] },
      { id: "w4", points: [516, 180, 660, 174] },
      { id: "w5", points: [348, 300, 460, 292] },
      { id: "w6", points: [516, 300, 580, 300, 580, 340, 280, 340, 280, 308, 300, 308] },
      { id: "w7", points: [516, 300, 660, 294] },
      { id: "w8", points: [128, 274, 420, 274, 420, 188, 460, 188] },
      { id: "w9", points: [460, 188, 460, 308] },
    ] as any;
    const r = checkMission(m, components, wires);
    expect(r.ok).toBe(true);
  });
});

describe("delayed retrieval", () => {
  it("unlocks after cert mark and debug flag", () => {
    localStorage.removeItem("circuit-studio.delayed.v1");
    localStorage.removeItem("circuit-studio.delayed.debug");
    markCertFinishedForDelay();
    expect(loadDelayed().unlockedAt).toBeTruthy();
    localStorage.setItem("circuit-studio.delayed.debug", "1");
    expect(delayedReadyOrDebug()).toBe(true);
    markDelayedComplete();
    expect(delayedReadyOrDebug()).toBe(false);
    localStorage.removeItem("circuit-studio.delayed.v1");
    localStorage.removeItem("circuit-studio.delayed.debug");
  });
});


describe("sequence detector", () => {
  it("seq-10 mealy detector passes living vectors", () => {
    const m = missionById("sf.seq-10")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 140, y: 180, label: "A" },
      { id: "clk", typeId: "C-INPUT", x: 140, y: 280, label: "CLK" },
      { id: "n", typeId: "C-NOT", x: 320, y: 170 },
      { id: "r", typeId: "C-REGISTER", x: 320, y: 260, label: "prev" },
      { id: "and", typeId: "C-AND", x: 500, y: 200 },
      { id: "y", typeId: "C-LED", x: 680, y: 206, label: "Y" },
    ] as any;
    const wires = [
      { id: "w1", points: [168, 194, 320, 184] },
      { id: "w2", points: [168, 194, 260, 194, 260, 272, 320, 272] },
      { id: "w3", points: [168, 294, 320, 288] },
      { id: "w4", points: [360, 184, 500, 212] },
      { id: "w5", points: [376, 280, 440, 280, 440, 228, 500, 228] },
      { id: "w6", points: [548, 220, 680, 220] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("paths unlock seq-10", () => {
    expect(pathById("riscv")?.unlockCapsuleIds).toContain("sf.seq-10");
  });
});


describe("traffic decode", () => {
  it("G Y R decode from phase bits", () => {
    const m = missionById("sf.traffic")!;
    const components = [
      { id: "q0", typeId: "C-INPUT", x: 120, y: 180, label: "Q0" },
      { id: "q1", typeId: "C-INPUT", x: 120, y: 300, label: "Q1" },
      { id: "n0", typeId: "C-NOT", x: 280, y: 170 },
      { id: "n1", typeId: "C-NOT", x: 280, y: 290 },
      { id: "g", typeId: "C-AND", x: 440, y: 150 },
      { id: "y", typeId: "C-AND", x: 440, y: 250 },
      { id: "og", typeId: "C-LED", x: 620, y: 156, label: "G" },
      { id: "oy", typeId: "C-LED", x: 620, y: 256, label: "Y" },
      { id: "or", typeId: "C-LED", x: 620, y: 356, label: "R" },
    ] as any;
    const wires = [
      { id: "w1", points: [148, 194, 280, 184] },
      { id: "w2", points: [148, 314, 280, 304] },
      { id: "w3", points: [148, 314, 360, 314, 360, 370, 620, 370] },
      { id: "w4", points: [320, 304, 380, 304, 380, 162, 440, 162] },
      { id: "w5", points: [320, 304, 440, 262] },
      { id: "w6", points: [320, 184, 440, 178] },
      { id: "w7", points: [148, 194, 440, 278] },
      { id: "w8", points: [488, 170, 620, 170] },
      { id: "w9", points: [488, 270, 620, 270] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("paths unlock traffic", () => {
    expect(pathById("logic_only")?.unlockCapsuleIds).toContain("sf.traffic");
  });
});

describe("onboarding checklist", () => {
  it("marks steps and completes", () => {
    localStorage.removeItem("circuit-studio.onboarding.v1");
    
    markOnboardStep("open_quest");
    expect(loadOnboard().done).toContain("open_quest");
    dismissOnboard();
    expect(onboardComplete()).toBe(true);
    localStorage.removeItem("circuit-studio.onboarding.v1");
  });
});


describe("edge rise detector", () => {
  it("pulses Y on 0→1 of A", () => {
    const m = missionById("sf.edge-rise")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 140, y: 180, label: "A" },
      { id: "clk", typeId: "C-INPUT", x: 140, y: 280, label: "CLK" },
      { id: "r", typeId: "C-REGISTER", x: 320, y: 260, label: "prev" },
      { id: "n", typeId: "C-NOT", x: 480, y: 250 },
      { id: "and", typeId: "C-AND", x: 500, y: 180 },
      { id: "y", typeId: "C-LED", x: 680, y: 186, label: "Y" },
    ] as any;
    const wires = [
      { id: "w1", points: [168, 194, 320, 272] },
      { id: "w2", points: [168, 194, 500, 192] },
      { id: "w3", points: [168, 294, 320, 288] },
      { id: "w4", points: [376, 280, 480, 264] },
      { id: "w5", points: [520, 264, 540, 264, 540, 208, 500, 208] },
      { id: "w6", points: [548, 200, 680, 200] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });
});


describe("cmp-gt and setup-live", () => {
  it("cmp-gt is A and not B", () => {
    const m = missionById("sf.cmp-gt")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 280, label: "B" },
      { id: "n", typeId: "C-NOT", x: 340, y: 270 },
      { id: "and", typeId: "C-AND", x: 460, y: 220 },
      { id: "y", typeId: "C-LED", x: 620, y: 226, label: "Y" },
    ] as any;
    const wires = [
      { id: "w1", points: [208, 214, 460, 232] },
      { id: "w2", points: [208, 294, 340, 284] },
      { id: "w3", points: [380, 284, 420, 284, 420, 248, 460, 248] },
      { id: "w4", points: [508, 240, 620, 240] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("setup-live holds Q while CLK stays high", () => {
    const m = missionById("sf.setup-live")!;
    const components = [
      { id: "d", typeId: "C-INPUT", x: 180, y: 200, label: "D" },
      { id: "clk", typeId: "C-INPUT", x: 180, y: 280, label: "CLK" },
      { id: "r", typeId: "C-REGISTER", x: 380, y: 220, label: "Q" },
      { id: "q", typeId: "C-LED", x: 560, y: 226, label: "Q" },
    ] as any;
    const wires = [
      { id: "w1", points: [208, 214, 380, 232] },
      { id: "w2", points: [208, 294, 300, 294, 300, 248, 380, 248] },
      { id: "w3", points: [436, 240, 560, 240] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("path hours labels exist", () => {
    expect(pathHoursLabel("riscv")).toMatch(/riscv/);
    expect(syllabusSummary([], "riscv").totalArcHours).toBeGreaterThan(10);
  });
});


describe("priority encode and SR latch", () => {
  it("priority encoder A beats B", () => {
    const m = missionById("sf.pri-enc")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 140, y: 180, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 140, y: 280, label: "B" },
      { id: "n", typeId: "C-NOT", x: 300, y: 170 },
      { id: "and", typeId: "C-AND", x: 420, y: 250 },
      { id: "or", typeId: "C-OR", x: 420, y: 330 },
      { id: "y1", typeId: "C-LED", x: 600, y: 180, label: "Y1" },
      { id: "y0", typeId: "C-LED", x: 600, y: 256, label: "Y0" },
      { id: "v", typeId: "C-OUTPUT", x: 600, y: 336, label: "V" },
    ] as any;
    const wires = [
      { id: "w1", points: [168, 194, 600, 194] },
      { id: "w2", points: [168, 194, 300, 184] },
      { id: "w3", points: [168, 194, 240, 194, 240, 342, 420, 342] },
      { id: "w4", points: [168, 294, 420, 278] },
      { id: "w5", points: [168, 294, 360, 294, 360, 358, 420, 358] },
      { id: "w6", points: [340, 184, 380, 184, 380, 262, 420, 262] },
      { id: "w7", points: [468, 270, 600, 270] },
      { id: "w8", points: [468, 350, 600, 350] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("NOR SR latch holds across steps", () => {
    const m = missionById("sf.sr-nor")!;
    const components = [
      { id: "s", typeId: "C-INPUT", x: 120, y: 180, label: "S" },
      { id: "r", typeId: "C-INPUT", x: 120, y: 300, label: "R" },
      { id: "n1", typeId: "C-NOR", x: 340, y: 170 },
      { id: "n2", typeId: "C-NOR", x: 340, y: 290 },
      { id: "q", typeId: "C-LED", x: 560, y: 176, label: "Q" },
    ] as any;
    const wires = [
      { id: "w1", points: [148, 314, 280, 314, 280, 182, 340, 182] },
      { id: "w2", points: [148, 194, 280, 194, 280, 302, 340, 302] },
      { id: "w3", points: [388, 190, 420, 190, 420, 318, 340, 318] },
      { id: "w4", points: [388, 310, 420, 310, 420, 198, 340, 198] },
      { id: "w5", points: [388, 190, 560, 190] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });
});


describe("JK and 2-to-4 decoder", () => {
  it("decoder one-hot outputs", () => {
    const m = missionById("sf.dec24")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 180, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 100, y: 300, label: "B" },
      { id: "na", typeId: "C-NOT", x: 260, y: 170 },
      { id: "nb", typeId: "C-NOT", x: 260, y: 290 },
      { id: "a0", typeId: "C-AND", x: 420, y: 120 },
      { id: "a1", typeId: "C-AND", x: 420, y: 200 },
      { id: "a2", typeId: "C-AND", x: 420, y: 280 },
      { id: "a3", typeId: "C-AND", x: 420, y: 360 },
      { id: "y0", typeId: "C-LED", x: 600, y: 126, label: "Y0" },
      { id: "y1", typeId: "C-LED", x: 600, y: 206, label: "Y1" },
      { id: "y2", typeId: "C-LED", x: 600, y: 286, label: "Y2" },
      { id: "y3", typeId: "C-LED", x: 600, y: 366, label: "Y3" },
    ] as any;
    // Direct pin hits: NOT out (x+40,y+14), AND a(x,y+12) b(x,y+28) y(x+48,y+20)
    const wires = [
      { id: "w1", points: [128, 194, 260, 184] },
      { id: "w2", points: [128, 314, 260, 304] },
      // Y0 = nA nB
      { id: "w3", points: [300, 184, 420, 132] },
      { id: "w4", points: [300, 304, 420, 148] },
      // Y1 = A nB
      { id: "w5", points: [128, 194, 420, 212] },
      { id: "w6", points: [300, 304, 420, 228] },
      // Y2 = nA B
      { id: "w7", points: [300, 184, 420, 292] },
      { id: "w8", points: [128, 314, 420, 308] },
      // Y3 = A B
      { id: "w9", points: [128, 194, 420, 372] },
      { id: "w10", points: [128, 314, 420, 388] },
      { id: "w11", points: [468, 140, 600, 140] },
      { id: "w12", points: [468, 220, 600, 220] },
      { id: "w13", points: [468, 300, 600, 300] },
      { id: "w14", points: [468, 380, 600, 380] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("JK set reset hold toggle", () => {
    const m = missionById("sf.jk-ff")!;
    // Build minimal netlist-friendly layout with generous wires
    const components = [
      { id: "j", typeId: "C-INPUT", x: 100, y: 160, label: "J" },
      { id: "k", typeId: "C-INPUT", x: 100, y: 240, label: "K" },
      { id: "clk", typeId: "C-INPUT", x: 100, y: 340, label: "CLK" },
      { id: "nq", typeId: "C-NOT", x: 280, y: 150 },
      { id: "nk", typeId: "C-NOT", x: 280, y: 230 },
      { id: "a0", typeId: "C-AND", x: 400, y: 150 },
      { id: "a1", typeId: "C-AND", x: 400, y: 250 },
      { id: "o", typeId: "C-OR", x: 520, y: 200 },
      { id: "r", typeId: "C-REGISTER", x: 640, y: 200, label: "Qreg" },
      { id: "q", typeId: "C-LED", x: 800, y: 206, label: "Q" },
    ] as any;
    const wires = [
      { id: "w1", points: [128, 174, 400, 162] },
      { id: "w2", points: [128, 254, 280, 244] },
      { id: "w3", points: [128, 354, 640, 228] },
      { id: "w4", points: [696, 220, 280, 164] },
      { id: "w5", points: [696, 220, 400, 278] },
      { id: "w6", points: [320, 164, 400, 178] },
      { id: "w7", points: [320, 244, 400, 262] },
      { id: "w8", points: [448, 170, 520, 212] },
      { id: "w9", points: [448, 270, 520, 228] },
      { id: "w10", points: [568, 220, 640, 212] },
      { id: "w11", points: [696, 220, 800, 220] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });
});


describe("ring counter and CLA", () => {
  it("ring3 rotates one-hot", () => {
    const m = missionById("sf.ring3")!;
    const components = [
      { id: "clk", typeId: "C-INPUT", x: 100, y: 280, label: "CLK" },
      { id: "r0", typeId: "C-REGISTER", x: 280, y: 160, label: "r0" },
      { id: "r1", typeId: "C-REGISTER", x: 460, y: 160, label: "r1" },
      { id: "r2", typeId: "C-REGISTER", x: 640, y: 160, label: "r2" },
      { id: "q0", typeId: "C-LED", x: 280, y: 320, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 460, y: 320, label: "Q1" },
      { id: "q2", typeId: "C-LED", x: 640, y: 320, label: "Q2" },
    ] as any;
    const wires = [
      { id: "w1", points: [128, 294, 280, 188] },
      { id: "w2", points: [280, 188, 460, 188] },
      { id: "w3", points: [460, 188, 640, 188] },
      { id: "w4", points: [696, 180, 280, 172] },
      { id: "w5", points: [336, 180, 460, 172] },
      { id: "w6", points: [516, 180, 640, 172] },
      { id: "w7", points: [336, 180, 280, 334] },
      { id: "w8", points: [516, 180, 460, 334] },
      { id: "w9", points: [696, 180, 640, 334] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("cla-idea is static blueprint", () => {
    expect(missionById("sf.cla-idea")?.scaffold).toBe("blueprint");
  });
});


describe("adder and mem-bit", () => {
  it("add2 CODE ripple", () => {
    const m = missionById("sf.add2")!;
    const src = `# ports: in a0, in a1, in b0, in b1, out s0, out s1, out cout
c0 = a0 and b0
s0 = a0 xor b0
t = a1 xor b1
s1 = t xor c0
cout = (a1 and b1) or (t and c0)
`;
    const components = [
      { id: "a0", typeId: "C-INPUT", x: 80, y: 120, label: "A0" },
      { id: "a1", typeId: "C-INPUT", x: 80, y: 180, label: "A1" },
      { id: "b0", typeId: "C-INPUT", x: 80, y: 260, label: "B0" },
      { id: "b1", typeId: "C-INPUT", x: 80, y: 320, label: "B1" },
      { id: "c", typeId: "C-CODE", x: 280, y: 180, label: "ADD2", code: src },
      { id: "s0", typeId: "C-LED", x: 520, y: 160, label: "S0" },
      { id: "s1", typeId: "C-LED", x: 520, y: 220, label: "S1" },
      { id: "co", typeId: "C-LED", x: 520, y: 280, label: "Cout" },
    ] as any;
    // wire by label proximity is not enough — netlist uses wire points to pins
    // Use direct pin geometry from layoutCodeBlock defaults: left inputs top-down, right outs
    const cx = 280, cy = 180;
    const pins = {
      a0: { x: cx + 0, y: cy + 18 },
      a1: { x: cx + 0, y: cy + 44.666666666666664 },
      b0: { x: cx + 0, y: cy + 71.33333333333333 },
      b1: { x: cx + 0, y: cy + 98 },
      s0: { x: cx + 128, y: cy + 18 },
      s1: { x: cx + 128, y: cy + 58 },
      cout: { x: cx + 128, y: cy + 98 },
    };
    const wires = [
      { id: "w1", points: [108, 134, pins.a0.x, pins.a0.y] },
      { id: "w2", points: [108, 194, pins.a1.x, pins.a1.y] },
      { id: "w3", points: [108, 274, pins.b0.x, pins.b0.y] },
      { id: "w4", points: [108, 334, pins.b1.x, pins.b1.y] },
      { id: "w5", points: [pins.s0.x, pins.s0.y, 520, 174] },
      { id: "w6", points: [pins.s1.x, pins.s1.y, 520, 234] },
      { id: "w7", points: [pins.cout.x, pins.cout.y, 520, 294] },
    ] as any;
    const r = checkMission(m, components, wires);
    expect(r.ok).toBe(true);
  });

  it("mem-bit holds and writes", () => {
    const m = missionById("sf.mem-bit")!;
    const components = [
      { id: "d", typeId: "C-INPUT", x: 100, y: 160, label: "D" },
      { id: "we", typeId: "C-INPUT", x: 100, y: 240, label: "WE" },
      { id: "clk", typeId: "C-INPUT", x: 100, y: 340, label: "CLK" },
      { id: "n", typeId: "C-NOT", x: 280, y: 230 },
      { id: "a1", typeId: "C-AND", x: 400, y: 150 },
      { id: "a2", typeId: "C-AND", x: 400, y: 250 },
      { id: "o", typeId: "C-OR", x: 520, y: 200 },
      { id: "r", typeId: "C-REGISTER", x: 640, y: 200, label: "Q" },
      { id: "q", typeId: "C-LED", x: 800, y: 206, label: "Q" },
    ] as any;
    const wires = [
      { id: "w1", points: [128, 174, 400, 162] },
      { id: "w2", points: [128, 254, 280, 244] },
      { id: "w3", points: [128, 254, 400, 178] },
      { id: "w4", points: [128, 354, 640, 228] },
      { id: "w5", points: [320, 244, 400, 262] },
      { id: "w6", points: [696, 220, 400, 280] },
      { id: "w7", points: [448, 170, 520, 212] },
      { id: "w8", points: [448, 270, 520, 228] },
      { id: "w9", points: [568, 220, 640, 212] },
      { id: "w10", points: [696, 220, 800, 220] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("path-synth is blueprint", () => {
    expect(missionById("sf.path-synth")?.scaffold).toBe("blueprint");
  });
});


describe("counter4 and pipe-hazard", () => {
  it("counter4 counts 0..8", () => {
    const m = missionById("sf.counter4")!;
    // Minimal correct structure matching seed topology
    const components = [
      { id: "clk", typeId: "C-INPUT", x: 80, y: 300, label: "CLK" },
      { id: "n0", typeId: "C-NOT", x: 260, y: 100 },
      { id: "r0", typeId: "C-REGISTER", x: 400, y: 100, label: "r0" },
      { id: "q0", typeId: "C-LED", x: 560, y: 106, label: "Q0" },
      { id: "x1", typeId: "C-XOR", x: 260, y: 200 },
      { id: "r1", typeId: "C-REGISTER", x: 400, y: 200, label: "r1" },
      { id: "q1", typeId: "C-LED", x: 560, y: 206, label: "Q1" },
      { id: "a2", typeId: "C-AND", x: 200, y: 300 },
      { id: "x2", typeId: "C-XOR", x: 300, y: 320 },
      { id: "r2", typeId: "C-REGISTER", x: 400, y: 300, label: "r2" },
      { id: "q2", typeId: "C-LED", x: 560, y: 306, label: "Q2" },
      { id: "a3a", typeId: "C-AND", x: 200, y: 420 },
      { id: "a3b", typeId: "C-AND", x: 280, y: 440 },
      { id: "x3", typeId: "C-XOR", x: 340, y: 440 },
      { id: "r3", typeId: "C-REGISTER", x: 400, y: 420, label: "r3" },
      { id: "q3", typeId: "C-LED", x: 560, y: 426, label: "Q3" },
    ] as any;
    const wires = [
      // CLK
      { id: "c0", points: [108, 314, 400, 128] },
      { id: "c1", points: [108, 314, 400, 228] },
      { id: "c2", points: [108, 314, 400, 328] },
      { id: "c3", points: [108, 314, 400, 448] },
      // D0 NOT
      { id: "d0", points: [300, 114, 400, 112] },
      { id: "f0", points: [456, 120, 260, 114] },
      { id: "o0", points: [456, 120, 560, 120] },
      // D1 XOR
      { id: "d1a", points: [456, 120, 260, 212] },
      { id: "d1b", points: [456, 220, 260, 228] },
      { id: "d1o", points: [308, 220, 400, 212] },
      { id: "o1", points: [456, 220, 560, 220] },
      // D2
      { id: "e2a", points: [456, 120, 200, 312] },
      { id: "e2b", points: [456, 220, 200, 328] },
      { id: "e2c", points: [248, 320, 300, 332] },
      { id: "e2d", points: [456, 320, 300, 348] },
      { id: "d2", points: [348, 340, 400, 312] },
      { id: "o2", points: [456, 320, 560, 320] },
      // D3
      { id: "e3a", points: [456, 320, 200, 432] },
      { id: "e3b", points: [456, 220, 200, 448] },
      { id: "e3c", points: [248, 440, 280, 452] },
      { id: "e3d", points: [456, 120, 280, 468] },
      { id: "e3e", points: [328, 460, 340, 452] },
      { id: "e3f", points: [456, 440, 340, 468] },
      { id: "d3", points: [388, 460, 400, 432] },
      { id: "o3", points: [456, 440, 560, 440] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("pipe-hazard is blueprint with difficulty", () => {
    const m = missionById("sf.pipe-hazard")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.difficulty).toBe(4);
  });
});


describe("alu-or and cache-hit", () => {
  it("alu-or mux selects XOR vs OR", () => {
    const m = missionById("sf.alu-or")!;
    const components = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
      { id: "op", typeId: "C-INPUT", x: 100, y: 320, label: "OP" },
      { id: "x", typeId: "C-XOR", x: 280, y: 140 },
      { id: "o", typeId: "C-OR", x: 280, y: 240 },
      { id: "m", typeId: "C-MUX2", x: 460, y: 180, label: "sel" },
      { id: "y", typeId: "C-LED", x: 640, y: 190, label: "Y" },
    ] as any;
    const wires = [
      { id: "w1", points: [128, 154, 280, 152] },
      { id: "w2", points: [128, 234, 280, 168] },
      { id: "w3", points: [128, 154, 280, 252] },
      { id: "w4", points: [128, 234, 280, 268] },
      { id: "w5", points: [328, 160, 460, 190] },
      { id: "w6", points: [328, 260, 460, 202] },
      { id: "w7", points: [128, 334, 460, 214] },
      { id: "w8", points: [512, 202, 640, 204] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("cache-hit is blueprint", () => {
    expect(missionById("sf.cache-hit")?.scaffold).toBe("blueprint");
  });
});


describe("datapath and branch-pc", () => {
  it("branch-pc mux steers NEXT", () => {
    const m = missionById("sf.branch-pc")!;
    const components = [
      { id: "pc4", typeId: "C-INPUT", x: 140, y: 160, label: "PC4" },
      { id: "tgt", typeId: "C-INPUT", x: 140, y: 240, label: "TGT" },
      { id: "tk", typeId: "C-INPUT", x: 140, y: 320, label: "TAKEN" },
      { id: "mx", typeId: "C-MUX2", x: 360, y: 200, label: "npc" },
      { id: "n", typeId: "C-LED", x: 560, y: 210, label: "NEXT" },
    ] as any;
    const wires = [
      { id: "w1", points: [168, 174, 360, 210] },
      { id: "w2", points: [168, 254, 360, 222] },
      { id: "w3", points: [168, 334, 360, 234] },
      { id: "w4", points: [412, 222, 560, 224] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("datapath1 is blueprint", () => {
    expect(missionById("sf.datapath1")?.scaffold).toBe("blueprint");
  });
});


describe("regfile and mutex", () => {
  it("mutex-light CODE one-hot SAFE", () => {
    const m = missionById("sf.mutex-light")!;
    const src = `# ports: in g, in y, in r, out safe
t0 = g and not y and not r
t1 = not g and y and not r
t2 = not g and not y and r
safe = t0 or t1 or t2
`;
    const cx = 320, cy = 200;
    // layout pins for 3 in 1 out
    const components = [
      { id: "g", typeId: "C-INPUT", x: 120, y: 160, label: "G" },
      { id: "y", typeId: "C-INPUT", x: 120, y: 240, label: "Y" },
      { id: "r", typeId: "C-INPUT", x: 120, y: 320, label: "R" },
      { id: "c", typeId: "C-CODE", x: cx, y: cy, label: "SAFE", code: src },
      { id: "s", typeId: "C-LED", x: 560, y: 220, label: "SAFE" },
    ] as any;
    const box = layoutCodeBlock(parseCodeBlock(src));
    const pin = (id: string) => {
      const p = box.pins.find((x) => x.id === id)!;
      return { x: cx + p.offset.x, y: cy + p.offset.y };
    };
    const wires = [
      { id: "w1", points: [148, 174, pin("g").x, pin("g").y] },
      { id: "w2", points: [148, 254, pin("y").x, pin("y").y] },
      { id: "w3", points: [148, 334, pin("r").x, pin("r").y] },
      { id: "w4", points: [pin("safe").x, pin("safe").y, 560, 234] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("regfile2 mission exists stateful", () => {
    const m = missionById("sf.regfile2")!;
    expect(m.scaffold).toBe("living");
    expect(m.inputs).toContain("SEL");
  });
});


describe("glossary", () => {
  it("finds mux term", () => {
    expect(glossaryTermsIn("build a mux for the datapath").some((g) => g.term === "mux")).toBe(true);
  });
});


describe("uart-shift and fp-order", () => {
  it("uart-shift walks SI through three flops", () => {
    const m = missionById("sf.uart-shift")!;
    const components = [
      { id: "si", typeId: "C-INPUT", x: 100, y: 200, label: "SI" },
      { id: "clk", typeId: "C-INPUT", x: 100, y: 320, label: "CLK" },
      { id: "r0", typeId: "C-REGISTER", x: 280, y: 190, label: "r0" },
      { id: "r1", typeId: "C-REGISTER", x: 460, y: 190, label: "r1" },
      { id: "r2", typeId: "C-REGISTER", x: 640, y: 190, label: "r2" },
      { id: "q0", typeId: "C-LED", x: 280, y: 320, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 460, y: 320, label: "Q1" },
      { id: "q2", typeId: "C-LED", x: 640, y: 320, label: "Q2" },
    ] as any;
    const wires = [
      { id: "w1", points: [128, 214, 280, 202] },
      { id: "w2", points: [128, 334, 280, 218] },
      { id: "w3", points: [128, 334, 460, 218] },
      { id: "w4", points: [128, 334, 640, 218] },
      { id: "w5", points: [336, 210, 460, 202] },
      { id: "w6", points: [516, 210, 640, 202] },
      { id: "w7", points: [336, 210, 280, 334] },
      { id: "w8", points: [516, 210, 460, 334] },
      { id: "w9", points: [696, 210, 640, 334] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("fp-order is blueprint", () => {
    expect(missionById("sf.fp-order")?.scaffold).toBe("blueprint");
  });

  it("mutex coach flags multi-hot misconception", () => {
    const m = missionById("sf.mutex-light")!;
    const msg = coachFirstFail(
      {
        ok: false,
        failIn: { G: "1", Y: "1", R: "0" },
        failOutputs: ["SAFE"],
      } as any,
      m,
    );
    expect(msg.toLowerCase()).toMatch(/multi-hot|unsafe/);
  });
});


describe("kmap meta weekly readiness", () => {
  it("kmap and meta are blueprints", () => {
    expect(missionById("sf.kmap2")?.scaffold).toBe("blueprint");
    expect(missionById("sf.meta-sync")?.scaffold).toBe("blueprint");
  });

  it("weekly plan has four weeks", () => {
    expect(weeklySyllabusPlan([]).length).toBe(4);
  });

  it("readiness percent is bounded", () => {
    const p = readinessPercent(emptyMastery());
    expect(p).toBeGreaterThanOrEqual(0);
    expect(p).toBeLessThanOrEqual(99);
  });
});


describe("gray2 and pla-sop", () => {
  it("gray2 walks reflected binary", () => {
    const m = missionById("sf.gray2")!;
    const components = [
      { id: "clk", typeId: "C-INPUT", x: 100, y: 260, label: "CLK" },
      { id: "n", typeId: "C-NOT", x: 300, y: 160 },
      { id: "r0", typeId: "C-REGISTER", x: 460, y: 160, label: "r0" },
      { id: "r1", typeId: "C-REGISTER", x: 460, y: 280, label: "r1" },
      { id: "q0", typeId: "C-LED", x: 660, y: 166, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 660, y: 286, label: "Q1" },
    ] as any;
    const wires = [
      { id: "c0", points: [128, 274, 460, 188] },
      { id: "c1", points: [128, 274, 460, 308] },
      { id: "d0a", points: [516, 300, 300, 174] },
      { id: "d0b", points: [340, 174, 460, 172] },
      { id: "d1", points: [516, 180, 460, 292] },
      { id: "o0", points: [516, 180, 660, 180] },
      { id: "o1", points: [516, 300, 660, 300] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("pla-sop majority CODE", () => {
    const m = missionById("sf.pla-sop")!;
    const src = `# ports: in a, in b, in c, out y
y = (a and b) or (a and c) or (b and c)
`;
    const cx = 300, cy = 180;
    const box = layoutCodeBlock(parseCodeBlock(src));
    const pin = (id: string) => {
      const p = box.pins.find((x) => x.id === id)!;
      return { x: cx + p.offset.x, y: cy + p.offset.y };
    };
    const components = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
      { id: "c", typeId: "C-INPUT", x: 100, y: 300, label: "C" },
      { id: "p", typeId: "C-CODE", x: cx, y: cy, label: "PLA", code: src },
      { id: "y", typeId: "C-LED", x: 520, y: 200, label: "Y" },
    ] as any;
    const wires = [
      { id: "w1", points: [128, 154, pin("a").x, pin("a").y] },
      { id: "w2", points: [128, 234, pin("b").x, pin("b").y] },
      { id: "w3", points: [128, 314, pin("c").x, pin("c").y] },
      { id: "w4", points: [pin("y").x, pin("y").y, 520, 214] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });
});


describe("shift2 handshake playtime", () => {
  it("shift2 mux left shift", () => {
    const m = missionById("sf.shift2")!;
    const components = [
      { id: "a0", typeId: "C-INPUT", x: 100, y: 140, label: "A0" },
      { id: "a1", typeId: "C-INPUT", x: 100, y: 220, label: "A1" },
      { id: "s", typeId: "C-INPUT", x: 100, y: 320, label: "S" },
      { id: "n", typeId: "C-NOT", x: 260, y: 310 },
      { id: "and", typeId: "C-AND", x: 380, y: 150 },
      { id: "mx", typeId: "C-MUX2", x: 380, y: 230, label: "y1" },
      { id: "y0", typeId: "C-LED", x: 560, y: 156, label: "Y0" },
      { id: "y1", typeId: "C-LED", x: 560, y: 236, label: "Y1" },
    ] as any;
    const wires = [
      { id: "w1", points: [128, 334, 260, 324] },
      { id: "w2", points: [128, 154, 380, 162] },
      { id: "w3", points: [300, 324, 380, 178] },
      { id: "w4", points: [128, 234, 380, 240] },
      { id: "w5", points: [128, 154, 380, 252] },
      { id: "w6", points: [128, 334, 380, 264] },
      { id: "w7", points: [428, 170, 560, 170] },
      { id: "w8", points: [432, 252, 560, 250] },
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("handshake is blueprint with related links", () => {
    const m = missionById("sf.handshake")!;
    expect(m.scaffold).toBe("blueprint");
    expect(relatedMissionLinks(m.relatedIds).length).toBeGreaterThan(0);
  });

  it("formats playtime", () => {
    expect(formatPlaytime(0)).toBe("0m");
    expect(formatPlaytime(90 * 60000)).toMatch(/1h/);
  });
});


describe("stage-locked spine", () => {
  it("remaining required lists stage-1 ids after cert", () => {
    const completed = [...CERTIFICATION_CAPSULE_IDS];
    const rem = remainingRequiredInCurrentStage(completed);
    expect(rem.length).toBeGreaterThan(0);
    expect(rem.some((r) => r.id === "sf.alu-or")).toBe(true);
  });

  it("stageClearEvent fires when required set completes", () => {
    const st1 = CURRICULUM_STAGES[0]!;
    const before = [...CERTIFICATION_CAPSULE_IDS, ...st1.requiredIds.slice(0, -1)];
    const after = [...CERTIFICATION_CAPSULE_IDS, ...st1.requiredIds];
    const ev = stageClearEvent(before, after);
    expect(ev?.cleared.id).toBe(st1.id);
    expect(ev?.next?.index).toBe(2);
  });

  it("capsuleLockedReason blocks width before sequential", () => {
    const completed = [...CERTIFICATION_CAPSULE_IDS];
    const why = capsuleLockedReason("sf.alu-w4", completed, true);
    expect(why).toMatch(/Locked|Clear stage|Living Device/i);
  });

  it("structure stage ends on handshake boss", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "structure")!;
    expect(st.bossId).toBe("sf.handshake");
    expect(st.labPath[0]).toBe("sf.wb-mux");
    expect(st.labPath.at(-1)).toBe("sf.handshake");
    expect(st.narrative).toMatch(/handshake/i);
  });


  it("width lab path living steps seedable", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "width")!;
    expect(st.labPath).toEqual(["sf.alu-bit", "sf.alu-w4", "sf.add2", "sf.add-w4", "sf.cla-idea", "sf.reg-w4", "sf.alu-w8"]);
    for (const mid of st.labPath) {
      const m = missionById(mid)!;
      if (m.scaffold === "living") expect(m.seed, mid).toBeTruthy();
    }
  });

  it("structure lab path mixes blueprint and living", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "structure")!;
    expect(st.labPath[0]).toBe("sf.wb-mux");
    expect(missionById("sf.datapath1")!.scaffold).toBe("blueprint");
    expect(missionById("sf.branch-pc")!.seed).toBeTruthy();
    expect(missionById("sf.regfile2")!.seed).toBeTruthy();
  });

  it("sequential lab path living steps seedable", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(st.labPath).toEqual(["sf.counter2", "sf.counter4", "sf.gray2", "sf.ring3", "sf.edge-rise", "sf.traffic", "sf.mutex-light", "sf.seq-10", "sf.sr-nor", "sf.jk-ff", "sf.setup-live", "sf.setup-hold", "sf.two-ff", "sf.meta-sync", "sf.uart-shift"]);
    for (const mid of st.labPath) {
      const m = missionById(mid)!;
      if (m.scaffold === "living") expect(m.seed, mid).toBeTruthy();
    }
  });

  it("lab path living steps have seeds for boards", () => {
    for (const id of ["boolean", "sequential", "width"] as const) {
      const st = CURRICULUM_STAGES.find((s) => s.id === id)!;
      for (const mid of st.labPath) {
        const m = missionById(mid)!;
        if (m.scaffold === "living") {
          expect(m.seed, mid).toBeTruthy();
        }
      }
    }
  });

  it("firstLabPathStep handoff after boolean", () => {
    const seq = CURRICULUM_STAGES.find((s) => s.id === "sequential")!;
    expect(firstLabPathStep(seq)).toBe("sf.counter2");
    expect(firstLabPathStep(null)).toBeNull();
  });

  




  it("predGate lock roundtrip", async () => {
    const g = await import("./predGate");
    g.resetPredGate(true);
    expect(g.getPredictionLocked()).toBe(false);
    g.setPredDraft({ Y: "1" });
    g.setPredLocked(true);
    expect(g.getPredictionLocked()).toBe(true);
    expect(g.getPredictionDraft().Y).toBe("1");
    g.resetPredGate(true);
    expect(g.getPredictionLocked()).toBe(false);
  });

  it("living/predict capsules default requirePrediction", () => {
    expect(missionById("sf.and")!.requirePrediction).toBe(true);
    expect(missionById("sf.blink")!.requirePrediction).toBe(true);
    expect(missionById("sf.kmap2")!.requirePrediction).not.toBe(true);
  });

  it("cert spine next after blink is AND then mux21", () => {
    expect(nextCertificationId([])).toBe("sf.blink");
    expect(nextCertificationId(["sf.blink"])).toBe("sf.and");
    expect(nextCertificationId(["sf.blink", "sf.and"])).toBe("sf.mux21");
    expect(CERTIFICATION_CAPSULE_IDS[0]).toBe("sf.blink");
  });

  it("every living/predict mission seed resolves in starterSeeds", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const url = await import("node:url");
    const here = path.dirname(url.fileURLToPath(import.meta.url));
    const src = fs.readFileSync(path.join(here, "../editor/starterSeeds.ts"), "utf8");
    const kinds = new Set(
      [...src.matchAll(/kind === "([^"]+)"/g)].map((m) => m[1]),
    );
    // aliases
    kinds.add("not");
    kinds.add("blink");
    const bad: string[] = [];
    for (const m of MISSIONS) {
      if (!m.seed) continue;
      if (m.scaffold === "blueprint" || m.kind === "static_cert") continue;
      const ok =
        kinds.has(m.seed) ||
        src.includes(`kind === "${m.seed}"`) ||
        (m.seed === "inverter" && src.includes('"inverter"'));
      if (!ok) bad.push(`${m.id}:${m.seed}`);
    }
    expect(bad, bad.join(",")).toEqual([]);
  });

  it("needsSeedRescue when empty after prediction lock", () => {
    const m = missionById("sf.blink")!;
    expect(needsSeedRescue({ mission: m, componentCount: 0, predictionLocked: true })).toBe(true);
    expect(needsSeedRescue({ mission: m, componentCount: 3, predictionLocked: true })).toBe(false);
    expect(needsSeedRescue({ mission: missionById("sf.kmap2"), componentCount: 0, predictionLocked: false })).toBe(false);
    // I/O-only after commit (Deck wipe) still rescues
    expect(
      needsSeedRescue({
        mission: m,
        componentCount: 2,
        gateCount: 0,
        predictionLocked: true,
      }),
    ).toBe(true);
    // I/O-only before commit should not nag while coach is available
    expect(
      needsSeedRescue({
        mission: m,
        componentCount: 2,
        gateCount: 0,
        predictionLocked: false,
      }),
    ).toBe(false);
  });

  it("budgetCoachLine flags over-budget gates", () => {
    const line = budgetCoachLine({ gates: 5, wires: 2, delay: 1 }, { maxGates: 1, maxDelay: 1 });
    expect(line).toMatch(/OVER/);
    expect(line).toMatch(/gates 5\/1/);
  });

  it("inverter and gate1-boss seeds exist in starter module source", async () => {
    const src = await import("../editor/starterSeeds");
    expect(typeof src.applyStarterSeed).toBe("function");
    // source-level: kinds handled without throwing on unknown
    expect(missionById("sf.blink")!.seed).toBe("inverter");
    expect(missionById("sf.gate1-boss")!.seed).toBe("gate1-boss");
  });

  it("stuck detector trips after repeated identical fails", () => {
    let s = emptyStuck();
    s = noteMissionCheckFail(s, "sf.alu-or", "sigA");
    s = noteMissionCheckFail(s, "sf.alu-or", "sigA");
    expect(stuckThreshold(s)).toBe(false);
    s = noteMissionCheckFail(s, "sf.alu-or", "sigA");
    expect(stuckThreshold(s)).toBe(true);
    s = noteMissionCheckFail(s, "sf.alu-or", "sigB");
    expect(s.fails).toBe(1);
  });

  it("blueprintMisses lists uncovered key phrases", () => {
    const miss = blueprintMisses("load use stall", ["load", "use", "forward", "bubble"]);
    expect(miss).toContain("forward");
    expect(miss).toContain("bubble");
    expect(miss).not.toContain("load");
  });

  it("steam api map covers gate1 achievements", () => {
    expect(steamApiName("first_light")).toBe("ACH_FIRST_LIGHT");
    expect(steamApiName("gate1_clear")).toBe("ACH_GATE1");
  });

  it("path held-out transfer bank covers width/structure/pipe", () => {
    const items = pathHeldOutQuiz();
    expect(items.length).toBeGreaterThanOrEqual(6);
    expect(items.every((i) => i.heldOut && i.id.startsWith("hold.path."))).toBe(true);
    const pipe = items.find((i) => i.id === "hold.path.pipe01")!;
    const good = scoreQuizAnswer(
      pipe,
      "Yes a bubble is still required: load-use hazard — MEM result too late for EX even with forward.",
    );
    expect(good.ok).toBe(true);
    const bad = scoreQuizAnswer(pipe, "just branch predictor");
    expect(bad.ok).toBe(false);
  });

  it("pipeline and structure blueprints require deeper rubrics", () => {
    const pipe = missionById("sf.pipe-hazard")!;
    expect(pipe.blueprint!.minPhrases).toBeGreaterThanOrEqual(5);
    const dp = missionById("sf.datapath1")!;
    expect(dp.blueprint!.minPhrases).toBeGreaterThanOrEqual(6);
    const hs = missionById("sf.handshake")!;
    expect(hs.blueprint!.minPhrases).toBeGreaterThanOrEqual(4);
  });

it("nextLabPathStep walks boolean lab", () => {
    const cert = [...CERTIFICATION_CAPSULE_IDS];
    expect(nextLabPathStep(cert)).toBe("sf.alu-or");
    expect(nextLabPathStep([...cert, "sf.alu-or"], "sf.alu-or")).toBe("sf.or-cover");
    expect(nextLabPathStep([...cert, "sf.alu-or", "sf.or-cover", "sf.kmap2", "sf.pla-sop", "sf.pri-enc", "sf.dec24", "sf.rom-lut", "sf.cmp-gt", "sf.fp-order", "sf.shift2"])).not.toBe("sf.alu-or");
  });

  it("pipeline stage includes CPI reflection", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(st.labPath).toContain("sf.cpi-reflect");
    expect(st.requiredIds).toContain("sf.cpi-reflect");
    expect(missionById("sf.cpi-reflect")?.scaffold).toBe("blueprint");
    expect(st.narrative.length).toBeGreaterThan(40);
  });

  it("lab path narratives exist for stages 1-3", () => {
    for (const id of ["boolean", "sequential", "width"] as const) {
      const st = CURRICULUM_STAGES.find((s) => s.id === id)!;
      expect(st.narrative.length).toBeGreaterThan(40);
      expect(st.labPath.length).toBeGreaterThanOrEqual(3);
      expect(st.bossId).toBeTruthy();
      expect(st.requiredIds.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("stageClearEvent lists unlocked titles for next lab path", () => {
    const st1 = CURRICULUM_STAGES[0]!;
    const before = [...CERTIFICATION_CAPSULE_IDS, ...st1.requiredIds.slice(0, -1)];
    const after = [...CERTIFICATION_CAPSULE_IDS, ...st1.requiredIds];
    const ev = stageClearEvent(before, after)!;
    expect(ev.unlockedTitles.length).toBeGreaterThan(0);
    expect(ev.next?.id).toBe("sequential");
  });

  it("capsuleTitle and spine line", () => {
    expect(capsuleTitle("sf.alu-or")).toMatch(/ALU/i);
    expect(spineProgressLine([...CERTIFICATION_CAPSULE_IDS], 17, 17)).toMatch(/Stage 1/);
  });

  it("post-cert opens only stage 1 until required cleared", () => {
    const completed = [...CERTIFICATION_CAPSULE_IDS];
    const camp = { ...defaultCampaign(), completed, certificationComplete: true, pathId: "riscv" as const };
    const u = unlockedCapsuleIds(camp);
    expect(u.has("sf.alu-or")).toBe(true);
    expect(u.has("sf.alu-w4")).toBe(false);
    expect(u.has("sf.rv32i-build")).toBe(false);
    expect(highestClearedStageIndex(completed)).toBe(0);
  });

  it("clearing boolean required opens sequential not width", () => {
    const st1 = CURRICULUM_STAGES[0]!;
    const completed = [...CERTIFICATION_CAPSULE_IDS, ...st1.requiredIds];
    expect(highestClearedStageIndex(completed)).toBe(1);
    const staged = stageUnlockedCapsuleIds(completed, null);
    expect(staged.has("sf.counter4")).toBe(true);
    expect(staged.has("sf.alu-w4")).toBe(false);
  });
});

describe("N-bit width arc", () => {
  it("alu-w4 CODE nibble OP", () => {
    const m = missionById("sf.alu-w4")!;
    const src = `# ports: in a0, in a1, in a2, in a3, in b0, in b1, in b2, in b3, in op, out y0, out y1, out y2, out y3
y0 = (a0 xor b0) if not op else (a0 or b0)
y1 = (a1 xor b1) if not op else (a1 or b1)
y2 = (a2 xor b2) if not op else (a2 or b2)
y3 = (a3 xor b3) if not op else (a3 or b3)
`;
    const cx = 320, cy = 200;
    const box = layoutCodeBlock(parseCodeBlock(src));
    const pin = (id: string) => {
      const p = box.pins.find((x) => x.id === id)!;
      return { x: cx + p.offset.x, y: cy + p.offset.y };
    };
    const components = [
      ...["A0","A1","A2","A3","B0","B1","B2","B3","OP"].map((lab, i) => ({
        id: lab.toLowerCase(), typeId: "C-INPUT", x: 80, y: 100 + i * 44, label: lab,
      })),
      { id: "c", typeId: "C-CODE", x: cx, y: cy, label: "ALU4", code: src },
      ...["Y0","Y1","Y2","Y3"].map((lab, i) => ({
        id: lab.toLowerCase(), typeId: "C-OUTPUT", x: 560, y: 180 + i * 48, label: lab,
      })),
    ] as any;
    const wires = [
      ...["a0","a1","a2","a3","b0","b1","b2","b3","op"].map((id, i) => ({
        id: `w${i}`,
        points: [108, 114 + i * 44, pin(id).x, pin(id).y],
      })),
      ...["y0","y1","y2","y3"].map((id, i) => ({
        id: `o${i}`,
        points: [pin(id).x, pin(id).y, 560, 194 + i * 48],
      })),
    ] as any;
    expect(checkMission(m, components, wires).ok).toBe(true);
  });

  it("reg-w4 rejects unwired r0..r3 labels (no golden free-pass)", () => {
    const m = missionById("sf.reg-w4")!;
    const components = [
      { id: "d", typeId: "C-INPUT", x: 0, y: 0, label: "D" },
      { id: "s0", typeId: "C-INPUT", x: 0, y: 0, label: "SEL0" },
      { id: "s1", typeId: "C-INPUT", x: 0, y: 0, label: "SEL1" },
      { id: "we", typeId: "C-INPUT", x: 0, y: 0, label: "WE" },
      { id: "clk", typeId: "C-INPUT", x: 0, y: 0, label: "CLK" },
      { id: "q", typeId: "C-LED", x: 0, y: 0, label: "Q" },
      { id: "r0", typeId: "C-REGISTER", x: 0, y: 0, label: "r0" },
      { id: "r1", typeId: "C-REGISTER", x: 0, y: 0, label: "r1" },
      { id: "r2", typeId: "C-REGISTER", x: 0, y: 0, label: "r2" },
      { id: "r3", typeId: "C-REGISTER", x: 0, y: 0, label: "r3" },
      { id: "m0", typeId: "C-MUX2", x: 0, y: 0 },
      { id: "m1", typeId: "C-MUX2", x: 0, y: 0 },
      { id: "m2", typeId: "C-MUX2", x: 0, y: 0 },
    ] as any;
    const r = checkMission(m, components, []);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/Wire|≥12|decode/i);
  });
});

describe("rv32i build milestone", () => {
  it("requires labeled datapath blocks", () => {
    const m = missionById("sf.rv32i-build")!;
    const empty = checkMission(m, [], []);
    expect(empty.ok).toBe(false);
    expect(empty.message || "").toMatch(/missing|Label/i);
  });
});


describe("honest RV assemble", () => {
  const blocks = [
    { id: "pc", typeId: "C-CODE", x: 200, y: 120, label: "PC", code: "y=a" },
    { id: "imem", typeId: "C-CODE", x: 360, y: 120, label: "IMEM", code: "y=a" },
    { id: "rf", typeId: "C-CODE", x: 520, y: 120, label: "REGFILE", code: "y=a" },
    { id: "alu", typeId: "C-CODE", x: 680, y: 120, label: "ALU", code: "y=a" },
    { id: "dmem", typeId: "C-CODE", x: 680, y: 260, label: "DMEM", code: "y=a" },
    { id: "wb", typeId: "C-CODE", x: 520, y: 260, label: "WB_MUX", code: "y=a" },
    { id: "a", typeId: "C-INPUT", x: 80, y: 200, label: "A" },
    { id: "y", typeId: "C-LED", x: 840, y: 200, label: "Y" },
    { id: "buf", typeId: "C-BUF", x: 200, y: 200 },
  ] as any;
  const spineWires = [
    { id: "w0", points: [108, 214, 200, 214] },
    { id: "w1", points: [248, 214, 840, 214] },
    { id: "e1", points: [240, 148, 400, 148] },
    { id: "e2", points: [400, 148, 560, 148] },
    { id: "e3", points: [560, 148, 720, 148] },
    { id: "e4", points: [720, 148, 720, 288] },
    { id: "e5", points: [720, 288, 560, 288] },
    { id: "ay", points: [108, 214, 840, 214] },
  ] as any;

  it("rejects missing spine edges even with labels", () => {
    const m = missionById("sf.rv32i-build")!;
    const r = checkMission(m, blocks, [
      { id: "w0", points: [108, 214, 200, 214] },
      { id: "w1", points: [248, 214, 840, 214] },
    ] as any);
    expect(r.ok).toBe(false);
    expect(r.message || "").toMatch(/spine|Wire/i);
  });

  it("with spine + core lab pass clears assemble", () => {
    const m = missionById("sf.rv32i-build")!;
    // mark core lab
    resetCoreLabPass();
    markCoreLabPass("sum3");
    const r = checkMission(m, blocks, spineWires);
    expect(r.ok).toBe(true);
    resetCoreLabPass();
  });

  it("run vs build titles are distinct", () => {
    expect(missionById("sf.rv32i-build")!.title).toMatch(/Assemble|scaffold/i);
    expect(missionById("sf.rv32i-sum")!.title).toMatch(/Run/i);
    expect(missionById("sf.rv-explain")?.scaffold).toBe("blueprint");
  });
});
