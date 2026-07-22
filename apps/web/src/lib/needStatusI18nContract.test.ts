
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("need/nothing status i18n", () => {
  it("Need-label and Nothing-to statuses use t()", () => {
    expect(app).toMatch(/t\("status\.needLabels", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.needLabelsSeed", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.nothingTo", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.firstLightHint", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.staticFinaleSubmit", localeId\(\)\)/);
    expect(app).not.toMatch(/setStatus\("Need A and Y"\)/);
    expect(t("status.needLabels", "pt-BR").replace("{labels}", "A and Y")).toMatch(/Precisa/);
    expect(t("status.nothingTo", "pt-BR").replace("{action}", "copiar")).toMatch(/Nada para/);
  });
});
