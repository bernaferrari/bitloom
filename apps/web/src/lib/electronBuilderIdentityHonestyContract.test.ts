import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("electron-builder identity honesty", () => {
  it("keeps mac identity null until partner certs and points at SIGNING.md", () => {
    const yml = readFileSync(join(root, "apps/desktop/electron-builder.yml"), "utf8");
    const sign = readFileSync(join(root, "apps/desktop/steam/SIGNING.md"), "utf8");
    expect(yml).toMatch(/identity:\s*null/);
    expect(yml).toMatch(/Signal Foundry/);
    expect(yml).toMatch(/public\.app-category\.education|category: Education/);
    expect(sign).toMatch(/identity: null|identity: null/i);
    expect(sign).toMatch(/CSC_LINK|notar/i);
    expect(sign).toMatch(/does \*\*not\*\* replace stranger|not replace stranger|stranger\/Deck/i);
    expect(sign).toMatch(/steam:ship-check|ship-check/);
  });
});
