import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("foundry floor nav honesty", () => {
  it("pt-BR foundry floor status teaches inventory", () => {
    expect(t("status.foundryFloorOpen", "en")).not.toBe("status.foundryFloorOpen");
    expect(t("status.foundryFloorOpen", "pt-BR")).toMatch(/Foundry|inventário|carimbo/i);
  });
});
