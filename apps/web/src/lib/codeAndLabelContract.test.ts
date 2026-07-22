
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const seed = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

describe("code-and seed teaches code not gate skin", () => {
  it("labels the C-CODE block CODE", () => {
    const block = seed.split('kind === "code-and"')[1]?.split("if (kind ===")[0] ?? "";
    expect(block).toMatch(/C-CODE/);
    expect(block).toMatch(/label:\s*"CODE"/);
    expect(block).not.toMatch(/label:\s*"AND"/);
  });
});
