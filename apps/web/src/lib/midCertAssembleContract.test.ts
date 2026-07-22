
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  missionById,
  modelBlueprintAnswer,
  scoreBlueprintAnswer,
} from "./missions";
import { CODE_AND_SOLUTION, codeAndBodyOk } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;


describe("mid-cert stranger coaches", () => {
  it("code-and solution body", () => {
    expect(codeAndBodyOk(CODE_AND_SOLUTION)).toBe(true);
    expect(appSrcAll).toMatch(/Write y = a and b/);
    expect(appSrcAll).toMatch(/CODE_AND_SOLUTION/);
  });

  it("static desks model notes + CTAs", () => {
    for (const id of ["sf.or-static", "sf.voltage", "sf.fsm-door"] as const) {
      const m = missionById(id)!;
      expect(scoreBlueprintAnswer(modelBlueprintAnswer(m.blueprint!), m.blueprint!).ok).toBe(true);
    }
    expect(appSrcAll).toMatch(/Fill static-OR notes · submit/);
    expect(appSrcAll).toMatch(/Fill voltage notes · submit/);
    expect(appSrcAll).toMatch(/Fill door-state notes · submit/);
    expect(appSrcAll).toMatch(/Wire NOT · open CMOS depth/);
    expect(appSrcAll).toMatch(/markCmosForgeOpened/);
  });
});
