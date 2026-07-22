import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "mission.blueprintDesk",
  "status.blueprintDeskOffline",
  "status.gate1BossStatic",
  "status.livingHalfCleared",
  "coach.gate1Boss",
  "arch.tipBlurb",
  "core.runTip",
  "coach.structBody",
  "core.help",
  "core.stalls",
] as const;

describe("blueprint desk + track verbs localized in pt-BR", () => {
  it("avoids Mesa Blueprint shout and raw regfile/branches taken", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/Mesa Blueprint/);
      expect(pt, k).not.toMatch(/\bMONTE\b/);
      expect(pt, k).not.toMatch(/\bRODE\b/);
      expect(pt, k).not.toMatch(/\bEXPLIQUE\b/);
      expect(pt, k).not.toMatch(/\bregfile\b/);
      expect(pt, k).not.toMatch(/branches taken/);
    }
    expect(t("mission.blueprintDesk", "pt-BR")).toMatch(/Mesa de esqueleto/i);
    expect(t("mission.blueprintDesk", "pt-BR")).not.toMatch(/blueprint/i);
    expect(t("arch.tipBlurb", "pt-BR")).toMatch(/Monte|rode|explique/i);
    expect(t("core.stalls", "pt-BR")).toMatch(/pausas/);
    expect(t("mission.blueprintDesk", "en")).toMatch(/Blueprint/i);
  });
});
