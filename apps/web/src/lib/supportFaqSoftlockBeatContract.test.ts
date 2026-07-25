import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

describe("Support FAQ softlock names MIT lab beat + coach", () => {
  it("EN+pt-BR softlock and testStructure guide Living Device strangers", () => {
    const en = Object.fromEntries(supportFaqItems("en").map((x) => [x.id, x]));
    const pt = Object.fromEntries(supportFaqItems("pt-BR").map((x) => [x.id, x]));
    expect(en.softlock.a).toMatch(/Living Device/i);
    expect(en.softlock.a).toMatch(/lab beat|MIT/i);
    expect(en.softlock.a).toMatch(/coach|seed/i);
    expect(en.testStructure.a).toMatch(/Predict|coach|CODE/i);
    expect(pt.softlock.a).toMatch(/Dispositivo Vivo/i);
    expect(pt.softlock.a).toMatch(/batida|MIT|trava/i);
    expect(pt.softlock.a).toMatch(/placa inicial|backup/i);
    expect(pt.softlock.a).not.toMatch(/\bseed\b/i);
    expect(pt.softlock.a).not.toMatch(/\bRun\b/);
    expect(pt.testStructure.a).toMatch(/Previs|teste|coach|CODE/i);
    expect(pt.testStructure.a).toMatch(/Rodar|Por quê/i);
    expect(pt.testStructure.a).not.toMatch(/\bRun\b/);
    expect(en.softlock.a).not.toBe(pt.softlock.a);
  });
});
