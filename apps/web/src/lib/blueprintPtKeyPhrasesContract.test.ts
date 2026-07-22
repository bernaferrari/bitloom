import { describe, expect, it } from "vitest";
import { blueprintKeyPhrases } from "./blueprintCopy";
import { scoreBlueprintAnswer } from "./missions";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("blueprint PT keyphrases", () => {
  it("accepts Portuguese inverter desk answers and covers static banks", () => {
    const base = ["0", "not", "invert", "complement", "opposite"];
    const phrases = blueprintKeyPhrases("sf.blink", "pt-BR", base);
    expect(phrases.some((p) => /não|nao|inversor|complementa|complemento/i.test(p))).toBe(true);
    const scored = scoreBlueprintAnswer(
      "Se A é 1, Y é 0 porque o inversor complementa a entrada.",
      { prompt: "x", keyPhrases: base, minPhrases: 2 },
      phrases,
    );
    expect(scored.ok).toBe(true);
    expect(scored.hits.length).toBeGreaterThanOrEqual(2);
    const en = scoreBlueprintAnswer(
      "Y is 0 because NOT inverts A to the opposite level.",
      { prompt: "x", keyPhrases: base, minPhrases: 2 },
      blueprintKeyPhrases("sf.blink", "en", base),
    );
    expect(en.ok).toBe(true);
    expect(panel).toMatch(/blueprintKeyPhrases\(/);
    expect(panel).toMatch(/scoreBlueprintAnswer\(bpAnswer\(\), bp, phrases\)/);

    // Every foundry blueprint bank gets PT extras (not only Gate-1 cert)
    const withPhrases = SIGNAL_FOUNDRY.filter((c) => (c.blueprint?.keyPhrases?.length ?? 0) > 0);
    expect(withPhrases.length).toBeGreaterThan(40);
    for (const c of withPhrases) {
      const pt = blueprintKeyPhrases(c.id, "pt-BR", c.blueprint!.keyPhrases);
      expect(pt.length, c.id).toBeGreaterThanOrEqual(c.blueprint!.keyPhrases.length);
    }
    // pipe hazard PT sample
    const pipe = blueprintKeyPhrases("sf.pipe-hazard", "pt-BR", ["load", "use", "stall", "bubble"]);
    expect(pipe.some((p) => /bolha|parada|stall|atraso|adiantamento|hazard|risco/i.test(p))).toBe(true);
  });
});
