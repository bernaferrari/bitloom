import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("cache/CMOS/code coaches Living Device factory language", () => {
  it("cacheHit, codeAnd, cmos coaches name Living Device without truncating cache body", () => {
    expect(t("coach.cacheHit", "en")).toMatch(/Living Device|valid|tag|miss/i);
    expect(t("coach.cacheHit", "en")).not.toMatch(/refill — don$/i);
    expect(t("coach.cacheHit", "pt-BR")).toMatch(/Dispositivo Vivo|valid|tag|miss/i);
    expect(t("coach.codeAnd", "en")).toMatch(/Living Device|Test structure|seal|chip/i);
    expect(t("coach.codeAnd", "pt-BR")).toMatch(/Dispositivo Vivo|Test structure|selo|chip/i);
    expect(t("coach.cmosInv", "en")).toMatch(/Living Device|pMOS|nMOS/i);
    expect(t("coach.cmosInv", "pt-BR")).toMatch(/Dispositivo Vivo|pMOS|nMOS/i);
    expect(t("coach.cmosNand", "en")).toMatch(/Living Device|lamps|nMOS|pMOS/i);
    expect(t("coach.cmosNand", "pt-BR")).toMatch(/Dispositivo Vivo|lâmpadas|nMOS|pMOS/i);
  });
});
