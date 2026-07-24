import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "coach.forwarding",
  "coach.rvBody",
  "coach.pipeBody",
  "coach.pipeTitle",
  "coach.pipeline",
  "coach.structBody",
  "coach.structTitle",
  "coach.transferIff",
  "coach.rvTitle",
  "coach.rv32iSum",
  "coach.datapath1",
  "coach.aluBit",
  "coach.liveFaceTip",
  "coach.boardEmpty",
  "coach.runModePipe5",
] as const;

describe("pipeline/RV/structure coaches lead with Law/Lei", () => {
  it("EN Law: and PT Lei: with Living Device honesty", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("coach.datapath1", "pt-BR")).toMatch(/banco de regs|lab central/i);
    expect(t("coach.rv32iSum", "pt-BR")).toMatch(/lab central|x5/i);
    expect(t("coach.boardEmpty", "pt-BR")).toMatch(/trava|semente|FAQ/i);
  });
});
