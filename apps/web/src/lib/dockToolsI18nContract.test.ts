import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("dock tools i18n", () => {
  it("floating dock tool labels use t()", () => {
    expect(t("dock.move", "en")).not.toBe("dock.move");
    expect(t("dock.move", "pt-BR")).toMatch(/Mover/);
    expect(t("dock.wire", "pt-BR")).toMatch(/Fio/);
  });
});
