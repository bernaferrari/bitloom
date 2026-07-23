import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("empty board chrome names Living Device", () => {
  it("empty/selection/new-board copy steers first paint", () => {
    expect(t("empty.noSelection", "en")).toMatch(/Living Device/i);
    expect(t("empty.noShapes", "en")).toMatch(/Living Device/i);
    expect(t("empty.noShapesBody", "en")).toMatch(/Living Device/i);
    expect(t("empty.noPart", "en")).toMatch(/Living Device/i);
    expect(t("empty.noPartBody", "en")).toMatch(/Living Device/i);
    expect(t("empty.boardEmpty", "en")).toMatch(/Living Device/i);
    expect(t("empty.selectFirst", "en")).toMatch(/Living Device/i);
    expect(t("empty.newBoard", "en")).toMatch(/Living Device/i);
    expect(t("empty.thinkingDesk", "en")).toMatch(/Living Device/i);
    expect(t("empty.newBoardBody", "en")).toMatch(/Living Device/i);
    expect(t("empty.newBoardBody", "en")).toMatch(/wire|W/i);
    expect(t("empty.designBody", "en")).toMatch(/Living Device/i);
    expect(t("empty.boardEmpty", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("empty.newBoardBody", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("empty.noShapesBody", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    // not mangled
    expect(t("empty.newBoardBody", "en")).not.toMatch(/Press Wire pin/);
    expect(t("empty.newBoardBody", "pt-BR")).not.toMatch(/Pressione Ligue/);
  });
});
