import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("path/mission spine chrome uses eixo; railHost avoids bare Arch", () => {
  it("pt-BR path/mission labels use eixo not espinha", () => {
    for (const k of ["mission.readiness", "path.path", "mission.next", "path.section"] as const) {
      expect(t(k, "pt-BR"), k).toMatch(/eixo/i);
      expect(t(k, "pt-BR"), k).not.toMatch(/espinha/i);
      expect(t(k, "en"), k).toMatch(/Living Device/i);
    }
  });

  it("railHost.spineDone names architecture not bare Arch EN", () => {
    expect(t("railHost.spineDone", "en")).toMatch(/architecture|electives|spine/i);
    expect(t("railHost.spineDone", "en")).not.toMatch(/\bArch\b/);
    expect(t("railHost.spineDone", "pt-BR")).toMatch(/arquitetura|eletivas|eixo|ritmo/i);
    expect(t("railHost.spineDone", "pt-BR")).not.toMatch(/\bArq\b/);
  });
});
