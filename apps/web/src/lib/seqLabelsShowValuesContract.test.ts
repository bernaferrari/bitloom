import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionWantsSeqLabels, missionTrackOf } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const i18n = readFileSync(join(here, "./i18n.ts"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const deck = readFileSync(join(here, "../../docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");

describe("seq labels + still-required + gate fallback", () => {
  it("forces showValues on sequential labs and keeps still-required clickable", () => {
    expect(missionWantsSeqLabels({ id: "g1.seq.setup_hold" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "g1.seq.counter" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "g1.fsm.traffic" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "sf.and", scaffold: "living" })).toBe(false);
    expect(app).toMatch(/missionWantsSeqLabels/);
    expect(app).toMatch(/setShowValues\(true\)/);
    expect(app).toMatch(/dataset\.seqLabels/);
    expect(app).toMatch(/sampleSeqLabeledValues/);
    expect(app).toMatch(/data-stage-required-id/);
    expect(app).toMatch(/data-stage-required-track/);
    expect(app).toMatch(/data-still-required-chip/);
    expect(home).toMatch(/data-home-still-required-chip/);
    expect(home).toMatch(/data-still-required-chip/);
    expect(i18n).toMatch(/toast\.gateFallback": "Next gate \(Gates tray\)"/);
    expect(i18n).toMatch(/toast\.gateFallback": "Próxima porta \(bandeja Portas\)"/);
    expect(i18n).not.toMatch(/toast\.gateFallback": "Gate"/);
    expect(deck).toMatch(/Still-required chips open lab/);
    expect(deck).toMatch(/missionWantsSeqLabels/);
    expect(missionTrackOf({ id: "sf.rv32i-build" })).toBe("build");
  });
});
