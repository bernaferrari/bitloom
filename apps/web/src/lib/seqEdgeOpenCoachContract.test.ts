import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { missionWantsSeqLabels } from "./missionTrack";

describe("seq lab open coaches Edge step on Living Device", () => {
  it("openMissionById arms edge wave + seqEdgeOpen status for sequential labs", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/missionWantsSeqLabels\(m\)/);
    expect(app).toMatch(/status\.seqEdgeOpen/);
    expect(app).toMatch(/setEdgeWave\(\[\]\)/);
    expect(app).toMatch(/data-seq-edge-step/);
    expect(app).toMatch(/seqLab[\s\S]{0,400}data-seq-edge-step/);
    expect(missionWantsSeqLabels({ id: "sf.setup-live" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "sf.edge-rise" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "sf.reg-hold" })).toBe(true);
    expect(t("status.seqEdgeOpen", "en")).toMatch(/Living Device/i);
    expect(t("status.seqEdgeOpen", "en")).toMatch(/Edge step|D→Q|setup|hold/i);
    expect(t("status.seqEdgeOpen", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.edgeStepTip", "en")).toMatch(/Living Device/i);
  });
});
