
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("template status i18n", () => {
  it("place/wire/connected/mission templates use t()", () => {
    expect(app).toMatch(/t\("status\.placeArmedWire", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.placeArmedNext", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.connectedHolds", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.connectedMatches", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.missionCleared", localeId\(\)\)/);
    expect(app).toMatch(/t\("status\.blankCanvas", localeId\(\)\)/);
    expect(app).not.toMatch(/click output pin, then input pin to wire/);
    expect(t("status.connectedHolds", "pt-BR")).toMatch(/Conectado/);
    expect(t("status.placeArmedWire", "pt-BR")).toMatch(/pino/);
  });
});
