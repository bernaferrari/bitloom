
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/MissionDock.tsx"), "utf8");

describe("mission dock cleared-state i18n", () => {
  it("localizes cleared copy and next/path CTAs", () => {
    expect(dock).toMatch(/dock\.clearedWarm|dock\.certTrackDone/);
    expect(dock).toMatch(/dock\.choosePath|dock\.nextMission/);
    expect(dock).not.toMatch(/The living model matches the truth table/);
    expect(dock).not.toMatch(/>\s*Next mission\s*</);
    expect(t("dock.clearedWarm", "pt-BR")).toMatch(/modelo vivo|tabela/i);
    expect(t("dock.nextMission", "pt-BR")).toMatch(/Próxima|missão/i);
  });
});
