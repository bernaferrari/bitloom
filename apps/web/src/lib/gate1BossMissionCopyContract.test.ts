import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("gate1 boss + free-play endgame Mission language", () => {
  it("boss coach uses Mission not bare Quest EN", () => {
    expect(t("coach.gate1Boss", "en")).toMatch(/Living Device|Mission|NAND|Blueprint/i);
    expect(t("coach.gate1Boss", "en")).not.toMatch(/in Quest/);
    expect(t("coach.gate1Boss", "pt-BR")).toMatch(/Dispositivo Vivo|Missão|NAND/i);
  });

  it("free-play hint avoids bare Arch and points Support FAQ", () => {
    expect(t("studio.freePlayHint", "en")).toMatch(/Living Device|Support FAQ|elective/i);
    expect(t("studio.freePlayHint", "en")).not.toMatch(/\bArch\b/);
    expect(t("studio.freePlayHint", "pt-BR")).toMatch(
      /Dispositivo Vivo|Suporte|eletivas|arquitetura/i,
    );
    expect(t("path.pickerTip", "en")).toMatch(/Support FAQ/i);
    expect(t("home.pathDelayedTip", "en")).toMatch(/Support FAQ/i);
  });
});
