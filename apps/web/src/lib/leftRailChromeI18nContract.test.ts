
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("left rail + theme/share chrome i18n", () => {
  it("shapes/layers/history and theme/share use t()", () => {

    expect(t("rail.shapes", "pt-BR")).toBe("Peças");
    expect(t("chrome.theme", "pt-BR")).toMatch(/Tema/);

    expect(t("palette.debug", "pt-BR")).toBe("Debug");
    expect(t("palette.gates", "pt-BR")).toMatch(/Portas/);
  });
});
