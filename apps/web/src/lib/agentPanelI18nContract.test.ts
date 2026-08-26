import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("agent/proposal panel i18n", () => {
  it("resolves close, proposed-wire, and accept log copy", () => {
    expect(t("common.close", "pt-BR")).toContain("Fechar");
    expect(t("agent.proposedWires", "pt-BR")).toMatch(/proposto/i);
    expect(t("agent.logAccepted", "pt-BR")).toContain("Aceitou");
    expect(t("agent.logAccepted", "en")).not.toBe(t("agent.logAccepted", "pt-BR"));
  });
});
