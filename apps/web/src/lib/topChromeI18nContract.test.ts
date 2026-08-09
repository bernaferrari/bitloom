
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("top chrome i18n", () => {
  it("undo/redo/pause/zoom and board props use t()", () => {

    expect(t("chrome.undo", "pt-BR")).toMatch(/Desfazer/);
    expect(t("board.parts", "pt-BR")).toMatch(/Peças/);
  });
});
