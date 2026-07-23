import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildEdgeSnap, edgeY } from "./edgeCoach";
import { buildSetupHoldSnap } from "./setupHoldCoach";
import { missionWantsSeqLabels } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const edge = readFileSync(join(here, "./edgeCoach.ts"), "utf8");
const sh = readFileSync(join(here, "./setupHoldCoach.ts"), "utf8");

describe("edge pulse + setup/hold window on Living Device", () => {
  it("Mealy rise Y and capture-window blurbs name Living Device", () => {
    expect(edgeY(1, 0)).toBe(1);
    expect(edgeY(1, 1)).toBe(0);
    const rise = buildEdgeSnap({ a: 1, q: 0, locale: "en" });
    expect(rise.y).toBe(1);
    expect(rise.blurb).toMatch(/Living Device/i);
    expect(rise.formula).toMatch(/Living Device|Y/i);
    const level = buildEdgeSnap({ a: 1, q: 1, locale: "en" });
    expect(level.y).toBe(0);
    expect(level.blurb).toMatch(/Living Device/i);
    expect(buildEdgeSnap({ a: 0, q: 0, locale: "pt-BR" }).blurb).toMatch(/Dispositivo Vivo/i);

    const idle = buildSetupHoldSnap("idle", "en");
    expect(idle.blurb).toMatch(/Living Device/i);
    const at = buildSetupHoldSnap("at_edge", "en");
    expect(at.blurb).toMatch(/Living Device/i);
    const holdFail = buildSetupHoldSnap("hold_fail", "en");
    expect(holdFail.holdOk).toBe(false);
    expect(holdFail.blurb).toMatch(/Living Device/i);
    const setupFail = buildSetupHoldSnap("setup_fail", "en");
    expect(setupFail.setupOk).toBe(false);
    expect(setupFail.blurb).toMatch(/Living Device/i);
    expect(buildSetupHoldSnap("idle", "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(missionWantsSeqLabels({ id: "sf.edge-rise" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "sf.setup-hold" })).toBe(true);
    expect(edge).toMatch(/Living Device/);
    expect(sh).toMatch(/Living Device/);
  });
});
