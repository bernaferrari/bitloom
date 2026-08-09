import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("free-play, CMOS forge, cleared dock self-serve Support FAQ", () => {
  it("dispatches softlock/emptyEndgame, hierarchy, progress/pathChoice", () => {
    for (const id of ["softlock", "emptyEndgame", "hierarchy", "progress", "pathChoice"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }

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
