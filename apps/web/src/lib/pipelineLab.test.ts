import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer } from "./missions";
import {
  CURRICULUM_STAGES,
  firstLabPathStep,
  nextLabPathStep,
  stageClearEvent,
  highestClearedStageIndex,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

/** Full spine prior to pipeline */
const prior = [
  ...CERTIFICATION_CAPSULE_IDS,
  // boolean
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
  // sequential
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
  // width
  "sf.alu-bit",
  "sf.alu-w4",
  "sf.add2",
  "sf.add-w4",
  "sf.cla-idea",
  "sf.reg-w4",
  "sf.alu-w8",
  // structure
  "sf.wb-mux",
  "sf.datapath1",
  "sf.branch-pc",
  "sf.mem-bit",
  "sf.regfile2",
  "sf.tag-hit",
  "sf.cache-hit",
  "sf.ready-valid",
  "sf.handshake",
  // rv32i (boss only required, but include path)
  "sf.rv-decode",
  "sf.rv32i-build",
  "sf.rv-explain",
  "sf.x86-micro",
  "sf.rv32i-sum",
];

describe("pipeline lab path (spine capstone)", () => {
  it("pipe-hazard blueprint accepts load-use + forward + control", () => {
    const m = missionById("sf.pipe-hazard")!;
    const r = scoreBlueprintAnswer(
      "lw then add is a load-use / data hazard: MEM result not ready for EX, so insert a stall bubble. Forwarding fixes many ALU RAW cases from EX/MEM. Taken branch is a control hazard needing branch flush or a pipeline bubble — interlock policy, not hope.",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("cpi-reflect blueprint accepts CPI math + mitigation", () => {
    const m = missionById("sf.cpi-reflect")!;
    const r = scoreBlueprintAnswer(
      "Cycles per instruction rises with stall fraction: ideal CPI 1.0 plus one bubble on every 5th op → about 1.2. Forwarding limit: load-use bubble still needed when MEM data is late for EX. Mitigation is stall + forward together — performance cost is real.",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("path-synth blueprint connects mux timing hazard", () => {
    const m = missionById("sf.path-synth")!;
    const r = scoreBlueprintAnswer(
      "Mux select chooses ALU op on the control path. Critical path timing: clock period ≥ clk-to-q + combinational delay + setup time. Load-use needs forwarding or a stall bubble; control hazard is a separate flush case on the timing path.",
      m.blueprint!,
    );
    expect(r.ok).toBe(true);
  });

  it("lab path walks forward → stall → hazard → tax → cpi → synth", () => {
    expect(nextLabPathStep(prior)).toBe("sf.forward-mux");
    expect(nextLabPathStep([...prior, "sf.forward-mux"], "sf.forward-mux")).toBe(
      "sf.load-use-stall",
    );
    expect(
      nextLabPathStep([...prior, "sf.forward-mux", "sf.load-use-stall"], "sf.load-use-stall"),
    ).toBe("sf.pipe-hazard");
    expect(
      nextLabPathStep(
        [...prior, "sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard"],
        "sf.pipe-hazard",
      ),
    ).toBe("sf.stall-tax");
    expect(
      nextLabPathStep(
        [...prior, "sf.forward-mux", "sf.load-use-stall", "sf.pipe-hazard", "sf.stall-tax"],
        "sf.stall-tax",
      ),
    ).toBe("sf.cpi-reflect");
    expect(
      nextLabPathStep(
        [
          ...prior,
          "sf.forward-mux",
          "sf.load-use-stall",
          "sf.pipe-hazard",
          "sf.stall-tax",
          "sf.cpi-reflect",
        ],
        "sf.cpi-reflect",
      ),
    ).toBe("sf.path-synth");
  });

  it("pipeline stage clear completes spine (index 6)", () => {
    const before = [...prior];
    // required: forward + load-use + hazard + stall-tax + cpi-reflect
    const mid = [...prior, "sf.forward-mux"];
    expect(stageClearEvent(before, mid)).toBeNull();
    const mid2 = [...mid, "sf.load-use-stall"];
    expect(stageClearEvent(mid, mid2)).toBeNull();
    const mid3 = [...mid2, "sf.pipe-hazard"];
    expect(stageClearEvent(mid2, mid3)).toBeNull();
    const mid4 = [...mid3, "sf.stall-tax"];
    expect(stageClearEvent(mid3, mid4)).toBeNull();
    const mid5 = [...mid4, "sf.cpi-reflect"];
    expect(stageClearEvent(mid4, mid5)).toBeNull();
    const after = [...mid5, "sf.path-synth"];
    const ev = stageClearEvent(mid5, after)!;
    expect(ev.cleared.id).toBe("pipeline");
    expect(ev.next).toBeNull();
    expect(highestClearedStageIndex(after)).toBe(6);
    // path-synth is required closing boss on lab path
    const st = CURRICULUM_STAGES.find((s) => s.id === "pipeline")!;
    expect(st.labPath).toEqual([
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.path-synth",
    ]);
    expect(st.requiredIds).toEqual([
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.path-synth",
    ]);
    expect(st.bossId).toBe("sf.path-synth");
    expect(firstLabPathStep(st)).toBe("sf.forward-mux");
  });

  it("full spine stage chain boolean→…→pipeline", () => {
    let done: string[] = [...CERTIFICATION_CAPSULE_IDS];
    const steps: string[] = [];
    const clears = [
      [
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
      ],
      [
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
      ],
      ["sf.alu-bit", "sf.alu-w4", "sf.add2", "sf.add-w4", "sf.cla-idea", "sf.reg-w4", "sf.alu-w8"],
      [
        "sf.wb-mux",
        "sf.datapath1",
        "sf.branch-pc",
        "sf.mem-bit",
        "sf.regfile2",
        "sf.tag-hit",
        "sf.cache-hit",
        "sf.ready-valid",
        "sf.handshake",
      ],
      ["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro", "sf.rv32i-sum"],
      [
        "sf.forward-mux",
        "sf.load-use-stall",
        "sf.pipe-hazard",
        "sf.stall-tax",
        "sf.cpi-reflect",
        "sf.path-synth",
      ],
    ];
    for (const batch of clears) {
      const before = [...done];
      done = [...done, ...batch];
      const ev = stageClearEvent(before, done);
      if (ev) steps.push(ev.cleared.id);
    }
    expect(steps).toEqual([
      "boolean",
      "sequential",
      "width",
      "structure",
      "rv32i_build",
      "pipeline",
    ]);
  });
});
