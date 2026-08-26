import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("cmos forge + edit status + readiness i18n", () => {
  it("cmos actions, snap/wire statuses, readiness disclaimer use t()", () => {
    expect(t("readiness.disclaimer", "en")).not.toBe("readiness.disclaimer");
    expect(t("readiness.disclaimer", "pt-BR")).toMatch(/MIT|crédito|prontidão/i);
    expect(t("cmos.codeToCircuit", "pt-BR")).toMatch(/circuito|Code/);
  });
});
