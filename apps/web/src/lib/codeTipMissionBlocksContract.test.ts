import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("code.tip points Mission code blocks not bare Quest EN", () => {
  it("EN+pt-BR keep netlist honesty + Mission code blocks", () => {
    expect(t("code.tip", "en")).toMatch(/Mission code blocks|netlist|Living Device|Living Device/i);
    expect(t("code.tip", "en")).toMatch(/Living Device/i);
    expect(t("code.tip", "en")).not.toMatch(/in Quest code blocks/i);
    expect(t("code.tip", "pt-BR")).toMatch(/da Missão|netlist|Dispositivo Vivo|Dispositivo Vivo/i);
    expect(t("code.tip", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("code.tip", "pt-BR")).not.toMatch(/\bQuest\b/);
  });
});
