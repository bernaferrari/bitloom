import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("budget limit + logisim warn i18n", () => {
  it("limit gates/area and import warn suffix use t()", () => {
    expect(app).toMatch(/budget\.limitGatesArea/);
    expect(app).toMatch(/status\.logisimWarnSuffix/);
    expect(app).not.toMatch(/\/ limit \{b\(\)\.maxGates/);
    expect(app).not.toMatch(/warnings\.length\} warn/);
    expect(t("budget.limitGatesArea", "pt-BR")).toMatch(/limite|área|area/i);
    expect(t("status.logisimWarnSuffix", "pt-BR")).toMatch(/avisos|warn/i);
  });
});
