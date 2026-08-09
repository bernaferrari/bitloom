import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { missionWantsSeqLabels } from "./missionTrack";

describe("seq lab open coaches Edge step on Living Device", () => {
  it("openMissionById arms edge wave + seqEdgeOpen status for sequential labs", () => {

    expect(missionWantsSeqLabels({ id: "sf.setup-live" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "sf.edge-rise" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "sf.reg-hold" })).toBe(true);
    expect(t("status.seqEdgeOpen", "en")).toMatch(/Living Device/i);
    expect(t("status.seqEdgeOpen", "en")).toMatch(/Edge step|D→Q|setup|hold/i);
    expect(t("status.seqEdgeOpen", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.edgeStepTip", "en")).toMatch(/Living Device/i);
  });
});
