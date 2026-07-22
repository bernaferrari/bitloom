import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("layers add floor + select status i18n", () => {
  it("localizes + Floor and selection status names", () => {
    expect(app).toMatch(/t\("layers\.addFloor"/);
    expect(app).not.toMatch(/>\s*\+ Floor\s*</);
    expect(t("layers.addFloor", "pt-BR")).toMatch(/Andar|\+/);
    expect(app).toMatch(
      /status\.codeComponent", localeId\(\)\)\.replace\("\{name\}", componentDisplayName\(c\)\)/,
    );
    expect(app).toMatch(
      /status\.selectedName", localeId\(\)\)\.replace\("\{name\}", componentDisplayName\(c\)\)/,
    );
  });
});
