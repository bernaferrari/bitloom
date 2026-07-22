
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lensTitle, lensLegend } from "./lensCopy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("lens HUD i18n", () => {
  it("lens bar and metrics use t/lensCopy", () => {
    expect(app).toMatch(/lensTitle\(L\.id, localeId\(\)\)/);
    expect(app).toMatch(/t\("lens\.label", localeId\(\)\)/);
    expect(app).toMatch(/t\("lens\.why", localeId\(\)\)/);
    expect(app).toMatch(/t\("hud\.parts", localeId\(\)\)/);
    expect(lensTitle("logic_propagation", "pt-BR")).toMatch(/Propagação/);
    expect(lensLegend("teaching_electrons", "pt-BR")).toMatch(/Pedagógico/);
    expect(t("lens.why", "pt-BR")).toMatch(/Por quê/);
  });
});
