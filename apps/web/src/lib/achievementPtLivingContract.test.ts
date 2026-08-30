import { describe, expect, it } from "vitest";
import { achievementCopy } from "./achievementCopy";
import { ACHIEVEMENTS } from "./achievements";
import { t } from "./i18n";

describe("achievement chrome names Living Device (EN+PT)", () => {
  it("EN blurbs and PT overlays point at Living Device fabric", () => {
    const sample = ["first_light", "predict_prove", "gate1_clear", "exam_cleared", "core_runner"];
    for (const id of sample) {
      const base = ACHIEVEMENTS.find((a) => a.id === id);
      expect(base, id).toBeTruthy();
      expect(base!.blurb).toMatch(/Living Device/i);
      const pt = achievementCopy(id as never, "pt-BR", base!);
      expect(pt.blurb).toMatch(/missão|inversor|placa/i);
    }
    // toast kicker already Living Device
    expect(t("rail.achievement", "en")).toMatch(/Living Device/i);
    expect(t("ach.savedLocal", "en")).toMatch(/Living Device|local/i);
  });
});
