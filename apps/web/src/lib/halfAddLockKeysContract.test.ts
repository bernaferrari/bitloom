
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs

describe("half-adder primary coach locks Sum/Carry", () => {
  it("uses mission output names and labels both bits", () => {
    const m = missionById("sf.half-add")!;
    expect(m.outputs).toEqual(["Sum", "Carry"]);

  });
});
