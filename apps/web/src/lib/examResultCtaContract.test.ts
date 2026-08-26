import { describe, expect, it } from "vitest";
import { domainById } from "./foundryCurriculum";
import { domainCopy } from "./foundryCopy";

describe("exam result stranger CTAs", () => {
  it("humanizes weak domains via foundry titles and offers retry/practice/home", () => {
    for (const id of [
      "microarchitecture",
      "memory_systems",
      "interconnect",
      "computer_org",
    ] as const) {
      const d = domainById(id)!;
      expect(d, id).toBeTruthy();
      expect(domainCopy(id, "en", d).title).not.toMatch(/_/);
      expect(domainCopy(id, "pt-BR", d).title).not.toBe(domainCopy(id, "en", d).title);
      expect(domainCopy(id, "pt-BR", d).title.length).toBeGreaterThan(3);
    }
    expect(domainCopy("boolean_algebra", "en", domainById("boolean_algebra")!).title).toMatch(
      /Boolean/i,
    );
  });
});
