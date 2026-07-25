import { describe, expect, it } from "vitest";
import { generatePathQuiz, pathQuizItemByBankId, pathQuizBankIds } from "./quiz2Bank";

describe("path quiz domain-balanced sampling", () => {
  it("small draws cover multiple domains; large pool does not collapse to one domain", () => {
    const bank = pathQuizBankIds();
    expect(bank.length).toBeGreaterThan(400);

    // Typical practice draw
    for (const seed of [1, 7, 13, 42, 99, 256, 1024]) {
      const items = generatePathQuiz(seed, 6);
      expect(items.length).toBe(6);
      const domains = new Set(items.map((i) => i.domainId));
      expect(domains.size, `seed ${seed}`).toBeGreaterThanOrEqual(4);
      // no single domain owns the whole short form
      const counts = new Map<string, number>();
      for (const i of items) counts.set(i.domainId, (counts.get(i.domainId) ?? 0) + 1);
      expect(Math.max(...counts.values()), `seed ${seed}`).toBeLessThanOrEqual(2);
    }

    // Medium draw should still be multi-domain
    const med = generatePathQuiz(2026, 12);
    const medDom = new Set(med.map((i) => i.domainId));
    expect(medDom.size).toBeGreaterThanOrEqual(6);
    const medCounts = new Map<string, number>();
    for (const i of med) medCounts.set(i.domainId, (medCounts.get(i.domainId) ?? 0) + 1);
    // with 10 domains and 12 items, max per domain should be small
    expect(Math.max(...medCounts.values())).toBeLessThanOrEqual(3);

    // Bank ids unique in a draw
    const ids = med.map((i) => i.bankId).filter(Boolean) as string[];
    expect(new Set(ids).size).toBe(ids.length);
  });
});
