import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("predict/stuck copy uses Mission panel language", () => {
  it("EN predict-next and connected-matches lock forecast in Mission", () => {
    expect(t("fail.predictNext", "en")).toMatch(/Mission|Living Device/i);
    expect(t("fail.predictNext", "en")).not.toMatch(/\bin Quest,/);
    expect(t("status.connectedMatches", "en")).toMatch(/Mission|Test structure|Living Device/i);
    expect(t("status.questPickY", "en")).toMatch(/Mission|Lock prediction|Living Device/i);
    expect(t("stuck.kicker", "en")).toMatch(/Mission|lab path beat|Coach/i);
    expect(t("stuck.kicker", "en")).not.toMatch(/· Quest ·/);
    expect(t("home.crashTip", "en")).toMatch(/Dismiss.+board reloads.+recovery help/i);
    expect(t("home.crashTip", "en")).not.toMatch(/quest is stuck/i);
  });

  it("pt-BR keeps Missão + placa language", () => {
    expect(t("fail.predictNext", "pt-BR")).toMatch(/Missão|Dispositivo Vivo/i);
    expect(t("stuck.kicker", "pt-BR")).toMatch(/Travado|Missão|batida/i);
    expect(t("home.crashTip", "pt-BR")).toMatch(
      /Dispense.+placa recarregar.+ajuda de recuperação/i,
    );
  });
});
