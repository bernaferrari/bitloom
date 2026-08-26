import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";
import { t } from "./i18n";

describe("datapath/Core lab prose uses caminho de dados / Lab central in pt-BR", () => {
  it("mission RV build title + mux reward", () => {
    const m = missionCopy("sf.rv32i-build", "pt-BR", {
      title: "Build the RV datapath",
      desire: "x",
      goal: "y",
      blurb: "z",
    });
    expect(m.title.toLowerCase()).toMatch(/caminho de dados/);
    expect(m.title.toLowerCase()).not.toMatch(/\bdatapath\b/);
    const mux = missionCopy("sf.mux21", "pt-BR", {
      title: "Pick a lane",
      desire: "x",
      goal: "y",
      blurb: "z",
      reward: "Datapath select unlocked",
    });
    expect(mux.reward ?? "").toMatch(/caminho de dados/i);
    expect(mux.reward ?? "").not.toMatch(/\bdatapath\b/i);
    const dp = missionCopy("sf.datapath1", "pt-BR", {
      title: "Single-cycle map",
      desire: "Name the stages when the clock is one long beat.",
      goal: "y",
      blurb: "z",
    });
    expect(dp.desire.toLowerCase()).toMatch(/longo ciclo/);
    expect(dp.desire.toLowerCase()).not.toMatch(/\bbeat\b/);
  });

  it("coach datapath1 + FAQ/store surfaces", () => {
    expect(t("coach.datapath1", "pt-BR")).toMatch(/Lab central/i);
    expect(t("coach.datapath1", "pt-BR")).toMatch(/banco de regs/i);
    expect(t("coach.datapath1", "pt-BR")).not.toMatch(/\bREGFILE\b/);
    expect(t("coach.handshake", "pt-BR")).toMatch(/contrapressão|backpressure/i);
  });
});
