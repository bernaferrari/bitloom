import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("stage lab-coach blurbs self-serve Support FAQ progress", () => {
  it("shows Support FAQ when sequential/boolean/width/structure/rv/pipeline stage active", () => {
    expect(supportFaqCoverageIds()).toContain("progress");
    expect(app).toMatch(/data-stage-lab-coach-support-faq/);
    expect(app).toMatch(/stage\.labCoachSupport/);
    expect(app).toMatch(/data-support-faq=\"progress\"/);
    expect(app).toMatch(/data-seq-lab-coach/);
    expect(app).toMatch(/data-bool-lab-coach/);
    expect(app).toMatch(/data-pipe-lab-coach/);
    expect(app).toMatch(/rv32i_build/);
    expect(t("stage.labCoachSupport", "en")).toMatch(/Support FAQ|stage coach|Living Device/i);
    expect(t("stage.labCoachSupport", "pt-BR")).toMatch(/FAQ de Suporte|coach de estágio|Dispositivo Vivo/i);
  });
});
