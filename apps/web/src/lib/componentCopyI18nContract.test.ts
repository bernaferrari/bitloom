import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { componentCopy, componentCopyCoverageIds } from "./componentCopy";
import { P0_CATALOG } from "@signal-foundry/components";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("component palette copy", () => {
  it("covers P0 catalog and wires palette labels through componentCopy", () => {
    expect(app).toMatch(/componentCopy\(/);
    const cov = new Set(componentCopyCoverageIds());
    for (const c of P0_CATALOG) {
      expect(cov.has(c.typeId), c.typeId).toBe(true);
      const pt = componentCopy(c.typeId, "pt-BR", c);
      expect(pt.description.length).toBeGreaterThan(3);
      if (c.typeId === "C-INPUT") expect(pt.name).toMatch(/Entrada|Input/i);
    }
  });
});
