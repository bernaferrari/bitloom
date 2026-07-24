import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

describe("stuck helper names MIT lab beat + coach", () => {
  it("EN/PT stuck beat/kicker point at coach and Living Device", () => {
    expect(t("stuck.labPathBeat", "en")).toMatch(/MIT lab beat|coach|Living Device/i);
    expect(t("stuck.labPathBeat", "en")).toMatch(/textbook|CODE|seed|Quest/i);
    expect(t("stuck.labPathBeat", "pt-BR")).toMatch(/batida|coach|Dispositivo Vivo/i);
    expect(t("stuck.kicker", "en")).toMatch(/Coach|seed|Quest|beat/i);
    expect(t("stuck.kicker", "pt-BR")).toMatch(/Travado/i);
    expect(t("stuck.kicker", "pt-BR")).toMatch(/Coach|placa inicial|Missão|batida/i);
    expect(t("stuck.kicker", "pt-BR")).not.toMatch(/\bseed\b/i);
  });

  it("steam-readiness reports living-spine MIT softlock pack", () => {
    const root = join(__dirname, "../../../..");
    const src = readFileSync(join(root, "scripts/steam-readiness.mjs"), "utf8");
    expect(src).toMatch(/living-spine MIT softlock pack/);
    expect(src).toContain("livingSpineCoachCoverageContract");
  });
});
