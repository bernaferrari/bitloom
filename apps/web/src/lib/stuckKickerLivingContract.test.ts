import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stuck.kicker names Living Device truth after identical fails", () => {
  it("EN+pt-BR rescue kicker keeps Mission coach path and Living Device lamps", () => {
    expect(t("stuck.kicker", "en")).toMatch(/Living Device|Mission|Coach|Restore seed|lab path/i);
    expect(t("stuck.kicker", "en")).toMatch(/Living Device/i);
    expect(t("stuck.kicker", "en")).not.toMatch(/\bQuest\b/);
    expect(t("stuck.kicker", "pt-BR")).toMatch(
      /Dispositivo Vivo|Missão|Coach|Dispositivo Vivo inicial|batida/i,
    );
    expect(t("stuck.kicker", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("stuck.kicker", "pt-BR")).not.toMatch(/\bQuest\b/);
  });
});
