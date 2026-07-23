import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { binToGray, buildGraySnap, bitFlips } from "./grayCoach";
import { buildFsmSnap, initialFsmState, stepFsm } from "./fsmCoach";
import { missionWantsPinValues, missionWantsSeqLabels } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const gray = readFileSync(join(here, "./grayCoach.ts"), "utf8");
const fsm = readFileSync(join(here, "./fsmCoach.ts"), "utf8");

describe("Gray adjacency + FSM state memory on Living Device", () => {
  it("one-bit Gray steps and FSM whyState name Living Device", () => {
    expect(binToGray(2)).toBe(3);
    const g1 = buildGraySnap({ width: 2, index: 1, locale: "en" });
    expect(g1.singleBit).toBe(true);
    expect(g1.blurb).toMatch(/Living Device/i);
    expect(g1.blurb).toMatch(/bit|flip|Gray/i);
    const g0 = buildGraySnap({ width: 2, index: 0, locale: "en" });
    expect(g0.blurb).toMatch(/Living Device/i);
    expect(buildGraySnap({ width: 2, index: 1, locale: "pt-BR" }).blurb).toMatch(
      /Dispositivo Vivo/i,
    );

    const st0 = initialFsmState("door");
    const snap = buildFsmSnap({
      machine: "door",
      stateId: st0,
      input: "1",
      lastY: "0",
      trace: [st0],
      locale: "en",
    });
    expect(snap.whyState).toMatch(/Living Device/i);
    expect(snap.blurb).toMatch(/Living Device/i);
    const tog = buildFsmSnap({
      machine: "toggle",
      stateId: initialFsmState("toggle"),
      input: "1",
      lastY: "0",
      trace: [],
      locale: "en",
    });
    expect(tog.whyState).toMatch(/Living Device|edge/i);
    expect(
      buildFsmSnap({
        machine: "traffic",
        stateId: initialFsmState("traffic"),
        input: "0",
        lastY: "0",
        trace: [],
        locale: "pt-BR",
      }).whyState,
    ).toMatch(/Dispositivo Vivo/i);

    expect(missionWantsSeqLabels({ id: "sf.fsm-door" }) || missionWantsPinValues({ id: "sf.fsm-door" })).toBe(
      true,
    );
    expect(missionWantsPinValues({ id: "sf.gray2" }) || missionWantsSeqLabels({ id: "g1.seq.gray" })).toBe(
      true,
    );
    expect(gray).toMatch(/Living Device/);
    expect(fsm).toMatch(/Living Device/);
    expect(bitFlips("00", "01").length).toBe(1);
    expect(stepFsm).toBeTypeOf("function");
  });
});
