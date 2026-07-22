
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("dock tools i18n", () => {
  it("floating dock tool labels use t()", () => {
    expect(app).toMatch(/t\("dock\.tools", localeId\(\)\)/);
    expect(app).toMatch(/"dock\.move"/);
    expect(app).toMatch(/t\(titleKey, localeId\(\)\)/);
    expect(app).toMatch(/t\("dock\.run", localeId\(\)\)/);
    expect(app).toMatch(/t\("dock\.delete", localeId\(\)\)/);
    expect(app).toMatch(/cs-dock/);
    expect(t("dock.move", "pt-BR")).toMatch(/Mover/);
    expect(t("dock.wire", "pt-BR")).toMatch(/Fio/);
  });
});
