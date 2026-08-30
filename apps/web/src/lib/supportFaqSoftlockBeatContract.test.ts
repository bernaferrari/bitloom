import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("Support FAQ softlock names MIT lab beat + coach", () => {
  it("EN+pt-BR softlock and testStructure guide Living Device strangers", () => {
    const en = Object.fromEntries(supportFaqItems("en").map((x) => [x.id, x]));
    const pt = Object.fromEntries(supportFaqItems("pt-BR").map((x) => [x.id, x]));
    const enSoftlock = en.softlock;
    const ptSoftlock = pt.softlock;
    const enTest = en.testStructure;
    const ptTest = pt.testStructure;
    expect(enSoftlock).toBeDefined();
    expect(ptSoftlock).toBeDefined();
    expect(enTest).toBeDefined();
    expect(ptTest).toBeDefined();
    expect(enSoftlock!.a).toMatch(/Living Device/i);
    expect(enSoftlock!.a).toMatch(/lab beat|MIT/i);
    expect(enSoftlock!.a).toMatch(/coach|seed/i);
    expect(enTest!.a).toMatch(/Predict|coach|CODE/i);
    expect(ptSoftlock!.a).toMatch(/Dispositivo Vivo/i);
    expect(ptSoftlock!.a).toMatch(/batida|MIT|trava/i);
    expect(ptSoftlock!.a).toMatch(/Dispositivo Vivo inicial|backup/i);
    expect(ptSoftlock!.a).not.toMatch(/\bseed\b/i);
    expect(ptSoftlock!.a).not.toMatch(/\bRun\b/);
    expect(ptTest!.a).toMatch(/Previs|teste|coach|CODE/i);
    expect(ptTest!.a).toMatch(/Rodar|Por quê/i);
    expect(ptTest!.a).not.toMatch(/\bRun\b/);
    expect(enSoftlock!.a).not.toBe(ptSoftlock!.a);
  });
});
