import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";
import { coachCtaLabel } from "./coachCta";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("coach toasts + CTAs name Living Device", () => {
  it("first-light / AND / ALU toasts and CTAs point at Living Device", () => {
    const samples = [
      "First light — place NOT between A and LED Y, then toggle A · Living Device",
      "AND lab — place AND from Gates, wire A·B → LED Y, then lock prediction · Living Device",
      "ALU OR path — place XOR+OR+MUX2: Y = OP ? (A∨B) : (A⊕B) · Living Device",
    ];
    // resolve via seeds file so we don't hardcode drift
    const seeds = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/starterSeeds.ts"),
      "utf8",
    );
    expect(seeds).toMatch(/First light[\s\S]{0,80}Living Device/);
    expect(seeds).toMatch(/AND lab[\s\S]{0,80}Living Device/);
    expect(seeds).toMatch(/Half-adder lab[\s\S]{0,80}Living Device/);

    const first = [...seeds.matchAll(/"(First light — [^"]+)"/g)].map((m) => m[1])[0];
    expect(first).toMatch(/Living Device/i);
    expect(coachToastCopy(first!, "en")).toMatch(/Living Device/i);
    expect(coachToastCopy(first!, "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(coachToastCopy(first!, "pt-BR")).not.toMatch(/^First light/);

    expect(coachCtaLabel("sf.blink", "en")).toMatch(/Living Device/i);
    expect(coachCtaLabel("sf.and", "en")).toMatch(/Living Device/i);
    expect(coachCtaLabel("sf.alu-or", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
