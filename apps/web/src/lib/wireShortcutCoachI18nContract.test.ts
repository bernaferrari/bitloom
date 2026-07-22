import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "coach.andBuild",
  "coach.blinkNot",
  "coach.placeNot",
  "toast.gateArmed",
] as const;

describe("wire shortcut coach tips stay calm in pt-BR", () => {
  it("explains pin-to-pin wiring without bare W pino / Gates EN category", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/W pino/);
      expect(pt, k).not.toMatch(/\bem Gates\b/);
    }
    expect(t("coach.andBuild", "pt-BR")).toMatch(/pino a pino|atalho W|fio/i);
    expect(t("coach.blinkNot", "pt-BR")).toMatch(/pino a pino|atalho W/i);
    expect(t("coach.placeNot", "pt-BR")).toMatch(/fio|\bW\b/);
    expect(t("toast.gateArmed", "pt-BR")).toMatch(/Portas/);
    expect(t("canvas.toolWire", "pt-BR")).toMatch(/Fio|\bW\b/);
    expect(t("coach.andBuild", "en")).toMatch(/W|pin/i);
  });
});
