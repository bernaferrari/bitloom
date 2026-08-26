import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("foundry inventory UI", () => {
  it("foundry floor button and inventory title are localized stamp chrome", () => {
    expect(t("status.foundryInvTitle", "pt-BR")).toMatch(/Chip|carimb/i);
    expect(t("status.foundryInvHint", "en")).toMatch(/Make Chip|stamp/i);
    expect(t("status.foundryInvTitle", "en")).not.toBe("status.foundryInvTitle");
  });
});
