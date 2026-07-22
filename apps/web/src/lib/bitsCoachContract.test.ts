import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  addOneWithWrap,
  bitsToSigned,
  bitsToUnsigned,
  buildBitsSnap,
  isBitsCoachMission,
  toggleBit,
  valueToBits,
} from "./bitsCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("bits / two's complement coach", () => {
  it("encodes unsigned and signed", () => {
    const b = valueToBits(5, 4); // 0101
    expect(bitsToUnsigned(b)).toBe(5);
    expect(bitsToSigned(b)).toBe(5);
    const neg = valueToBits(-3, 4); // 1101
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
    b = toggleBit(b, 0); // set MSB
    const snap = buildBitsSnap(b);
    expect(snap.signed).toBe(-8);
    expect(snap.hex).toMatch(/0x8/i);
    expect(isBitsCoachMission("sf.add-w4")).toBe(true);
    expect(isBitsCoachMission("sf.and")).toBe(false);
  });

  it("studio mounts bits coach in lab dock", () => {
    expect(app).toMatch(/data-bits-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "bits"/);
    expect(app).toMatch(/buildBitsSnap/);
    expect(app).toMatch(/data-bits-add1/);
  });
});
