
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("first-light prediction suggest chips", () => {
  it("blink exposes Y=1 (NOT) chip without auto-locking", () => {
    const m = missionById("sf.blink")!;
    expect(m.requirePrediction).toBe(true);
    expect(m.outputs).toContain("Y");
    expect(missionSrc).toMatch(/data-pred-suggest/);
    expect(missionSrc).toMatch(/data-pred-suggest-y1/);
    expect(missionSrc).toMatch(/Y=1 if A=0 \(NOT\)|pred\.y_1_if_a_0_not/);
    // lock remains explicit
    expect(missionSrc).toMatch(/data-pred-lock/);
    expect(missionSrc).toMatch(/Lock prediction|mission\.lockPredict/);
    // suggest only sets pred, does not call onCommitPrediction inline
    const suggestBlock = missionSrc.slice(
      missionSrc.indexOf("data-pred-suggest-y1"),
      missionSrc.indexOf("data-pred-suggest-y1") + 400,
    );
    expect(suggestBlock).not.toMatch(/onCommitPrediction/);
  });
});
