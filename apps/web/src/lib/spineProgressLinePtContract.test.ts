import { describe, expect, it } from "vitest";
import { spineProgressLine } from "./curriculumStages";
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";

describe("spineProgressLine pt-BR", () => {
  it("uses Estágio wording and localized stage progress under pt-BR", () => {
    const certN = CERTIFICATION_CAPSULE_IDS.length;
    const pre = spineProgressLine([], 3, certN, { locale: "pt-BR" });
    expect(pre).toMatch(/termine Gate-1|Cert 3/);
    expect(pre).not.toMatch(/finish Gate-1/);

    const post = spineProgressLine([...CERTIFICATION_CAPSULE_IDS], certN, certN, {
      certificationComplete: true,
      locale: "pt-BR",
    });
    expect(post).toMatch(/Estágio/);
    expect(post).not.toMatch(/· Stage /);
    expect(post).toMatch(/obrigatórios/);

    const doneAll = spineProgressLine(
      [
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
        "sf.rv32i-build",
        "sf.rv32i-sum",
        "sf.forward-mux",
        "sf.load-use-stall",
        "sf.pipe-hazard",
        "sf.stall-tax",
        "sf.cpi-reflect",
      ],
      certN,
      certN,
      { certificationComplete: true, locale: "pt-BR" },
    );
    // either still in a stage or complete
    expect(doneAll).toMatch(/Estágio|Estágios concluídos|Stages complete|Cert/);

    const en = spineProgressLine([...CERTIFICATION_CAPSULE_IDS], certN, certN, {
      certificationComplete: true,
      locale: "en",
    });
    expect(en).toMatch(/Stage /);
    expect(en).not.toMatch(/Estágio/);
  });
});
