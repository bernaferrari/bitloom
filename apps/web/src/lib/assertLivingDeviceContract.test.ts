import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("C-ASSERT Living Device verification pedagogy", () => {
  it("status chrome, place tip, four-state tip, catalog, renderer expect-high honesty", () => {
    expect(t("status.assertFail", "en")).toMatch(/Living Device/i);
    expect(t("status.assertFail", "en").toLowerCase()).toMatch(/fail|expect|why|1/);
    expect(t("status.assertAllOk", "en")).toMatch(/Living Device/i);
    expect(t("status.assertPlaced", "en")).toMatch(/Living Device/i);
    expect(t("status.fourStateTip", "en")).toMatch(/Living Device/i);
    expect(t("status.fourStateTip", "en").toLowerCase()).toMatch(/x|z|fight|silence|four-state|0\/1/);
    expect(t("status.assertFail", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.fourStateTip", "pt-BR")).toMatch(/Dispositivo Vivo/i);

    const here = dirname(fileURLToPath(import.meta.url));
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    const ren = readFileSync(join(here, "../../../../packages/renderer/src/canvasRenderer.ts"), "utf8");
    const cat = readFileSync(join(here, "../../../../packages/components/src/catalog.ts"), "utf8");
    expect(app).toMatch(/status\.assertFail/);
    expect(app).toMatch(/status\.assertPlaced/);
    expect(app).toMatch(/status\.fourStateTip/);
    expect(app).toMatch(/placeType\(\) === "C-ASSERT"/);
    expect(app).toMatch(/assertN|failN/);
    expect(ren).toMatch(/OK=1|≠1|expect 1/);
    expect(cat).toMatch(/Living Device|expect high/);
  });
});
