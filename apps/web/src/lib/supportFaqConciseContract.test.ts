import { describe, expect, it } from "vitest";
import {
  gate2TransferCatalog,
  supportFaqCoverageIds,
  supportFaqItems,
} from "./supportFaq";

describe("concise Help Center contract", () => {
  it("keeps the same practical topics in English and Portuguese", () => {
    const ids = supportFaqCoverageIds();
    const en = supportFaqItems("en");
    const pt = supportFaqItems("pt-BR");

    expect(en.map(({ id }) => id)).toEqual(ids);
    expect(pt.map(({ id }) => id)).toEqual(ids);
    expect(new Set(ids).size).toBe(ids.length);

    for (let index = 0; index < en.length; index += 1) {
      expect(en[index]!.q).not.toBe(pt[index]!.q);
      expect(en[index]!.a.length).toBeGreaterThan(40);
      expect(pt[index]!.a.length).toBeGreaterThan(40);
      expect(en[index]!.a.length).toBeLessThan(360);
      expect(pt[index]!.a.length).toBeLessThan(420);
    }
  });

  it("answers recovery, testing, choice, independence, and interoperability directly", () => {
    const en = Object.fromEntries(supportFaqItems("en").map((item) => [item.id, item.a]));

    expect(en.softlock).toMatch(/simulation|wires|restore|backup/i);
    expect(en.testStructure).toMatch(/prediction|mismatched row|trace|test again/i);
    expect(en.progress).toMatch(/locally|device|browser|backup/i);
    expect(en.crash).toMatch(/reopen|saved locally|Recovery|backup/i);
    expect(en.exam).toMatch(/Classroom assignment|feedback|rebuild|submit/i);
    expect(en.pathChoice).toMatch(/Classroom|Play|Studio/i);
    expect(en.factory).toMatch(/working outputs|tested region|chip|source of truth/i);
    expect(en.hierarchy).toMatch(/Make Chip|instances|chip guts/i);
    expect(en.logisim).toMatch(/\.circ|compatibility|unsupported/i);
    expect(en.mit).toMatch(/independent|not MIT software|not.*endorsement/i);
  });

  it("does not reintroduce certification or course-catalog walls", () => {
    const answers = [...supportFaqItems("en"), ...supportFaqItems("pt-BR")]
      .map(({ q, a }) => `${q} ${a}`)
      .join("\n");

    expect(answers).not.toMatch(/Gate[- ]?[12]|certification|certificação|course catalog|catálogo de curso/i);
    expect(gate2TransferCatalog("en")).toMatch(/optional|Studio|Play/i);
    expect(gate2TransferCatalog("pt-BR")).toMatch(/opcional|Studio|Jogar/i);
  });
});
