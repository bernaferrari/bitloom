import { describe, expect, it } from "vitest";
import { componentCopy } from "./componentCopy";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("component SUBCIRCUIT + support testStructure PT", () => {
  it("localizes folded module palette entry", () => {
    const c = componentCopy("C-SUBCIRCUIT", "pt-BR", {
      name: "Subcircuit",
      description: "Folded module instance",
    });
    expect(c.name.toLowerCase()).toMatch(/subcircuito/);
    expect(c.description.toLowerCase()).toMatch(/módulo|foundry|subcircuito/);
    expect(c.name).not.toBe("Subcircuit");
  });

  it("avoids anglicism spamando in test-structure FAQ", () => {
    const item = supportFaqItems("pt-BR").find((x) => x.id === "testStructure");
    expect(item?.a.toLowerCase()).toMatch(/rodar|teste|ponte|preveja/);
    expect(item?.a.toLowerCase()).not.toMatch(/spamando/);
  });
});
