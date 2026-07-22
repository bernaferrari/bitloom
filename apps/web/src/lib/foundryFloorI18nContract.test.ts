import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("foundry floor + first-hour coach labels localized", () => {
  it("pt-BR avoids English button leftovers", () => {
    expect(t("status.foundryFloorBtn", "pt-BR")).toMatch(/piso|chip|fundi/i);
    expect(t("status.foundryFloorBtn", "pt-BR")).not.toMatch(/Foundry floor/i);
    expect(t("status.foundryFloorOpen", "pt-BR")).toMatch(/piso|chip|fundi|selado/i);
    expect(t("status.foundryFloorOpen", "pt-BR")).not.toMatch(/Foundry floor/i);
    expect(t("status.foundryFloorFail", "pt-BR")).toMatch(/fundi|piso|chip/i);
    expect(t("status.foundryFloorFail", "pt-BR")).not.toMatch(/Foundry floor/i);
    expect(t("coach.clickToPlace", "pt-BR")).toMatch(/Clique|coloque/i);
    expect(t("coach.clickToPlace", "pt-BR")).not.toMatch(/^Click /);
    expect(t("coach.firstHourRescue", "pt-BR")).toMatch(/Resgate|primeira hora/i);
    expect(t("coach.stepTest", "pt-BR")).toMatch(/Teste a estrutura/i);
    expect(t("coach.stepTest", "en")).toMatch(/Test structure/i);
  });
});
