import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { blueprintFailStatus, scoreBlueprintAnswer, type Mission } from "./missions";
import { t } from "./i18n";

const bp = {
  prompt: "Explain inverter",
  keyPhrases: ["complement", "not a", "inverter", "y"],
  minPhrases: 2,
} as NonNullable<Mission["blueprint"]>;

describe("blueprint desk names missing concepts on Living Device", () => {
  it("scoreBlueprintAnswer returns misses and fail status lists them", () => {
    const result = scoreBlueprintAnswer("Y is something", bp);
    expect(result.ok).toBe(false);
    expect(result.misses.length).toBeGreaterThan(0);
    expect(result.misses.join(" ")).toMatch(/complement|not a|inverter/i);
    const en = blueprintFailStatus(result, "en", "notes");
    expect(en).toMatch(/Living Device/i);
    expect(en.toLowerCase()).toMatch(/complement|not a|inverter/);
    const pt = blueprintFailStatus(result, "pt-BR", "notes");
    expect(pt).toMatch(/Dispositivo Vivo/i);
    expect(t("status.blueprintNeedConcepts", "en")).toMatch(/Living Device/i);
  });

  it("app routes blueprint fail through blueprintFailStatus", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/blueprintFailStatus\(/);
    expect(app).toMatch(/blueprintFailStatus\(result, localeId\(\), "notes"\)/);
    expect(app).toMatch(/blueprintFailStatus\(result, localeId\(\), "boss"\)/);
    expect(app).toMatch(/blueprintFailStatus\(result, localeId\(\), "kmap"\)/);
    expect(app).toMatch(/blueprintFailStatus\(result, localeId\(\), "timing"\)/);
  });
});
