import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const TOGGLES = [
  "coach.toggleA",
  "coach.toggleB",
  "coach.toggleS",
  "coach.toggleD",
  "coach.toggleDin",
  "coach.toggleWe",
  "coach.toggleValid",
  "coach.toggleReady",
  "coach.toggleA0",
  "coach.toggleB0",
  "coach.toggleAsync",
] as const;

describe("coach pin toggles name Living Device (Steam stranger chrome)", () => {
  it("every probe toggle CTA anchors the Living Device, EN + pt-BR", () => {
    for (const key of TOGGLES) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "en"), key).toMatch(/Toggle/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
      expect(t(key, "pt-BR"), key).toMatch(/Alternar/i);
    }
    // still short enough for coach chrome
    expect(t("coach.toggleA", "en").length).toBeLessThan(48);
    expect(t("coach.toggleAsync", "en").length).toBeLessThan(48);
  });
});
