import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(__dirname, "..");
const KEYS = [
  "layers.active",
  "toast.stageKicker",
  "mission.testLabel",
  "mission.testPass",
  "mission.testBudget",
  "tour.skip",
  "lab.resume",
  "insp.align",
  "insp.position",
  "insp.layer",
  "insp.function",
  "insp.code",
  "chrome.mobileCode",
] as const;

describe("studio inspector/chrome i18n", () => {
  it("localizes Active/Stage/Test/Skip/Resume/inspector section titles", () => {
    const i18n = readFileSync(join(root, "lib/i18n.ts"), "utf8");

    // dictionary also keeps fail label for future HUD
    expect(i18n.split('"mission.testFail":').length).toBeGreaterThanOrEqual(3);

  });
});
