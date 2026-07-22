import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("lab coach interactive status i18n", () => {
  it("counter/LUT/capture/voltage status use t keys", () => {
    expect(dock).toMatch(/coach\.counterSnap/);
    expect(dock).toMatch(/coach\.lutToggled/);
    expect(dock).toMatch(/coach\.capturedQ/);
    expect(dock).toMatch(/coach\.bitFlipped/);
    expect(dock).toMatch(/coach\.voltageProbe/);
    expect(dock).not.toMatch(/onStatus\?\.\("Counter → "/);
    expect(dock).not.toMatch(/Captured Q=\$/);
    expect(t("coach.counterSnap", "pt-BR")).toMatch(/Contador/);
    expect(t("coach.capturedQ", "pt-BR")).toMatch(/capturado/i);
  });

  it("routes coach status through status() + face localizer", () => {
    expect(dock).toMatch(/const status = /);
    expect(dock).toMatch(/localizeCoachFace\(m, localeId\(\)\)/);
    // only the helper should touch props.onStatus
    expect(dock.split("props.onStatus").length - 1).toBe(1);
    expect(dock).toMatch(/coach\.rfWrote|coach\.rfHold/);
    expect(dock).toMatch(/localizeCoachFace\(buildCmosSnap|status\(buildCmosSnap/);
    expect(dock).toMatch(/buildDelaySnap\(\{[^}]*locale:\s*localeId\(\)/);
  });
});
