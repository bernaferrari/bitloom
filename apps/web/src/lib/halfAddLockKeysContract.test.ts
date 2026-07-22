
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appAll = app + "\n" + appCoach;


describe("half-adder primary coach locks Sum/Carry", () => {
  it("uses mission output names and labels both bits", () => {
    const m = missionById("sf.half-add")!;
    expect(m.outputs).toEqual(["Sum", "Carry"]);
    expect(appAll).toMatch(/setPredDraft\(\{ Sum: "0", Carry: "0" \}\)/);
    expect(appAll).not.toMatch(/setPredDraft\(\{ SUM:/);
    expect(appAll).toMatch(/Build half-adder · lock Sum=0 Carry=0/);
  });
});
