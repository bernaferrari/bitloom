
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


const STAGE3 = ["sf.alu-bit", "sf.alu-w4", "sf.add2", "sf.add-w4", "sf.cla-idea", "sf.reg-w4", "sf.alu-w8"] as const;

describe("Stage 3 width stranger surface", () => {
  it("CODE ALU/add + regfile assemble coaches exist", () => {
    expect(appAll).toMatch(/Write 4-bit ALU in CODE/);
    expect(appAll).toMatch(/Write 4-bit ripple in CODE/);
    expect(appAll).toMatch(/Assemble 4-slot regfile/);
    expect(appAll).toMatch(/Write 8-bit ALU in CODE/);
    expect(appAll).toMatch(/widthCodeSolution/);
    expect(appAll).toMatch(/regW4TextbookPlan/);
    expect(appAll).toMatch(/label: codeLabel/);
    for (const id of STAGE3) {
      expect(missionById(id), id).toBeTruthy();
      expect(appAll, id).toContain(id);
    }
  });
});
