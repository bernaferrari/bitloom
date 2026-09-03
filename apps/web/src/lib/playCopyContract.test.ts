import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Play first-hour copy", () => {
  it.each([
    ["en", "Connect the switch", "Predict the light", "Run the machine"],
    ["pt-BR", "Ligue o interruptor", "Preveja a luz", "Execute a máquina"],
  ] as const)("keeps the fresh launch concrete in %s", (locale, connect, predict, run) => {
    expect(t("play.stepConnect", locale)).toBe(connect);
    expect(t("play.stepPredict", locale)).toBe(predict);
    expect(t("play.stepRun", locale)).toBe(run);
    expect(t("play.goal", locale)).not.toMatch(/cert|lesson|curriculum|missão|lição|currículo/i);
    expect(t("play.evidence", locale)).not.toMatch(/cert|lesson|curriculum|missão|lição|currículo/i);
    expect(t("rail.freePlayTip", locale)).not.toMatch(/cert|curriculum|currículo|gate-1|mit loop/i);
    expect(t("play.railHint", locale)).not.toMatch(/cert|lesson|curriculum|missão|lição|currículo/i);
    expect(t("play.railHint", locale)).not.toMatch(/NOT/i);
  });
});
