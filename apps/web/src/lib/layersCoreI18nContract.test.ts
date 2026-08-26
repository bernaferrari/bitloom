import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("layers/history/core chrome i18n", () => {
  it("empty floor, versions, UI scale, core lab use t()", () => {
    expect(t("layers.emptyFloor", "en")).not.toBe("layers.emptyFloor");
    expect(t("layers.emptyFloor", "pt-BR")).toMatch(/Andar vazio/);
    expect(t("core.title", "pt-BR")).toMatch(/Lab central|Core lab/i);
    expect(t("core.title", "pt-BR")).not.toMatch(/^Core lab/);
  });
});
