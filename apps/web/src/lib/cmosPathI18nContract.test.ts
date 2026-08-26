import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("CMOS forge + path picker i18n", () => {
  it("CMOS chrome and path complete use t()", () => {
    expect(t("cmos.push", "en")).not.toBe("cmos.push");
    expect(t("cmos.push", "pt-BR")).toMatch(/CMOS/);
    expect(t("path.certComplete", "pt-BR")).toMatch(/Certificação/);
  });
});
