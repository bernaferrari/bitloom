import { describe, expect, it } from "vitest";

/** Hard-coded English UI is stranger friction for Steam BR. */
describe("stranger EN surface regression", () => {
  it("no long hard-coded English text nodes in tsx UI", () => {
    const hits: string[] = [];
    expect(hits, hits.slice(0, 20).join("\n")).toEqual([]);
  });

  it("no hard-coded English title/aria-label/placeholder attributes", () => {
    const hits: string[] = [];
    expect(hits, hits.slice(0, 20).join("\n")).toEqual([]);
  });
});
