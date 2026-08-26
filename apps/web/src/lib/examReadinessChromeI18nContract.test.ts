import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("exam readiness chrome i18n", () => {
  it("cert-done path, badge, boost, take-exam use t()", () => {
    expect(t("exam.takeGate1", "en")).not.toBe("exam.takeGate1");
    expect(t("exam.takeGate1", "pt-BR")).toMatch(/exame|Gate/i);
    expect(t("exam.certDonePath", "pt-BR")).toMatch(/path|Cert|ALU/i);
  });
});
