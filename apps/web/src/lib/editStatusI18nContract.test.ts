
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("edit status chrome i18n", () => {
  it("common edit statuses and flip titles use t()", () => {
    expect(app).toMatch(/t\("status\.copied", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.deleted", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.fitToView", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.clockRunning", localeId\(\)\)/);
    expect(app).toMatch(/t\("chrome\.flipH", localeId\(\)\)/);
    expect(app).not.toMatch(/setStatus\("Copied"\)/);
    expect(t("status.deleted", "pt-BR")).toMatch(/Apagado/);
    expect(t("status.fitToView", "pt-BR")).toMatch(/vista/);
  });
});
