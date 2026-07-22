import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("lab path chrome i18n + seed", () => {
  it("localizes Boss/Continue lab and force-seeds stage chips", () => {
    expect(t("rail.labBoss", "en")).toMatch(/Boss/i);
    expect(t("rail.labBoss", "pt-BR")).toMatch(/Chefe/i);
    expect(t("rail.continueLab", "pt-BR")).toMatch(/Continuar/i);
    expect(app).toMatch(/t\("rail\.labBoss"/);
    expect(app).toMatch(/t\("rail\.continueLab"/);
    expect(app).not.toMatch(/Continue lab: <span/);
    expect(app).toMatch(/openMissionById\(x\.id, \{ forceSeed: true \}\)/);
    expect(app).toMatch(/openMissionById\(id, \{ forceSeed: true \}\)/);
    expect(app).toMatch(/bossId!?, \{ forceSeed: true \}/);
  });
});
