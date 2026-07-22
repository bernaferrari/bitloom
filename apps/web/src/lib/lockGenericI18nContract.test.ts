import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("lock.generic i18n", () => {
  it("is a real MessageKey with EN + pt-BR", () => {
    expect(t("lock.generic", "en").toLowerCase()).toMatch(/lock/);
    expect(t("lock.generic", "pt-BR").length).toBeGreaterThan(2);
    // pt may translate or keep Locked
    expect(t("lock.generic", "pt-BR")).toBeTruthy();
  });
});
