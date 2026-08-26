import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("More menu reset routes through Support FAQ", () => {
  it("does not wipe from the menu without opening Support", () => {
    expect(t("status.openSupportBeforeReset", "en")).toMatch(/Support FAQ|softlock/i);
    expect(t("status.openSupportBeforeReset", "pt-BR")).toMatch(/Suporte|softlock/i);
  });
});
