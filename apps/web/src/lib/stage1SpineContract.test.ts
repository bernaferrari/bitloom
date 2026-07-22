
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


describe("Stage 1 Boolean craft stranger surface", () => {
  it("ALU assemble + K-map static coaches exist", () => {
    expect(appAll).toMatch(/Lock Y=0 · assemble ALU/);
    expect(appAll).toMatch(/Fill K-map notes · submit/);
    expect(appAll).toMatch(/Write majority SOP|PLA/);
    expect(appAll).toMatch(/Assemble 2-bit left shift|left shift/);
    expect(appAll).toMatch(/aluOrTextbookPlan/);
    expect(missionById("sf.alu-or")?.requirePrediction).toBe(true);
    expect(missionById("sf.kmap2")?.scaffold === "blueprint" || missionById("sf.kmap2")?.kind === "static_cert" || !!missionById("sf.kmap2")?.blueprint).toBe(true);
  });

  it("empty desk hides under cleared toast", () => {
    expect(appAll).toMatch(/isEmpty\(\) && !clearedToast\(\)/);
    expect(appAll).toMatch(/stageToast\(\) && !clearedToast\(\)/);
  });
});
