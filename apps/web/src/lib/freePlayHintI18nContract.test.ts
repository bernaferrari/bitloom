import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

const KEYS = [
  "studio.freePlayHint",
  "studio.sandboxFirstLightHint",
  "studio.restoreLocalBackup",
  "studio.fsmPhotoBlurb",
  "studio.resetProgress",
] as const;

describe("studio stranger chrome i18n", () => {
  it("localizes free-play / sandbox / backup / FSM / reset chrome", () => {
    for (const key of KEYS) {
      expect(app).toMatch(new RegExp(`t\\("${key.replace(".", "\\.")}"`));
      expect(t(key, "pt-BR").length).toBeGreaterThan(5);
      expect(t(key, "pt-BR")).not.toBe(t(key, "en"));
    }
    expect(app).not.toMatch(/Empty endgame is a review killer/);
    expect(app).not.toMatch(/Sandbox is open(?: on Living Device)?\. First light teaches/);
    expect(app).not.toMatch(/Restore local backup…/);
    expect(app).not.toMatch(/Your 2014 Logisim FSM photo/);
    expect(app).not.toMatch(/>\s*Reset progress…\s*</);
  });
});
