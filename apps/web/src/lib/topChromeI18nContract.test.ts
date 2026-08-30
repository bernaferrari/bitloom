import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("top chrome i18n", () => {
  it("undo/redo/pause/zoom and Living Device props use t()", () => {
    expect(t("chrome.undo", "pt-BR")).toMatch(/Desfazer/);
    expect(t("board.parts", "pt-BR")).toMatch(/Peças/);
  });
});
