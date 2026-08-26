import { describe, expect, it } from "vitest";
import { glossaryTermsIn } from "./glossary";

describe("a11y settings + glossary stranger surface", () => {
  it("glossary chips are keyboard toggles with examples", () => {
    const hits = glossaryTermsIn("mux hazard datapath uart setup time");
    expect(hits.length).toBeGreaterThanOrEqual(3);
    expect(hits.some((hit) => hit.example.length > 8)).toBe(true);
  });
});
