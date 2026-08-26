import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";

describe("Support FAQ Test structure covers budget Living Device honesty", () => {
  it("EN+pt-BR testStructure mentions over-budget physics + Make Chip trim", () => {
    const en = supportFaqItems("en").find((x) => x.id === "testStructure")!;
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "testStructure")!;
    expect(en.a).toMatch(/Living Device|Predict|Why|budget|Make Chip/i);
    expect(en.a.toLowerCase()).toMatch(/over budget|budget/);
    expect(en.a).toMatch(/Make Chip/i);
    expect(pt.a).toMatch(/Dispositivo Vivo|Preveja|orçamento|Make Chip/i);
    expect(pt.a.toLowerCase()).toMatch(/orçamento/);
    expect(pt.a).not.toMatch(/\bRun\b/);
  });

  it("depot SUPPORT_FAQ budget/hierarchy is optional scale not wall FOMO", () => {
    const en = supportFaqItems("en").find((x) => x.id === "hierarchy")!;
    const pt = supportFaqItems("pt-BR").find((x) => x.id === "hierarchy")!;
    expect(en.a).toMatch(/Budget|hierarchy|optional|Living Device|Make Chip/i);
    expect(en.a.toLowerCase()).toMatch(/optional|when you want|living device/);
    expect(en.a.toLowerCase()).not.toMatch(/fold slices when the wall appears/);
    expect(pt.a.toLowerCase()).toMatch(/orçamento|hierarquia|opcional|dispositivo vivo/);
    expect(pt.a.toLowerCase()).not.toMatch(/dobre fatias quando a parede aparecer/);
  });
});
