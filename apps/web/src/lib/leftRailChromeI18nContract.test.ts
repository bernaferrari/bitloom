
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("left rail + theme/share chrome i18n", () => {
  it("shapes/layers/history and theme/share use t()", () => {

    expect(t("rail.shapes", "pt-BR")).toMatch(/Formas/);
    expect(t("chrome.theme", "pt-BR")).toMatch(/Tema/);

    expect(t("palette.debug", "pt-BR")).toMatch(/Kit de debug|Kit debug/);
    expect(t("palette.gates", "pt-BR")).toMatch(/Portas/);
  });
});
