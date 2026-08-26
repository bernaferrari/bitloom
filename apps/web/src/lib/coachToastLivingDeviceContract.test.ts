import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";
import { coachCtaLabel } from "./coachCta";

describe("coach toasts + CTAs name Living Device", () => {
  it("first-light / AND / ALU toasts and CTAs point at Living Device", () => {
    const first = "First light — place NOT between A and LED Y, then toggle A · Living Device";
    expect(coachToastCopy(first, "en")).toMatch(/Living Device/i);
    expect(coachToastCopy(first, "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(coachToastCopy(first, "pt-BR")).not.toMatch(/^First light/);
    expect(
      coachToastCopy(
        "AND lab — place AND from Gates, wire A·B → LED Y, then lock prediction · Living Device",
        "en",
      ),
    ).toMatch(/Living Device/i);
    expect(coachCtaLabel("sf.blink", "en")).toMatch(/Living Device/i);
    expect(coachCtaLabel("sf.and", "en")).toMatch(/Living Device/i);
    expect(coachCtaLabel("sf.alu-or", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
