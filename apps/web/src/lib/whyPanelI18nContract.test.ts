import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Why panel i18n", () => {
  it("causal why chrome uses t()", () => {
    expect(t("why.title", "pt-BR")).toMatch(/Por quê/);
    expect(t("why.empty", "pt-BR")).toMatch(/sondas/);
    expect(t("why.drivers", "pt-BR")).toMatch(/Drivers|Dispositivo Vivo/i);
  });
});
