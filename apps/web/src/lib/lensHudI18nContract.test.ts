import { describe, expect, it } from "vitest";
import { lensTitle, lensLegend } from "./lensCopy";
import { t } from "./i18n";

describe("lens HUD i18n", () => {
  it("lens bar and metrics use t/lensCopy", () => {
    expect(lensTitle("logic_propagation", "pt-BR")).toMatch(/Propagação/);
    expect(lensLegend("teaching_electrons", "pt-BR")).toMatch(/Pedagógico/);
    expect(t("lens.why", "pt-BR")).toMatch(/Por quê/);
  });
});
