
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isFoldableSelection } from "./foldModule";

const here = dirname(fileURLToPath(import.meta.url));

const fold = readFileSync(join(here, "./foldModule.ts"), "utf8");
const cat = readFileSync(join(here, "../../../../packages/components/src/catalog.ts"), "utf8");

describe("Foundry fold + Pulse I/O", () => {
  it("exposes fold-to-module and recursive open, plus speaker/pixel", () => {
    expect(fold).toMatch(/export async function foldSelectionToModule/);
    expect(fold).toMatch(/C-SUBCIRCUIT|saveDocToIdb/);

    expect(cat).toMatch(/C-SPEAKER/);
    expect(cat).toMatch(/C-PIXEL/);
    expect(isFoldableSelection(["a"])).toBe(true);
    expect(isFoldableSelection([])).toBe(false);
  });
});
