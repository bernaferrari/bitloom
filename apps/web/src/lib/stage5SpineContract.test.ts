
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


const STAGE5 = ["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain", "sf.x86-micro", "sf.rv32i-sum"] as const;

describe("Stage 5 RV stranger surface", () => {
  it("decode/build/explain coaches exist without false core claims", () => {
    expect(appAll).toMatch(/Assemble RV opcode lanes/);
    expect(appAll).toMatch(/Wire spine · run Core Sum 1\.\.3/);
    expect(appAll).toMatch(/Explain RV spine · submit/);
    expect(appAll).not.toMatch(/you designed a core/i);
    for (const id of STAGE5) {
      expect(missionById(id), id).toBeTruthy();
      expect(appAll, id).toContain(id);
    }
  });
});
