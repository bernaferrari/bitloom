import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("toolbar + inspector chrome i18n", () => {
  it("tabs and place status use t()", () => {
    expect(t("status.place", "pt-BR").replace("{name}", "NOT")).toMatch(/Colocar NOT/);
    expect(t("tab.why", "pt-BR")).toMatch(/Por quê/);
  });
});
