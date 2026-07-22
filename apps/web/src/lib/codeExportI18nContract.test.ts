import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("code panel export i18n", () => {
  it("full circuit export uses t()", () => {
    expect(app).toMatch(/status\.fullCircuitExport/);
    expect(app).not.toMatch(/>\s*Full circuit export…\s*</);
    expect(t("status.fullCircuitExport", "pt-BR")).toMatch(/Exportar|circuito/i);
  });

  it("starlark run buttons use named run key", () => {
    expect(app).toMatch(/status\.runStarlarkNamed/);
    expect(app).not.toMatch(/>\s*Run half_adder\.star\s*</);
  });
});
