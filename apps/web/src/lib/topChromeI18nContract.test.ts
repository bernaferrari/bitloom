
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("top chrome i18n", () => {
  it("undo/redo/pause/zoom and board props use t()", () => {
    expect(app).toMatch(/t\("chrome\.undo", localeId\(\)\)/);
    expect(app).toMatch(/t\("chrome\.redo", localeId\(\)\)/);
    expect(app).toMatch(/t\("chrome\.pause", localeId\(\)\)/);
    expect(app).toMatch(/t\("board\.title", localeId\(\)\)/);
    expect(app).toMatch(/t\("props\.rotation", localeId\(\)\)/);
    expect(app).not.toMatch(/aria-label="Undo"/);
    expect(t("chrome.undo", "pt-BR")).toMatch(/Desfazer/);
    expect(t("board.parts", "pt-BR")).toMatch(/Peças/);
  });
});
