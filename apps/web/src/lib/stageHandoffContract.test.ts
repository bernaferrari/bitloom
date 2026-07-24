
import { describe, expect, it } from "vitest";
import { nextLabPathStep, stageUnlockedCapsuleIds } from "./curriculumStages";
import { nextMissionAfterClear } from "./nextMission";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const cert = [...CERTIFICATION_CAPSULE_IDS];
const throughS3 = [
  ...cert,
  "sf.alu-or",
  "sf.or-cover",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.pri-enc",
  "sf.dec24",
  "sf.rom-lut",
  "sf.cmp-gt",
  "sf.fp-order",
  "sf.shift2",
  "sf.counter2",
  "sf.counter4",
  "sf.gray2",
  "sf.ring3",
  "sf.edge-rise",
  "sf.traffic",
  "sf.mutex-light",
  "sf.seq-10",
  "sf.sr-nor",
  "sf.jk-ff",
  "sf.setup-live",
  "sf.setup-hold",
  "sf.two-ff",
  "sf.meta-sync",
  "sf.uart-shift",
  "sf.alu-bit",
  "sf.alu-w4",
  "sf.add2",
  "sf.add-w4",
  "sf.cla-idea",
  "sf.reg-w4",
  "sf.alu-w8",
];
const throughS4 = [
  ...throughS3,
  "sf.wb-mux",
  "sf.datapath1",
  "sf.branch-pc",
  "sf.mem-bit",
  "sf.regfile2",
  "sf.tag-hit",
  "sf.cache-hit",
  "sf.ready-valid",
  "sf.handshake",
];

describe("stage lab handoff", () => {
  it("after structure handshake, lab path opens RV decode", () => {
    expect(nextLabPathStep(throughS4, "sf.handshake")).toBe("sf.rv-decode");
    const unlocked = stageUnlockedCapsuleIds(throughS4, new Set(["sf.rv32i-build"]));
    expect(unlocked.has("sf.rv-decode")).toBe(true);
    const next = nextMissionAfterClear({
      completed: throughS4,
      currentId: "sf.handshake",
      unlockedIds: unlocked,
      catalogIds: ["sf.handshake", "sf.meta-sync", "sf.rv-decode", "sf.rv32i-build"],
      pathId: "logic_only",
    });
    expect(next).toBe("sf.rv-decode");
  });

  it("after full cert rv32i-sum, opens boolean lab not pipeline", () => {
    expect(nextLabPathStep([...cert], "sf.rv32i-sum")).toBe("sf.alu-or");
  });

  it("after RV build, requires explain before pipeline", () => {
    const afterBuild = [...throughS4, "sf.rv-decode", "sf.rv32i-build"];
    expect(nextLabPathStep(afterBuild, "sf.rv32i-build")).toBe("sf.rv-explain");
    const afterExplain = [...afterBuild, "sf.rv-explain"];
    expect(nextLabPathStep(afterExplain, "sf.rv-explain")).toBe("sf.x86-micro");
    const afterX86 = [...afterExplain, "sf.x86-micro"];
    // sum usually already in cert — next undone is pipeline living lab
    expect(nextLabPathStep(afterX86, "sf.x86-micro")).toBe("sf.forward-mux");
  });

  it("after path-synth lab story ends cleanly", () => {
    const done = [
      ...throughS4,
      "sf.rv-decode",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.x86-micro",
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.path-synth",
    ];
    expect(nextLabPathStep(done, "sf.path-synth")).toBeNull();
  });
});
