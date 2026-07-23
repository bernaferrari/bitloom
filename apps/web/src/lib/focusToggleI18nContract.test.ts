import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("focus toggle i18n", () => {
  it("focus toggle uses t() for Focus/Full/Auto", () => {
    expect(app).toMatch(/data-focus-toggle/);
    expect(app).toMatch(/status\.focusOn/);
    expect(app).toMatch(/status\.focusFull/);
    expect(app).toMatch(/status\.focusAuto/);
    expect(app).not.toMatch(/focusPref\(\) === "on" \? "Focus"/);
    expect(t("status.focusOn", "pt-BR")).toMatch(/Foco/);
    expect(t("status.focusFull", "pt-BR")).toMatch(/Completo|Placa/);
  });
});
