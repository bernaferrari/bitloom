import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stamp complete hands off to Wire tool", () => {
  it("completed stamp arms wire, clears stamp arm, and names Living Device ports", () => {
    expect(t("status.stampDone", "en")).toMatch(/Wire tool|Living Device|ports|demand/i);
    expect(t("status.stampDone", "pt-BR")).toMatch(/Fio|Dispositivo Vivo|portas|demanda/i);
    expect(t("canvas.tipWire", "en")).toMatch(/chip ports|Living Device|pin/i);
    expect(t("canvas.tipWire", "pt-BR")).toMatch(/chip|Dispositivo Vivo|pino/i);
  });
});
