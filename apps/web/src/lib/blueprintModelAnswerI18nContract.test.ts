import { describe, expect, it } from "vitest";
import { modelBlueprintAnswer } from "./missions";
import { blueprintKeyPhrases } from "./blueprintCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("blueprint model fill-notes i18n", () => {
  it("fills Portuguese teaching notes that still clear the desk scorer", () => {
    const base = ["0", "not", "invert", "complement", "opposite"];
    const phrases = blueprintKeyPhrases("sf.blink", "pt-BR", base);
    const filled = modelBlueprintAnswer(
      { prompt: "x", keyPhrases: base, minPhrases: 2 },
      { locale: "pt-BR", phrases },
    );
    expect(filled).toMatch(/Notas de ensino/i);
    expect(filled).not.toMatch(/Teaching notes/i);
    // Prefer at least one PT anchor in the fill
    expect(/invers|complement|não|nao|opost/i.test(filled)).toBe(true);
    // EN path preserved
    const en = modelBlueprintAnswer(
      { prompt: "x", keyPhrases: base, minPhrases: 2 },
      { locale: "en", phrases: base },
    );
    expect(en).toMatch(/Teaching notes/i);
    expect(en).not.toMatch(/Notas de ensino/i);
    expect(panel).toMatch(/modelBlueprintAnswer\(bp,\s*\{\s*locale:\s*localeId\(\)/);
    expect(panel).toMatch(/blueprintKeyPhrases\(liveMission\(\)\.id,\s*localeId\(\)/);
    expect(app).toMatch(/blueprintKeyPhrases\(m\.id,\s*localeId\(\),\s*bp\.keyPhrases\)/);
    expect(app).toMatch(/modelBlueprintAnswer\(bp,\s*\{\s*locale:\s*localeId\(\)/);
    expect(app).toMatch(/scoreBlueprintAnswer\(answer,\s*bp,\s*phrases\)/);
    expect(app).not.toMatch(/modelBlueprintAnswer\(bp\)/);
  });
});
