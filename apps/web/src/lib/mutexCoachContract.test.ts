import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDecoderSnap,
  buildMutexSnap,
  isMutexCoachMission,
  mutexKind,
  nextLegalPhase,
} from "./mutexCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("one-hot mutex coach", () => {
  it("safe only when exactly one hot", () => {
    expect(buildMutexSnap({ g: 1, y: 0, r: 0 }).safe).toBe(1);
    expect(mutexKind({ g: 0, y: 0, r: 0 })).toBe("zero");
    expect(buildMutexSnap({ g: 1, y: 1, r: 0 }).safe).toBe(0);
    expect(mutexKind({ g: 1, y: 1, r: 0 })).toBe("multi");
  });

  it("legal phase walk and decoder one-hot", () => {
    let L = { g: 1 as 0 | 1, y: 0 as 0 | 1, r: 0 as 0 | 1 };
    L = nextLegalPhase(L);
    expect(L).toEqual({ g: 0, y: 1, r: 0 });
    const d = buildDecoderSnap(1, 0)!;
    expect(d.y.reduce<number>((a, b) => a + b, 0)).toBe(1);
    expect(d.y[1]).toBe(1);
  });

  it("mission gate", () => {
    expect(isMutexCoachMission("sf.mutex-light")).toBe(true);
    expect(isMutexCoachMission("sf.and")).toBe(false);
  });

  it("studio mounts mutex coach", () => {
    expect(app).toMatch(/data-mutex-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "mutex"/);
    expect(app).toMatch(/data-mutex-lamp/);
    expect(app).toMatch(/data-mutex-bug/);
  });
});
