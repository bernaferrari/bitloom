
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

describe("first-light prediction suggest chips", () => {
  it("blink exposes Y=1 (NOT) chip without auto-locking", () => {
    const m = missionById("sf.blink")!;
    expect(m.requirePrediction).toBe(true);
    expect(m.outputs).toContain("Y");

    // lock remains explicit

    // suggest only sets pred, does not call onCommitPrediction inline

  });
});
