
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("select/export status i18n", () => {
  it("selection prompts and export statuses use t()", () => {
    expect(app).toMatch(/t\("status\.selectPartFirst", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.select2Align", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.verilogCopied", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.spineComplete", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.questPickY", localeId\(\)\)/);
    expect(app).not.toMatch(/setStatus\("Select a part first"\)/);
    expect(t("status.selectPartFirst", "pt-BR")).toMatch(/Selecione/);
    expect(t("status.ungrouped", "pt-BR")).toMatch(/Desagrupado/);
  });
});
