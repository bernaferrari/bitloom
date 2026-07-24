import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stuck fail/predict next use Mission coach language", () => {
  it("EN avoids bare open Quest in rescue next steps", () => {
    expect(t("stuck.failNext", "en")).toMatch(/Living Device|Why|Mission|Support FAQ/i);
    expect(t("stuck.failNext", "en")).not.toMatch(/open Quest/i);
    expect(t("stuck.predictNext", "en")).toMatch(/Mission|Living Device|predict|Test/i);
    expect(t("stuck.predictNext", "en")).not.toMatch(/open Quest/i);
  });

  it("pt-BR keeps Missão + Dispositivo Vivo + Suporte", () => {
    expect(t("stuck.failNext", "pt-BR")).toMatch(/Dispositivo Vivo|Missão|Suporte|Por quê/i);
    expect(t("stuck.predictNext", "pt-BR")).toMatch(/Missão|Dispositivo Vivo|previsão|Teste/i);
  });
});
