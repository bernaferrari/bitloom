import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildJkSnap,
  buildSrSnap,
  isSrCoachMission,
  jkNext,
  stepSr,
} from "./srCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("SR latch / JK coach", () => {
  it("SR set reset hold illegal", () => {
    expect(stepSr({ s: 1, r: 0, q: 0 }).mode).toBe("set");
    expect(stepSr({ s: 0, r: 1, q: 1 }).q).toBe(0);
    expect(stepSr({ s: 0, r: 0, q: 1 }).mode).toBe("hold");
    expect(stepSr({ s: 1, r: 1, q: 0 }).mode).toBe("illegal");
    expect(buildSrSnap({ s: 1, r: 1, q: 0 }).blurb).toMatch(/illegal|11/i);
  });

  it("JK actions", () => {
    expect(jkNext(1, 1, 0).action).toBe("toggle");
    expect(jkNext(1, 1, 0).qNext).toBe(1);
    expect(buildJkSnap({ j: 0, k: 0, q: 1 }).action).toBe("hold");
  });

  it("mission + studio", () => {
    expect(isSrCoachMission("sf.sr-nor")).toBe(true);
    expect(app).toMatch(/data-sr-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "sr"/);
    expect(app).toMatch(/data-sr-illegal/);
    expect(app).toMatch(/data-jk-edge/);
  });
});
