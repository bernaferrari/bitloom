
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CODE_AND_SOLUTION,
  codeAndBodyOk,
  needsBuildRescue,
  needsCodeAndFix,
} from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;

const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("code-and body fix (Code is structure)", () => {
  it("detects stub vs y = a and b", () => {
    expect(codeAndBodyOk("def block(a, b) -> (y):\n  y = a\n")).toBe(false);
    expect(codeAndBodyOk(CODE_AND_SOLUTION)).toBe(true);
    expect(
      needsCodeAndFix([
        { id: "c", typeId: "C-CODE", x: 0, y: 0, code: "y = a" },
      ]),
    ).toBe(true);
    expect(
      needsCodeAndFix([
        { id: "c", typeId: "C-CODE", x: 0, y: 0, code: CODE_AND_SOLUTION },
      ]),
    ).toBe(false);
  });

  it("UI + rescue + pred", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.code-and", requirePrediction: true } as never,
        components: [{ typeId: "C-CODE", code: "y = a" } as never],
        predictionLocked: true,
        wireCount: 3,
      }),
    ).toBe(true);
    expect(appSrcAll).toMatch(/Write y = a and b/);
    expect(appSrcAll).toMatch(/CODE_AND_SOLUTION/);
    expect(appSrcAll).toMatch(/setComponentFields/);
    expect(missionSrc).toMatch(/data-pred-suggest-code/);
  });
});
