import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const free = readFileSync(join(root, "apps/web/src/editor/MissionRailHost.tsx"), "utf8");
const cmos = readFileSync(join(root, "apps/web/src/editor/CmosForgePanel.tsx"), "utf8");
const dock = readFileSync(join(root, "apps/web/src/editor/MissionDock.tsx"), "utf8");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("free-play, CMOS forge, cleared dock self-serve Support FAQ", () => {
  it("dispatches softlock/emptyEndgame, hierarchy, progress/pathChoice", () => {
    for (const id of ["softlock", "emptyEndgame", "hierarchy", "progress", "pathChoice"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }
    expect(free).toMatch(/data-free-play-support-faq/);
    expect(free).toMatch(/rail\.freePlaySupport/);
    expect(free).toMatch(/emptyEndgame/);
    expect(free).toMatch(/softlock/);
    expect(cmos).toMatch(/data-cmos-forge-support-faq/);
    expect(cmos).toMatch(/cmos\.forgeSupport/);
    expect(cmos).toMatch(/topic:\s*"hierarchy"/);
    expect(dock).toMatch(/data-dock-cleared-support-faq/);
    expect(dock).toMatch(/dock\.clearedSupport/);
    expect(dock).toMatch(/pathChoice/);
    expect(dock).toMatch(/progress/);
    expect(app).toMatch(/cs:open-support/);
    expect(t("rail.freePlaySupport", "en")).toMatch(/Support FAQ|free play|Living Device/i);
    expect(t("rail.freePlaySupport", "pt-BR")).toMatch(/FAQ de Suporte|jogo livre|Dispositivo Vivo/i);
    expect(t("cmos.forgeSupport", "en")).toMatch(/Support FAQ|CMOS|Living Device/i);
    expect(t("cmos.forgeSupport", "pt-BR")).toMatch(/FAQ de Suporte|CMOS|Dispositivo Vivo/i);
    expect(t("dock.clearedSupport", "en")).toMatch(/Support FAQ|cleared|Living Device/i);
    expect(t("dock.clearedSupport", "pt-BR")).toMatch(/FAQ de Suporte|missão limpa|Dispositivo Vivo/i);
    expect(t("cmos.samePartDetail", "en")).toMatch(/Living Device/i);
    expect(t("cmos.samePartDetail", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
