import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = ["status.foldRelief", "status.selectPartsFold", "status.couldNotFold"] as const;

describe("Make Chip fold status chrome names Living Device", () => {
  it("EN+pt-BR fold select/fail/relief keep Make Chip + Living Device", () => {
    for (const k of KEYS) {
      expect(t(k, "en"), k).toMatch(/Make Chip/i);
      expect(t(k, "en"), k).toMatch(/Living Device/i);
      expect(t(k, "pt-BR"), k).toMatch(/Make Chip/i);
      expect(t(k, "pt-BR"), k).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("status.couldNotFold", "en").toLowerCase()).toMatch(/connected|slice|selection/);
    expect(t("status.foldRelief", "en").toLowerCase()).toMatch(/stamp|fabric|grow/);
  });
});
