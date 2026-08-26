import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("HDL copy + failing vector i18n", () => {
  it("copy bluespec/verilog buttons use t()", () => {
    expect(t("status.copyBluespecFsm", "pt-BR")).toMatch(/Copiar|Bluespec|FSM/i);
  });

  it("failing vector row chrome uses t()", () => {
    expect(t("status.failingVectorRow", "pt-BR").replace("{n}", "2")).toMatch(/Vetor|linha 2/i);
  });

  it("mismatched outs chrome uses t()", () => {
    expect(t("status.mismatchedOuts", "pt-BR")).toMatch(/Divergente|outs/i);
  });
});
