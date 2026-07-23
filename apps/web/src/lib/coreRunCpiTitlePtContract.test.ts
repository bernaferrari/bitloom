import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCoreRunSnap } from "./coreRunCoach";
import { buildCpiSnap } from "./cpiCoach";
import { buildMicroSnap } from "./microCoach";
import { localizeCoachFace } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("core run / CPI / micro title PT", () => {
  it("dock localizes core-run takeaway·expect status", () => {
    expect(dock).toMatch(
      /status\(localizeCoachFace\(s\.takeaway,\s*localeId\(\)\)/,
    );
    expect(dock).toMatch(/localizeCoachFace\(s\.expectLine/);
    expect(dock).not.toMatch(/status\(s\.takeaway\s*\+/);
  });

  it("pt-BR titles and core blurb calm", () => {
    const run = buildCoreRunSnap({
      demoId: "sum3",
      mode: "single",
      ran: false,
      locale: "pt-BR",
    });
    expect(run.title.toLowerCase()).toMatch(/soma/);
    expect(run.takeaway.toLowerCase()).toMatch(/aperte run|rode|core/);
    expect(run.blurb.toLowerCase()).toMatch(/soma|x5|halt|constantes/);
    expect(run.blurb.toLowerCase()).not.toMatch(/screenshot/);
    // generic core blurb (non-sum demo) avoids EN screenshot loan
    const generic = buildCoreRunSnap({
      demoId: "xor_swap",
      mode: "single",
      ran: false,
      locale: "pt-BR",
    });
    // xor has its own blurb; force through face map on default EN core blurb
    expect(
      localizeCoachFace(
        "Core Lab runs a tiny RV32I subset — proof is register state, not a screenshot.",
        "pt-BR",
      ).toLowerCase(),
    ).toMatch(/captura de tela|regs/);
    expect(generic.blurb.toLowerCase()).not.toMatch(/screenshot/);
    expect(localizeCoachFace(run.takeaway, "pt-BR").toLowerCase()).toMatch(
      /aperte run|core|papel/,
    );

    const cpi = buildCpiSnap("mixed", "pt-BR");
    expect(cpi.title.toLowerCase()).toMatch(/load-use|branch/);
    expect(cpi.mitigation.toLowerCase()).toMatch(/perfil do pipe|pausa|stall/);
    expect(cpi.mitigation.toLowerCase()).not.toMatch(/profile o pipe/);
    expect(buildCpiSnap("ideal", "pt-BR").title.toLowerCase()).toMatch(/ideal|pipe/);
    expect(buildCpiSnap("ideal", "pt-BR").title).not.toMatch(/Ideal pipe/);
    expect(buildCpiSnap("load_use", "pt-BR").title.toLowerCase()).toMatch(/a cada|5/);
    expect(buildCpiSnap("load_use", "pt-BR").title).not.toBe("Load-use every 5th");

    const micro = buildMicroSnap("jcc_fuse", "pt-BR");
    expect(micro.title.toLowerCase()).toMatch(/compare|branch/);
    expect(buildMicroSnap("add_reg", "pt-BR").title.toLowerCase()).toMatch(/add|reg/);
    expect(buildMicroSnap("add_reg", "pt-BR").title).not.toBe("Reg-reg ADD");
  });
});
