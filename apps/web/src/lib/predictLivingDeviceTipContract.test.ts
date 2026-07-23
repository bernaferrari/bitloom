import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("predict + blueprint Living Device pedagogy", () => {
  it("predict lock and blueprint explain track name Living Device / demand", () => {
    expect(t("mission.predictHelp", "en")).toMatch(/Living Device|commit-then-verify|lock/i);
    expect(t("mission.predictHelp", "pt-BR")).toMatch(/Dispositivo Vivo|trave|previs/i);
    expect(t("status.predictFirstLock", "en")).toMatch(/Living Device|Predict first|lock Y/i);
    expect(t("fail.predictNext", "en")).toMatch(/Living Device|forecast|living model/i);
    expect(t("blueprint.emptyTip", "en")).toMatch(/Living Device|EXPLAIN|demand/i);
    expect(t("mission.blueprintHelp", "en")).toMatch(/Living Device|demand|teaching notes/i);
    expect(t("mission.blueprintTipBlurb", "pt-BR")).toMatch(/demanda|raciocínio|netlist/i);
  });
});
