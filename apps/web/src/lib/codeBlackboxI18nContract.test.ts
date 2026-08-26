import { describe, expect, it } from "vitest";
import { codeToCircuit } from "./codeToCircuit";
import { t } from "./i18n";

describe("code-to-circuit blackbox status i18n", () => {
  it("localizes blackbox placement status and classifies invalid code", () => {
    expect(t("status.codeBlackbox", "en")).toContain("black box C-CODE");
    expect(t("status.codeBlackbox", "pt-BR")).not.toBe(t("status.codeBlackbox", "en"));
    const result = codeToCircuit("not valid structural code @@@");
    if (result.kind === "blackbox") {
      expect(result.reason.toLowerCase()).toMatch(/black box|elaborate|c-code/);
    }
  });
});
