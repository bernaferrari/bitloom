
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/DebugPanel.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("debug panel + remaining chrome i18n", () => {
  it("DebugPanel uses t(); align titles localized", () => {
    expect(panel).toMatch(/debug\.title/);
    expect(panel).toMatch(/debug\.watchlist/);
    expect(panel).toMatch(/debug\.oscillation/);
    expect(panel).not.toMatch(/>Debugger</);
    expect(app).toMatch(/t\("chrome\.alignRight", localeId\(\)\)/);
    expect(app).toMatch(/t\("props\.componentLabel", localeId\(\)\)/);
    expect(t("debug.title", "pt-BR")).toMatch(/Debugger/);
    expect(t("debug.watchEmpty", "pt-BR")).toMatch(/estrela/);
  });
});
