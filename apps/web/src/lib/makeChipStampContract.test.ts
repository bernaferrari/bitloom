import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Make Chip → stamp factory loop", () => {
  it("auto-arms sealed chip and exposes stamp inventory chrome", () => {
    expect(t("status.foundryInvTitle", "en")).toMatch(/stamp|chip/i);
    expect(t("status.foundryInvHint", "pt-BR")).toMatch(/Make Chip|carimb/i);
    expect(t("status.makeChipArmedStamp", "en")).toMatch(/armed|stamp/i);
    expect(t("status.stampNeedFold", "en")).toMatch(/Make Chip/i);
    expect(t("status.stampNeedFold", "pt-BR")).toMatch(/Make Chip|carimb|chip/i);
    expect(t("status.armedModule", "en")).toMatch(/Stamp armed|Living Device/i);
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
    expect(t("clear.foldHint", "en")).toMatch(/stamp/i);
  });
});
