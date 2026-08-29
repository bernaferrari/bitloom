import { describe, expect, it } from "vitest";
import { supportFaqCoverageIds, supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("support FAQ pt-BR stranger self-rescue", () => {
  it("avoids Board/Run/seed English and pairs softlock with trava", () => {
    const ids = supportFaqCoverageIds();
    expect(ids).toContain("softlock");
    expect(ids).toContain("testStructure");
    const pt = supportFaqItems("pt-BR");
    const en = supportFaqItems("en");
    expect(pt.map((x) => x.id).sort()).toEqual(en.map((x) => x.id).sort());
    for (const item of pt) {
      expect(item.q, item.id).not.toMatch(/\bBoard\b/);
      expect(item.a, item.id).not.toMatch(/\bBoard\b/);
      expect(item.a, item.id).not.toMatch(/\bseed\b/i);
      expect(item.a, item.id).not.toMatch(/\bRun\b/);
      expect(item.a, item.id).not.toMatch(/\bSettings\b/);
      expect(item.q + item.a, item.id).not.toBe(
        (en.find((e) => e.id === item.id)?.q ?? "") + (en.find((e) => e.id === item.id)?.a ?? ""),
      );
    }
    const soft = pt.find((x) => x.id === "softlock")!;
    expect(soft.q.toLowerCase()).toMatch(/placa|missão|trav/);
    expect(soft.a.toLowerCase()).toMatch(/trava/);
    expect(soft.a.toLowerCase()).toMatch(/placa inicial|quest|backup/);
    const ts = pt.find((x) => x.id === "testStructure")!;
    expect(ts.a.toLowerCase()).toMatch(/previs|teste|ponte/);
    expect(ts.a).not.toMatch(/spam de Run/);
  });
});
