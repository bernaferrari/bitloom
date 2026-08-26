import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { missionWantsSeqLabels, missionTrackOf } from "./missionTrack";

describe("seq labels + still-required + gate fallback", () => {
  it("forces showValues on sequential labs and keeps still-required clickable", () => {
    expect(missionWantsSeqLabels({ id: "g1.seq.setup_hold" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "g1.seq.counter" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "g1.fsm.traffic" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "sf.and", scaffold: "living" })).toBe(false);
    expect(t("toast.gateFallback", "en")).toMatch(/Next gate|Law:/);
    expect(t("toast.gateFallback", "pt-BR")).toMatch(/Próxima porta|Lei:/);
    expect(t("toast.gateFallback", "en")).not.toBe("Gate");
    expect(missionTrackOf({ id: "sf.rv32i-build" })).toBe("build");
  });
});
