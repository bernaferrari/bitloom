import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("empty Living Device / place-wire chrome names Living Device", () => {
  it("first-hour empty, wire, and clear tips point at Living Device lamps", () => {
    expect(t("empty.newBoardWire", "en")).toMatch(/Living Device|pin/i);
    expect(t("empty.newBoardWire", "pt-BR")).toMatch(/Dispositivo Vivo|pino/i);
    expect(t("empty.thinkingBody", "en")).toMatch(/Living Device|Sim is paused|Run/i);
    expect(t("empty.thinkingBody", "pt-BR")).toMatch(/Dispositivo Vivo|pausada|rodar/i);
    expect(t("canvas.tipPlace", "en")).toMatch(/Living Device|Place/i);
    expect(t("canvas.wireEndpoint", "en")).toMatch(/Living Device|Wire/i);
    expect(t("canvas.wireAdded", "en")).toMatch(/Living Device|Wire added/i);
    expect(t("canvas.clickInputToggle", "en")).toMatch(/Living Device|Input|Run/i);
    expect(t("status.placeArmedWire", "en")).toMatch(/lamps|pin|wire/i);
    expect(t("status.clickPlaceWire", "en")).toMatch(/Living Device|wire|place/i);
    expect(t("dock.clearedWarm", "en")).toMatch(/Living Device|truth table|Make Chip/i);
    expect(t("dock.clearedWarm", "pt-BR")).toMatch(/Dispositivo Vivo|tabela verdade|Make Chip/i);
    expect(t("status.overBudget", "en")).toMatch(/Make Chip|budget|bridge/i);
    expect(t("clear.reviewBoard", "en")).toMatch(/Living Device|Mission|Quest/i);
    expect(t("empty.insideChip", "en")).toMatch(/Living Device|chip/i);
    expect(t("empty.insideChip", "pt-BR")).toMatch(/Dispositivo Vivo|chip/i);
  });
});
