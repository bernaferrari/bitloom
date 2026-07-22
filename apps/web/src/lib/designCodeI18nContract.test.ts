
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const code = readFileSync(join(here, "../editor/CodeView.tsx"), "utf8");

describe("design props + code view i18n", () => {
  it("live signals and props labels use t(); CodeView lines localized", () => {
    expect(app).toMatch(/t\("design\.liveSignals", localeId\(\)\)/);
    expect(app).toMatch(/t\("design\.name", localeId\(\)\)/);
    expect(app).toMatch(/t\("design\.variant", localeId\(\)\)/);
    expect(code).toMatch(/code\.lines/);
    expect(code).toMatch(/code\.empty/);
    expect(t("design.liveSignals", "pt-BR")).toMatch(/Sinais/);
    expect(t("code.lines", "pt-BR").replace("{n}", "3")).toMatch(/3 linhas/);
  });
});
