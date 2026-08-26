import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("core lab + rail + home chrome i18n", () => {
  it("core modes/run/pass and rail CTAs use t()", () => {
    expect(t("core.runProgram", "pt-BR")).toMatch(/Rodar/);
    expect(t("core.passRegs", "en")).toMatch(/PASS/);
  });
});
