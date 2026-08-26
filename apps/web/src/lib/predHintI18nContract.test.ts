import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("prediction stimulus hint i18n", () => {
  it("predict coach buttons use t(pred.*)", () => {
    expect(t("pred.y_1_if_a_0_not", "pt-BR")).toMatch(/Y=/);
    expect(t("pred.y_1_if_a_0_not", "pt-BR")).toMatch(/se|if/i);
  });
});
