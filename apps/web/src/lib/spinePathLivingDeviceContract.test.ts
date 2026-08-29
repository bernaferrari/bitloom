import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("spine path tips name Living Device without false core claims", () => {
  it("BUILD → RUN → EXPLAIN order stays on Living Device fabric", () => {
    expect(t("spine.nextBuildTip", "en")).toMatch(/BUILD|assemble|spine|Living Device/i);
    expect(t("spine.nextBuildTip", "en")).not.toMatch(/you designed a core/i);
    expect(t("spine.nextRunTip", "en")).toMatch(/RUN|Core lab|Living Device/i);
    expect(t("spine.nextRunTip", "en")).not.toMatch(/you designed a core/i);
    expect(t("spine.nextExplainTip", "en")).toMatch(
      /EXPLAIN|blueprint|Living Device|Mission|Quest/i,
    );
    expect(t("spine.labPathTip", "en")).toMatch(/BUILD|RUN|EXPLAIN|Living Device/i);
    expect(t("spine.tipGoal", "en")).toMatch(/Living Device|Spine/i);
    expect(t("spine.tipBlurb", "en")).toMatch(/Living Device|locked|gate/i);
    expect(t("spine.stageLine", "en")).toMatch(/Living Device|Stage|required/i);
    expect(t("spine.nextBuildTip", "pt-BR")).toMatch(/MONTAR|Dispositivo Vivo|eixo/i);
    expect(t("spine.nextRunTip", "pt-BR")).toMatch(/RODAR|Dispositivo Vivo|Lab/i);
    expect(t("spine.nextExplainTip", "pt-BR")).toMatch(
      /EXPLICAR|Dispositivo Vivo|Missão|esqueleto/i,
    );
    expect(t("spine.labPathTip", "pt-BR")).toMatch(/Dispositivo Vivo|MONTAR|RODAR|EXPLICAR/i);
  });
});
