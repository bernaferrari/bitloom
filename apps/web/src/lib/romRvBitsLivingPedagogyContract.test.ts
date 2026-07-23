import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildRomSnap, defaultXorRom } from "./romCoach";
import { buildRvSnap } from "./rvCoach";
import { buildBitsSnap, valueToBits } from "./bitsCoach";
import { missionWantsPinValues } from "./missionTrack";
import { coachFaceHasPt } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));
const rom = readFileSync(join(here, "./romCoach.ts"), "utf8");
const rv = readFileSync(join(here, "./rvCoach.ts"), "utf8");
const bits = readFileSync(join(here, "./bitsCoach.ts"), "utf8");

describe("ROM LUT, RV decode/PC, two's bits on Living Device", () => {
  it("names wired truth, NEXT-PC steer, and two's complement lamps", () => {
    const xor = buildRomSnap({ a: 0, b: 1, mem: defaultXorRom(), locale: "en" });
    expect(xor.y).toBe(1);
    expect(xor.blurb).toMatch(/Living Device/i);
    expect(xor.blurb).toMatch(/A⊕B|XOR|01|10/i);
    expect(buildRomSnap({ a: 0, b: 0, mem: [0, 0, 0, 0], locale: "pt-BR" }).blurb).toMatch(
      /Dispositivo Vivo/i,
    );
    expect(
      coachFaceHasPt(
        "ROM/LUT: address selects a row; data out is wired truth on Living Device — FPGA fabric is LUTs.",
      ),
    ).toBe(true);

    const add = buildRvSnap({
      funct: 0,
      a: 3,
      b: 1,
      pc: 0,
      target: 16,
      branch: false,
      locale: "en",
    });
    expect(add.blurb).toMatch(/Living Device/i);
    const br = buildRvSnap({
      funct: 0,
      a: 0,
      b: 0,
      pc: 8,
      target: 40,
      branch: true,
      locale: "en",
    });
    expect(br.blurb).toMatch(/Living Device|TARGET|NEXT/i);
    expect(br.pcLine).toMatch(/Living Device/i);
    expect(
      buildRvSnap({
        funct: 0,
        a: 1,
        b: 1,
        pc: 0,
        target: 4,
        branch: false,
        locale: "pt-BR",
      }).blurb,
    ).toMatch(/Dispositivo Vivo/i);

    const all1 = buildBitsSnap(valueToBits(-1, 4), "en");
    expect(all1.signed).toBe(-1);
    expect(all1.overflowNote).toMatch(/Living Device/i);
    expect(all1.blurb).toMatch(/Living Device/i);
    expect(buildBitsSnap(valueToBits(0, 4), "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(missionWantsPinValues({ id: "sf.rom-lut" }) || missionWantsPinValues({ id: "sf.bits4" })).toBe(
      true,
    );
    expect(rom).toMatch(/Living Device/);
    expect(rv).toMatch(/Living Device/);
    expect(bits).toMatch(/Living Device/);
  });
});
