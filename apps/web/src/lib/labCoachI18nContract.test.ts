
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;
const canvas = readFileSync(join(here, "../editor/CircuitCanvas.tsx"), "utf8");

describe("lab coach + canvas status i18n", () => {
  it("stage coaches and canvas statuses use t()", () => {
    expect(app).toMatch(/t\("coach\.seqTitle", localeId\(\)\)/);
    expect(app).toMatch(/t\("coach\.rvBody", localeId\(\)\)/);
    expect(app).toMatch(/t\("rep\.honestyTitle", localeId\(\)\)/);
    expect(canvas).toMatch(/canvas\.wireAdded/);
    expect(canvas).toMatch(/canvas\.selectToolHint/);
    expect(t("coach.seqTitle", "pt-BR")).toMatch(/Sequencial/);
    expect(t("canvas.wireAdded", "pt-BR")).toMatch(/Fio/);
  });
});
