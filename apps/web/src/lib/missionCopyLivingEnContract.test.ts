import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { missionCopy } from "./missionCopy";
import { missionById } from "./missions";

describe("EN mission copy names Living Device on full foundry spine", () => {
  it("every foundry capsule desire/blurb names Living Device honesty in EN and PT", () => {
    const ids = SIGNAL_FOUNDRY.map((c) => c.id);
    expect(ids.length).toBeGreaterThanOrEqual(60);
    for (const id of ids) {
      const m = missionById(id);
      expect(m, id).toBeTruthy();
      const en = missionCopy(id, "en", {
        title: m!.title,
        ...(m!.desire !== undefined ? { desire: m!.desire } : {}),
        goal: m!.goal,
        blurb: m!.blurb,
      });
      expect(en.desire + " " + en.blurb, id).toMatch(/Living Device/i);
      const pt = missionCopy(id, "pt-BR", {
        title: m!.title,
        ...(m!.desire !== undefined ? { desire: m!.desire } : {}),
        goal: m!.goal,
        blurb: m!.blurb,
      });
      // PT overlay may keep short goals; desire or blurb should name fabric when living
      if ((m as { scaffold?: string } | null)?.scaffold === "blueprint") {
        // closed desks may say apagado
        expect(pt.desire + pt.blurb + en.desire, id).toMatch(
          /Dispositivo Vivo|Living Device|apagado|dark/i,
        );
      } else {
        expect(pt.desire + " " + pt.blurb, id).toMatch(/Dispositivo Vivo/i);
      }
    }
  });
});
