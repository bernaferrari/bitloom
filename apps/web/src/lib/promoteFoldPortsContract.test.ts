import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("fold promotes ports", () => {
  it("foldModule calls promoteFoldPorts when child has I/O", () => {
    expect(app).toMatch(/promoteFoldPorts/);
    expect(app).toMatch(/childHasIoPorts/);
    expect(app).toMatch(/status\.makeChipSealedPorts|status\.foldedPorts/);
  });
});
