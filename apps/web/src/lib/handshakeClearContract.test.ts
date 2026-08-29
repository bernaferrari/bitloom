import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer, buildScaffoldHint } from "./missions";
import {
  nextLabPathStep,
  stageClearEvent,
  firstLabPathStep,
  CURRICULUM_STAGES,
} from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { blueprintMisses } from "./steamBridge";

const prior = [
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
];

describe("sf.handshake structure boss", () => {
  it("is blueprint boss after living ready-valid", () => {
    const st = CURRICULUM_STAGES.find((s) => s.id === "structure")!;
    expect(st.bossId).toBe("sf.handshake");
    expect(st.labPath).toContain("sf.ready-valid");
    expect(st.labPath.at(-1)).toBe("sf.handshake");
    expect(nextLabPathStep([...prior, "sf.tag-hit"], "sf.tag-hit")).toBe("sf.cache-hit");
    expect(nextLabPathStep([...prior, "sf.tag-hit", "sf.cache-hit"], "sf.cache-hit")).toBe(
      "sf.ready-valid",
    );
    expect(nextLabPathStep([...prior, "sf.ready-valid"], "sf.ready-valid")).toBe("sf.handshake");
    const m = missionById("sf.handshake")!;
    expect(m.scaffold).toBe("blueprint");
    expect(m.blueprint!.minPhrases).toBeGreaterThanOrEqual(4);
    expect(buildScaffoldHint(m)).toMatch(/ready|valid|backpressure/i);
  });

  it("accepts ready/valid answer; rejects fluff", () => {
    const m = missionById("sf.handshake")!;
    const good = scoreBlueprintAnswer(
      "Transfer fires when ready AND valid both true. Backpressure: consumer drops ready so producer stalls and holds data. Bare wire without ready is unsafe across modules.",
      m.blueprint!,
    );
    expect(good.ok).toBe(true);
    expect(good.hits.length).toBeGreaterThanOrEqual(4);
    const bad = scoreBlueprintAnswer("just connect the wires bro", m.blueprint!);
    expect(bad.ok).toBe(false);
    expect(
      blueprintMisses("just connect the wires bro", m.blueprint!.keyPhrases).length,
    ).toBeGreaterThan(0);
  });

  it("structure clears into rv32i_build on rv-decode", () => {
    const before = [...prior, "sf.tag-hit", "sf.cache-hit", "sf.ready-valid"];
    const after = [...before, "sf.handshake"];
    const ev = stageClearEvent(before, after)!;
    expect(ev.cleared.id).toBe("structure");
    expect(ev.next?.id).toBe("rv32i_build");
    expect(firstLabPathStep(ev.next!)).toBe("sf.rv-decode");
  });
});
