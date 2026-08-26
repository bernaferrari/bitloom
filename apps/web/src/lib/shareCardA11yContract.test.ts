import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("share card a11y", () => {
  it("provides localized accessible names for the share/export region", () => {
    const en = t("share.panelAria", "en");
    const pt = t("share.panelAria", "pt-BR");

    expect(en).toMatch(/share|export/i);
    expect(pt).toMatch(/compartilh|export/i);
    expect(pt).not.toBe(en);
  });
});
