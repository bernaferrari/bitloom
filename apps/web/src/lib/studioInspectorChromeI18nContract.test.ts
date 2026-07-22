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
    const app = readFileSync(join(root, "editor/CircuitStudioApp.tsx"), "utf8");
    for (const k of KEYS) {
      expect(i18n).toContain(`"${k}"`);
      expect(i18n.split(`"${k}":`).length).toBeGreaterThanOrEqual(3);
      expect(app).toContain(`t("${k}", localeId())`);
    }
    // dictionary also keeps fail label for future HUD
    expect(i18n.split('"mission.testFail":').length).toBeGreaterThanOrEqual(3);
    expect(app).not.toMatch(/>\s*Active\s*</);
    expect(app).not.toMatch(/cs-toast-kicker">\s*Stage\s*</);
    expect(app).not.toMatch(/>\s*Skip\s*</);
    expect(app).not.toMatch(/>\s*Resume\s*</);
    expect(app).not.toMatch(/cs-fig-section-title">\s*Align\s*</);
    expect(app).not.toMatch(/cs-fig-section-title">\s*Position\s*</);
    expect(app).not.toMatch(/cs-fig-section-title">\s*Layer\s*</);
    expect(app).not.toMatch(/cs-fig-section-title">\s*Function\s*</);
    expect(app).not.toMatch(/cs-fig-section-title">\s*Code\s*</);
    expect(app).not.toMatch(/data-testid="mobile-code"[\s\S]{0,200}>\s*Code\s*</);
  });
});
