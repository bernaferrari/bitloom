import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { P0_CATALOG } from "@signal-foundry/components";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const catIds = new Set(P0_CATALOG.map((c) => c.typeId));

describe("palette coreByFamily is catalog-backed only", () => {
  it("does not advertise phantom type ids strangers cannot place", () => {
    const block = app.split("coreByFamily")[1]?.slice(0, 3500) ?? "";
    const ids = [...block.matchAll(/"(C-[A-Z0-9_]+)"/g)].map((m) => m[1]!);
    expect(ids.length).toBeGreaterThan(10);
    const phantoms = ids.filter((id) => !catIds.has(id));
    expect(phantoms, String(phantoms)).toEqual([]);
    // equality gate stays in gates core
    expect(block).toMatch(/"C-XNOR"/);
    expect(block).toMatch(/"C-REGISTER"/);
    // M5 parts are real catalog entries — palette may advertise them
    expect(catIds.has("C-BUF")).toBe(true);
    expect(catIds.has("C-DFF")).toBe(true);
    expect(catIds.has("C-DEMUX12")).toBe(true);
    expect(block).toMatch(/"C-BUF"/);
    expect(block).toMatch(/"C-DFF"/);
  });
});
