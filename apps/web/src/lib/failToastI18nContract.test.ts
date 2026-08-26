import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("fail toast + home CTAs i18n", () => {
  it("collapse toast and home cert CTAs use t()", () => {
    expect(t("fail.predictFirst", "en")).not.toBe("fail.predictFirst");
    expect(t("fail.predictFirst", "pt-BR")).toMatch(/Preveja/);
  });
});
