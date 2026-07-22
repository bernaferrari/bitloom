import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("metrics HUD i18n", () => {
  it("CPS and Parts labels use t()", () => {
    expect(app).toMatch(/metrics\.cps/);
    expect(app).toMatch(/metrics\.parts/);
    expect(app).not.toMatch(/cs-metrics-row"><span>Parts<\/span>/);
    expect(app).not.toMatch(/cs-metrics-row"><span>CPS<\/span>/);
    expect(t("metrics.parts", "pt-BR")).toMatch(/Peças|Parts/i);
  });
});
