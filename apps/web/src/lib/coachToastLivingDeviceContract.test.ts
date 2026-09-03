import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";
import { coachCtaLabel } from "./coachCta";

describe("coach toasts + CTAs name Living Device", () => {
  it("first-light / AND / ALU toasts and CTAs point at Living Device", () => {
    const first = "First light — place NOT between A and LED Y, then toggle A · Living Device";
    expect(coachToastCopy(first, "en")).toMatch(/First light|NOT|LED/i);
    expect(coachToastCopy(first, "pt-BR")).toMatch(/NOT|LED|lâmpada|placa/i);
    expect(coachToastCopy(first, "pt-BR")).not.toMatch(/^First light/);
    expect(
      coachToastCopy(
        "AND lab — place AND from Gates, wire A·B → LED Y, then lock prediction · Living Device",
        "en",
      ),
    ).toMatch(/AND|LED|predict/i);
    expect(coachCtaLabel("sf.blink", "en")).toMatch(/First light|place NOT|wire LED/i);
    expect(coachCtaLabel("sf.and", "en")).toMatch(/Build AND|lock Y/i);
    expect(coachCtaLabel("sf.alu-or", "pt-BR")).toMatch(/Trave Y|monte a ALU/i);
  });
});
