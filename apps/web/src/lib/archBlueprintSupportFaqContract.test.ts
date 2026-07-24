import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");
const mission = readFileSync(join(root, "apps/web/src/editor/MissionPanel.tsx"), "utf8");

describe("Arch tab + Blueprint desk name Living Device and open Support FAQ", () => {
  it("arch pathChoice FAQ + blueprint testStructure via cs:open-support", () => {
    expect(supportFaqCoverageIds()).toContain("pathChoice");
    expect(supportFaqCoverageIds()).toContain("testStructure");
    expect(app).toMatch(/data-arch-support-faq/);
    expect(app).toMatch(/arch\.supportFaq/);
    expect(app).toMatch(/data-support-faq=\"pathChoice\"/);
    expect(mission).toMatch(/data-blueprint-support-faq/);
    expect(mission).toMatch(/mission\.blueprintSupport/);
    expect(mission).toMatch(/cs:open-support/);
    expect(mission).toMatch(/topic:\s*"testStructure"/);
    for (const k of ["arch.tipGoal", "arch.help", "arch.status", "arch.tipBlurb"] as const) {
      expect(t(k, "en"), k).toMatch(/Living Device/i);
      expect(t(k, "pt-BR"), k).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("arch.supportFaq", "en")).toMatch(/Support FAQ|Arch|Living Device/i);
    expect(t("arch.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Arch|Dispositivo Vivo/i);
    expect(t("mission.blueprintSupport", "en")).toMatch(/Support FAQ|Blueprint|Living Device/i);
    expect(t("mission.blueprintSupport", "pt-BR")).toMatch(/FAQ de Suporte|esqueleto|Dispositivo Vivo/i);
  });
});
