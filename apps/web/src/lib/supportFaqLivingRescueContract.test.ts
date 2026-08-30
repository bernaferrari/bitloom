import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("Support FAQ softlock + Test structure name Living Device rescue", () => {
  it("EN/PT softlock and testStructure answers point at Living Device lamps and Why", () => {
    const en = supportFaqItems("en");
    const pt = supportFaqItems("pt-BR");
    const softEn = en.find((x) => x.id === "softlock")!;
    const softPt = pt.find((x) => x.id === "softlock")!;
    const tsEn = en.find((x) => x.id === "testStructure")!;
    const tsPt = pt.find((x) => x.id === "testStructure")!;

    expect(softEn.a).toMatch(/Living Device|sim off|wires|Mission|backup/i);
    expect(softPt.a).toMatch(/Dispositivo Vivo|sim|fios|Missão|backup|Dispositivo Vivo inicial/i);
    expect(softPt.a).not.toMatch(/\bQuest\b/);
    expect(softPt.a).not.toMatch(/\bBoard\b/);

    expect(tsEn.a).toMatch(/Living Device|Predict|Why|fail wave|Run/i);
    expect(tsPt.a).toMatch(/Dispositivo Vivo|Preveja|Por quê|falha|Rodar/i);
    expect(tsPt.a.toLowerCase()).not.toMatch(/spamando/);
    expect(tsPt.a).not.toMatch(/spam de Run/);
  });
});
