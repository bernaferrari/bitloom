import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("spine next BUILD/RUN/EXPLAIN tip i18n", () => {
  it("routes lab-hint next tips through i18n with MONTAR/RODAR/EXPLICAR in pt-BR", () => {
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/spine\.nextRunTip/);
    expect(app).toMatch(/spine\.nextBuildTip/);
    expect(app).toMatch(/spine\.nextExplainTip/);
    expect(app).not.toMatch(/Next is RUN —/);
    expect(app).not.toMatch(/Next is BUILD —/);
    expect(app).not.toMatch(/Next is EXPLAIN —/);
    expect(t("spine.nextRunTip", "en")).toMatch(/RUN/);
    expect(t("spine.nextBuildTip", "en")).toMatch(/BUILD/);
    expect(t("spine.nextExplainTip", "en")).toMatch(/EXPLAIN/);
    expect(t("spine.nextRunTip", "pt-BR")).toMatch(/RODAR/);
    expect(t("spine.nextBuildTip", "pt-BR")).toMatch(/MONTAR/);
    expect(t("spine.nextExplainTip", "pt-BR")).toMatch(/EXPLICAR/);
    expect(t("spine.nextRunTip", "pt-BR")).not.toMatch(/\bRUN\b/);
    expect(t("spine.nextBuildTip", "pt-BR")).not.toMatch(/\bBUILD\b/);
    expect(t("spine.nextExplainTip", "pt-BR")).not.toMatch(/\bEXPLAIN\b/);
  });
});
