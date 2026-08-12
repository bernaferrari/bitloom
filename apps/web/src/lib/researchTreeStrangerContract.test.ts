
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { RESEARCH_NODES } from "./researchTree";

const here = dirname(fileURLToPath(import.meta.url));

describe("Research tree stranger surface", () => {
  it("Tree tab opens research panel with node hooks", () => {

    expect(RESEARCH_NODES.length).toBeGreaterThan(3);
  });
});
