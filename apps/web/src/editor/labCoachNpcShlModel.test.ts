import { describe, expect, it } from "vitest";
import {
  hexWord,
  npcSeqAddr,
  showNpcCoach,
  showShlCoach,
  takenBit,
  wirePair,
} from "./labCoachNpcShlModel";

describe("labCoachNpcShlModel", () => {
  it("gates NPC/SHL presentation and formats rail leftovers", () => {
    expect(showNpcCoach("npc", { next: 4 })).toBe(true);
    expect(showNpcCoach("npc", null)).toBe(false);
    expect(showNpcCoach("shl", { next: 4 })).toBe(false);
    expect(showShlCoach("shl", { s: 1 })).toBe(true);
    expect(showShlCoach("shl", null)).toBe(false);
    expect(showShlCoach("npc", { s: 1 })).toBe(false);
    expect(hexWord(0x10)).toBe("0x10");
    expect(npcSeqAddr(0x10)).toBe("0x14");
    expect(takenBit(true)).toBe(1);
    expect(takenBit(false)).toBe(0);
    expect(wirePair(1, 0)).toBe("10");
  });
});
