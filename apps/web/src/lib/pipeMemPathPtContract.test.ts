import { describe, expect, it } from "vitest";
import { missionCopy, scaffoldHintCopy } from "./missionCopy";
import { t } from "./i18n";
import { blueprintCopy } from "./blueprintCopy";

describe("pipe/mem/path review PT human chrome", () => {
  it("mem-bit title + path-synth + pipe hints", () => {
    const mem = missionCopy("sf.mem-bit", "pt-BR", {
      title: "Bit with write-enable",
      desire: "x",
      goal: "y",
      blurb: "z",
    });
    expect(mem.title.toLowerCase()).toMatch(/habilitação de escrita/);
    expect(mem.title.toLowerCase()).not.toMatch(/write-enable/);
    const path = missionCopy("sf.path-synth", "pt-BR", {
      title: "Path synthesis review",
      desire: "Before leaving the path — prove it.",
      goal: "y",
      blurb: "z",
    });
    expect(path.title.toLowerCase()).toMatch(/revisão de síntese de caminho|sintese de caminho/);
    expect(path.title.toLowerCase()).not.toMatch(/\bpath\b/);
    expect(path.desire.toLowerCase()).toMatch(/caminho/);
    expect(path.desire.toLowerCase()).not.toMatch(/\bpath\b/);
    const pipe = missionCopy("sf.pipe-hazard", "pt-BR", {
      title: "Why the bubble?",
      desire: "Pipe5 ran load-use and CPI rose — name the stall.",
      goal: "Explain load-use hazard",
      blurb: "z",
    });
    expect(pipe.desire.toLowerCase()).toMatch(/pausa/);
    expect(pipe.desire.toLowerCase()).not.toMatch(/\bstall\b/);
    expect((pipe.goal ?? "").toLowerCase()).toMatch(/risco/);
    expect((pipe.goal ?? "").toLowerCase()).not.toMatch(/\bhazard\b/);
    const hint = scaffoldHintCopy(
      "sf.pipe-hazard",
      "pt-BR",
      "Blueprint: load-use needs stall",
    );
    expect(hint.toLowerCase()).toMatch(/pausa\/bolha|encaminhamento/);
    expect(hint.toLowerCase()).not.toMatch(/\bforwarding\b/);
    expect(hint.toLowerCase()).not.toMatch(/\bstall\/bolha/);
    const cpi = scaffoldHintCopy(
      "sf.cpi-reflect",
      "pt-BR",
      "Blueprint: stall fraction raises CPI",
    );
    expect(cpi.toLowerCase()).toMatch(/pausa|encaminhamento/);
    expect(cpi.toLowerCase()).not.toMatch(/\bforwarding\b/);
  });

  it("coach forceTaken / rfHold chrome", () => {
    expect(t("coach.forceTaken", "pt-BR")).toMatch(/tomado/i);
    expect(t("coach.forceTaken", "pt-BR")).not.toMatch(/\btaken\b/i);
    expect(t("coach.rfHold", "pt-BR")).toMatch(/espera/i);
    expect(t("coach.rfHold", "en")).toMatch(/hold|WE/i);
  });

  it("blueprint desk half-add / pipe / core lab", () => {
    const ha = blueprintCopy("sf.half-add", "pt-BR", {
      prompt: "For A=1,B=1: Sum=? Carry=?",
      hint: "Sum=A⊕B",
    });
    expect(ha.prompt).toMatch(/Soma=\?/);
    expect(ha.prompt).toMatch(/Carry\/vai-um|vai-um/);
    expect(ha.prompt).toMatch(/meio-somador/);
    expect(ha.prompt).not.toMatch(/\bhalf-adder\b/);
    const pipe = blueprintCopy("sf.pipe-hazard", "pt-BR", {
      prompt: "Why stall? What does forwarding fix?",
      hint: "x",
    });
    expect(pipe.prompt.toLowerCase()).toMatch(/pausa/);
    expect(pipe.prompt.toLowerCase()).toMatch(/encaminhamento/);
    expect(pipe.prompt.toLowerCase()).not.toMatch(/\bstall\?/);
    expect(pipe.prompt.toLowerCase()).not.toMatch(/\bforwarding\b/);
    const core = blueprintCopy("sf.rv32i-sum", "pt-BR", {
      prompt: "Core lab Sum 1..3 ends with x5=6.",
      hint: "x",
    });
    expect(core.prompt).toMatch(/Lab central/i);
    expect(core.prompt).not.toMatch(/Core lab/);
  });
});
