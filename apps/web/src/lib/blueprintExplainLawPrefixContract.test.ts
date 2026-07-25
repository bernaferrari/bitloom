import { describe, expect, it } from "vitest";
import { blueprintCopy, blueprintCopyCoverageIds } from "./blueprintCopy";

describe("blueprint EXPLAIN desks lead with Law/Lei on closed-tool Living Device", () => {
  it("prefixes Law/Lei and keeps dark-on-purpose closed-tool honesty", () => {
    const ids = blueprintCopyCoverageIds().slice(0, 12);
    expect(ids.length).toBeGreaterThan(0);
    let lawHits = 0;
    for (const id of ids) {
      const en = blueprintCopy(id as never, "en");
      const pt = blueprintCopy(id as never, "pt-BR");
      if (!en && !pt) continue;
      const enText = `${en?.prompt ?? ""} ${en?.hint ?? ""}`;
      const ptText = `${pt?.prompt ?? ""} ${pt?.hint ?? ""}`;
      expect(enText + ptText, id).toMatch(/Living Device|Dispositivo Vivo/);
      if (en?.prompt && en.prompt.length >= 20) {
        expect(en.prompt, id).toMatch(/^Law:/);
        lawHits++;
      }
      if (pt?.prompt && pt.prompt.length >= 20) {
        expect(pt.prompt, id).toMatch(/^Lei:/);
      }
    }
    expect(lawHits).toBeGreaterThan(0);
  });
});
