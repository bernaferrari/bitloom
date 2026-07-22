import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("next unlock toast uses cert spine", () => {
  it("setNextUnlockToast path calls nextMissionAfterClear", () => {
    const i = app.indexOf("toast.nextMission");
    expect(i).toBeGreaterThan(0);
    const window = app.slice(Math.max(0, i - 700), i + 200);
    expect(window).toMatch(/nextMissionAfterClear/);
    expect(window).toMatch(/setNextUnlockToast/);
    expect(window).toMatch(/capsuleTitle\(next\.id/);
    expect(window).not.toMatch(/catalogNext/);
    expect(app).not.toMatch(/setNextUnlockToast\(`Next:/);
  });
});
