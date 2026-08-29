import { describe, expect, it } from "vitest";
import {
  ALU_LANES,
  bumpNpcPc,
  bumpNpcTgt,
  memClockResult,
  memHoldDemo,
  nextRfSel,
  npcForceTakenStatus,
  npcModeLabel,
  shiftDemo,
  shiftModeLabel,
} from "./labCoachNpcRfModel";

describe("labCoachNpcRfModel", () => {
  it("bumps NPC ports and labels taken vs seq", () => {
    expect(bumpNpcPc(0x10)).toBe(0x14);
    expect(bumpNpcTgt(0x20)).toBe(0x30);
    expect(npcModeLabel(true)).toBe("taken");
    expect(npcModeLabel(false)).toBe("seq");
    expect(npcForceTakenStatus()).toMatch(/TGT/);
  });

  it("builds shift demo and mem clock/hold results", () => {
    expect(shiftModeLabel(1)).toBe("<<1");
    expect(shiftModeLabel(0)).toBe("pass");
    expect(shiftDemo()).toEqual({ a1: 1, a0: 1, s: 1, status: "<<1 of 11 → Y=10 (zero fill LSB)" });
    const loaded = memClockResult(1, 1, 0, (s) => s);
    expect(loaded.q).toBe(1);
    expect(loaded.last).toBe("load");
    expect(loaded.status).toMatch(/Loaded/);
    const held = memClockResult(0, 1, 1, (s) => s);
    expect(held.q).toBe(1);
    expect(held.last).toBe("hold");
    expect(memHoldDemo()).toEqual({
      we: 0,
      din: 1,
      status: "WE=0 · Din ignored — next edge holds Q",
    });
  });

  it("cycles ALU lanes and RF select", () => {
    expect(ALU_LANES).toEqual(["XOR", "OR", "AND", "ADD"]);
    expect(nextRfSel(0, 4)).toBe(1);
    expect(nextRfSel(3, 4)).toBe(0);
  });
});
