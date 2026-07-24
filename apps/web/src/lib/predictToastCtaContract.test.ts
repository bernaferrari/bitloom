
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("predict lock CTA from canvas toast", () => {
  it("build/fail toasts deep-link to Quest pred coach", () => {
    expect(appSrc).toMatch(/data-toast-lock-pred/);
    expect(appSrc).toMatch(/data-fail-lock-pred/);
    expect(appSrc).toMatch(/Open Mission · lock prediction|fail\.openQuestLock|cta\.openQuestLock/);
    expect(appSrc).toMatch(/data-pred-coach/);
    expect(missionSrc).toMatch(/data-pred-lock/);
    expect(missionSrc).toMatch(/Lock prediction|mission\.lockPredict/);
  });
});
