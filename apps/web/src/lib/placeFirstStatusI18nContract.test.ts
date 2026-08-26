import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("place-first + testing status i18n", () => {
  it("Place-first and testing… statuses use t()", () => {
    expect(t("status.placeFirst", "pt-BR").replace("{what}", "NOT")).toMatch(/Coloque NOT/);
    expect(t("status.testing", "pt-BR").replace("{what}", "MUX")).toMatch(/testando/);
  });
});
