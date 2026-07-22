import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("pt-BR home/nets/run chrome stays localized", () => {
  it("uses Início / Redes / Rodar instead of bare EN nav words", () => {
    expect(t("app.crashHome", "pt-BR")).toMatch(/Início/i);
    expect(t("app.crashHome", "pt-BR")).not.toMatch(/\bhome\b/i);
    expect(t("cta.backHome", "pt-BR")).toMatch(/Início/i);
    expect(t("cta.quitHome", "pt-BR")).toMatch(/Início/i);
    expect(t("welcome.browse", "pt-BR")).toMatch(/Início/i);
    expect(t("assess.backHome", "pt-BR")).toMatch(/Início/i);
    expect(t("hud.nets", "pt-BR")).toBe("Redes");
    expect(t("coach.tab.run", "pt-BR")).toMatch(/Rodar/i);
    expect(t("status.coreLabHint", "pt-BR")).toMatch(/Rodar|Lab central/i);
    expect(t("status.coreLabHint", "pt-BR")).not.toMatch(/\bRun\b/);
    expect(t("status.coreLabPassX5", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("status.coreLabPassCpi", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("status.coreLabPassPid", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("core.sumPass", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("core.passRegs", "pt-BR")).not.toMatch(/\bPASS\b/);
    expect(t("status.resetProgressSoft", "pt-BR")).toMatch(/Reiniciar/i);
    expect(t("status.resetProgressSoft", "pt-BR")).not.toMatch(/\bResetar\b/);
  });
});
