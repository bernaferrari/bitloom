import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { missionWantsSeqLabels } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const i18n = readFileSync(join(here, "./i18n.ts"), "utf8");

describe("sequential edge-step pedagogy chrome", () => {
  it("names sample D→Q on the button and shows setup/hold tip", () => {
    expect(missionWantsSeqLabels({ id: "g1.seq.setup_hold" })).toBe(true);
    expect(app).toMatch(/data-seq-edge-step/);
    expect(app).toMatch(/data-seq-edge-tip/);
    expect(app).toMatch(/status\.edgeStepTip/);
    expect(app).toMatch(/status\.edgeStepAria/);
    expect(app).toMatch(/stepClockEdge/);
    expect(app).toMatch(/status\.edgeRise|edgeRise/);
    expect(i18n).toMatch(/Edge step · sample D→Q/);
    expect(i18n).toMatch(/Passo de borda · amostra D→Q/);
    expect(i18n).not.toMatch(/"status\.edgeStepBtn": "Edge step"/);
    expect(t("status.edgeStepBtn", "en")).toMatch(/D→Q|D->Q|sample/i);
    expect(t("status.edgeStepTip", "en")).toMatch(/Living Device/i);
    expect(t("status.edgeStepTip", "en")).toMatch(/hold/i);
    expect(t("status.edgeStepTip", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.waveIdle", "en")).toMatch(/Edge step/i);
    expect(t("status.edgeRise", "en")).toMatch(/Living Device/i);
  });
});
