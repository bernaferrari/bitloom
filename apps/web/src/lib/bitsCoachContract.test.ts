import { describe, expect, it } from "vitest";
import {
  addOneWithWrap,
  bitsToSigned,
  bitsToUnsigned,
  buildBitsSnap,
  isBitsCoachMission,
  toggleBit,
  valueToBits,
} from "./bitsCoach";

describe("bits / two's complement coach", () => {
  it("encodes unsigned and signed", () => {
    const b = valueToBits(5, 4);
    expect(bitsToUnsigned(b)).toBe(5);
    expect(bitsToSigned(b)).toBe(5);
    const neg = valueToBits(-3, 4);
    expect(bitsToSigned(neg)).toBe(-3);
    expect(bitsToUnsigned(neg)).toBe(13);
  });

  it("wrap on +1 at max", () => {
    const all1 = valueToBits(15, 4);
    const r = addOneWithWrap(all1);
    expect(r.wrapped).toBe(true);
    expect(bitsToUnsigned(r.bits)).toBe(0);
  });

  it("toggle and snap", () => {
    let b = valueToBits(0, 4);
    b = toggleBit(b, 0);
    const snap = buildBitsSnap(b);
    expect(snap.signed).toBe(-8);
    expect(snap.hex).toMatch(/0x8/i);
    expect(isBitsCoachMission("sf.add-w4")).toBe(true);
    expect(isBitsCoachMission("sf.and")).toBe(false);
  });
});
