import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";

describe("Steam support FAQ pt-BR", () => {
  it("ships pt-BR FAQ beside EN with softlock/crash/backup language", () => {
    const en = supportFaqItems("en");
    const pt = supportFaqItems("pt-BR");
    expect(pt.map((x) => x.id)).toEqual(en.map((x) => x.id));
    expect(pt.length).toBeGreaterThan(10);
    const blob = pt
      .map((x) => `${x.q} ${x.a}`)
      .join("\n")
      .toLowerCase();
    expect(blob).toMatch(/backup|softlock|crash|progresso/);
    expect(blob).toMatch(/portugu|dispositivo vivo|suporte|prever/);
  });
});
