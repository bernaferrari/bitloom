import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("BUILD/RUN/EXPLAIN track locale", () => {
  it("pt-BR uses MONTAR/RODAR/EXPLICAR on track chips and path tips", () => {
    expect(t("track.build", "pt-BR")).toMatch(/MONTAR/i);
    expect(t("track.run", "pt-BR")).toMatch(/RODAR/i);
    expect(t("track.explain", "pt-BR")).toMatch(/EXPLICAR/i);
    expect(t("track.build", "pt-BR")).not.toMatch(/\bBUILD\b/);
    expect(t("spine.labPathTip", "pt-BR")).toMatch(/MONTAR → RODAR → EXPLICAR/);
    expect(t("spine.labPathTip", "pt-BR")).not.toMatch(/BUILD → RUN → EXPLAIN/);
    expect(t("arch.tipBlurb", "pt-BR")).toMatch(/Monte|Rode|Explique|MONTE|RODE|EXPLIQUE/i);
    expect(t("core.runTip", "pt-BR")).toMatch(/RODAR|Monte|Rode|MONTE|RODE/i);
    for (const key of [
      "track.build",
      "spine.labPathTip",
      "arch.tipBlurb",
      "core.runTip",
    ] as const) {
      expect(t(key, "en"), key).toMatch(/BUILD|RUN|EXPLAIN|Support FAQ|build|run|explain/i);
    }
  });
});
