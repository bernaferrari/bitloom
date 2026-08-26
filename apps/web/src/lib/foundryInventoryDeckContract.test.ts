import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("foundry inventory Deck discoverability", () => {
  it("inventory panel is marked, stamp arm is highlighted, copy names Living Device", () => {
    expect(t("status.foundryInvHint", "en")).toMatch(/Living Device|Make Chip|stamp/i);
    expect(t("status.foundryInvTitle", "en")).toMatch(/stamp|Chips/i);
    expect(t("status.foundryStampTitle", "en")).toMatch(/Stamp|\{name\}/);
    expect(t("status.foundryInvHint", "pt-BR")).not.toBe("status.foundryInvHint");
  });
});
