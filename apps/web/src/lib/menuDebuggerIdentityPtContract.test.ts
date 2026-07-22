import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("menu/debugger/analytics identity PT", () => {
  it("dual-glosses stranger-facing chrome loanwords", () => {
    expect(t("menu.debugger", "pt-BR")).toMatch(/depurador/i);
    expect(t("menu.debugger", "pt-BR")).not.toBe("Debugger");
    expect(t("debug.title", "pt-BR")).toMatch(/depurador/i);
    expect(t("chrome.debugger", "pt-BR")).toMatch(/depurador/i);
    expect(t("menu.checkpoint", "pt-BR")).toMatch(/verifica|checkpoint/i);
    expect(t("menu.checkpoint", "pt-BR")).not.toBe("Checkpoint");
    expect(t("analytics.title", "pt-BR")).toMatch(/análises|analises|analytics/i);
    expect(t("analytics.title", "pt-BR")).not.toBe("Analytics");
    expect(t("rail.throughput", "pt-BR")).toMatch(/vazão|vazao|throughput/i);
    expect(t("volt.specTtlLike", "pt-BR")).toMatch(/estilo TTL|TTL/i);
    expect(t("volt.specTtlLike", "pt-BR")).not.toBe("TTL-like");
    expect(t("status.codeComponent", "pt-BR")).toMatch(/Código|Codigo/);
    expect(t("coach.proveS0", "pt-BR")).toMatch(/Prove S=0/);
  });
});
