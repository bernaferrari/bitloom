import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("post-cert path choice keeps factory growth", () => {
  it("certified + path choice name Living Device / Make Chip / factory and Support", () => {
    expect(t("home.certified", "en")).toMatch(/Living Device|Make Chip|Support FAQ|Certified/i);
    expect(t("home.certified", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip|Suporte|Certificado/i);
    expect(t("toast.pathChoiceGoal", "en")).toMatch(
      /factory|path choice|Support FAQ|Cert complete/i,
    );
    expect(t("toast.pathChoiceGoal", "pt-BR")).toMatch(/fábrica|trilha|Suporte|Cert/i);
    expect(t("dock.clearedPathTip", "en")).toMatch(/Make Chip|demand/i);
  });
});
