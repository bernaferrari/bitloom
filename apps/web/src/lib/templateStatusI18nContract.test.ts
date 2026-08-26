import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("template status i18n", () => {
  it("place/wire/connected/mission templates use t()", () => {
    expect(t("status.connectedHolds", "pt-BR")).toMatch(/Conectado/);
    expect(t("status.placeArmedWire", "pt-BR")).toMatch(/pino/);
  });
});
