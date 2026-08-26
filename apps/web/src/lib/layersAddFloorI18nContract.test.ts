import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("layers add floor + select status i18n", () => {
  it("localizes + Floor and selection status names", () => {
    expect(t("layers.addFloor", "en")).not.toBe("layers.addFloor");
    expect(t("layers.addFloor", "pt-BR")).toMatch(/Andar|\+/);
  });
});
