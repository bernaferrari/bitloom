
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("place-first + testing status i18n", () => {
  it("Place-first and testing… statuses use t()", () => {
    expect(app).toMatch(/t\("status\.placeFirst", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.placeBetween", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.placeComponentFirst", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.testing", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.openCmosFirst", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.pngDownloaded", localeId\(\)\)/);
    expect(app).not.toMatch(/setStatus\("Place NOT first"\)/);
    expect(t("status.placeFirst", "pt-BR").replace("{what}", "NOT")).toMatch(/Coloque NOT/);
    expect(t("status.testing", "pt-BR").replace("{what}", "MUX")).toMatch(/testando/);
  });
});
