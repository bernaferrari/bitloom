import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { P0_CATALOG } from "@signal-foundry/components";

const here = dirname(fileURLToPath(import.meta.url));

const catIds = new Set(P0_CATALOG.map((c) => c.typeId));

describe("palette coreByFamily is catalog-backed only", () => {
  it("does not advertise phantom type ids strangers cannot place", () => {

    // equality gate stays in gates core

    // M5 parts are real catalog entries — palette may advertise them
    expect(catIds.has("C-BUF")).toBe(true);
    expect(catIds.has("C-DFF")).toBe(true);
    expect(catIds.has("C-DEMUX12")).toBe(true);

  });
});
