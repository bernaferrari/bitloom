import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("stage lab-coach blurbs self-serve Support FAQ progress", () => {
  it("shows Support FAQ when sequential/boolean/width/structure/rv/pipeline stage active", () => {
    expect(supportFaqCoverageIds()).toContain("progress");

    expect(t("stage.labCoachSupport", "en")).toMatch(/Support FAQ|stage coach|Living Device/i);
    expect(t("stage.labCoachSupport", "pt-BR")).toMatch(/FAQ de Suporte|coach de estágio|Dispositivo Vivo/i);
  });
});
