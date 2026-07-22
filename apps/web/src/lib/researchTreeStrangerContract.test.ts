
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { RESEARCH_NODES } from "./researchTree";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Research tree stranger surface", () => {
  it("Tree tab opens research panel with node hooks", () => {
    expect(app).toMatch(/\["research", "tab\.tree"\]/);
    expect(app).toMatch(/data-research-panel/);
    expect(app).toMatch(/research\.title|Research tree/);
    expect(app).toMatch(/data-research-node=/);
    expect(app).toMatch(/data-research-do=/);
    expect(app).toMatch(/data-crystallize=/);
    expect(app).toMatch(/data-research-help/);
    expect(RESEARCH_NODES.length).toBeGreaterThan(3);
  });
});
