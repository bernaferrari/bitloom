import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("controller / Deck hint copy", () => {
  it("mentions A/B/Start mapping for Steam Input in EN and pt-BR", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    // catalogs may use ' or " string literals
    expect(i18n).toMatch(/"banner\.controllerHint":\s*['"][^'"]*A[^'"]*B[^'"]*Start/);
    expect(i18n).toMatch(/"banner\.deckHint":\s*['"][^'"]*A\/B\/Start/);
    expect(i18n.includes("Controle · A") || i18n.includes("Controle ·")).toBe(true);
    expect(i18n.includes("Layout Deck") || i18n.includes("mapeie A/B/Start")).toBe(true);
    // runtime copy still teaches Steam Input + Support FAQ
    expect(t("banner.controllerHint", "en")).toMatch(/A.*B.*Start|Steam Input/i);
    expect(t("banner.deckHint", "en")).toMatch(/A\/B\/Start|Steam Input/i);
    expect(t("banner.deckHint", "en")).toMatch(/Support FAQ/i);
    expect(t("banner.controllerHint", "pt-BR")).toMatch(/Suporte/i);
  });
});
