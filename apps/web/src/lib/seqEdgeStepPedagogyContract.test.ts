import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { missionWantsSeqLabels } from "./missionTrack";

describe("sequential edge-step pedagogy chrome", () => {
  it("names sample D→Q on the button and shows setup/hold tip", () => {
    expect(missionWantsSeqLabels({ id: "g1.seq.setup_hold" })).toBe(true);

    expect(t("status.edgeStepBtn", "en")).toMatch(/D→Q|D->Q|sample/i);
    expect(t("status.edgeStepBtn", "pt-BR")).toMatch(/borda|amostra|D→Q/i);
    expect(t("status.edgeStepBtn", "en")).not.toBe("Edge step");
    expect(t("status.edgeStepTip", "en")).toMatch(/Living Device/i);
    expect(t("status.edgeStepTip", "en")).toMatch(/hold/i);
    expect(t("status.edgeStepTip", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.waveIdle", "en")).toMatch(/Edge step/i);
    expect(t("status.edgeRise", "en")).toMatch(/Living Device/i);
  });
});
