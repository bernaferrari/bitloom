import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Make Chip discoverability + center coach Living Device", () => {
  it("marks Make Chip controls and keeps center coach MIT + Living Device", () => {
    expect(t("menu.foldModule", "en")).toMatch(/Make Chip/i);
    expect(t("clear.foldModule", "en")).toMatch(/Make Chip/i);
    expect(t("clear.foldHint", "en")).toMatch(/Seal|stamp|demand/i);
    expect(t("mission.centerCoach", "en")).toMatch(/Living Device|commit-then-verify/i);
    expect(t("mission.centerCoach", "pt-BR")).toMatch(/Dispositivo Vivo|trave-e-verifique/i);
  });
});
