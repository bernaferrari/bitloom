import { describe, expect, it } from "vitest";
import {
  CURRICULUM_STAGES,
  nextLabPathStep,
  stageClearEvent,
  firstLabPathStep,
} from "./curriculumStages";
import { missionById } from "./missions";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

const throughStructure = [
  ...CERTIFICATION_CAPSULE_IDS,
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

describe("RV stage full required path (MIT build + oral)", () => {
  it("requires decode, build, and explain — not build alone", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(st.labPath).toEqual([
      "sf.rv-decode",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.x86-micro",
      "sf.rv32i-sum",
    ]);
    expect(st.requiredIds).toEqual([
      "sf.rv-decode",
      "sf.rv32i-build",
      "sf.rv-explain",
      "sf.x86-micro",
      "sf.rv32i-sum",
    ]);
    expect(st.bossId).toBe("sf.rv32i-build");
    expect(firstLabPathStep(st)).toBe("sf.rv-decode");

    expect(missionById("sf.rv-decode")?.scaffold).toBe("living");
    expect(missionById("sf.rv32i-build")?.scaffold).toBe("living");
    expect(missionById("sf.rv-explain")?.scaffold).toBe("blueprint");
    expect(missionById("sf.rv32i-sum")?.scaffold).toBe("living");

    const onlyBuild = [...throughStructure, "sf.rv-decode", "sf.rv32i-build"];
    expect(stageClearEvent(throughStructure, onlyBuild)).toBeNull();
    expect(nextLabPathStep(onlyBuild, "sf.rv32i-build")).toBe("sf.rv-explain");

    const withExplain = [...onlyBuild, "sf.rv-explain"];
    expect(stageClearEvent(onlyBuild, withExplain)).toBeNull();
    expect(nextLabPathStep(withExplain, "sf.rv-explain")).toBe("sf.x86-micro");
    const withX86 = [...withExplain, "sf.x86-micro"];
    // sf.rv32i-sum is already on the cert spine — stage clears once x86 oral is done.
    const ev = stageClearEvent(onlyBuild, withX86)!;
    expect(ev.cleared.id).toBe("rv32i_build");
    expect(ev.next?.id).toBe("pipeline");
    expect(firstLabPathStep(ev.next!)).toBe("sf.forward-mux");
    expect(nextLabPathStep(withX86, "sf.x86-micro")).toBe("sf.forward-mux");
  });
});
