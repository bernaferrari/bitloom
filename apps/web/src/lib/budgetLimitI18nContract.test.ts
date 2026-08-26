import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("budget limit + logisim warn i18n", () => {
  it("limit gates/area and import warn suffix use t()", () => {
    expect(t("budget.limitGatesArea", "en")).not.toBe("budget.limitGatesArea");
    expect(t("budget.limitGatesArea", "pt-BR")).toMatch(/limite|área|area/i);
    expect(t("status.logisimWarnSuffix", "pt-BR")).toMatch(/avisos|warn/i);
  });
});
