import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("predict-first softlock offers lock coach on Living Device path", () => {
  it("stuck + fail toast open Quest predict coach without facilitator", () => {
    expect(app).toMatch(/function focusPredictCoach\(/);
    expect(app).toMatch(/data-stuck-predict-lock/);
    expect(app).toMatch(/data-fail-predict-lock/);
    expect(app).toMatch(/data-fail-predict-recovery/);
    expect(app).toMatch(/data-pred-coach/);
    expect(app).toMatch(/focusPredictCoach\(/);
    expect(app).toMatch(/fail\.openQuestLock/);
    expect(t("fail.openQuestLock", "en")).toMatch(/Mission|predict|Living Device/i);
    expect(t("stuck.predictTitle", "en")).toMatch(/predict|Living Device/i);
    expect(t("stuck.predictNext", "en")).toMatch(/Living Device|predict|Quest/i);
    expect(t("fail.openQuestLock", "pt-BR")).toMatch(/Missão|previsão|Dispositivo Vivo/i);
    expect(t("stuck.predictNext", "pt-BR")).toMatch(/Dispositivo Vivo|previsão|Missão/i);
  });
});
