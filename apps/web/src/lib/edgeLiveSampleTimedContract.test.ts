import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("edge step samples live D/Q; timing labs arm timed path", () => {
  it("setup/hold coach sees board values; timed path auto-on for timing spine", () => {
    expect(app).toMatch(/function sampleSeqLabeledValues\(/);
    expect(app).toMatch(/function stepClockEdge\(/);
    expect(app).toMatch(/function missionWantsTimedPath\(/);
    expect(app).toMatch(/sampleSeqLabeledValues\(\)/);
    expect(app).not.toMatch(/Q: String\(seqCoachSnap\(\)\?\.hasSeqCell \? 1 : 0\)/);
    expect(app).toMatch(/sf\.setup-hold/);
    expect(app).toMatch(/sf\.timing-delay/);
    expect(app).toMatch(/setTimedSim\(true\)/);
    expect(app).toMatch(/status\.timedPathOn/);
    expect(app).toMatch(/data-seq-edge-step/);
    expect(app).toMatch(/data-timing-coach/);
    expect(t("status.timedPathOn", "en")).toMatch(/Timed path|Living Device|delay/i);
    expect(t("status.edgeRise", "en") || t("chrome.timedPath", "en")).toBeTruthy();
    expect(t("chrome.timedPath", "en")).toMatch(/Timed path|Living Device|delay/i);
    expect(t("status.timedPathOn", "pt-BR")).toMatch(/temporizado|Dispositivo Vivo|atraso/i);
  });
});
