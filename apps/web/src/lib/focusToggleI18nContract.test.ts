import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("focus toggle i18n", () => {
  it("focus toggle uses t() for Focus/Full/Auto", () => {
    expect(t("status.focusOn", "en")).not.toBe("status.focusOn");
    expect(t("status.focusOn", "pt-BR")).toMatch(/Foco/);
    expect(t("status.focusFull", "pt-BR")).toMatch(/Completo|Placa/);
  });
});
