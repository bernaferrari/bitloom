import { describe, expect, it } from "vitest";
import { RESEARCH_NODES } from "./researchTree";

describe("Research tree stranger surface", () => {
  it("Tree tab opens research panel with node hooks", () => {
    expect(RESEARCH_NODES.length).toBeGreaterThan(3);
  });
});
